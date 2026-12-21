/* All network information comes from page-visible APIs. Unknown numbers are null. */
function startNetworkCapture() {
  const entries = new Map();
  const responses = new Map();
  const updates = new Map();
  const evicted = new Set();
  const observed = new Set();
  const matches = new Map();
  const requests = new WeakMap();
  const hooks = createMethodHooks();
  const maxEntries = 1500;
  const bodyLimit = 128 * 1024;
  const maxBodies = 24;
  const maxReaders = 6;
  const readers = new Set();
  const waiters = new Set();
  let observer, scope, timer, nativeFetch = window.fetch;
  let enabled = false;
  let sequence = 0;
  let generation = 0;

  function record(entry) {
    if (!enabled || entry.generation !== generation) return;
    entries.set(entry.id, entry);
    updates.set(entry.id, entry);
    if (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      entries.delete(oldest);
      responses.delete(oldest);
      updates.delete(oldest);
      evicted.add(oldest);
    }
    if (timer == null) timer = setTimeout(deliver, 90);
  }

  function snapshotEntry({ generation, matched, ...entry }) { return entry; }
  function deliver() {
    timer = null;
    const batch = [...updates.values()].map(snapshotEntry);
    const removed = [...evicted];
    updates.clear();
    evicted.clear();
    if (batch.length || removed.length) notify({ action: "netBatch", entries: batch, removed });
  }

  function start(url, method, type, started, data = {}) {
    const target = new URL(url, document.baseURI);
    if (!["http:", "https:", "ws:", "wss:"].includes(target.protocol)) return null;
    const t0 = performance.timeOrigin + started;
    const entry = {
      id: `${performance.timeOrigin}:${++sequence}`, generation, url: target.href,
      method, type, t0, size: null, status: null, pending: true,
      originUrl: location.href, thirdParty: target.host !== location.host, ...data,
    };
    if (type === "xhr" || type === "fetch") remember(entry, target.href);
    record(entry);
    return entry;
  }

  function remember(entry, url) {
    if (!matches.has(url) && matches.size >= maxEntries) matches.delete(matches.keys().next().value);
    const recent = matches.get(url) || [];
    matches.set(url, [...recent.slice(-31), entry]);
  }

  function finish(entry, details) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    Object.assign(entry, details, { pending: false });
    record(entry);
  }

  function headerList(headers) {
    return Array.from(headers || [], ([name, value]) => ({ name, value })).slice(0, 100);
  }

  function dataProperty(object, name) {
    return object == null ? undefined : Object.getOwnPropertyDescriptor(object, name)?.value;
  }

  function headerInput(value) {
    if (value instanceof Headers) return headerList(value);
    if (!value || Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) return null;
    const entries = Object.entries(Object.getOwnPropertyDescriptors(value));
    if (entries.some(([, descriptor]) => descriptor.enumerable && typeof descriptor.value !== "string")) return null;
    return headerList(new Headers(Object.fromEntries(entries.filter(([, descriptor]) => descriptor.enumerable)
      .map(([name, descriptor]) => [name, descriptor.value]))));
  }

  function requestBody(body) {
    if (body instanceof FormData) {
      const data = Object.create(null);
      let length = 0;
      for (const [name, value] of FormData.prototype.entries.call(body)) {
        if (length >= bodyLimit) break;
        const text = typeof value === "string" ? value.slice(0, 4096) : "[file: " + value.name + "]";
        (data[name] ||= []).push(text);
        length += name.length + text.length;
      }
      return { kind: "form", data, truncated: length >= bodyLimit };
    }
    if (body instanceof URLSearchParams) body = URLSearchParams.prototype.toString.call(body);
    if (typeof body === "string") {
      return { kind: "raw", data: body.slice(0, bodyLimit), truncated: body.length > bodyLimit };
    }
    return null;
  }

  function saveBody(entry, body, truncated) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    if (!responses.has(entry.id) && responses.size >= maxBodies) {
      const oldest = responses.keys().next().value;
      responses.delete(oldest);
      const previous = entries.get(oldest);
      if (previous) { previous.hasBody = false; previous.bodyReason = "The captured body was evicted from the in-memory cache."; record(previous); }
    }
    responses.set(entry.id, { body, mime: entry.mime, note: truncated ? "Showing the first 128 KiB of this response." : "" });
    entry.hasBody = true;
    record(entry);
  }

  function captureTextResponse(entry, response) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    // Avoid teeing event streams, unknown live streams, and too many concurrent bodies.
    if (!/^(text\/(?!event-stream)|application\/(?:[^;]+\+)?(?:json|xml)\b|application\/(?:java|ecma)script\b)/i.test(entry.mime || "")) return;
    if (!response.body) return;
    if (readers.size >= maxReaders) {
      entry.bodyReason = "Body capture was skipped during concurrent requests. Response metadata is available.";
      record(entry);
      return;
    }
    const reader = response.clone().body.getReader();
    readers.add(reader);
    void (async () => {
      const decoder = new TextDecoder();
      let length = 0;
      let text = "";
      try {
        while (length < bodyLimit && enabled && entry.generation === generation) {
          const { done, value } = await reader.read();
          if (done) { saveBody(entry, text + decoder.decode(), false); return; }
          text += decoder.decode(value.subarray(0, bodyLimit - length), { stream: true });
          length += value.length;
        }
        if (length >= bodyLimit) saveBody(entry, text + decoder.decode(), true);
      } catch { /* A cancelled or unreadable body does not affect the page branch. */ }
      finally { readers.delete(reader); void reader.cancel().catch(() => {}); }
    })();
  }

  function describeFetch(args, started) {
    const [input, init] = args;
    const request = input instanceof Request ? input : null;
    if (!request && typeof input !== "string" && !(input instanceof URL)) return null;
    const optionHeaders = dataProperty(init, "headers");
    const optionMethod = dataProperty(init, "method");
    const method = optionMethod === undefined ? (request?.method || "GET") :
      typeof optionMethod === "string" ? optionMethod.toUpperCase() : "";
    const reqHeaders = optionHeaders === undefined ? request ? headerList(request.headers) : null : headerInput(optionHeaders);
    const body = dataProperty(init, "body");
    return start(request?.url ?? input, method, "fetch", started, {
      reqHeaders, reqBody: requestBody(body), bodyKnown: body != null || !request?.body,
    });
  }

  function installFetch() {
    const original = hooks.wrap(window, "fetch", fetch => function (...args) {
      if (!enabled) return Reflect.apply(fetch, this, args);
      const started = performance.now();
      const promise = Reflect.apply(fetch, this, args);
      let entry;
      try { entry = describeFetch(args, started); } catch { /* Page fetch is authoritative. */ }
      if (!entry) return promise;
      // Forward the original rejection to the returned promise, preserving normal
      // unhandledrejection behavior for callers that do not attach a handler.
      return promise.then(response => {
        try {
          const finalUrl = response.url || null;
          if (finalUrl && finalUrl !== entry.url) remember(entry, finalUrl);
          const ready = performance.timeOrigin + performance.now();
          finish(entry, {
            status: response.status || null, statusText: response.statusText,
            tHeaders: entry.tHeaders ?? ready, observedHeaders: ready,
            resHeaders: response.type === "opaque" || response.type === "opaqueredirect" ? null : headerList(response.headers),
            mime: response.headers.get("content-type"), finalUrl, opaque: /^opaque/.test(response.type),
          });
          captureTextResponse(entry, response);
        } catch { /* Diagnostics must never change fulfillment. */ }
        return response;
      }, error => {
        try { finish(entry, { error: error?.name === "AbortError" ? "Aborted" : "Fetch failed" }); } catch {}
        throw error;
      });
    });
    if (original) nativeFetch = original;
  }

  function installXHR() {
    const xhr = window.XMLHttpRequest?.prototype;
    if (!xhr) return;
    hooks.wrap(xhr, "open", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      const [method, url] = args;
      if (enabled && typeof method === "string" && (typeof url === "string" || url instanceof URL)) {
        try { requests.set(this, { method: method.toUpperCase(), url: new URL(url, document.baseURI).href, reqHeaders: new Map() }); } catch {}
      } else requests.delete(this);
      return result;
    });
    hooks.wrap(xhr, "setRequestHeader", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      const [name, value] = args;
      const request = requests.get(this);
      if (enabled && request && typeof name === "string" && typeof value === "string") {
        const key = name.toLowerCase();
        if (!/^(?:cookie2?|host|content-length|origin|referer|connection|user-agent|sec-)/i.test(key)) {
          request.reqHeaders.set(key, request.reqHeaders.has(key) ? request.reqHeaders.get(key) + ", " + value.trim() : value.trim());
        }
      }
      return result;
    });
    hooks.wrap(xhr, "send", original => function (...args) {
      const request = requests.get(this);
      if (!enabled || !request) return Reflect.apply(original, this, args);
      let entry;
      try { entry = start(request.url, request.method, "xhr", performance.now(), {
        reqHeaders: headerList(request.reqHeaders), reqBody: requestBody(args[0]),
      }); } catch { /* Preserve send even with unusual payloads. */ }
      if (!entry) return Reflect.apply(original, this, args);
      const control = new AbortController();
      waiters.add(control);
      const detach = () => { waiters.delete(control); control.abort(); };
      let failure;
      try {
        this.addEventListener("readystatechange", () => {
          if (this.readyState === 2 && entry.tHeaders == null) {
            entry.tHeaders = performance.timeOrigin + performance.now();
            if (this.responseURL && this.responseURL !== entry.url) remember(entry, this.responseURL);
          }
        }, { signal: control.signal });
        for (const event of ["abort", "error", "timeout"]) {
          this.addEventListener(event, () => {
            failure = { abort: "Aborted", error: "XHR failed", timeout: "Timed out" }[event];
          }, { once: true, signal: control.signal });
        }
        this.addEventListener("loadend", () => {
          detach();
          try {
            const stat = this.status || null;
            const resHeaders = stat == null ? null : this.getAllResponseHeaders().trim().split(/\r?\n/).filter(Boolean).map(line => {
              const at = line.indexOf(":");
              return { name: line.slice(0, at), value: line.slice(at + 1).trim() };
            });
            finish(entry, {
              status: stat, statusText: this.statusText, resHeaders,
              mime: this.getResponseHeader("content-type"), finalUrl: this.responseURL || null,
              tEnd: entry.tEnd ?? performance.timeOrigin + performance.now(), error: failure,
              observation: "XHR loadend",
            });
            if (this.responseType === "json" && this.response === null) return;
            const text = this.responseType === "json" ? JSON.stringify(this.response) :
              !this.responseType || this.responseType === "text" ? this.responseText : null;
            if (typeof text === "string") saveBody(entry, text.slice(0, bodyLimit), text.length > bodyLimit);
          } catch { /* Safari can withhold fields for network errors. */ }
        }, { once: true, signal: control.signal });
      } catch { detach(); }
      try { return Reflect.apply(original, this, args); }
      catch (error) {
        detach();
        finish(entry, { error: "XHR send failed" });
        throw error;
      }
    });
  }

  function installSockets() {
    hooks.wrap(window, "WebSocket", original => new Proxy(original, {
      construct(target, args, newTarget) {
        const socket = Reflect.construct(target, args, newTarget);
        if (!enabled) return socket;
        try {
          const entry = start(socket.url, "", "ws", performance.now());
          if (!entry) return socket;
          const control = new AbortController();
          waiters.add(control);
          const complete = (observedState, error) => {
            waiters.delete(control);
            control.abort();
            finish(entry, { observedState, error });
          };
          const opts = { once: true, signal: control.signal };
          socket.addEventListener("open", () => complete("Connection opened"), opts);
          socket.addEventListener("error", () => complete("Connection failed", "WebSocket failed"), opts);
          socket.addEventListener("close", () => complete("Connection closed before open"), opts);
        } catch { /* Diagnostics do not affect socket construction. */ }
        return socket;
      },
    }));
  }

  function typeOf(item, target) {
    if (item.entryType === "navigation") return "doc";
    const kinds = {
      script: "script", img: "img", image: "img", audio: "media", video: "media", track: "media",
      fetch: "fetch", xmlhttprequest: "xhr", iframe: "iframe", frame: "iframe", beacon: "ping", ping: "ping",
    };
    if (kinds[item.initiatorType]) return kinds[item.initiatorType];
    if (item.initiatorType !== "css" && item.initiatorType !== "link") return "other";
    const path = target.pathname;
    if (/\.(?:woff2?|ttf|otf|eot)$/i.test(path)) return "font";
    if (/\.css$/i.test(path)) return "css";
    if (/\.(?:svg|png|jpe?g|webp|avif|gif|ico)$/i.test(path)) return "img";
    if (/\.(?:m?js|cjs)$/i.test(path)) return "script";
    return "other";
  }

  function resource(item) {
    if (!enabled || !/^https?:/.test(item.name) || item.entryType === "navigation" && !item.responseEnd) return;
    const url = new URL(item.name);
    const type = typeOf(item, url);
    const epoch = performance.timeOrigin;
    const t0 = epoch + item.startTime;
    const id = `timing:${epoch}:${item.startTime}:${item.responseEnd}:${item.name}`;
    if (observed.has(id)) return;
    if (observed.size >= 3000) observed.delete(observed.values().next().value);
    observed.add(id);
    const timingAccess = item.entryType === "navigation" || item.responseStart > 0 || item.transferSize > 0;
    const measures = {
      tSend: item.requestStart > 0 ? epoch + item.requestStart : null,
      tHeaders: item.responseStart > 0 ? epoch + item.responseStart : null,
      tEnd: item.responseEnd > 0 ? epoch + item.responseEnd : null,
      dur: Number.isFinite(item.duration) && item.duration >= 0 ? Math.round(item.duration * 10) / 10 : null,
      status: item.responseStatus > 0 ? item.responseStatus : null,
      size: timingAccess || item.deliveryType === "cache" ? item.transferSize ?? null : null,
      encodedSize: timingAccess ? item.encodedBodySize ?? null : null,
      protocol: item.nextHopProtocol || null, fromCache: item.deliveryType === "cache",
      source: "Resource Timing",
    };
    const recent = (matches.get(url.href) || []).filter(candidate => !candidate.matched &&
      candidate.generation === generation && candidate.type === type && entries.has(candidate.id));
    const nearest = recent.reduce((best, candidate) =>
      !best || Math.abs(candidate.t0 - t0) < Math.abs(best.t0 - t0) ? candidate : best, null);
    if ((type === "fetch" || type === "xhr") && nearest && Math.abs(nearest.t0 - t0) < 35) {
      nearest.matched = true;
      for (const [key, value] of Object.entries(measures)) if (value != null) nearest[key] = value;
      record(nearest);
      return;
    }
    record({ id, generation, url: url.href, method: "", type, t0, ...measures, pending: false,
      originUrl: location.href, thirdParty: url.origin !== location.origin });
  }

  function scanTiming() {
    for (const item of performance.getEntriesByType("navigation")) resource(item);
    for (const item of performance.getEntriesByType("resource")) resource(item);
  }

  const saved = readSession(preservedNetworkKey, []);
  if (Array.isArray(saved)) for (const entry of saved.slice(-250)) {
    if (!entry || typeof entry.id !== "string" || !Number.isFinite(entry.t0) ||
        typeof entry.url !== "string" || !/^https?:\/\//.test(entry.url)) continue;
    entries.set(entry.id, {
      id: entry.id, url: entry.url, type: typeof entry.type === "string" ? entry.type : "other",
      method: typeof entry.method === "string" ? entry.method : "", t0: entry.t0, historical: true,
      status: Number.isFinite(entry.status) ? entry.status : null, size: Number.isFinite(entry.size) ? entry.size : null,
      dur: Number.isFinite(entry.dur) ? entry.dur : null, pending: false, generation, source: "Previous navigation",
    });
  }

  modules.network = {
    snapshot: () => [...entries.values()].map(snapshotEntry),
    preservable: () => [...entries.values()].slice(-250).map(({ id, url, method, type, t0, status, size, dur }) =>
      ({ id, url: maskURL(url, true), method, type, t0, status, size, dur })),
    body: id => responses.get(id),
    clear() { generation++; entries.clear(); responses.clear(); updates.clear(); evicted.clear(); matches.clear(); },
    setEnabled(value) {
      if (enabled === value) return;
      enabled = value;
      if (value) {
        scope = new AbortController();
        installFetch();
        installXHR();
        installSockets();
        scanTiming();
        if (document.readyState !== "complete") {
          addEventListener("load", () => setTimeout(scanTiming, 0), { once: true, signal: scope.signal });
        }
        try {
          observer = new PerformanceObserver(list => list.getEntries().forEach(resource));
          observer.observe({ type: "resource", buffered: true });
        } catch {}
      } else {
        hooks.restore();
        observer?.disconnect();
        scope?.abort();
        for (const control of waiters) control.abort();
        waiters.clear();
        for (const reader of readers) void reader.cancel().catch(() => {});
        readers.clear();
        clearTimeout(timer);
        timer = null;
        updates.clear();
        evicted.clear();
        for (const entry of entries.values()) if (entry.pending) {
          entry.pending = false;
          entry.observedState = "Capture stopped";
        }
      }
    },
    fetch: (...args) => Reflect.apply(nativeFetch, window, args),
  };
}

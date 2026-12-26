/* All network information comes from page-visible APIs. Unknown numbers are null. */
function startNetworkCapture() {
  const entries = new Map();
  const responses = new Map();
  const updates = new Map();
  const evicted = new Set();
  const observed = new WeakSet();
  const payloads = new Map();
  const matches = new Map();
  const requests = new WeakMap();
  const realms = new Map();
  let frameScanTimer;
  const captureStartedAt = performance.now();
  const maxEntries = 1500;
  const bodyLimit = 128 * 1024;
  const configuredBudget = readSession("glow:network-body-budget", 2);
  let maxBodyBytes = ([1, 2, 4].includes(configuredBudget) ? configuredBudget : 2) * 1024 * 1024;
  let retainedBytes = 0;
  function dropBody(id) {
    retainedBytes -= responses.get(id)?.bytes || 0;
    responses.delete(id);
  }
  function trimBodies() {
    while (retainedBytes > maxBodyBytes || responses.size > 48) {
      const id = responses.keys().next().value;
      dropBody(id);
      const entry = entries.get(id);
      if (entry) {
        entry.hasBody = false;
        entry.bodyReason = "Captured body evicted from the memory cache.";
        record(entry);
      }
    }
  }
  const maxReaders = 6;
  const readers = new Set();
  const waiters = new Set();
  let timer, nativeFetch = window.fetch;
  let enabled = false;
  let sequence = 0;
  let generation = 0;

  function record(entry) {
    if (!enabled || entry.generation !== generation) return;
    entries.set(entry.id, entry);
    updates.set(entry.id, entry);
    if (entry.reqBody && !payloads.has(entry.id)) {
      payloads.set(entry.id, entry);
      if (payloads.size > 48) {
        const [id, old] = payloads.entries().next().value;
        payloads.delete(id);
        old.reqBody = null;
        old.requestBodyReason = "Captured payload evicted from the request cache.";
        updates.set(id, old);
      }
    }
    if (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      entries.delete(oldest);
      dropBody(oldest);
      payloads.delete(oldest);
      updates.delete(oldest);
      evicted.add(oldest);
    }
    if (timer == null) timer = setTimeout(deliver, 90);
  }

  function snapshotEntry({ generation, matched, epoch, ...entry }) { return entry; }
  function deliver() {
    timer = null;
    const batch = [...updates.values()].map(snapshotEntry);
    const removed = [...evicted];
    updates.clear();
    evicted.clear();
    if (batch.length || removed.length) notify({ action: "netBatch", entries: batch, removed });
  }

  function start(url, method, type, started, data = {}, realm = window) {
    const target = new URL(url, realm.document.baseURI);
    if (!["http:", "https:", "ws:", "wss:"].includes(target.protocol)) return null;
    const t0 = realm.performance.timeOrigin + started;
    const entry = {
      id: `${performance.timeOrigin}:${++sequence}`, generation, url: target.href,
      method, type, t0, epoch: realm.performance.timeOrigin, size: null, status: null, pending: true,
      originUrl: realm.location.href, thirdParty: target.origin !== realm.location.origin,
      source: ({ fetch: "Fetch", xhr: "XMLHttpRequest", ws: "WebSocket", sse: "EventSource", beacon: "sendBeacon", form: "Form submit event" })[type], ...data,
    };
    if (["xhr", "fetch", "beacon"].includes(type)) remember(entry, target.href);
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

  function headerInput(value, realm) {
    if (value instanceof realm.Headers) return headerList(value);
    if (Array.isArray(value)) {
      const pairs = Object.getOwnPropertyDescriptors(value);
      const rows = [];
      for (let i = 0; i < Math.min(value.length, 100); i++) {
        const pair = pairs[i]?.value;
        if (!Array.isArray(pair) || pair.length !== 2) return null;
        const name = dataProperty(pair, "0"), text = dataProperty(pair, "1");
        if (typeof name !== "string" || typeof text !== "string") return null;
        rows.push([name, text]);
      }
      return headerList(new realm.Headers(rows));
    }
    if (!value || Object.getPrototypeOf(value) !== realm.Object.prototype && Object.getPrototypeOf(value) !== null) return null;
    const entries = Object.entries(Object.getOwnPropertyDescriptors(value));
    if (entries.some(([, descriptor]) => descriptor.enumerable && typeof descriptor.value !== "string")) return null;
    return headerList(new Headers(Object.fromEntries(entries.filter(([, descriptor]) => descriptor.enumerable)
      .map(([name, descriptor]) => [name, descriptor.value]))));
  }

  function requestBody(body, realm) {
    if (body instanceof realm.FormData) {
      const data = Object.create(null);
      // Budget the actual serialized preview, including escaping and field delimiters.
      let length = JSON.stringify({ kind: "form", data, truncated: false }).length;
      let truncated = false;
      let fields = 0;
      for (const [name, value] of realm.FormData.prototype.entries.call(body)) {
        if (++fields > 256 || name.length > bodyLimit - length) { truncated = true; break; }
        const isText = typeof value === "string";
        const raw = isText ? value : value.name;
        const prefix = raw.slice(0, 4096);
        const text = isText ? prefix : "[file: " + prefix + "]";
        const existing = data[name];
        const overhead = existing ? 1 : JSON.stringify(name).length + 3 + (fields > 1 ? 1 : 0);
        const remaining = bodyLimit - length - overhead;
        if (remaining < 2) { truncated = true; break; }
        let end = text.length;
        let size = JSON.stringify(text).length;
        if (size > remaining) {
          let low = 0, high = end;
          while (low < high) {
            const middle = Math.ceil((low + high) / 2);
            if (JSON.stringify(text.slice(0, middle)).length <= remaining) low = middle;
            else high = middle - 1;
          }
          end = low;
          size = JSON.stringify(text.slice(0, end)).length;
        }
        (data[name] ||= []).push(text.slice(0, end));
        length += overhead + size;
        truncated ||= raw.length > prefix.length || end < text.length;
        if (end < text.length) break;
      }
      return { kind: "form", data, truncated };
    }
    if (realm.ArrayBuffer?.isView(body) || realm.ArrayBuffer && body instanceof realm.ArrayBuffer ||
        realm.Blob && body instanceof realm.Blob) {
      return { kind: "binary", data: "Binary payload · " + (body.byteLength ?? body.size) + " bytes" };
    }
    if (body instanceof realm.URLSearchParams) {
      let data = "";
      for (const [name, value] of realm.URLSearchParams.prototype.entries.call(body)) {
        const remaining = bodyLimit - data.length;
        // Serialize only enough of this pair to know the retained prefix.
        const pair = (data ? "&" : "") + new realm.URLSearchParams([[name.slice(0, remaining + 1), value.slice(0, remaining + 1)]]);
        if (pair.length > remaining) return { kind: "raw", data: data + pair.slice(0, remaining), truncated: true };
        data += pair;
      }
      return { kind: "raw", data, truncated: false };
    }
    if (typeof body === "string") {
      return { kind: "raw", data: body.slice(0, bodyLimit), truncated: body.length > bodyLimit };
    }
    return null;
  }

  async function readBody(stream, onTimeout) {
    const reader = stream.getReader();
    let stopped = false;
    const stop = () => {
      stopped = true;
      clearTimeout(timeout);
      readers.delete(stop);
      // The clone's cancellation promise can wait for the application's branch.
      // Free our slot immediately, without awaiting or touching that branch.
      void reader.cancel().catch(() => {});
    };
    const timeout = setTimeout(() => {
      stop();
      onTimeout?.();
    }, 10000);
    readers.add(stop);
    try {
      const decoder = new TextDecoder();
      let length = 0;
      let body = "";
      while (!stopped) {
        const { done, value } = await reader.read();
        if (stopped) return null;
        if (done) return { body: body + decoder.decode(), truncated: false };
        const remaining = bodyLimit - length;
        body += decoder.decode(value.subarray(0, remaining), { stream: true });
        if (value.length > remaining) return { body, truncated: true };
        length += value.length;
      }
      return null;
    } finally {
      if (!stopped) stop();
      reader.releaseLock();
    }
  }

  function stopReaders() {
    for (const stop of readers) stop();
  }

  function saveBody(entry, body, truncated) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    dropBody(entry.id);
    const bytes = body.length * 2;
    retainedBytes += bytes;
    responses.set(entry.id, { body, bytes, mime: entry.mime, truncated, note: truncated ? "Body preview truncated at the capture limit." : "" });
    entry.hasBody = true;
    record(entry);
    trimBodies();
  }

  function captureTextResponse(entry, response) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    if (!response.body) {
      if (!entry.opaque) { entry.bodyReason = "Response has no body."; record(entry); }
      return;
    }
    // Avoid teeing event streams, unknown live streams, and too many concurrent bodies.
    if (!/^(text\/(?!event-stream)|application\/(?:[^;]+\+)?(?:json|xml)\b|application\/(?:java|ecma)script\b)/i.test(entry.mime || "")) {
      entry.bodyReason = entry.opaque ? "Opaque response restricted by the browser." :
        "Binary, event-stream, or unknown media type. The original stream was left untouched.";
      record(entry);
      return;
    }
    if (readers.size >= maxReaders) {
      entry.bodyReason = "Body capture was skipped during concurrent requests. Response metadata is available.";
      record(entry);
      return;
    }
    let stream;
    try { stream = response.clone().body; }
    catch { entry.bodyReason = "Response stream could not be cloned."; record(entry); return; }
    void readBody(stream, () => {
      if (entry.generation === generation && entries.has(entry.id)) {
        entry.bodyReason = "Body capture timed out. The application stream was left open.";
        record(entry);
      }
    }).then(result => {
      if (result) saveBody(entry, result.body, result.truncated);
    }).catch(() => { /* An unreadable body does not affect the page branch. */ });
  }

  function describeFetch(args, started, realm) {
    const [input, init] = args;
    const request = input instanceof realm.Request ? input : null;
    if (!request && typeof input !== "string" && !(input instanceof realm.URL)) return null;
    const optionsKnown = init == null || Object.getPrototypeOf(init) === null ||
      Object.getPrototypeOf(init) === realm.Object.prototype;
    const optionHeaders = dataProperty(init, "headers");
    const optionMethod = dataProperty(init, "method");
    const method = optionsKnown && (init == null || !("method" in init) || optionMethod !== undefined) ?
      optionMethod === undefined ? (request?.method || "GET") : typeof optionMethod === "string" ? normalizeMethod(optionMethod) : "" : "";
    const reqHeaders = optionHeaders !== undefined ? headerInput(optionHeaders, realm) :
      request && (init == null || !("headers" in init)) ? headerList(request.headers) : null;
    const body = dataProperty(init, "body");
    const bodyKnown = optionsKnown && !request?.body && (init == null || !("body" in init) || Object.getOwnPropertyDescriptor(init, "body") && "value" in Object.getOwnPropertyDescriptor(init, "body")) && body == null;
    return start(request?.url ?? input, method, "fetch", started, {
      reqHeaders, reqBody: requestBody(body, realm), bodyKnown,
      requestBodyReason: request?.body && body == null ? "Request stream left untouched." : null,
    }, realm);
  }
  function normalizeMethod(method) {
    const upper = method.toUpperCase();
    return /^(DELETE|GET|HEAD|OPTIONS|POST|PUT)$/.test(upper) ? upper : method;
  }

  function installFetch(realm, hooks) {
    const original = hooks.wrap(realm, "fetch", fetch => function (...args) {
      if (!enabled) return Reflect.apply(fetch, this, args);
      const started = realm.performance.now();
      const promise = Reflect.apply(fetch, this, args);
      let entry;
      try { entry = describeFetch(args, started, realm); } catch { /* Page fetch is authoritative. */ }
      if (!entry) return promise;
      // Forward the original rejection to the returned promise, preserving normal
      // unhandledrejection behavior for callers that do not attach a handler.
      return promise.then(response => {
        try {
          const finalUrl = response.url || null;
          if (finalUrl && finalUrl !== entry.url) remember(entry, finalUrl);
          const ready = realm.performance.timeOrigin + realm.performance.now();
          finish(entry, {
            status: response.status || null, statusText: response.statusText,
            tHeaders: entry.tHeaders ?? ready, observedHeaders: ready,
            resHeaders: response.type === "opaque" || response.type === "opaqueredirect" ? null : headerList(response.headers),
            mime: response.headers.get("content-type"), finalUrl, redirected: response.redirected, opaque: /^opaque/.test(response.type),
          });
          captureTextResponse(entry, response);
        } catch { /* Diagnostics must never change fulfillment. */ }
        return response;
      }, error => {
        try { finish(entry, { error: error?.name === "AbortError" ? "Aborted" : "Fetch failed" }); } catch {}
        throw error;
      });
    });
    if (original && realm === window) nativeFetch = original;
  }

  function installXHR(realm, hooks, signal) {
    const xhr = realm.XMLHttpRequest?.prototype;
    if (!xhr) return;
    hooks.wrap(xhr, "open", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      const [method, url] = args;
      if (enabled && typeof method === "string" && (typeof url === "string" || url instanceof realm.URL)) {
        try { requests.set(this, { method: normalizeMethod(method), url: new URL(url, realm.document.baseURI).href, reqHeaders: new Map() }); } catch {}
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
      try { entry = start(request.url, request.method, "xhr", realm.performance.now(), {
        reqHeaders: headerList(request.reqHeaders), reqBody: /^(GET|HEAD)$/.test(request.method) ? null : requestBody(args[0], realm), bodyKnown: args[0] == null || /^(GET|HEAD)$/.test(request.method),
      }, realm); } catch { /* Preserve send even with unusual payloads. */ }
      if (!entry) return Reflect.apply(original, this, args);
      const control = new AbortController();
      waiters.add(control);
      const detach = () => { waiters.delete(control); signal.removeEventListener("abort", detach); control.abort(); };
      signal.addEventListener("abort", detach, { once: true });
      let failure;
      try {
        this.addEventListener("readystatechange", () => {
          if (this.readyState === 2 && entry.tHeaders == null) {
            entry.tHeaders = realm.performance.timeOrigin + realm.performance.now();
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
              tEnd: entry.tEnd ?? realm.performance.timeOrigin + realm.performance.now(), error: failure,
              observation: "XHR loadend",
            });
            if (this.responseType === "json" && this.response === null) {
              entry.bodyReason = "XHR returned null; the browser does not distinguish JSON null from a failed parse here.";
              record(entry);
              return;
            }
            if (["arraybuffer", "blob"].includes(this.responseType) && this.response) {
              entry.bodyReason = "Binary XHR response (" + (this.response.byteLength ?? this.response.size) + " bytes).";
              record(entry);
            }
            const text = this.responseType === "json" ? JSON.stringify(this.response) :
              !this.responseType || this.responseType === "text" ? this.responseText : null;
            if (typeof text === "string") saveBody(entry, text.slice(0, bodyLimit), text.length > bodyLimit);
            else if (this.responseType === "document") {
              entry.bodyReason = "XHR exposed a parsed document, not the original response bytes.";
              record(entry);
            }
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

  function message(entry, direction, value) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    const frames = entry.frames ||= [];
    const text = typeof value === "string";
    frames.push({ direction, at: Date.now(), text: text ? value.slice(0, 512) : null,
      truncated: text && value.length > 512, bytes: text ? null : value?.size ?? value?.byteLength ?? null });
    if (frames.length > 16) frames.shift();
    entry.frameCount = (entry.frameCount || 0) + 1;
    record(entry);
  }

  function installChannels(realm, hooks, signal) {
    const sockets = new WeakMap();
    const channels = new Set();
    signal.addEventListener("abort", () => {
      for (const control of channels) control.abort();
      channels.clear();
    }, { once: true });
    for (const [name, type] of [["WebSocket", "ws"], ["EventSource", "sse"]]) {
      hooks.wrap(realm, name, original => new Proxy(original, {
        construct(target, args, newTarget) {
          const channel = Reflect.construct(target, args, newTarget);
          if (!enabled) return channel;
          try {
            const entry = start(channel.url, type === "sse" ? "GET" : "", type, realm.performance.now(), {}, realm);
            if (!entry) return channel;
            const control = new AbortController();
            const detach = () => { control.abort(); channels.delete(control); };
            if (channels.size >= 64) channels.values().next().value.stop();
            control.stop = detach;
            channels.add(control);
            sockets.set(channel, { entry, detach, signal: control.signal });
            const options = { signal: control.signal };
            channel.addEventListener("open", () => finish(entry, { observedState: "Open",
              protocol: type === "ws" ? channel.protocol || null : null }), options);
            channel.addEventListener("message", event => message(entry, "Incoming", event.data), options);
            channel.addEventListener("error", () => finish(entry, {
              observedState: type === "sse" && channel.readyState === 0 ? "Reconnecting" : "Connection error",
            }), options);
            if (type === "ws") channel.addEventListener("close", event => {
              finish(entry, { observedState: "Closed", closeCode: event.code });
              detach();
            }, { once: true, signal: control.signal });
          } catch {}
          return channel;
        },
      }));
    }
    if (realm.WebSocket?.prototype) hooks.wrap(realm.WebSocket.prototype, "send", original => function (...args) {
      const wasOpen = sockets.has(this) && this.readyState === 1;
      const result = Reflect.apply(original, this, args);
      try { if (wasOpen && !sockets.get(this).signal.aborted) message(sockets.get(this).entry, "Outgoing", args[0]); } catch {}
      return result;
    });
    if (realm.EventSource?.prototype) hooks.wrap(realm.EventSource.prototype, "close", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      try { const state = sockets.get(this); if (state) { finish(state.entry, { observedState: "Closed" }); state.detach(); } } catch {}
      return result;
    });
  }

  function installPageSends(realm, hooks, signal) {
    const proto = realm.Navigator?.prototype;
    if (proto) hooks.wrap(proto, "sendBeacon", original => function (...args) {
      const started = realm.performance.now();
      const result = Reflect.apply(original, this, args);
      try {
        if (typeof args[0] === "string" || args[0] instanceof realm.URL) {
          const entry = start(args[0], "POST", "beacon", started, {
            reqBody: requestBody(args[1], realm), bodyKnown: args[1] == null,
          }, realm);
          if (entry) finish(entry, { observedState: result ? "Queued by browser" : "Browser did not queue beacon" });
        }
      } catch {}
      return result;
    });
    function observeForm(form, submitter, state) {
      let method = (submitter?.getAttribute("formmethod") || form.method).toUpperCase();
      if (method === "DIALOG") return;
      if (!["POST", "GET"].includes(method)) method = "GET";
      const url = submitter?.hasAttribute("formaction") ? submitter.formAction : form.action;
      const entry = start(url, method, "form", realm.performance.now(), { requestBodyReason:
        "Form intent only; the final submitted fields and URL are not exposed without rebuilding the submission.",
      }, realm);
      if (entry) finish(entry, { observedState: state });
    }
    hooks.wrap(realm.HTMLFormElement.prototype, "submit", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      try { observeForm(this, null, "Native submit() called"); } catch {}
      return result;
    });
    realm.document.addEventListener("submit", event => {
      const form = event.target;
      if (!(form instanceof realm.HTMLFormElement)) return;
      queueMicrotask(() => {
        try {
          if (signal.aborted) return;
          observeForm(form, event.submitter, event.defaultPrevented ? "Submission canceled" : "Submission event observed");
        } catch {}
      });
    }, { capture: true, signal });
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

  function resource(item, realm) {
    if (!enabled || !/^https?:/.test(item.name) || item.entryType === "navigation" && !item.responseEnd) return;
    const url = new URL(item.name);
    const type = typeOf(item, url);
    const epoch = realm.performance.timeOrigin;
    const t0 = epoch + item.startTime;
    if (observed.has(item)) return;
    observed.add(item);
    const id = `timing:${epoch}:${++sequence}`;
    const timingAccess = item.entryType === "navigation" || item.responseStart > 0 || item.transferSize > 0;
    const measures = {
      tSend: item.requestStart > 0 ? epoch + item.requestStart : null,
      tHeaders: item.responseStart > 0 ? epoch + item.responseStart : null,
      tEnd: item.responseEnd > 0 ? epoch + item.responseEnd : null,
      dur: Number.isFinite(item.duration) && item.duration >= 0 ? Math.round(item.duration * 10) / 10 : null,
      status: item.responseStatus > 0 ? item.responseStatus : null,
      size: timingAccess || item.deliveryType === "cache" ? item.transferSize ?? null : null,
      encodedSize: timingAccess ? item.encodedBodySize ?? null : null,
      decodedSize: timingAccess ? item.decodedBodySize ?? null : null,
      mime: item.contentType || null,
      protocol: item.nextHopProtocol || null, fromCache: item.deliveryType === "cache",
      timingSource: "Resource Timing", serviceWorker: item.workerStart > 0,
    };
    const recent = (matches.get(url.href) || []).filter(candidate => !candidate.matched && candidate.epoch === epoch &&
      candidate.generation === generation && candidate.type === type && entries.has(candidate.id));
    const nearest = recent.reduce((best, candidate) =>
      !best || Math.abs(candidate.t0 - t0) < Math.abs(best.t0 - t0) ? candidate : best, null);
    if (nearest && Math.abs(nearest.t0 - t0) < 35) {
      nearest.matched = true;
      for (const [key, value] of Object.entries(measures)) if (value != null && (key !== "status" || nearest.status == null)) nearest[key] = value;
      record(nearest);
      return;
    }
    record({ id, generation, url: url.href, method: "", type, t0, ...measures, pending: false,
      originUrl: realm.location.href, thirdParty: url.origin !== realm.location.origin,
      source: item.startTime < captureStartedAt && realm === window ? "Historical Resource Timing" : "Resource Timing",
      bodyReason: "Resource Timing exposes metadata only; no original response body." });
  }

  function attachRealm(realm, doc, frame) {
    const hooks = createMethodHooks();
    const control = new AbortController();
    const collect = item => { try { resource(item, realm); } catch {} };
    const scan = () => {
      for (const type of ["navigation", "resource"]) realm.performance.getEntriesByType(type).forEach(collect);
    };
    let observer, treeObserver;
    realms.set(doc, { frame, stop() { control.abort(); hooks.restore(); observer?.disconnect(); treeObserver?.disconnect(); } });
    installFetch(realm, hooks);
    installXHR(realm, hooks, control.signal);
    installChannels(realm, hooks, control.signal);
    installPageSends(realm, hooks, control.signal);
    scan();
    realm.addEventListener("load", scan, { once: true, signal: control.signal });
    doc.addEventListener("load", event => {
      if (event.target?.localName === "iframe") scheduleFrameScan();
    }, { capture: true, signal: control.signal });
    try {
      observer = new realm.PerformanceObserver(list => list.getEntries().forEach(collect));
      observer.observe({ type: "resource", buffered: true });
    } catch {}
    treeObserver = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
        node.nodeType === 1 && (node.localName === "iframe" || node.querySelector("iframe"))))) scheduleFrameScan();
    });
    treeObserver.observe(doc, { childList: true, subtree: true });
  }

  function scanFrames(doc = document) {
    for (const frame of doc.querySelectorAll("iframe")) {
      try {
        const child = frame.contentDocument;
        if (!child || !frame.contentWindow) continue;
        if (!realms.has(child)) attachRealm(frame.contentWindow, child, frame);
        scanFrames(child);
      } catch { /* Cross-origin and sandboxed frames are deliberately inaccessible. */ }
    }
  }
  function scheduleFrameScan() {
    if (frameScanTimer != null || !enabled) return;
    frameScanTimer = setTimeout(() => {
      frameScanTimer = null;
      for (const [doc, state] of realms) {
        if (state.frame && (!state.frame.isConnected || state.frame.contentDocument !== doc)) {
          state.stop(); realms.delete(doc);
        }
      }
      scanFrames();
    }, 100);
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
    readBody,
    setBodyBudget(mib) {
      if (![1, 2, 4].includes(mib)) return;
      maxBodyBytes = mib * 1024 * 1024;
      trimBodies();
    },
    clear() {
      generation++;
      stopReaders();
      clearTimeout(timer);
      timer = null;
      entries.clear(); responses.clear(); payloads.clear(); retainedBytes = 0;
      updates.clear(); evicted.clear(); matches.clear();
    },
    setEnabled(value) {
      if (enabled === value) return;
      enabled = value;
      if (value) {
        attachRealm(window, document);
        scanFrames();
      } else {
        for (const state of realms.values()) state.stop();
        realms.clear();
        clearTimeout(frameScanTimer);
        frameScanTimer = null;
        for (const control of waiters) control.abort();
        waiters.clear();
        stopReaders();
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

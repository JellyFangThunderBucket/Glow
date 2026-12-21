/* Header and body access is limited to what the page's Fetch / XHR APIs expose. */
function startNetworkCapture() {
  const entries = new Map();
  const responses = new Map();
  const maxEntries = 1000;
  const maxBodies = 24;
  const bodyLimit = 128 * 1024;
  const nativeFetch = window.fetch;
  const observed = new Set();
  const scriptRequests = new Map();
  const updates = new Map();
  let timer;
  let sequence = 0;
  let enabled = true;

  function record(entry) {
    if (!enabled) return;
    entries.set(entry.id, entry);
    updates.set(entry.id, entry);
    if (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      entries.delete(oldest);
      responses.delete(oldest);
    }
    if (!timer) timer = setTimeout(() => {
      notify({ action: "netBatch", entries: [...updates.values()].map(entry => ({ ...entry })) });
      updates.clear();
      timer = null;
    }, 120);
  }

  function start(url, method, type, data = {}) {
    const target = new URL(url, location.href);
    if (!["http:", "https:", "ws:", "wss:"].includes(target.protocol)) return null;
    const t0 = Date.now();
    const entry = {
      id: `${performance.timeOrigin}:${++sequence}`,
      url: target.href, method, type, t0, tSend: t0, size: -1, pending: true,
      originUrl: location.href, thirdParty: target.host !== location.host, ...data,
    };
    if (type === "xhr") {
      if (scriptRequests.size >= maxEntries) scriptRequests.delete(scriptRequests.keys().next().value);
      const recent = scriptRequests.get(entry.url) || [];
      scriptRequests.set(entry.url, [...recent.slice(-19), t0]);
    }
    record(entry);
    return entry;
  }

  function finish(entry, details = {}) {
    const tEnd = Date.now();
    Object.assign(entry, { pending: false, tEnd, dur: tEnd - entry.t0 }, details);
    record(entry);
  }

  function headerList(headers) {
    return Array.from(headers || [], ([name, value]) => ({ name, value }));
  }

  function requestBody(body) {
    if (body instanceof FormData) {
      const data = Object.create(null);
      for (const [name, value] of body) {
        (data[name] ||= []).push(typeof value === "string" ? value.slice(0, 4096) : "[file: " + value.name + "]");
      }
      return { kind: "form", data };
    }
    if (body instanceof URLSearchParams) body = body.toString();
    if (typeof body === "string") {
      return { kind: "raw", data: body.slice(0, bodyLimit), truncated: body.length > bodyLimit };
    }
    return null;
  }

  function textType(mime) { return /^(text\/|application\/(?:[^;]+\+)?(?:json|xml)\b|application\/javascript\b)/i.test(mime); }
  function saveBody(entry, body, truncated) {
    if (!enabled || !entries.has(entry.id)) return;
    if (responses.size >= maxBodies) {
      const oldest = responses.keys().next().value;
      responses.delete(oldest);
      const previous = entries.get(oldest);
      if (previous) { previous.hasBody = false; record(previous); }
    }
    responses.set(entry.id, { body, mime: entry.mime, note: truncated ? "Capture limited to the first 128 KB." : "" });
    entry.hasBody = true;
    record(entry);
  }

  async function readFetch(entry, response) {
    if (!textType(entry.mime) || !response.body) return;
    const reader = response.clone().body.getReader();
    const decoder = new TextDecoder();
    let length = 0;
    let text = "";
    while (length < bodyLimit) {
      const { done, value } = await reader.read();
      if (done) { saveBody(entry, text + decoder.decode(), false); return; }
      text += decoder.decode(value.subarray(0, bodyLimit - length), { stream: true });
      length += value.length;
    }
    void reader.cancel().catch(() => {});
    saveBody(entry, text + decoder.decode(), true);
  }

  function inspectFetch(args, promise) {
    const [input, init] = args;
    const request = input instanceof Request ? input : null;
    const headers = headerList(new Headers(init?.headers ?? request?.headers));
    const entry = start(request ? request.url : input, String(init?.method ?? request?.method ?? "GET").toUpperCase(), "xhr", {
      reqHeaders: headers, reqBody: requestBody(init?.body),
    });
    if (!entry) return;
    promise.then(response => {
      const tHeaders = Date.now();
      finish(entry, {
        status: response.status, statusText: response.statusText, tHeaders,
        resHeaders: headerList(response.headers), mime: response.headers.get("content-type") || "",
      });
      if (enabled) void readFetch(entry, response).catch(() => {});
    }, () => finish(entry, { error: "Fetch failed" })).catch(() => {});
  }

  window.fetch = function (...args) {
    const promise = nativeFetch.apply(this, args);
    if (enabled) { try { inspectFetch(args, promise); } catch { /* Leave page fetch unchanged. */ } }
    return promise;
  };

  const xhr = XMLHttpRequest.prototype;
  const nativeOpen = xhr.open, nativeSend = xhr.send, nativeHeader = xhr.setRequestHeader;
  const requests = new WeakMap();
  xhr.open = function (method, url, ...rest) {
    const result = nativeOpen.call(this, method, url, ...rest);
    if (enabled && typeof method === "string" && (typeof url === "string" || url instanceof URL)) {
      requests.set(this, { method: method.toUpperCase(), url, reqHeaders: [] });
    } else requests.delete(this);
    return result;
  };
  xhr.setRequestHeader = function (name, value) {
    const result = nativeHeader.call(this, name, value);
    const request = requests.get(this);
    if (enabled && request && typeof name === "string" && typeof value === "string") request.reqHeaders.push({ name, value });
    return result;
  };
  xhr.send = function (...args) {
    const request = requests.get(this);
    let entry;
    let completed;
    if (enabled && request) {
      try {
        entry = start(request.url, request.method, "xhr", { reqHeaders: request.reqHeaders.slice(), reqBody: requestBody(args[0]) });
        if (entry) {
          completed = () => {
            const resHeaders = this.getAllResponseHeaders().trim().split(/\r?\n/).filter(Boolean).map(line => {
              const at = line.indexOf(":");
              return { name: line.slice(0, at), value: line.slice(at + 1).trim() };
            });
            finish(entry, {
              status: this.status, statusText: this.statusText, resHeaders,
              mime: this.getResponseHeader("content-type") || "", error: this.status ? "" : "XHR failed or was cancelled",
            });
            try {
              const body = this.responseType === "json" ? JSON.stringify(this.response) : this.responseText;
              if (typeof body === "string") saveBody(entry, body.slice(0, bodyLimit), body.length > bodyLimit);
            } catch { /* WebKit withholds non-text or opaque bodies. */ }
          };
          this.addEventListener("loadend", completed, { once: true });
        }
      } catch { /* A diagnostics failure must not prevent the request. */ }
    }
    try { return nativeSend.apply(this, args); }
    catch (error) {
      if (completed) this.removeEventListener("loadend", completed);
      if (entry) finish(entry, { error: "XHR send failed" });
      throw error;
    }
  };

  if (typeof WebSocket === "function") {
    window.WebSocket = new Proxy(WebSocket, {
      construct(target, args, newTarget) {
        const socket = Reflect.construct(target, args, newTarget);
        if (enabled) {
          try {
            const entry = start(socket.url, "GET", "ws");
            if (!entry) return socket;
            socket.addEventListener("open", () => finish(entry), { once: true });
            socket.addEventListener("error", () => finish(entry, { error: "WebSocket failed" }), { once: true });
            socket.addEventListener("close", () => { if (entry.pending) finish(entry); }, { once: true });
          } catch { /* Preserve WebSocket construction semantics. */ }
        }
        return socket;
      },
    });
  }

  function resource(item) {
    if (!enabled || !/^https?:/.test(item.name)) return;
    const t0 = Math.round(performance.timeOrigin + item.startTime);
    if (["fetch", "xmlhttprequest"].includes(item.initiatorType)) {
      const recent = scriptRequests.get(item.name);
      if (recent?.some(time => Math.abs(time - t0) < 50)) return;
    }
    const id = `timing:${item.startTime}:${item.name}`;
    if (observed.has(id)) return;
    if (observed.size >= 2000) observed.delete(observed.values().next().value);
    observed.add(id);
    const types = { script: "script", link: "css", css: "other", img: "img", image: "img", audio: "media", video: "media", fetch: "xhr", xmlhttprequest: "xhr", beacon: "ping" };
    record({
      id, url: item.name, method: item.entryType === "navigation" ? "GET" : "",
      type: item.entryType === "navigation" ? "doc" : types[item.initiatorType] || "other",
      t0, tSend: item.requestStart ? performance.timeOrigin + item.requestStart : 0,
      tHeaders: item.responseStart ? performance.timeOrigin + item.responseStart : 0,
      tEnd: performance.timeOrigin + item.responseEnd, dur: Math.round(item.duration),
      status: item.responseStatus || 0, size: item.transferSize || -1,
      originUrl: location.href, thirdParty: new URL(item.name).origin !== location.origin,
    });
  }

  const previous = readSession(preservedNetworkKey, []);
  if (Array.isArray(previous)) {
    for (const entry of previous.slice(-250)) if (entry && typeof entry.url === "string") entries.set(entry.id, entry);
  }
  for (const item of performance.getEntriesByType("resource")) resource(item);
  for (const item of performance.getEntriesByType("navigation")) if (item.responseEnd > 0) resource(item);
  if (document.readyState !== "complete") {
    addEventListener("load", () => {
      for (const item of performance.getEntriesByType("navigation")) if (item.responseEnd > 0) resource(item);
    }, { once: true });
  }
  try {
    new PerformanceObserver(list => list.getEntries().forEach(resource)).observe({ type: "resource", buffered: true });
  } catch { /* A timing observer may be unavailable in a restricted document. */ }

  modules.network = {
    snapshot: () => [...entries.values()].map(entry => ({ ...entry })),
    preservable: () => [...entries.values()].slice(-250).map(({ reqHeaders, resHeaders, reqBody, hasBody, url, originUrl, ...entry }) => ({
      ...entry, url: url.split(/[?#]/)[0], originUrl: (originUrl || "").split(/[?#]/)[0],
    })),
    body: id => responses.get(id),
    clear() { entries.clear(); responses.clear(); updates.clear(); },
    setEnabled(value) { enabled = value; },
    fetch: nativeFetch.bind(window),
  };
}

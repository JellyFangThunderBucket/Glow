/* Runs in the inspected page. This runtime has no extension APIs or native bridge. */
const modules = Object.create(null);
const sessionKey = "glow:activation";
const preferencesKey = "glow:preferences";
const preservedLogsKey = "glow:preserved-console";
const preservedNetworkKey = "glow:preserved-network";
const memory = new Map();
let panelReady = false;
let activating = false;
let mountingPanel = false;
let launchVisibility = "open";
let closed = false;
let hooksEnabled = false;

function isAuditKey(key) {
  return key === "plugin:pharos:pending" || key.startsWith("plugin:pharos:last:");
}

function readSession(key, fallback) {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeSession(key, value) {
  try {
    if (value == null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* Pages can disable web storage or exhaust its quota. */ }
}

// A third-party replacement installed after Glow stays in place on close.
function createMethodHooks() {
  const cleanups = [];
  return {
    wrap(target, key, makeWrapper) {
      try {
        const prior = Object.getOwnPropertyDescriptor(target, key);
        const original = target[key];
        if (typeof original !== "function" || (prior && !("value" in prior))) return;
        const wrapped = makeWrapper(original);
        Object.defineProperty(target, key, prior ? { ...prior, value: wrapped } :
          { writable: true, configurable: true, value: wrapped });
        cleanups.push(() => {
          if (Object.getOwnPropertyDescriptor(target, key)?.value !== wrapped) return;
          if (prior) Object.defineProperty(target, key, prior);
          else delete target[key];
        });
        return original;
      } catch { /* A page can freeze its APIs. */ }
    },
    restore() {
      for (const dispose of cleanups.splice(0).reverse()) {
        try { dispose(); } catch { /* Preserve a page-owned replacement. */ }
      }
    },
  };
}

function installStyle(root, css) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

const settings = {
  async get(keys) {
    const result = {};
    for (const key of [].concat(keys)) {
      if (key === "mdtSettings") result[key] = { ...readSession(preferencesKey, {}), watches: memory.get("watches") || [] };
      else if (isAuditKey(key)) result[key] = readSession("glow:" + key, null);
      else if (memory.has(key)) result[key] = memory.get(key);
    }
    return result;
  },
  async set(values) {
    for (const [key, value] of Object.entries(values)) {
      if (key === "mdtSettings") {
        // Watch expressions can contain private data. Persist only visual preferences here.
        const { watches, ...preferences } = value;
        memory.set("watches", watches);
        writeSession(preferencesKey, preferences);
      } else if (isAuditKey(key)) writeSession("glow:" + key, value);
      else memory.set(key, value);
    }
  },
  async remove(key) { memory.delete(key); },
};

// In-process transport. Page objects stay local and never cross a message bridge.
function createLocalTransport(request) {
  const handlers = new Set();
  const report = console.warn.bind(console);
  return Object.freeze({
    request,
    subscribe(handler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
    publish(message) {
      for (const handler of handlers) {
        try { handler(message); }
        catch (error) { report("Glow event handling failed", error); }
      }
    },
  });
}

const transport = createLocalTransport(handleRuntimeRequest);
const notify = transport.publish;
const inspection = new Map();
const inspectionContext = Object.freeze({
  read(kind) { return inspection.get(kind) ?? null; },
  select(kind, value) {
    if (this.read(kind) === value) return;
    if (value == null) inspection.delete(kind);
    else inspection.set(kind, value);
    notify({ action: "inspectionChanged", kind, value });
  },
});

let preservedLogs = [];
let preserveLog = false;
let preserveNet = false;
let maskCredentials = false;
let capabilities;
const glowRuntime = {
  settings,
  listen: transport.subscribe,
  send: transport.request,
  context: inspectionContext,
  configure() { return capabilities ||= Object.freeze({ ...inspectionCapabilities(), distribution: glowDistribution }); },
};

async function handleRuntimeRequest(message) {
    const capture = modules.network;
    switch (message.action) {
      case "hello": {
        preservedLogs = readSession(preservedLogsKey, []);
        if (!Array.isArray(preservedLogs)) preservedLogs = [];
        return { logs: preservedLogs, net: capture?.snapshot() || [] };
      }
      case "panelStateChanged":
        closed = false;
        launchVisibility = message.visible ? "open" : "collapsed";
        writeSession(sessionKey, launchVisibility);
        return;
      case "closeDevTools":
        closed = true;
        stopCapture();
        writeSession(sessionKey, null);
        writeSession(preservedLogsKey, null);
        writeSession(preservedNetworkKey, null);
        preservedLogs = [];
        return;
      case "setMask":
        maskCredentials = message.enabled === true;
        if (maskCredentials) preservedLogs = preservedLogs.map(redactLog);
        return;
      case "setPreserve":
        if (typeof message.preserveLog === "boolean") {
          preserveLog = message.preserveLog;
          if (!preserveLog) { preservedLogs = []; writeSession(preservedLogsKey, null); }
        }
        if (typeof message.preserveNet === "boolean") {
          preserveNet = message.preserveNet;
          if (!preserveNet) writeSession(preservedNetworkKey, null);
        }
        return;
      case "logAppend":
        if (preserveLog) {
          const records = message.items.filter(item => !["input", "result"].includes(item.type));
          preservedLogs = preservedLogs.concat(maskCredentials ? records.map(redactLog) : records).slice(-250);
        }
        return;
      case "logClear":
        preservedLogs = [];
        writeSession(preservedLogsKey, null);
        return;
      case "clearNet":
        capture?.clear();
        writeSession(preservedNetworkKey, null);
        return;
      case "getBody": return capture?.body(message.id);
      case "aiStatus": return { supported: false };
    }
}

function redactLog(item) {
  return { ...item, text: maskText(item.text), srcUrl: maskURL(item.srcUrl) };
}

let flushPreservedLogs;
let flushPanelSettings;
addEventListener("pagehide", () => {
  modules.__MDT_HOOKS__?.drain();
  flushPreservedLogs?.();
  flushPanelSettings?.();
  if (!readSession(sessionKey, null)) return;
  if (preserveLog) writeSession(preservedLogsKey, preservedLogs);
  if (preserveNet) writeSession(preservedNetworkKey, modules.network?.preservable());
});

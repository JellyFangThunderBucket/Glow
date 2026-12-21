/* Runs in the inspected page. This runtime has no extension APIs or native bridge. */
const modules = Object.create(null);
const sessionKey = "glow:activation";
const preferencesKey = "glow:preferences";
const preservedLogsKey = "glow:preserved-console";
const preservedNetworkKey = "glow:preserved-network";
const memory = new Map();
let panelReady = false;
let activating = false;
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

function installStyle(root, css) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

const settings = {
  async get(keys) {
    const result = {};
    for (const key of [].concat(keys)) {
      if (key === "mdtSettings") result[key] = readSession(preferencesKey, {});
      else if (isAuditKey(key)) result[key] = readSession("glow:" + key, null);
      else if (memory.has(key)) result[key] = memory.get(key);
    }
    return result;
  },
  async set(values) {
    for (const [key, value] of Object.entries(values)) {
      if (key === "mdtSettings") {
        // Watch expressions and snippets may contain private source or credentials.
        // Keep them in the document only. Only visual preferences persist here.
        const { watches, ...preferences } = value;
        memory.set("watches", watches);
        writeSession(preferencesKey, preferences);
      } else if (isAuditKey(key)) writeSession("glow:" + key, value);
      else memory.set(key, value);
    }
  },
  async remove(key) { memory.delete(key); },
};

const handlers = new Set();
function notify(message) {
  for (const handler of handlers) handler(message);
}

let preservedLogs = [];
let preserveLog = false;
let preserveNet = false;
const glowRuntime = {
  settings,
  listen(handler) { handlers.add(handler); },
  async send(message) {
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
        hooksEnabled = false;
        writeSession(sessionKey, null);
        writeSession(preservedLogsKey, null);
        writeSession(preservedNetworkKey, null);
        capture?.setEnabled(false);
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
          preservedLogs = preservedLogs.concat(records).slice(-250);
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
  },
};

addEventListener("pagehide", () => {
  if (!readSession(sessionKey, null)) return;
  if (preserveLog) writeSession(preservedLogsKey, preservedLogs);
  if (preserveNet) writeSession(preservedNetworkKey, modules.network?.preservable());
});

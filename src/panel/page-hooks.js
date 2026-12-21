/* Page-world diagnostic hooks adapted from MobiDevTools 4.5.2 (MIT). */
"use strict";

(function () {
  if (modules.__MDT_HOOKS__) return;

  const W = window;

  const H = modules.__MDT_HOOKS__ = {
    version: 4,
    supported: true,
    early: document.readyState === "loading",
    installedAt: Date.now(),
    buffer: [],
    subs: new Set(),
    listenerTracking: false,
    subscribe(fn) {
      this.subs.add(fn);
      const b = this.buffer; this.buffer = [];
      b.forEach((r) => { try { fn(r); } catch (e) {} });
      return () => this.subs.delete(fn);
    },
    listenersFor() { return null; },
    unwrap
  };
  function unwrap(value) { return value; }

  /* Records are delivered to the panel in batches, after the page's current
     task: the page never waits for MobiDevTools to render anything. */
  let queued = [], flushScheduled = false;
  function flush() {
    flushScheduled = false;
    const batch = queued; queued = [];
    batch.forEach((r) => H.subs.forEach((f) => { try { f(r); } catch (e) {} }));
  }
  function emit(rec) {
    if (!hooksEnabled) return;
    rec.ts = Date.now();
    if (H.subs.size) {
      queued.push(rec);
      if (queued.length > 20000) queued.splice(0, queued.length - 20000);
      if (!flushScheduled) { flushScheduled = true; setTimeout(flush, 0); }
      return;
    }
    H.buffer.push(rec);
    if (H.buffer.length > 3000) H.buffer.splice(0, H.buffer.length - 3000);
  }

  /* Page frames of the current stack (sandbox frames removed). */
  function callerStack() {
    let s = "";
    try { s = new Error().stack || ""; } catch (e) {}
    return cleanFrames(s);
  }
  function cleanFrames(s) {
    return String(s || "").split("\n").filter((l) => l && !/(?:moz|safari-web|chrome)-extension:\/\//.test(l)).join("\n");
  }
  /* The Error is created on the hot path (cheap); turning it into a string
     is deferred until the panel actually needs the location. */
  function lazyStack(rec, err) {
    Object.defineProperty(rec, "stack", {
      configurable: true, enumerable: true,
      get() { const s = cleanFrames(err.stack); Object.defineProperty(rec, "stack", { value: s, enumerable: true }); return s; }
    });
    return rec;
  }

  /* ── console ─────────────────────────────────────────────────────── */
  const pc = W.console;
  const counts = Object.create(null);
  const timers = Object.create(null);
  const label = (a) => (a === undefined ? "default" : String(a));

  function onConsole(method, args, err) {
    const stack = undefined;
    const E = (rec) => emit(lazyStack(rec, err));
    switch (method) {
      case "count": {
        const l = label(args[0]); counts[l] = (counts[l] || 0) + 1;
        return E({ kind: "console", level: "log", method, args: [l + ": " + counts[l]] });
      }
      case "countReset": { counts[label(args[0])] = 0; return; }
      case "time": {
        const l = label(args[0]);
        if (l in timers) return E({ kind: "console", level: "warn", method, args: ["Timer “" + l + "” already exists"] });
        timers[l] = performance.now(); return;
      }
      case "timeLog": case "timeEnd": {
        const l = label(args[0]);
        if (!(l in timers)) return E({ kind: "console", level: "warn", method, args: ["Timer “" + l + "” does not exist"] });
        const ms = performance.now() - timers[l];
        if (method === "timeEnd") delete timers[l];
        return E({ kind: "console", level: "log", method, args: [l + ": " + ms.toFixed(3) + " ms" + (method === "timeEnd" ? " - timer ended" : "")].concat(args.slice(1)) });
      }
      case "assert": {
        if (args[0]) return;
        return E({ kind: "console", level: "error", method, args: ["Assertion failed:"].concat(args.slice(1)) });
      }
      case "clear": return emit({ kind: "clear" });
      case "group": case "groupCollapsed":
        return E({ kind: "console", level: "log", method, group: method === "group" ? "start" : "startCollapsed", args: args.length ? args : ["console.group"] });
      case "groupEnd": return E({ kind: "console", level: "log", method, group: "end", args: [] });
      case "trace": return E({ kind: "console", level: "log", method, args: args.length ? args : ["console.trace()"], showStack: true });
      case "table": return E({ kind: "console", level: "log", method, table: true, args });
      case "dir": case "dirxml": return E({ kind: "console", level: "log", method, expand: true, args });
      case "debug": return E({ kind: "console", level: "debug", method, args });
      case "info": case "warn": case "error":
        return E({ kind: "console", level: method, method, args });
      default: return E({ kind: "console", level: "log", method, args });
    }
  }

  ["log", "info", "warn", "error", "debug", "trace", "dir", "dirxml", "table", "group", "groupCollapsed",
   "groupEnd", "assert", "count", "countReset", "time", "timeLog", "timeEnd", "clear"].forEach((m) => {
    let orig;
    try { orig = pc[m]; } catch (e) { return; }
    if (typeof orig !== "function") return;
    try {
      publish(function () {
        const raw = Array.prototype.slice.call(arguments);
        try { if (hooksEnabled) onConsole(m, raw, new Error()); } catch (e) {}
        // Spread (not .apply(arguments)): a sandbox `arguments` object cannot be
        // read by the page compartment and would throw "Permission denied".
        return orig.call(pc, ...raw);
      }, pc, { defineAs: m });
    } catch (e) {}
  });

  /* ── errors ──────────────────────────────────────────────────────── */
  window.addEventListener("error", (ev) => {
    const t = ev.target;
    if (t && t !== window && t.nodeType === 1) {
      const tag = (t.tagName || "").toLowerCase();
      if (/^(img|script|link|audio|video|iframe|source|embed|object|track|input)$/.test(tag)) {
        emit({ kind: "resource-error", tag, url: t.currentSrc || t.src || t.href || "" });
      }
      return;
    }
    const err = unwrap(ev.error);
    let stack = "";
    try { stack = (err && err.stack) || ""; } catch (e) {}
    emit({ kind: "error", message: ev.message || "Error", file: ev.filename || "", line: ev.lineno || 0, col: ev.colno || 0, error: err, stack });
  }, true);

  window.addEventListener("unhandledrejection", (ev) => {
    const r = unwrap(ev.reason);
    let msg = "", stack = "";
    try {
      if (r && typeof r === "object" && "message" in r) { msg = (r.name ? r.name + ": " : "") + r.message; stack = r.stack || ""; }
      else msg = String(r);
    } catch (e) { msg = "(unreadable reason)"; }
    emit({ kind: "rejection", message: msg, reason: r, stack });
  });

  document.addEventListener("securitypolicyviolation", (ev) => {
    emit({ kind: "csp", directive: ev.violatedDirective || ev.effectiveDirective || "", blocked: ev.blockedURI || "",
           file: ev.sourceFile || "", line: ev.lineNumber || 0, sample: ev.sample || "" });
  }, true);

  /* ── addEventListener tracking ───────────────────────────────────── */
  const REG = new WeakMap();      // target → Array<{type, listener, capture, once, passive, where, t}>
  let tracked = 0;
  try {
    const ETP = W.EventTarget.prototype;
    const origAdd = ETP.addEventListener, origRemove = ETP.removeEventListener;
    const capOf = (o) => (typeof o === "boolean" ? o : !!(o && o.capture));
    publish(function (type, listener, options, ...rest) {
      try {
        if (hooksEnabled && listener && (typeof listener === "function" || typeof listener === "object")) {
          let list = REG.get(this);
          if (!list) { list = []; REG.set(this, list); }
          const cap = capOf(options);
          if (!list.some((r) => r.type === type && r.listener === listener && r.capture === cap)) {
            let where = "";
            if (tracked < 20000) { where = callerStack().split("\n").slice(1).find(Boolean) || ""; }
            tracked++;
            list.push({ type: String(type), listener, capture: cap, once: !!(options && options.once),
                        passive: !!(options && options.passive), where, t: Date.now() });
          }
        }
      } catch (e) {}
      return arguments.length > 2 ? origAdd.call(this, type, listener, options, ...rest) : origAdd.call(this, type, listener);
    }, ETP, { defineAs: "addEventListener" });
    publish(function (type, listener, options, ...rest) {
      try {
        const list = REG.get(this);
        if (list) {
          const cap = capOf(options);
          const i = list.findIndex((r) => r.type === type && r.listener === listener && r.capture === cap);
          if (i >= 0) list.splice(i, 1);
        }
      } catch (e) {}
      return arguments.length > 2 ? origRemove.call(this, type, listener, options, ...rest) : origRemove.call(this, type, listener);
    }, ETP, { defineAs: "removeEventListener" });
    H.listenerTracking = true;
    H.listenersFor = (target) => {
      const list = REG.get(target);
      return list ? list.slice() : [];
    };
    H.removeListener = (target, rec) => {
      try { origRemove.call(target, rec.type, rec.listener, rec.capture); } catch (e) {}
      const list = REG.get(target);
      if (list) { const i = list.indexOf(rec); if (i >= 0) list.splice(i, 1); }
    };
  } catch (e) {}

  /* ── State managers: Redux DevTools protocol ─────────────────────────
     Redux, Redux Toolkit, Zustand (devtools middleware), NgRx store-devtools,
     Jotai, MobX-state-tree and others report their actions to whatever
     implements window.__REDUX_DEVTOOLS_EXTENSION__. MobiDevTools implements
     it (only on sites where the user opened MobiDevTools, and never over a
     real Redux DevTools extension) and keeps the last 500 actions per store
     with their states, so the State tab can show, diff and time-travel them.
     The page's reducers and stores keep working exactly as before. */
  const STORES = H.stores = [];
  H.storeVersion = 0;
  const MAX_ACTIONS = 500;
  function newStore(name, kind) {
    const s = { id: STORES.length + 1, name: String(name || document.title || "Store"), kind, actions: [], paused: false,
                current: -1, jump: null, dispatch: null, listeners: [] };
    STORES.push(s); H.storeVersion++;
    return s;
  }
  function record(s, action, state) {
    if (!hooksEnabled || s.paused) return;
    let a = unwrap(action);
    if (typeof a === "string") a = { type: a };
    let type = "(action)";
    try { type = a && a.type != null ? String(a.type) : type; } catch (e) {}
    s.actions.push({ type, action: a, state: unwrap(state), ts: Date.now() });
    if (s.actions.length > MAX_ACTIONS) s.actions.splice(1, s.actions.length - MAX_ACTIONS);   // keep @@INIT
    s.current = -1;
    H.storeVersion++;
  }
  const JUMP = "@@MDT/JUMP_TO_STATE";
  function makeEnhancer(opts) {
    opts = unwrap(opts) || {};
    let name = ""; try { name = opts.name || ""; } catch (e) {}
    return publish(function (createStoreX) {
      const createStore = unwrap(createStoreX);
      return publish(function (reducerX, preloaded, enhancerX) {
        const reducer = unwrap(reducerX);
        const s = newStore(name || (STORES.length ? "Redux store " + (STORES.length + 1) : "Redux store"), "redux");
        const wrapped = publish(function (state, action) {
          try { if (action && action.type === JUMP) return action.state; } catch (e) {}
          return reducer(state, action);
        }, W);
        const store = unwrap(arguments.length > 2 ? createStore(wrapped, preloaded, enhancerX) : arguments.length > 1 ? createStore(wrapped, preloaded) : createStore(wrapped));
        const origDispatch = store.dispatch;
        try { record(s, { type: "@@INIT" }, store.getState()); } catch (e) {}
        store.dispatch = publish(function (action) {
          const r = origDispatch.call(store, action);
          try { if (!(action && action.type === JUMP)) record(s, action, store.getState()); } catch (e) {}
          return r;
        }, W);
        s.jump = (i) => {
          const a = new W.Object(); a.type = JUMP; a.state = s.actions[i].state;
          origDispatch.call(store, a); s.current = i; H.storeVersion++;
        };
        s.dispatch = (action) => store.dispatch(action);
        s.getState = () => unwrap(store.getState());
        return store;
      }, W);
    }, W);
  }
  function connect(optsX) {
    const opts = unwrap(optsX) || {};
    let name = ""; try { name = opts.name || ""; } catch (e) {}
    const s = newStore(name || "Store " + (STORES.length + 1), "connect");
    const conn = waive({});
    const send = (msg) => s.listeners.slice().forEach((l) => { try { l(msg); } catch (e) {} });
    publish(function (state) { record(s, { type: "@@INIT" }, state); }, conn, { defineAs: "init" });
    publish(function (action, state) { record(s, action, state); }, conn, { defineAs: "send" });
    publish(function (listener) {
      const l = unwrap(listener); s.listeners.push(l);
      return publish(function () { const i = s.listeners.indexOf(l); if (i >= 0) s.listeners.splice(i, 1); }, W);
    }, conn, { defineAs: "subscribe" });
    publish(function () { s.listeners.length = 0; }, conn, { defineAs: "unsubscribe" });
    publish(function (m) { record(s, { type: "@@ERROR", message: String(m) }, undefined); }, conn, { defineAs: "error" });
    s.jump = (i) => {
      let json = "null";
      try { json = W.JSON.stringify(s.actions[i].state); } catch (e) {}
      send({ type: "DISPATCH", payload: { type: "JUMP_TO_STATE", index: i, actionId: i }, state: json });
      s.current = i; H.storeVersion++;
    };
    s.dispatch = (action) => {
      let json = "{}";
      try { json = W.JSON.stringify(action); } catch (e) {}
      send({ type: "ACTION", payload: json });
    };
    return conn;
  }
  function waive(v) { return unwrap(v); }
  try {
    let present = false;
    try { present = "__REDUX_DEVTOOLS_EXTENSION__" in W; } catch (e) {}
    if (!present) {
      const ext = publish(function (opts) { return makeEnhancer(opts); }, W);
      const extW = unwrap(ext);
      publish(function (opts) { return connect(opts); }, extW, { defineAs: "connect" });
      publish(function () {}, extW, { defineAs: "disconnect" });
      publish(function () {}, extW, { defineAs: "open" });
      publish(function () {}, extW, { defineAs: "notifyErrors" });
      publish(function (opts) { return makeEnhancer(opts); }, extW, { defineAs: "enhancer" });
      const composeWith = (opts, funcs) => {
        const all = funcs.concat([unwrap(makeEnhancer(opts))]);
        return publish(function (arg) { let r = arg; for (let i = all.length - 1; i >= 0; i--) r = all[i](r); return r; }, W);
      };
      const compose = publish(function () {
        const args = Array.prototype.map.call(arguments, unwrap);
        if (args.length === 1 && args[0] && typeof args[0] === "object") {
          const opts = args[0];
          return publish(function () { return composeWith(opts, Array.prototype.map.call(arguments, unwrap)); }, W);
        }
        return composeWith({}, args);
      }, W);
      W.__REDUX_DEVTOOLS_EXTENSION__ = ext;
      W.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ = compose;
      W.devToolsExtension = ext;
      H.reduxShim = true;
    }
  } catch (e) {}
})();

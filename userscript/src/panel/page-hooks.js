/* Page-world diagnostic hooks adapted from MobiDevTools 4.5.2 (MIT). */
"use strict";

(function () {
  if (modules.__MDT_HOOKS__) return;

  const W = window;
  const methodHooks = createMethodHooks();
  let scope;
  let flushTimer;
  let dropped = 0;
  const maxQueue = 1500;
  const maxBeforeOpen = 500;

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
      if (dropped) {
        b.unshift({ kind: "console", level: "info", args: [`Earlier console records omitted (${dropped}).`], ts: Date.now() });
        dropped = 0;
      }
      b.forEach((r) => { try { fn(r); } catch (e) {} });
      return () => this.subs.delete(fn);
    },
    flush,
    listenersFor() { return null; },
    unwrap
  };
  function unwrap(value) { return value; }

  /* Records are delivered to the panel in batches, after the page's current
     task: the page never waits for MobiDevTools to render anything. */
  let queued = [];
  function flush() {
    clearTimeout(flushTimer);
    flushTimer = null;
    const batch = queued;
    queued = [];
    if (dropped) {
      batch.unshift({ kind: "console", level: "info", args: [`Console capture skipped ${dropped} records during a burst.`], ts: Date.now() });
      dropped = 0;
    }
    for (const record of batch) for (const fn of H.subs) {
      try { fn(record); } catch {}
    }
  }
  function emit(record) {
    if (!hooksEnabled) return;
    record.ts = Date.now();
    const live = H.subs.size > 0;
    const records = live ? queued : H.buffer;
    const limit = live ? maxQueue : maxBeforeOpen;
    if (records.length >= limit) {
      const trim = Math.ceil(limit / 8);
      records.splice(0, trim);
      dropped += trim;
    }
    records.push(record);
    if (live && flushTimer == null) flushTimer = setTimeout(flush, 24);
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
  const label = a => a === undefined ? "default" : a && (typeof a === "object" || typeof a === "function") ? "(object label)" : String(a);

  function onConsole(method, args, err) {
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

  function installConsole() {
    const methods = ["log", "info", "warn", "error", "debug", "trace", "dir", "dirxml", "table", "group",
      "groupCollapsed", "groupEnd", "assert", "count", "countReset", "time", "timeLog", "timeEnd", "clear"];
    for (const method of methods) methodHooks.wrap(pc, method, original => function (...args) {
      const result = Reflect.apply(original, this, args);
      if (hooksEnabled) {
        try { onConsole(method, args, new Error()); } catch {}
      }
      return result;
    });
  }

  /* ── errors ──────────────────────────────────────────────────────── */
  function installErrors(signal) {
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
  }, { capture: true, signal });

  window.addEventListener("unhandledrejection", (ev) => {
    const r = unwrap(ev.reason);
    let msg = "", stack = "";
    try {
      if (r && typeof r === "object" && "message" in r) { msg = (r.name ? r.name + ": " : "") + r.message; stack = r.stack || ""; }
      else msg = String(r);
    } catch (e) { msg = "(unreadable reason)"; }
    emit({ kind: "rejection", message: msg, reason: r, stack });
  }, { signal });

  document.addEventListener("securitypolicyviolation", (ev) => {
    emit({ kind: "csp", directive: ev.violatedDirective || ev.effectiveDirective || "", blocked: ev.blockedURI || "",
           file: ev.sourceFile || "", line: ev.lineNumber || 0, sample: ev.sample || "" });
  }, { capture: true, signal });
  }

  /* ── addEventListener tracking ───────────────────────────────────── */
  const registrations = new WeakMap();
  const ETP = W.EventTarget.prototype;
  let removeNative = ETP.removeEventListener;
  let trackedStacks = 0;

  function describeOptions(options) {
    if (typeof options === "boolean") return { capture: options };
    if (options == null) return { capture: false };
    // Reading an accessor after the native call can run site code a second time.
    // Track plain dictionaries and leave other option objects to WebKit.
    if (typeof options !== "object") return null;
    const proto = Object.getPrototypeOf(options);
    if (proto !== null && proto !== Object.prototype) return null;
    const data = Object.getOwnPropertyDescriptors(options);
    if (["capture", "once", "passive", "signal"].some(key => data[key] && !("value" in data[key]))) return null;
    return { capture: Boolean(data.capture?.value), once: Boolean(data.once?.value),
      passive: data.passive ? Boolean(data.passive.value) : null, signal: data.signal?.value };
  }

  function trackable(target) {
    if (mountingPanel) return false;
    const tag = target?.localName;
    if (tag === "mobidevtools-host" || tag === "glow-userscript-launcher") return false;
    if (target instanceof Node) {
      const host = target.getRootNode().host?.localName;
      if (host === "mobidevtools-host" || host === "glow-userscript-launcher") return false;
    }
    return true;
  }

  function installListenerTracking() {
    const addition = methodHooks.wrap(ETP, "addEventListener", original => function (type, listener, options) {
      const result = Reflect.apply(original, this, arguments);
      if (!hooksEnabled || typeof type !== "string" || !listener) return result;
      try {
        if (!trackable(this)) return result;
        const descriptor = describeOptions(options);
        if (!descriptor || descriptor.signal?.aborted) return result;
        let list = registrations.get(this);
        if (!list) { list = []; registrations.set(this, list); }
        if (list.length < 1200 && !list.some(r => !r.signal?.aborted && r.type === type && r.listener === listener && r.capture === descriptor.capture)) {
          const where = trackedStacks++ < 5000 ? callerStack().split("\n").find(line =>
            !/(?:Error|callerStack|addEventListener)/.test(line)) || "" : "";
          list.push({ type, listener, ...descriptor, where, t: Date.now() });
        }
      } catch {}
      return result;
    });
    const removal = methodHooks.wrap(ETP, "removeEventListener", original => function (type, listener, options) {
      const result = Reflect.apply(original, this, arguments);
      try {
        const records = registrations.get(this);
        if (!records || typeof type !== "string") return result;
        const descriptor = describeOptions(options);
        if (!descriptor) return result;
        const index = records.findIndex(r => r.type === type && r.listener === listener && r.capture === descriptor.capture);
        if (index !== -1) records.splice(index, 1);
      } catch {}
      return result;
    });
    if (removal) removeNative = removal;
    H.listenerTracking = Boolean(addition);
  }

  H.listenersFor = target => (registrations.get(target) || []).filter(record => !record.signal?.aborted);
  H.removeListener = (target, record) => {
    Reflect.apply(removeNative, target, [record.type, record.listener, record.capture]);
    const records = registrations.get(target);
    const index = records?.indexOf(record) ?? -1;
    if (index !== -1) records.splice(index, 1);
  };
  H.drain = () => {
    if (flushTimer == null) return;
    clearTimeout(flushTimer);
    flush();
  };
  H.start = () => {
    if (scope) return;
    scope = new AbortController();
    installConsole();
    installErrors(scope.signal);
    installListenerTracking();
    installReduxShim();
  };
  H.stop = () => {
    methodHooks.restore();
    removeReduxShim();
    scope?.abort();
    scope = null;
    H.listenerTracking = false;
    clearTimeout(flushTimer);
    flushTimer = null;
    queued = [];
    H.buffer = [];
    dropped = 0;
    for (const key of Object.keys(counts)) delete counts[key];
    for (const key of Object.keys(timers)) delete timers[key];
  };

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
        if (!hooksEnabled) return Reflect.apply(createStore, this, arguments);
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
          try { if (hooksEnabled && !(action && action.type === JUMP)) record(s, action, store.getState()); } catch (e) {}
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
    const send = (msg) => {
      let delivered = false;
      for (const listener of s.listeners.slice()) {
        try { listener(msg); delivered = true; } catch {}
      }
      if (!delivered) throw new Error("The connected store has no listener that accepted the message.");
    };
    publish(function (state) { record(s, { type: "@@INIT" }, state); }, conn, { defineAs: "init" });
    publish(function (action, state) { record(s, action, state); }, conn, { defineAs: "send" });
    publish(function (listener) {
      const l = unwrap(listener);
      if (typeof l !== "function") return publish(function () {}, W);
      s.listeners.push(l); H.storeVersion++;
      return publish(function () { const i = s.listeners.indexOf(l); if (i >= 0) { s.listeners.splice(i, 1); H.storeVersion++; } }, W);
    }, conn, { defineAs: "subscribe" });
    publish(function () { s.listeners.length = 0; H.storeVersion++; }, conn, { defineAs: "unsubscribe" });
    publish(function (m) { record(s, { type: "@@ERROR", message: String(m) }, undefined); }, conn, { defineAs: "error" });
    s.jump = (i) => {
      const json = W.JSON.stringify(s.actions[i].state);
      if (json == null) throw new Error("This action has no serializable state snapshot.");
      send({ type: "DISPATCH", payload: { type: "JUMP_TO_STATE", index: i, actionId: i }, state: json });
      s.current = i; H.storeVersion++;
    };
    s.dispatch = (action) => {
      const json = W.JSON.stringify(action);
      send({ type: "ACTION", payload: json });
    };
    return conn;
  }
  function waive(v) { return unwrap(v); }
  const globals = new Map();
  function installReduxShim() {
    try {
      if ("__REDUX_DEVTOOLS_EXTENSION__" in W || "__REDUX_DEVTOOLS_EXTENSION_COMPOSE__" in W) return;
      const extension = function (opts) { return makeEnhancer(opts); };
      Object.assign(extension, {
        connect, disconnect() {}, open() {}, notifyErrors() {}, enhancer: makeEnhancer,
      });
      const composeWith = (opts, funcs) => {
        const all = funcs.concat([makeEnhancer(opts)]);
        return value => all.reduceRight((result, fn) => fn(result), value);
      };
      const compose = (...args) => args.length === 1 && args[0] && typeof args[0] === "object" ?
        (...functions) => composeWith(args[0], functions) : composeWith({}, args);
      for (const [key, value] of Object.entries({
        __REDUX_DEVTOOLS_EXTENSION__: extension, __REDUX_DEVTOOLS_EXTENSION_COMPOSE__: compose, devToolsExtension: extension,
      })) {
        if (key in W) continue;
        Object.defineProperty(W, key, { value, configurable: true, writable: true });
        globals.set(key, value);
      }
      H.reduxShim = true;
    } catch {}
  }
  function removeReduxShim() {
    for (const [key, value] of globals) {
      try { if (Object.getOwnPropertyDescriptor(W, key)?.value === value) delete W[key]; } catch {}
    }
    globals.clear();
    H.reduxShim = false;
  }
})();

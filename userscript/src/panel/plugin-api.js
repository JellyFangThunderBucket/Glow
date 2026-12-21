/**
 * MobiDevTools v4 — Plugin registry
 *
 * Every extra panel of MobiDevTools is a plugin — including the built-in
 * React and Vue tabs (plugins/react.js, plugins/vue.js). A plugin is a plain
 * object passed to MDT_PLUGINS.register(); the panel (contentScript.js)
 * creates a tab for it and calls mount() the first time the tab is opened.
 *
 *   MDT_PLUGINS.register({
 *     id:    "my-panel",                 // unique, /^[a-z][a-z0-9-]{1,31}$/
 *     title: "My Panel",                 // tab label
 *     icon:  ["M4 4h16v16H4z"],          // SVG path strings (see icons-data.js)
 *     order: 100,                        // tab position; built-ins use 10…90
 *     detect(api) { return true; },      // optional: show the tab only when true
 *                                        // (re-checked every few seconds until true)
 *     mount(container, api) {            // lazy: first time the tab is shown
 *       container.appendChild(api.ui.el("div", "", "Hello"));
 *       return {                         // all hooks are optional
 *         onShow() {}, onHide() {},
 *         onNavigate(url) {},
 *         onElementSelected(node) {},
 *         dispose() {}
 *       };
 *     }
 *   });
 *
 * See PLUGINS.md for the full `api` reference, page-level plugins and examples.
 */
"use strict";

(function () {
  if (modules.MDT_PLUGINS) return;

  const defs = [];
  const watchers = new Set();
  const ID_RE = /^[a-z][a-z0-9-]{1,31}$/;
  const RESERVED = ["elements", "console", "sources", "network", "perf", "storage", "ua", "guide", "settings"];

  function validate(def) {
    if (!def || typeof def !== "object") throw new TypeError("MobiDevTools plugin: definition must be an object");
    if (!ID_RE.test(def.id || "")) throw new TypeError("MobiDevTools plugin: invalid id “" + def.id + "” (use a-z, 0-9, dash; 2-32 chars)");
    if (RESERVED.indexOf(def.id) >= 0) throw new TypeError("MobiDevTools plugin: id “" + def.id + "” is reserved");
    if (typeof def.title !== "string" || !def.title.trim()) throw new TypeError("MobiDevTools plugin: title is required");
    if (typeof def.mount !== "function") throw new TypeError("MobiDevTools plugin: mount(container, api) is required");
  }

  modules.MDT_PLUGINS = {
    API_VERSION: 1,
    register(def) {
      validate(def);
      const existing = defs.findIndex((d) => d.id === def.id);
      const clean = {
        id: def.id,
        title: def.title.trim().slice(0, 24),
        icon: Array.isArray(def.icon) ? def.icon.slice(0, 12).map(String) : ["C12,12,8"],
        order: typeof def.order === "number" ? def.order : 100,
        mount: def.mount,
        source: def.source || "extension",
        detect: typeof def.detect === "function" ? def.detect : null,
        description: typeof def.description === "string" ? def.description : ""
      };
      if (existing >= 0) defs[existing] = clean; else defs.push(clean);
      defs.sort((a, b) => a.order - b.order);
      watchers.forEach((w) => { try { w(clean); } catch (e) {} });
      return clean.id;
    },
    list() { return defs.slice(); },
    get(id) { return defs.find((d) => d.id === id) || null; },
    onRegister(fn) { watchers.add(fn); return () => watchers.delete(fn); }
  };
})();

/**
 * MobiDevTools v4 — built-in plugin: Vue
 *
 * A Vue Devtools-style "Components" tab built only on the public plugin API.
 *
 * Vue 3: apps are found through the `__vue_app__` expando that `app.mount()`
 *        leaves on the container (present in production builds too) and the
 *        root instance through `container._vnode.component`. The tree is the
 *        live vnode/subTree graph, so no devtools hook has to be installed
 *        before Vue loads.
 * Vue 2: every root element carries `__vue__` (the vm); children come from
 *        `vm.$children`.
 *
 * Shows props, setup state, data, computed, inject/provide, attrs, refs,
 * Pinia stores, Vuex and the router; setup state and data are editable live.
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M2 3.5h4.2L12 13.4l5.8-9.9H22L12 20.8z", "M6.6 3.5L12 12.7l5.4-9.2"];

  const CSS = `
    .vx-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .vx-tree { font-family:var(--mono); font-size:12px; padding:4px 0; }
    .vx-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:1px 6px; min-height:22px; -webkit-tap-highlight-color:transparent; }
    .vx-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .vx-row.sel { background:var(--glow-selected, #0f4d3a); }
    .vx-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .vx-name { color:var(--glow-vue, #42b883); }
    .vx-row.k-app .vx-name { color:var(--org); }
    .vx-key { color:var(--dim); font-size:11px; }
    .vx-key b { color:var(--glow-string, #ce9178); font-weight:normal; }
    .vx-badge { font:9px/14px var(--ui); background:var(--bg3, #35495e); color:var(--wht, #ddd); border-radius:3px; padding:0 4px; }
    .vx-detail { padding:6px 10px 16px; }
    .vx-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-family:var(--mono); font-size:14px; color:var(--glow-vue, #42b883); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .vx-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .vx-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .vx-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font-family:var(--mono); font-size:12px; }
    .vx-prop > .vx-k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .vx-prop > .vx-v { flex:1; min-width:0; }
    .vx-edit { color:var(--acc); cursor:pointer; font-size:11px; flex-shrink:0; padding:0 4px; }
    .vx-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .vx-editbox input { flex:1; }
    .vx-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .vx-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
    .vx-owner { color:var(--glow-vue, #42b883); cursor:pointer; font-family:var(--mono); font-size:12px; }
  `;

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function keysOf(o) { return o && typeof o === "object" ? safe(() => Object.keys(o), []) : []; }

  /* ── Vue 3 ─────────────────────────────────────────────────────── */
  function v3Name(inst) {
    const t = safe(() => inst.type, null) || {};
    let n = safe(() => t.name || t.__name || t.displayName, "");
    if (!n) { const f = safe(() => t.__file, ""); if (f) n = String(f).split("/").pop().replace(/\.vue$/, ""); }
    if (!n && safe(() => inst.parent, null) === null) n = "Root";
    return n || "Anonymous";
  }
  function v3Children(inst) {
    const out = [];
    (function walk(vn, depth) {
      if (!vn || depth > 300 || out.length > 2000) return;
      const comp = safe(() => vn.component, null);
      if (comp) { out.push(comp); return; }
      const susp = safe(() => vn.suspense, null);
      if (susp) { walk(safe(() => susp.activeBranch, null), depth + 1); return; }
      const ch = safe(() => vn.children, null);
      if (ch && typeof ch === "object" && safe(() => typeof ch.length === "number", false)) {
        for (let i = 0; i < ch.length; i++) { const c = safe(() => ch[i], null); if (c && typeof c === "object") walk(c, depth + 1); }
      }
    })(safe(() => inst.subTree, null), 0);
    return out;
  }
  function v3Elements(inst) {
    const els = [];
    (function walk(vn, depth) {
      if (!vn || depth > 200 || els.length > 20) return;
      const comp = safe(() => vn.component, null);
      if (comp) { walk(safe(() => comp.subTree, null), depth + 1); return; }
      const el = safe(() => vn.el, null);
      if (el && safe(() => (el).nodeType === 1, false)) { els.push(el); return; }
      const ch = safe(() => vn.children, null);
      if (ch && typeof ch === "object" && safe(() => typeof ch.length === "number", false)) for (let i = 0; i < ch.length; i++) walk(safe(() => ch[i], null), depth + 1);
    })(safe(() => inst.subTree, null), 0);
    return els;
  }

  /* ── Vue 2 ─────────────────────────────────────────────────────── */
  function v2Name(vm) {
    const o = safe(() => vm.$options, {}) || {};
    let n = safe(() => o.name || o._componentTag, "");
    if (!n && safe(() => vm.$root === vm, false)) n = "Root";
    return n || "Anonymous";
  }

  /* ── panel ─────────────────────────────────────────────────────── */
  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "vx-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", function () { pick(); }); pickBtn.title = "Select a component by tapping it on the page";
    const refreshBtn = ui.button("↻", function () { rebuild(true); });
    const search = ui.input("Search components", function (v) { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const ver = ui.el("span", "vx-version");
    [pickBtn, refreshBtn, search, ver].forEach(function (n) { tb.appendChild(n); });
    wrap.appendChild(tb);
    const split = ui.split(); wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "vx-tree"); split.left.appendChild(treeEl);
    const detail = ui.el("div", "vx-detail"); split.right.appendChild(detail);

    let apps = [], selected = null, filter = "", timer = null, sig = "", visible = false;
    const collapsed = new Set();

    function findApps() {
      const found = []; const seenEl = new Set();
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 20000; i++) {
        const raw = all[i];
        const w = unwrap(raw);
        const app = safe(() => w.__vue_app__, null);
        if (app && !seenEl.has(raw)) {
          seenEl.add(raw);
          const inst = safe(() => app._instance, null) || safe(() => w._vnode.component, null);
          if (inst) found.push({ v: 3, app: app, inst: inst, container: raw });
          continue;
        }
        const vm = safe(() => w.__vue__, null);
        if (vm) {
          const root = safe(() => vm.$root, null) || vm;
          const rootEl = safe(() => (root.$el), null);
          if (!found.some(function (f) { return f.v === 2 && (f.rootEl === rootEl || f.inst === root); })) found.push({ v: 2, inst: root, container: raw, rootEl: rootEl });
        }
      }
      return found;
    }

    function buildTree(entry, idx) {
      let budget = 20000;
      const top = { name: (entry.v === 3 ? "Vue app" : "Vue 2 app") + (idx ? " " + (idx + 1) : ""), kind: "app", entry: entry, children: [], depth: 0, parent: null, path: "a" + idx, inst: null, badges: [] };
      (function walk(inst, parent) {
        if (!inst || budget-- <= 0) return;
        const node = { name: entry.v === 3 ? v3Name(inst) : v2Name(inst), kind: "comp", v: entry.v, inst: inst, children: [], depth: parent.depth + 1, parent: parent, badges: [] };
        node.key = entry.v === 3 ? safe(() => inst.vnode.key, null) : safe(() => inst.$vnode && inst.$vnode.key, null);
        if (entry.v === 3 && safe(() => inst.type.__isKeepAlive, false)) node.badges.push("KeepAlive");
        node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
        parent.children.push(node);
        const kids = entry.v === 3 ? v3Children(inst) : safe(() => Array.from(inst.$children), []);
        kids.forEach(function (k) { walk(k, node); });
      })(entry.inst, top);
      return top;
    }

    function signature(list) {
      let s = "";
      (function w(l) { l.forEach(function (n) { s += n.name + (n.key != null ? "=" + n.key : "") + "("; w(n.children); s += ")"; }); })(list);
      return s;
    }
    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const found = findApps();
      const trees = found.map(buildTree);
      const s = signature(trees);
      const selPath = selected ? selected.path : null;
      apps = trees;
      if (!force && s === sig) {
        if (selPath) { const n = byPath(selPath); if (n) { selected = n; if (isVisibleDetail()) renderDetail(true); } }
        return;
      }
      sig = s;
      selected = selPath ? byPath(selPath) : null;
      if (!selected) selected = firstComp();
      renderTree(); renderDetail(false);
      const vs = [];
      found.forEach(function (f) { const v = f.v === 3 ? safe(() => f.app.version, "3") : safe(() => W.Vue.version, "2"); if (vs.indexOf(v) < 0) vs.push(v); });
      ver.textContent = found.length ? "Vue " + vs.join(", ") + " · " + found.length + " app" + (found.length > 1 ? "s" : "") : "";
    }
    function isVisibleDetail() { return detail.isConnected; }
    function byPath(p) { let hit = null; (function w(l) { l.forEach(function (n) { if (!hit) { if (n.path === p) hit = n; else w(n.children); } }); })(apps); return hit; }
    function firstComp() { let hit = null; (function w(l) { l.forEach(function (n) { if (!hit && n.kind === "comp") hit = n; if (!hit) w(n.children); }); })(apps); return hit; }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0; }
    function subMatch(n) { return matches(n) || n.children.some(subMatch); }

    function elementsOf(n) {
      if (!n.inst) return [];
      if (n.v === 3) return v3Elements(n.inst);
      const el = safe(() => n.inst.$el, null);
      return el && safe(() => (el).nodeType === 1, false) ? [el] : [];
    }

    function renderTree() {
      treeEl.textContent = "";
      const frag = document.createDocumentFragment();
      let count = 0;
      (function w(list) {
        list.forEach(function (n) {
          if (count > 4000 || (filter && !subMatch(n))) return;
          count++;
          const row = ui.el("div", "vx-row k-" + n.kind + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + n.depth * 12) + "px";
          const open = filter ? true : !collapsed.has(n.path);
          const arrow = ui.el("span", "vx-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "vx-name", n.kind === "app" ? n.name : "<" + n.name + ">"));
          if (n.key != null) { const k = ui.el("span", "vx-key", " key="); k.appendChild(ui.el("b", "", JSON.stringify(String(n.key)))); row.appendChild(k); }
          n.badges.forEach(function (b) { row.appendChild(ui.el("span", "vx-badge", b)); });
          arrow.addEventListener("click", function (e) { e.stopPropagation(); if (collapsed.has(n.path)) collapsed.delete(n.path); else collapsed.add(n.path); renderTree(); });
          row.addEventListener("click", function () { selected = n; renderTree(); renderDetail(false); });
          row.addEventListener("mouseenter", function () { const e = elementsOf(n)[0]; if (e) api.page.highlight(e); });
          row.addEventListener("mouseleave", function () { api.page.unhighlight(); });
          n._row = row;
          frag.appendChild(row);
          if (open) w(n.children);
        });
      })(apps);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function toPageValue(text) {
      const t = String(text).trim();
      if (t === "undefined") return undefined;
      try { return W.JSON.parse(t); } catch (e) { return t; }
    }
    function initialText(v) {
      if (typeof v === "string") return JSON.stringify(v);
      if (v === undefined) return "undefined";
      try { return W.JSON.stringify(v); } catch (e) { return String(v); }
    }
    function row(parent, key, value, onEdit) {
      const r = ui.el("div", "vx-prop");
      r.appendChild(ui.el("span", "vx-k", key + ":"));
      const v = ui.el("div", "vx-v");
      v.appendChild(ui.inspect(value, {}));
      r.appendChild(v);
      if (onEdit && typeof value !== "function") {
        const e = ui.el("span", "vx-edit", "✎"); e.title = "Edit value";
        e.addEventListener("click", function () {
          const box = ui.el("div", "vx-editbox");
          const inp = ui.input("JSON or text"); inp.value = initialText(value);
          const save = function () { try { onEdit(toPageValue(inp.value)); api.toast("Updated"); } catch (err) { api.console.error("Edit failed: " + err.message); } box.remove(); setTimeout(function () { renderDetail(false); }, 60); };
          inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") save(); if (ev.key === "Escape") box.remove(); });
          box.appendChild(inp); box.appendChild(ui.button("Set", save)); box.appendChild(ui.button("✕", function () { box.remove(); }));
          r.after(box); inp.focus(); inp.select();
        });
        r.appendChild(e);
      }
      parent.appendChild(r);
    }
    function section(title, obj, editFn, filterFn) {
      const keys = keysOf(obj).filter(function (k) { return !/^(__|_v_|\$)/.test(k) && (!filterFn || filterFn(k)); });
      if (!keys.length) return;
      detail.appendChild(ui.el("div", "vx-sec", title));
      keys.forEach(function (k) { row(detail, k, safe(() => obj[k]), editFn ? function (v) { editFn(k, v); } : null); });
    }

    let lastSnapshot = "";
    function renderDetail(onlyIfChanged) {
      const n = selected;
      if (onlyIfChanged) {
        // cheap change detection: re-render only if displayed values changed
        const snap = n ? snapshot(n) : "";
        if (snap === lastSnapshot) return;
        lastSnapshot = snap;
      }
      detail.textContent = "";
      if (!n) { detail.appendChild(ui.empty(apps.length ? "Select a component" : "No Vue app found on this page.\n\nVue 2 and Vue 3 apps are detected automatically.")); return; }
      lastSnapshot = snapshot(n);
      const title = ui.el("div", "vx-title");
      title.appendChild(document.createTextNode(n.kind === "app" ? n.name : "<" + n.name + ">"));
      if (n.v) title.appendChild(ui.el("span", "vx-badge", "Vue " + n.v));
      detail.appendChild(title);
      const actions = ui.el("div", "vx-actions");
      const els = elementsOf(n);
      if (els.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(els[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (els[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(els[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      if (n.inst) actions.appendChild(ui.button("$vm → console", function () {
        try { W.$vm = n.v === 3 ? n.inst.proxy : n.inst; api.console.log("$vm =", unwrap(W.$vm)); api.toast("$vm is now available in the console"); } catch (e) { api.console.error(e.message); }
      }));
      actions.appendChild(ui.button("↻", function () { renderDetail(false); }));
      detail.appendChild(actions);

      if (n.kind === "app") { appDetails(n.entry); return; }
      const inst = n.inst;
      if (n.v === 3) {
        if (n.key != null) { detail.appendChild(ui.el("div", "vx-sec", "key")); row(detail, "key", n.key); }
        section("props", safe(() => inst.props, null));
        section("setup", safe(() => inst.setupState, null), function (k, v) { inst.setupState[k] = v; });
        section("data", safe(() => inst.data, null), function (k, v) { inst.data[k] = v; });
        const comp = safe(() => inst.type.computed, null);
        if (comp) {
          const ck = keysOf(comp);
          if (ck.length) { detail.appendChild(ui.el("div", "vx-sec", "computed")); ck.forEach(function (k) { row(detail, k, safe(() => inst.proxy[k])); }); }
        }
        const inj = safe(() => inst.type.inject, null);
        if (inj) {
          const ik = Array.isArray(inj) || safe(() => typeof inj.length === "number", false) ? Array.from(inj) : keysOf(inj);
          if (ik.length) { detail.appendChild(ui.el("div", "vx-sec", "injected")); ik.forEach(function (k) { row(detail, k, safe(() => inst.proxy[k])); }); }
        }
        const prov = safe(() => inst.provides, null), parentProv = safe(() => inst.parent ? inst.parent.provides : (inst.appContext && inst.appContext.provides), null);
        if (prov && prov !== parentProv) {
          const pk = safe(() => Object.getOwnPropertyNames(prov), []).concat(safe(() => Object.getOwnPropertySymbols(prov).map(String), []));
          if (pk.length) { detail.appendChild(ui.el("div", "vx-sec", "provided")); pk.forEach(function (k) { row(detail, k, safe(() => prov[k])); }); }
        }
        section("attrs", safe(() => inst.attrs, null));
        section("refs", safe(() => inst.refs, null));
        const emits = safe(() => inst.type.emits, null);
        if (emits) { detail.appendChild(ui.el("div", "vx-sec", "emits")); row(detail, "emits", emits); }
        const file = safe(() => inst.type.__file, "");
        if (file) { detail.appendChild(ui.el("div", "vx-sec", "file")); detail.appendChild(ui.el("div", "vx-note", file)); }
      } else {
        section("props", safe(() => inst._props, null));
        section("data", safe(() => inst._data, null), function (k, v) { inst[k] = v; });
        const comp = safe(() => inst.$options.computed, null);
        if (comp) { const ck = keysOf(comp); if (ck.length) { detail.appendChild(ui.el("div", "vx-sec", "computed")); ck.forEach(function (k) { row(detail, k, safe(() => inst[k])); }); } }
        section("attrs", safe(() => inst.$attrs, null));
        if (safe(() => inst.$root === inst, false)) appDetails({ v: 2, inst: inst });
      }
      // parent chain
      detail.appendChild(ui.el("div", "vx-sec", "parents"));
      let p = n.parent, any = false;
      while (p && p.kind !== "app") {
        any = true;
        const o = ui.el("div", "vx-owner", "<" + p.name + ">");
        const target = p;
        o.addEventListener("click", function () { selected = target; renderTree(); renderDetail(false); });
        detail.appendChild(o);
        p = p.parent;
      }
      if (!any) detail.appendChild(ui.el("div", "vx-note", "App root"));
    }

    function appDetails(entry) {
      if (entry.v === 3) {
        const gp = safe(() => entry.app.config.globalProperties, null);
        const pinia = safe(() => gp.$pinia, null);
        if (pinia) {
          const storesMap = safe(() => pinia._s, null);
          detail.appendChild(ui.el("div", "vx-sec", "pinia stores"));
          let any = false;
          safe(() => { const it = storesMap.keys(); let r; while (!(r = it.next()).done) {
            any = true;
            const id = r.value;
            const stateObj = safe(() => pinia.state.value[id], null);
            row(detail, String(id), stateObj);
            keysOf(stateObj).forEach(function (k) { row(detail, "  " + id + "." + k, safe(() => stateObj[k]), function (v) { stateObj[k] = v; }); });
          } });
          if (!any) detail.appendChild(ui.el("div", "vx-note", "(no store used yet)"));
        }
        const router = safe(() => gp.$router, null);
        if (router) {
          const cur = safe(() => router.currentRoute.value, null);
          detail.appendChild(ui.el("div", "vx-sec", "router"));
          ["path", "name", "params", "query", "hash", "fullPath"].forEach(function (k) { row(detail, k, safe(() => cur[k])); });
          row(detail, "routes", safe(() => router.getRoutes(), null));
        }
        detail.appendChild(ui.el("div", "vx-sec", "app"));
        row(detail, "version", safe(() => entry.app.version, ""));
        row(detail, "config", safe(() => entry.app.config, null));
        row(detail, "globalProperties", gp);
      } else {
        const vm = entry.inst;
        const store = safe(() => vm.$store, null);
        if (store) {
          detail.appendChild(ui.el("div", "vx-sec", "vuex"));
          row(detail, "state", safe(() => store.state, null));
          row(detail, "getters", safe(() => store.getters, null));
        }
        const route = safe(() => vm.$route, null);
        if (route) { detail.appendChild(ui.el("div", "vx-sec", "router")); ["path", "name", "params", "query", "fullPath"].forEach(function (k) { row(detail, k, safe(() => route[k])); }); }
      }
    }

    function snapshot(n) {
      if (!n.inst) return "app";
      try {
        const parts = [];
        const add = function (o) { keysOf(o).forEach(function (k) { if (/^(__|_v_)/.test(k)) return; let v = safe(() => o[k]); if (typeof v === "object" && v) v = safe(() => W.JSON.stringify(v), "obj"); parts.push(k + "=" + String(v).slice(0, 200)); }); };
        if (n.v === 3) { add(safe(() => n.inst.props)); add(safe(() => n.inst.setupState)); add(safe(() => n.inst.data)); }
        else { add(safe(() => n.inst._props)); add(safe(() => n.inst._data)); }
        return parts.join("|");
      } catch (e) { return String(Math.random()); }
    }

    /* DOM → component: the deepest component whose rendered elements contain the node */
    function selectFromDom(node) {
      rebuild(true);
      const x = (node);
      let best = null, bestDepth = -1;
      (function w(list) {
        list.forEach(function (n) {
          if (n.kind === "comp") {
            const els = elementsOf(n);
            if (els.some(function (e) { const xe = (e); return xe === x || safe(() => xe.contains(x), false); }) && n.depth > bestDepth) { best = n; bestDepth = n.depth; }
          }
          w(n.children);
        });
      })(apps);
      if (!best) { api.toast("No Vue component for this element"); return; }
      selected = best;
      let p = best.parent; while (p) { collapsed.delete(p.path); p = p.parent; }
      renderTree(); renderDetail(false);
    }
    function pick() { api.page.pick().then(function (node) { if (node) selectFromDom(node); }); }

    return {
      onShow: function () { visible = true; rebuild(true); clearInterval(timer); timer = setInterval(function () { if (visible) rebuild(false); }, 1700); },
      onHide: function () { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate: function () { sig = ""; selected = null; if (visible) setTimeout(function () { rebuild(true); }, 300); },
      onElementSelected: function (node) { if (visible) selectFromDom(node); },
      dispose: function () { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "vue",
    title: "Vue",
    icon: ICON,
    order: 61,
    detect: function () {
      if (document.querySelector("[data-v-app], [data-server-rendered]")) return true;
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 3000; i++) {
        let w; try { w = (all[i]); } catch (e) { continue; }
        try { if (w.__vue_app__ || w.__vue__ || w.__vnode) return true; } catch (e) {}
      }
      return false;
    },
    description: "Vue 2 & 3 components: props, setup, data, computed, Pinia, Vuex, router",
    mount: createPanel
  });
})();

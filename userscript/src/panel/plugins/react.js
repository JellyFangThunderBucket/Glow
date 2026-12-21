/**
 * MobiDevTools v4 — built-in plugin: React
 *
 * A React DevTools-style "Components" tab, built only on the public plugin API
 * (see PLUGINS.md) — it is also the reference example for plugin authors.
 *
 * How it works: React stores its fiber tree on DOM containers
 * (`__reactContainer$…` for createRoot, `_reactRootContainer` for legacy
 * render) and on every host node (`__reactFiber$…`, `__reactInternalInstance$…`
 * in React 16). Reading those expandos through Firefox's waived Xrays gives
 * the live tree — no hook has to be installed before React loads, so it works
 * on production sites and on pages that were open before MobiDevTools.
 *
 * Supports React 16 – 19, function & class components, memo, forwardRef,
 * context providers/consumers, Suspense, portals, multiple roots.
 *
 * Preact 10 apps are shown in the same tab: Preact keeps its virtual-DOM
 * tree on the render container (`__k`), with stable mangled field names
 * (__k children, __e DOM node, __c component, __H hooks).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M2 12a10 4 0 1 0 20 0a10 4 0 1 0 -20 0",
                "M7 3.34A10 4 60 1 0 17 20.66A10 4 60 1 0 7 3.34",
                "M17 3.34A10 4 120 1 0 7 20.66A10 4 120 1 0 17 3.34", "C12,12,1.6"];

  const CSS = `
    .rx-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .rx-tree { font-family:var(--mono); font-size:12px; padding:4px 0; }
    .rx-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:${"var(--rx-pad, 1px)"} 6px; min-height:22px; -webkit-tap-highlight-color:transparent; }
    .rx-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .rx-row.sel { background:var(--glow-selected, #094771); }
    .rx-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .rx-name { color:var(--glow-react, #61dafb); }
    .rx-row.k-class .rx-name { color:var(--grn); }
    .rx-row.k-host .rx-name { color:var(--glow-property, #9cdcfe); opacity:.75; }
    .rx-row.k-provider .rx-name, .rx-row.k-consumer .rx-name { color:var(--pur); }
    .rx-row.k-special .rx-name { color:var(--org); }
    .rx-key { color:var(--dim); font-size:11px; }
    .rx-key b { color:var(--glow-string, #ce9178); font-weight:normal; }
    .rx-badge { font:9px/14px var(--ui); background:var(--bg3, #4b5563); border-radius:3px; padding:0 4px; color:var(--wht, #ddd); }
    .rx-detail { padding:6px 10px 16px; }
    .rx-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-family:var(--mono); font-size:14px; color:var(--glow-react, #61dafb); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .rx-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .rx-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .rx-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font-family:var(--mono); font-size:12px; }
    .rx-prop > .rx-k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .rx-prop > .rx-v { flex:1; min-width:0; }
    .rx-hookname { color:var(--pur); flex-shrink:0; }
    .rx-edit { color:var(--acc); cursor:pointer; font-size:11px; flex-shrink:0; padding:0 4px; }
    .rx-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .rx-editbox input { flex:1; }
    .rx-owner { color:var(--glow-react, #61dafb); cursor:pointer; font-family:var(--mono); font-size:12px; }
    .rx-src { color:var(--acc); cursor:pointer; text-decoration:underline; font-family:var(--mono); font-size:11px; }
    .rx-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .rx-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
  `;

  /* ── fiber helpers ─────────────────────────────────────────────── */
  const T = { Function: 0, Class: 1, Indeterminate: 2, HostRoot: 3, Portal: 4, Host: 5, Text: 6, Fragment: 7, Mode: 8,
              Consumer: 9, Provider: 10, ForwardRef: 11, Profiler: 12, Suspense: 13, Memo: 14, SimpleMemo: 15, Lazy: 16,
              IncompleteClass: 17, SuspenseList: 19, Offscreen: 22, HostHoistable: 26, HostSingleton: 27 };

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function nameOf(t) {
    if (!t) return "";
    if (typeof t === "string") return t;
    return safe(() => t.displayName || t.name || "", "");
  }
  function ctxName(c) { return safe(() => c.displayName || "Context", "Context"); }

  function describe(f) {
    const tag = safe(() => f.tag, -1), type = safe(() => f.type, null);
    switch (tag) {
      case T.Function: case T.Indeterminate: return { show: true, name: nameOf(type) || "Anonymous", kind: "function" };
      case T.SimpleMemo: return { show: true, name: nameOf(type) || "Anonymous", kind: "function", badges: ["Memo"] };
      case T.Class: case T.IncompleteClass: return { show: true, name: nameOf(type) || "Anonymous", kind: "class" };
      case T.ForwardRef: {
        const inner = safe(() => type.displayName, "") || nameOf(safe(() => type.render, null));
        return { show: true, name: inner || "Anonymous", kind: "function", badges: ["ForwardRef"] };
      }
      case T.Memo: {
        const inner = safe(() => type.displayName, "") || nameOf(safe(() => type.type, null)) || nameOf(safe(() => type.type.render, null));
        return { show: true, name: inner || "Anonymous", kind: "function", badges: ["Memo"], skipInnerType: safe(() => type.type, null) };
      }
      case T.Provider: {
        const ctx = safe(() => type._context, null) || type;
        return { show: true, name: ctxName(ctx) + ".Provider", kind: "provider" };
      }
      case T.Consumer: {
        const ctx = safe(() => type._context, null) || type;
        return { show: true, name: ctxName(ctx) + ".Consumer", kind: "consumer" };
      }
      case T.Suspense: return { show: true, name: "Suspense", kind: "special" };
      case T.SuspenseList: return { show: true, name: "SuspenseList", kind: "special" };
      case T.Profiler: return { show: true, name: "Profiler", kind: "special" };
      case T.Lazy: return { show: true, name: "Lazy", kind: "special" };
      case T.Portal: return { show: true, name: "Portal", kind: "special" };
      case T.Host: case T.HostHoistable: case T.HostSingleton: return { show: false, host: true, name: String(type), kind: "host" };
      default: return { show: false };
    }
  }

  function hostNodes(f, max) {
    const out = [];
    (function dfs(x, depth) {
      let n = 0;
      while (x && out.length < (max || 20) && n++ < 2000) {
        const tag = safe(() => x.tag, -1);
        if (tag === T.Host || tag === T.Text || tag === T.HostHoistable || tag === T.HostSingleton) out.push(safe(() => x.stateNode, null));
        else if (tag !== T.Portal && depth < 400) dfs(safe(() => x.child, null), depth + 1);
        x = safe(() => x.sibling, null);
      }
    })(safe(() => f.child, null), 0);
    if (!out.length) { const tag = safe(() => f.tag, -1); if (tag === T.Host) out.push(safe(() => f.stateNode, null)); }
    return out.filter(Boolean);
  }

  /* Hooks of a function component (memoizedState linked list) */
  function readHooks(f) {
    const hooks = [];
    let h = safe(() => f.memoizedState, null), i = 0;
    const isFn = [T.Function, T.ForwardRef, T.SimpleMemo, T.Indeterminate].indexOf(safe(() => f.tag, -1)) >= 0;
    if (!isFn) return hooks;
    while (h && i < 200) {
      const ms = safe(() => h.memoizedState, undefined);
      const q = safe(() => h.queue, null);
      let kind = "Hook", value = ms, dispatch = null;
      if (q && safe(() => typeof q.dispatch === "function", false)) {
        dispatch = safe(() => q.dispatch, null);
        const red = safe(() => q.lastRenderedReducer, null);
        // useState uses React's basicStateReducer: (s, a) => typeof a === "function" ? a(s) : a
        // Production builds minify its name, so recognise it by its body.
        const src = safe(() => Function.prototype.toString.call(red), "");
        const basic = nameOf(red) === "basicStateReducer" ||
          (/typeof\s*\w+\s*===?\s*["']function["']|["']function["']\s*===?\s*typeof/.test(src) && src.length < 160);
        kind = basic ? "State" : "Reducer";
      } else if (ms && typeof ms === "object" && safe(() => "tag" in ms && "create" in ms && ("deps" in ms || "inst" in ms || "destroy" in ms), false)) {
        const tg = safe(() => ms.tag, 0);
        kind = (tg & 4) ? "LayoutEffect" : (tg & 8) ? "Effect" : (tg & 2) ? "InsertionEffect" : "Effect";
        value = safe(() => ms.deps, null);
      } else if (Array.isArray(ms) || safe(() => Object.prototype.toString.call(ms) === "[object Array]", false)) {
        if (safe(() => ms.length === 2, false)) { kind = typeof safe(() => ms[0]) === "function" ? "Callback" : "Memo"; value = safe(() => ms[0]); }
      } else if (ms && typeof ms === "object" && safe(() => { const k = Object.keys(ms); return k.length === 1 && k[0] === "current"; }, false)) {
        kind = "Ref"; value = safe(() => ms.current);
      } else if (typeof ms === "string" && /^:r[\w]*:$|^«r\w*»$/.test(ms)) kind = "Id";
      hooks.push({ index: i, kind, value, dispatch });
      h = safe(() => h.next, null); i++;
    }
    return hooks;
  }

  function contextsOf(f) {
    const out = [];
    let c = safe(() => f.dependencies && f.dependencies.firstContext, null), i = 0;
    while (c && i++ < 50) {
      out.push({ name: ctxName(safe(() => c.context, null)), value: safe(() => c.memoizedValue, undefined) });
      c = safe(() => c.next, null);
    }
    return out;
  }

  /* ── Preact 10 ─────────────────────────────────────────────────── */
  function isVNode(v) { return safe(() => v && typeof v === "object" && "type" in v && "props" in v && ("__k" in v || "__e" in v), false); }
  function pName(type) {
    if (typeof type === "string") return type;
    return safe(() => type.displayName || type.name, "") || "Anonymous";
  }
  function pKind(vn) {
    const t = safe(() => vn.type, null);
    if (typeof t === "string") return "host";
    if (typeof t !== "function") return null;
    if (safe(() => t.prototype && typeof t.prototype.render === "function", false)) return "class";
    return "function";
  }
  function pChildren(vn) { const k = safe(() => vn.__k, null); return k ? safe(() => Array.from(k), []).filter(Boolean) : []; }
  function pHostNodes(vn, max) {
    const out = [];
    (function w(v, d) {
      if (!v || out.length >= (max || 20) || d > 400) return;
      if (typeof safe(() => v.type, null) === "string") { const e = safe(() => v.__e, null); if (e) out.push(e); return; }
      pChildren(v).forEach((c) => w(c, d + 1));
    })(vn, 0);
    return out;
  }
  function pHooks(vn) {
    const c = safe(() => vn.__c, null);
    const list = safe(() => Array.from(c.__H.__), []);
    return list.map((h, i) => {
      const v = safe(() => h.__);
      const args = safe(() => h.__H, undefined);
      if (safe(() => h.c && "__c" in h.c, false)) {
        const ctx = h.c;
        const prov = safe(() => c.context && c.context[ctx.__c], null);
        return { index: i, kind: "Context", value: prov ? safe(() => prov.props.value) : safe(() => ctx.__) };
      }
      if (safe(() => Array.isArray(v) && v.length === 2 && typeof v[1] === "function", false)) return { index: i, kind: "State", value: safe(() => v[0]), dispatch: safe(() => v[1], null) };
      if (args !== undefined) {
        if (typeof v === "function") return { index: i, kind: "Effect / Callback", value: args };
        if (v && typeof v === "object" && safe(() => { const k = Object.keys(v); return k.length === 1 && k[0] === "current"; }, false)) return { index: i, kind: "Ref", value: safe(() => v.current) };
        return { index: i, kind: "Memo", value: v };
      }
      if (typeof v === "string") return { index: i, kind: "Id", value: v };
      return { index: i, kind: "Hook", value: v };
    });
  }

  /* ── panel ─────────────────────────────────────────────────────── */
  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "rx-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", function () { pick(); });
    pickBtn.title = "Select a component by tapping it on the page";
    const refreshBtn = ui.button("↻", function () { rebuild(true); });
    refreshBtn.title = "Refresh tree";
    const search = ui.input("Search components", function (v) { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const hostLbl = ui.el("label", "mdt-net-preserve");
    const hostCb = ui.el("input"); hostCb.type = "checkbox";
    hostCb.addEventListener("change", function () { showHost = hostCb.checked; rebuild(true); });
    hostLbl.appendChild(hostCb); hostLbl.appendChild(document.createTextNode(" DOM"));
    const ver = ui.el("span", "rx-version");
    [pickBtn, refreshBtn, search, hostLbl, ver].forEach(function (n) { tb.appendChild(n); });
    wrap.appendChild(tb);
    const split = ui.split();
    wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "rx-tree");
    split.left.appendChild(treeEl);
    const detail = ui.el("div", "rx-detail");
    split.right.appendChild(detail);

    let roots = [], selected = null, filter = "", showHost = false, timer = null, sig = "";
    const expanded = new Set(), collapsed = new Set();
    let lastSelState = null, lastSelProps = null;

    function findRoots() {
      const found = [];
      const seen = new Set();
      const add = function (fiberRoot) {
        if (!fiberRoot) return;
        const cont = safe(() => fiberRoot.containerInfo, null);
        const key = cont ? (cont) : fiberRoot;
        if (seen.has(key)) return;
        seen.add(key); found.push(fiberRoot);
      };
      const all = document.getElementsByTagName("*");
      let anyFiber = null;
      for (let i = 0; i < all.length && i < 20000; i++) {
        const w = unwrap(all[i]);
        let keys;
        try { keys = Object.keys(w); } catch (e) { continue; }
        for (let j = 0; j < keys.length; j++) {
          const k = keys[j];
          if (k.indexOf("__reactContainer$") === 0) add(safe(() => w[k].stateNode, null));
          else if (k === "_reactRootContainer") { const rc = safe(() => w[k], null); add(safe(() => rc._internalRoot, null) || rc); }
          else if (!anyFiber && (k.indexOf("__reactFiber$") === 0 || k.indexOf("__reactInternalInstance$") === 0)) anyFiber = safe(() => w[k], null);
        }
      }
      if (!found.length && anyFiber) {
        let f = anyFiber, n = 0;
        while (f && safe(() => f.tag, -1) !== T.HostRoot && n++ < 5000) f = safe(() => f.return, null);
        if (f) add(safe(() => f.stateNode, null));
      }
      return found;
    }
    function findPreactRoots() {
      const out = [];
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 20000; i++) {
        const w = unwrap(all[i]);
        let v = null;
        try { if (Object.prototype.hasOwnProperty.call(w, "__k")) v = w.__k; } catch (e) {}
        if (v && isVNode(v)) out.push({ vnode: v, container: all[i] });
      }
      return out;
    }
    function buildPreactTree(entry, idx) {
      const top = { name: "Preact root" + (idx ? " " + (idx + 1) : ""), kind: "root", preact: true, badges: [], key: null, fiber: entry.vnode, container: entry.container, children: [], path: "p" + idx, parent: null, depth: 0 };
      let budget = 20000;
      (function walk(vn, parent) {
        pChildren(vn).forEach(function (c) {
          if (budget-- <= 0) return;
          const kind = pKind(c);
          let target = parent;
          if (kind && (kind !== "host" || showHost)) {
            const node = { name: pName(safe(() => c.type, null)), kind: kind, preact: true, badges: [], fiber: c, key: safe(() => c.key, null), children: [], parent: parent, depth: parent.depth + 1 };
            if (/^Memo\(/.test(node.name)) node.badges.push("Memo");
            node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
            parent.children.push(node);
            target = node;
          }
          walk(c, target);
        });
      })(entry.vnode, top);
      return top;
    }

    function buildTree(fiberRoot, idx) {
      const cur = safe(() => fiberRoot.current, null);
      const top = { name: "Root" + (idx ? " " + (idx + 1) : ""), kind: "root", badges: [], key: null, fiber: cur, children: [], path: "r" + idx, parent: null, depth: 0 };
      let budget = 20000;
      (function walk(f, parent, skipType) {
        let n = 0;
        while (f && budget-- > 0 && n++ < 10000) {
          const info = describe(f);
          let target = parent;
          const t = safe(() => f.type, null);
          const isSkippedInner = skipType && t === skipType;
          if ((info.show || (showHost && info.host)) && !isSkippedInner) {
            const node = { name: info.name, kind: info.kind, badges: info.badges || [], fiber: f, key: safe(() => f.key, null), children: [], parent: parent, depth: parent.depth + 1 };
            node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
            parent.children.push(node);
            target = node;
          }
          const ch = safe(() => f.child, null);
          if (ch) walk(ch, target, info.skipInnerType || null);
          f = safe(() => f.sibling, null);
          skipType = null;
        }
      })(safe(() => cur.child, null), top, null);
      return top;
    }

    function signature(nodes) {
      let s = "";
      (function w(list) { list.forEach(function (n) { s += n.name + (n.key != null ? "=" + n.key : "") + "(" ; w(n.children); s += ")"; }); })(nodes);
      return s;
    }

    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const fr = findRoots();
      const pr = findPreactRoots();
      hasPreact = pr.length > 0; hasReact = fr.length > 0;
      const trees = fr.map(buildTree).concat(pr.map(buildPreactTree));
      const s = signature(trees);
      const selPath = selected ? selected.path : null;
      roots = trees;
      if (!force && s === sig) { reselect(selPath, false); return; }
      sig = s;
      reselect(selPath, true);
      renderTree();
      if (!roots.length) {
        detail.textContent = "";
        detail.appendChild(ui.empty("No React or Preact app found on this page.\n\nReact 16–19 and Preact 10 roots are detected automatically."));
      }
      updateVersion();
    }
    function reselect(path, structural) {
      if (!path) { if (!selected && roots.length) select(firstComponent(), false); return; }
      const n = byPath(path);
      if (n) {
        const changed = n.preact ? true : safe(() => n.fiber.memoizedProps !== lastSelProps || n.fiber.memoizedState !== lastSelState, true);
        selected = n;
        if (changed) renderDetail();
      } else if (structural) { selected = null; renderDetail(); }
    }
    function byPath(p) {
      let hit = null;
      (function w(list) { list.forEach(function (n) { if (hit) return; if (n.path === p) hit = n; else w(n.children); }); })(roots);
      return hit;
    }
    function firstComponent() {
      let hit = null;
      (function w(list) { list.forEach(function (n) { if (!hit && n.kind !== "root") hit = n; if (!hit) w(n.children); }); })(roots);
      return hit;
    }
    let hasPreact = false, hasReact = false;
    function updateVersion() {
      const v = safe(() => W.React && W.React.version, "");
      const libs = [];
      if (hasReact) libs.push(v ? "React " + v : "React");
      if (hasPreact) libs.push("Preact");
      ver.textContent = roots.length ? libs.join(" + ") + " · " + roots.length + " root" + (roots.length > 1 ? "s" : "") : "";
    }

    function isOpen(n) {
      if (collapsed.has(n.path)) return false;
      if (expanded.has(n.path)) return true;
      return n.depth < 8;
    }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0; }
    function subtreeMatches(n) { if (matches(n)) return true; return n.children.some(subtreeMatches); }

    function renderTree() {
      treeEl.textContent = "";
      const frag = document.createDocumentFragment();
      let count = 0;
      (function w(list) {
        list.forEach(function (n) {
          if (count > 4000) return;
          if (filter && !subtreeMatches(n)) return;
          count++;
          const row = ui.el("div", "rx-row k-" + n.kind + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + (n.depth) * 12) + "px";
          const open = filter ? true : isOpen(n);
          const arrow = ui.el("span", "rx-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "rx-name", n.kind === "host" ? n.name : n.name));
          if (n.key != null) { const k = ui.el("span", "rx-key", " key="); k.appendChild(ui.el("b", "", JSON.stringify(String(n.key)))); row.appendChild(k); }
          n.badges.forEach(function (b) { row.appendChild(ui.el("span", "rx-badge", b)); });
          arrow.addEventListener("click", function (e) {
            e.stopPropagation();
            if (isOpen(n)) { collapsed.add(n.path); expanded.delete(n.path); } else { expanded.add(n.path); collapsed.delete(n.path); }
            renderTree();
          });
          row.addEventListener("click", function () { select(n, true); });
          row.addEventListener("mouseenter", function () { const hn = (n.preact ? pHostNodes(n.fiber, 1) : hostNodes(n.fiber, 1))[0]; if (hn) api.page.highlight(hn); });
          row.addEventListener("mouseleave", function () { api.page.unhighlight(); });
          n._row = row;
          frag.appendChild(row);
          if (open) w(n.children);
        });
      })(roots);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function select(n, userAction) {
      selected = n;
      if (!n) { renderDetail(); return; }
      let p = n.parent;
      while (p) { if (!isOpen(p)) { expanded.add(p.path); collapsed.delete(p.path); } p = p.parent; }
      if (userAction !== false) renderTree();
      renderDetail();
    }

    function editBox(anchor, initial, onSave) {
      const box = ui.el("div", "rx-editbox");
      const inp = ui.input("JSON or text");
      inp.value = initial;
      const ok = ui.button("Set", function () { onSave(inp.value); box.remove(); });
      const cancel = ui.button("✕", function () { box.remove(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { onSave(inp.value); box.remove(); } if (e.key === "Escape") box.remove(); });
      box.appendChild(inp); box.appendChild(ok); box.appendChild(cancel);
      anchor.after(box); inp.focus(); inp.select();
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

    function propRow(parent, key, value, opts) {
      const r = ui.el("div", "rx-prop");
      if (opts && opts.hook) r.appendChild(ui.el("span", "rx-hookname", opts.hook));
      if (key !== null) r.appendChild(ui.el("span", "rx-k", key + ":"));
      const v = ui.el("div", "rx-v");
      v.appendChild(ui.inspect(value, {}));
      r.appendChild(v);
      if (opts && opts.onEdit && typeof value !== "function") {
        const e = ui.el("span", "rx-edit", "✎");
        e.title = "Edit value";
        e.addEventListener("click", function () { editBox(r, initialText(value), opts.onEdit); });
        r.appendChild(e);
      }
      parent.appendChild(r);
    }

    function renderDetail() {
      detail.textContent = "";
      const n = selected;
      if (!n) { detail.appendChild(ui.empty(roots.length ? "Select a component" : "No React app found on this page.")); return; }
      const f = n.fiber;
      if (n.preact) { renderPreactDetail(n); return; }
      lastSelProps = safe(() => f.memoizedProps, null);
      lastSelState = safe(() => f.memoizedState, null);
      const title = ui.el("div", "rx-title");
      title.appendChild(document.createTextNode(n.kind === "root" ? n.name : "<" + n.name + ">"));
      n.badges.forEach(function (b) { title.appendChild(ui.el("span", "rx-badge", b)); });
      if (n.kind === "class") title.appendChild(ui.el("span", "rx-badge", "class"));
      detail.appendChild(title);

      const actions = ui.el("div", "rx-actions");
      const hosts = hostNodes(f, 20);
      if (hosts.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(hosts[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (hosts[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(hosts[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      actions.appendChild(ui.button("$r → console", function () { storeR(n); }));
      actions.appendChild(ui.button("↻", function () { renderDetail(); }));
      detail.appendChild(actions);

      if (n.kind === "root") {
        detail.appendChild(ui.el("div", "rx-note", "Container: " + safe(() => { const c = (f.stateNode.containerInfo); return "<" + c.localName + (c.id ? "#" + c.id : "") + ">"; }, "?")));
        return;
      }
      if (n.key != null) { detail.appendChild(ui.el("div", "rx-sec", "key")); propRow(detail, null, String(n.key)); }

      // props
      const props = safe(() => f.memoizedProps, null);
      detail.appendChild(ui.el("div", "rx-sec", "props"));
      const pkeys = props && typeof props === "object" ? safe(() => Object.keys(props), []) : [];
      if (!pkeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
      pkeys.forEach(function (k) { propRow(detail, k, safe(() => props[k])); });

      // class state
      if (n.kind === "class") {
        const inst = safe(() => f.stateNode, null);
        const st = safe(() => inst.state, null);
        detail.appendChild(ui.el("div", "rx-sec", "state"));
        const skeys = st && typeof st === "object" ? safe(() => Object.keys(st), []) : [];
        if (!skeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
        skeys.forEach(function (k) {
          propRow(detail, k, safe(() => st[k]), {
            onEdit: function (txt) {
              try { const o = new W.Object(); o[k] = toPageValue(txt); inst.setState(o); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 50); }
              catch (e) { api.console.error("setState failed: " + e.message); }
            }
          });
        });
      }

      // hooks
      const hooks = readHooks(f);
      if (hooks.length) {
        detail.appendChild(ui.el("div", "rx-sec", "hooks"));
        hooks.forEach(function (h) {
          propRow(detail, null, h.value, {
            hook: (h.index + 1) + " " + h.kind + ":",
            onEdit: h.dispatch ? function (txt) {
              try { h.dispatch.call(null, toPageValue(txt)); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 50); }
              catch (e) { api.console.error("dispatch failed: " + e.message); }
            } : null
          });
        });
        detail.appendChild(ui.el("div", "rx-note", "Custom hook names are not available without source maps; hooks are listed in call order."));
      }

      // context
      const ctx = contextsOf(f);
      if (ctx.length) {
        detail.appendChild(ui.el("div", "rx-sec", "context"));
        ctx.forEach(function (c) { propRow(detail, c.name, c.value); });
      }

      // rendered by
      detail.appendChild(ui.el("div", "rx-sec", "rendered by"));
      let p = n.parent, any = false;
      while (p && p.kind !== "root") {
        any = true;
        const o = ui.el("div", "rx-owner", p.name);
        const target = p;
        o.addEventListener("click", function () { select(target, true); });
        detail.appendChild(o);
        p = p.parent;
      }
      if (!any) detail.appendChild(ui.el("div", "rx-note", "Root"));

      // source (development builds)
      const src = safe(() => f._debugSource, null);
      if (src && safe(() => src.fileName, "")) {
        detail.appendChild(ui.el("div", "rx-sec", "source"));
        const s = ui.el("div", "rx-src", String(src.fileName) + ":" + src.lineNumber);
        s.title = "Source location recorded by React's development build";
        s.style.textDecoration = "none"; s.style.cursor = "default";
        detail.appendChild(s);
      }
    }

    /* Preact: props / state / hooks of a vnode */
    let lastPreactSnap = "";
    function renderPreactDetail(n) {
      const vn = n.fiber, comp = safe(() => vn.__c, null);
      const title = ui.el("div", "rx-title");
      title.appendChild(document.createTextNode(n.kind === "root" ? n.name : "<" + n.name + ">"));
      title.appendChild(ui.el("span", "rx-badge", "Preact"));
      if (n.kind === "class") title.appendChild(ui.el("span", "rx-badge", "class"));
      detail.appendChild(title);
      const actions = ui.el("div", "rx-actions");
      const hosts = pHostNodes(vn, 20);
      if (hosts.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(hosts[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (hosts[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(hosts[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      if (n.kind !== "root") actions.appendChild(ui.button("$r → console", function () { storeR(n); }));
      actions.appendChild(ui.button("↻", function () { renderDetail(); }));
      detail.appendChild(actions);
      if (n.kind === "root") { detail.appendChild(ui.el("div", "rx-note", "Container: " + safe(() => { const c = (n.container); return "<" + c.localName + (c.id ? "#" + c.id : "") + ">"; }, "?"))); return; }
      if (n.key != null) { detail.appendChild(ui.el("div", "rx-sec", "key")); propRow(detail, null, String(n.key)); }
      const props = safe(() => vn.props, null);
      detail.appendChild(ui.el("div", "rx-sec", "props"));
      const pkeys = props ? safe(() => Object.keys(props), []).filter(function (k) { return k !== "children"; }) : [];
      if (!pkeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
      pkeys.forEach(function (k) { propRow(detail, k, safe(() => props[k])); });
      if (n.kind === "class" && comp) {
        const st = safe(() => comp.state, null);
        detail.appendChild(ui.el("div", "rx-sec", "state"));
        const skeys = st ? safe(() => Object.keys(st), []) : [];
        if (!skeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
        skeys.forEach(function (k) {
          propRow(detail, k, safe(() => st[k]), { onEdit: function (txt) {
            try { const o = new W.Object(); o[k] = toPageValue(txt); comp.setState(o); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 80); }
            catch (e) { api.console.error("setState failed: " + e.message); }
          } });
        });
      }
      const hooks = pHooks(vn);
      if (hooks.length) {
        detail.appendChild(ui.el("div", "rx-sec", "hooks"));
        hooks.forEach(function (h) {
          propRow(detail, null, h.value, { hook: (h.index + 1) + " " + h.kind + ":", onEdit: h.dispatch ? function (txt) {
            try { h.dispatch.call(null, toPageValue(txt)); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 80); }
            catch (e) { api.console.error("dispatch failed: " + e.message); }
          } : null });
        });
      }
      detail.appendChild(ui.el("div", "rx-sec", "rendered by"));
      let p = n.parent, any = false;
      while (p && p.kind !== "root") { any = true; const o = ui.el("div", "rx-owner", p.name); const t = p; o.addEventListener("click", function () { select(t, true); }); detail.appendChild(o); p = p.parent; }
      if (!any) detail.appendChild(ui.el("div", "rx-note", "Root"));
    }

    function storeR(n) {
      if (n.preact) {
        try {
          const vn = n.fiber;
          let val = safe(() => vn.__c, null);
          if (n.kind !== "class") { val = new W.Object(); val.props = vn.props; const arr = new W.Array(); pHooks(vn).forEach(function (h) { arr.push(h.value); }); val.hooks = arr; val.type = vn.type; }
          W.$r = val; api.console.log("$r =", unwrap(val)); api.toast("$r is now available in the console");
        } catch (e) { api.console.error("Could not set $r: " + e.message); }
        return;
      }
      try {
        const f = n.fiber;
        let val;
        if (n.kind === "class") val = f.stateNode;
        else {
          val = new W.Object();
          val.props = f.memoizedProps;
          const arr = new W.Array();
          readHooks(f).forEach(function (h) { arr.push(h.value); });
          val.hooks = arr;
          val.type = f.type;
        }
        W.$r = val;
        api.console.log("$r =", unwrap(val));
        api.toast("$r is now available in the console");
      } catch (e) { api.console.error("Could not set $r: " + e.message); }
    }

    function fiberFromNode(node) {
      let el = node ? unwrap(node) : null, n = 0;
      while (el && n++ < 200) {
        let keys = [];
        try { keys = Object.keys(el); } catch (e) {}
        for (let i = 0; i < keys.length; i++) {
          if (keys[i].indexOf("__reactFiber$") === 0 || keys[i].indexOf("__reactInternalInstance$") === 0) return safe(() => el[keys[i]], null);
        }
        el = safe(() => el.parentNode, null);
      }
      return null;
    }
    function nodeForFiber(f) {
      // climb to the nearest shown component, then find it in the tree
      let x = f, guard = 0;
      while (x && guard++ < 5000) {
        let hit = null;
        (function w(list) { list.forEach(function (n) { if (hit) return; if (n.fiber === x || safe(() => n.fiber.alternate === x, false)) hit = n; else w(n.children); }); })(roots);
        if (hit) return hit;
        x = safe(() => x.return, null);
      }
      return null;
    }
    function preactFromDom(node) {
      const x = (node);
      let best = null, bestDepth = -1;
      (function w(list) {
        list.forEach(function (n) {
          if (n.preact && n.kind !== "root" && n.depth > bestDepth) {
            const hs = pHostNodes(n.fiber, 50);
            if (hs.some(function (h) { const xh = (h); return xh === x || safe(() => xh.contains(x), false); })) { best = n; bestDepth = n.depth; }
          }
          w(n.children);
        });
      })(roots);
      return best;
    }
    function selectFromDom(node) {
      const f = fiberFromNode(node);
      if (!f) {
        rebuild(true);
        const pn = hasPreact ? preactFromDom(node) : null;
        if (pn) { select(pn, true); return; }
        api.toast("No React or Preact component for this element"); return;
      }
      rebuild(true);
      const n = nodeForFiber(f);
      if (n) select(n, true);
    }
    function pick() {
      api.page.pick().then(function (node) { if (node) selectFromDom(node); });
    }

    let visible = false;
    return {
      onShow: function () {
        visible = true;
        rebuild(true);
        clearInterval(timer);
        timer = setInterval(function () { if (visible) rebuild(false); }, 1700);
      },
      onHide: function () { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate: function () { sig = ""; selected = null; if (visible) setTimeout(function () { rebuild(true); }, 300); },
      onElementSelected: function (node) { if (visible) selectFromDom(node); },
      dispose: function () { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "react",
    title: "React",
    icon: ICON,
    order: 60,
    detect: function () {
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 3000; i++) {
        let w; try { w = (all[i]); } catch (e) { continue; }
        let keys; try { keys = Object.keys(w); } catch (e) { continue; }
        for (let j = 0; j < keys.length; j++) { const k = keys[j]; if (k.indexOf("__react") === 0 || k === "_reactRootContainer" || (k === "__k" && w.__k && typeof w.__k === "object")) return true; }
      }
      return false;
    },
    description: "React components: props, state, hooks, context",
    mount: createPanel
  });
})();

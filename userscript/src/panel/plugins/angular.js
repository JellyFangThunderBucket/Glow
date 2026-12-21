/**
 * MobiDevTools v4 — built-in plugin: Angular
 *
 * Component tree of Angular (Ivy, v9+) applications.
 *
 * Development builds expose Angular's debugging API on window.ng
 * (getComponent, getDirectiveMetadata, getListeners, getDirectives,
 * applyChanges, isSignal…): the tab then shows each component's
 * properties and signals (editable live), inputs, outputs, host directives
 * and event listeners. Production builds remove that API: the tab still
 * shows the component tree, built from the component host elements.
 *
 * Built only on the public plugin API (see PLUGINS.md).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2L3 5.5l1.4 12L12 22l7.6-4.5L21 5.5z", "M12 5.5L7 17h2l1-2.6h4L15 17h2z", "M10.7 12.6L12 9.3l1.3 3.3z"];
  const CSS = `
    .ng-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .ng-tree { font:12px var(--mono); padding:4px 0; }
    .ng-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:1px 6px; min-height:var(--touch-sm); -webkit-tap-highlight-color:transparent; }
    .ng-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .ng-row.sel { background:var(--glow-selected, #5a1a2c); }
    .ng-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .ng-name { color:var(--glow-angular, #f06292); }
    .ng-tag { color:var(--dim); font-size:11px; }
    .ng-detail { padding:6px 10px 16px; }
    .ng-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font:14px var(--mono); color:var(--glow-angular, #f06292); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .ng-badge { font:9px/14px var(--ui); background:var(--bg3, #6d1b3b); color:var(--wht, #eee); border-radius:3px; padding:0 4px; }
    .ng-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .ng-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .ng-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font:12px var(--mono); }
    .ng-prop > .k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .ng-prop > .v { flex:1; min-width:0; }
    .ng-prop .sig { color:var(--pur); font-size:10px; }
    .ng-edit { color:var(--acc); cursor:pointer; font-size:11px; padding:0 4px; flex-shrink:0; }
    .ng-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .ng-editbox input { flex:1; }
    .ng-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .ng-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
  `;
  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }

  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "ng-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", () => api.page.pick().then((n) => { if (n) selectFromDom(n); }));
    const refreshBtn = ui.button("↻", () => rebuild(true));
    const search = ui.input("Search components", (v) => { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const ver = ui.el("span", "ng-version");
    [pickBtn, refreshBtn, search, ver].forEach((n) => tb.appendChild(n));
    wrap.appendChild(tb);
    const split = ui.split(); wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "ng-tree"); split.left.appendChild(treeEl);
    const detail = ui.el("div", "ng-detail"); split.right.appendChild(detail);

    let roots = [], selected = null, filter = "", timer = null, sig = "", visible = false, snap = "";
    const collapsed = new Set();
    const ng = () => safe(() => (W.ng && typeof W.ng.getComponent === "function") ? W.ng : null, null);

    function hostName(el) {
      const inst = ng() ? safe(() => ng().getComponent(el), null) : null;
      if (inst) return { name: safe(() => inst.constructor.name, "") || el.localName, inst };
      return null;
    }
    function isHostProd(el) {
      if (el.hasAttribute("ng-version")) return true;
      for (const a of el.attributes) if (a.name.indexOf("_nghost-") === 0) return true;
      return false;
    }
    function build() {
      const rootsEl = Array.from(document.querySelectorAll("[ng-version]"));
      const dev = !!ng();
      let budget = 8000;
      return rootsEl.map((rootEl, idx) => {
        const top = { name: "Application" + (idx ? " " + (idx + 1) : ""), kind: "app", el: rootEl, children: [], depth: 0, parent: null, path: "a" + idx };
        (function walk(el, parent) {
          for (const child of Array.from(el.children)) {
            if (budget-- <= 0) return;
            let target = parent;
            const info = dev ? hostName(child) : (isHostProd(child) ? { name: child.localName, inst: null } : null);
            if (info) {
              const node = { name: info.name, tag: child.localName, kind: "comp", el: child, inst: info.inst, children: [], depth: parent.depth + 1, parent };
              node.path = parent.path + "/" + node.tag + "#" + parent.children.length;
              parent.children.push(node);
              target = node;
            }
            walk(child, target);
          }
        })({ children: [rootEl] }, top);
        return top;
      });
    }
    function signature(list) {
      let s = ""; (function w(l) { l.forEach((n) => { s += n.path + "("; w(n.children); s += ")"; }); })(list); return s;
    }
    function byPath(p) { let hit = null; (function w(l) { l.forEach((n) => { if (!hit) { if (n.path === p) hit = n; else w(n.children); } }); })(roots); return hit; }
    function firstComp() { let hit = null; (function w(l) { l.forEach((n) => { if (!hit && n.kind === "comp") hit = n; if (!hit) w(n.children); }); })(roots); return hit; }

    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const t = build(); const s = signature(t);
      const selPath = selected ? selected.path : null;
      roots = t;
      if (!force && s === sig) { if (selPath) { selected = byPath(selPath); renderDetail(true); } return; }
      sig = s;
      selected = (selPath && byPath(selPath)) || firstComp();
      renderTree(); renderDetail(false);
      const v = safe(() => document.querySelector("[ng-version]").getAttribute("ng-version"), "");
      ver.textContent = roots.length ? "Angular " + v + (ng() ? " · dev" : " · production") : "";
    }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0 || (n.tag || "").indexOf(filter) >= 0; }
    function subMatch(n) { return matches(n) || n.children.some(subMatch); }
    function renderTree() {
      treeEl.textContent = "";
      if (!roots.length) { treeEl.appendChild(ui.empty("No Angular app found on this page.\n\nAngular 9+ applications (Ivy) are detected by their root element (ng-version).")); return; }
      const frag = document.createDocumentFragment(); let count = 0;
      (function w(list) {
        list.forEach((n) => {
          if (count > 4000 || (filter && !subMatch(n))) return;
          count++;
          const row = ui.el("div", "ng-row" + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + n.depth * 12) + "px";
          const open = filter ? true : !collapsed.has(n.path);
          const arrow = ui.el("span", "ng-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "ng-name", n.kind === "app" ? n.name : n.name));
          if (n.tag && n.tag !== n.name) row.appendChild(ui.el("span", "ng-tag", "<" + n.tag + ">"));
          arrow.addEventListener("click", (e) => { e.stopPropagation(); if (collapsed.has(n.path)) collapsed.delete(n.path); else collapsed.add(n.path); renderTree(); });
          ui.onTap(row, () => { selected = n; renderTree(); renderDetail(false); });
          row.addEventListener("mouseenter", () => api.page.highlight(n.el));
          row.addEventListener("mouseleave", () => api.page.unhighlight());
          n._row = row; frag.appendChild(row);
          if (open) w(n.children);
        });
      })(roots);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function toPage(text) { const t = String(text).trim(); if (t === "undefined") return undefined; try { return W.JSON.parse(t); } catch (e) { return t; } }
    function asText(v) { if (typeof v === "string") return JSON.stringify(v); if (v === undefined) return "undefined"; try { return W.JSON.stringify(v); } catch (e) { return String(v); } }
    function isSignal(v) { return typeof v === "function" && !!safe(() => ng() && ng().isSignal && ng().isSignal(v), false); }
    function editable(parent, row, initial, save) {
      const e = ui.el("span", "ng-edit", "✎"); e.title = "Edit value";
      e.addEventListener("click", () => {
        const box = ui.el("div", "ng-editbox"); const inp = ui.input("JSON or text"); inp.value = initial;
        const go = () => { try { save(toPage(inp.value)); api.toast("Updated"); } catch (err) { api.console.error("Edit failed: " + err.message); } box.remove(); setTimeout(() => renderDetail(false), 80); };
        inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") go(); if (ev.key === "Escape") box.remove(); });
        box.appendChild(inp); box.appendChild(ui.button("Set", go)); box.appendChild(ui.button("✕", () => box.remove()));
        row.after(box); inp.focus(); inp.select();
      });
      row.appendChild(e);
    }
    function propRow(parent, key, value, onEdit) {
      const r = ui.el("div", "ng-prop");
      r.appendChild(ui.el("span", "k", key + ":"));
      const v = ui.el("div", "v");
      if (isSignal(value)) {
        const cur = safe(() => value(), undefined);
        v.appendChild(ui.inspect(cur, {}));
        v.appendChild(ui.el("span", "sig", "  signal" + (typeof safe(() => value.set, null) === "function" ? "" : " (computed)")));
        r.appendChild(v);
        if (typeof safe(() => value.set, null) === "function") editable(parent, r, asText(cur), (nv) => { value.set(nv); });
      } else {
        v.appendChild(ui.inspect(value, {}));
        r.appendChild(v);
        if (onEdit && typeof value !== "function") editable(parent, r, asText(value), onEdit);
      }
      parent.appendChild(r);
    }
    function snapshot(n) {
      if (!n || !n.inst) return "";
      try { return Object.keys(n.inst).map((k) => { let v = n.inst[k]; if (isSignal(v)) v = v(); try { return k + "=" + W.JSON.stringify(v); } catch (e) { return k; } }).join("|"); } catch (e) { return String(Math.random()); }
    }

    function renderDetail(onlyIfChanged) {
      const n = selected;
      if (onlyIfChanged) { const s = snapshot(n); if (s === snap) return; }
      snap = snapshot(n);
      detail.textContent = "";
      if (!n) { if (roots.length) detail.appendChild(ui.empty("Select a component")); return; }
      const title = ui.el("div", "ng-title");
      title.appendChild(document.createTextNode(n.kind === "app" ? n.name : n.name));
      if (n.tag) title.appendChild(ui.el("span", "ng-badge", "<" + n.tag + ">"));
      detail.appendChild(title);
      const actions = ui.el("div", "ng-actions");
      actions.appendChild(ui.button("Inspect DOM", () => api.page.reveal(n.el)));
      actions.appendChild(ui.button("Scroll into view", () => { try { (n.el).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(n.el); setTimeout(api.page.unhighlight, 1500); }));
      if (n.inst) actions.appendChild(ui.button("$ng → console", () => { try { W.$ng = n.inst; api.console.log("$ng =", unwrap(n.inst)); api.toast("$ng is now available in the console"); } catch (e) {} }));
      detail.appendChild(actions);
      if (n.kind === "app") {
        detail.appendChild(ui.el("div", "ng-note", ng() ? "Development build: select a component to see its properties, inputs, outputs and listeners." : "Production build: Angular removes its debugging API, so only the component tree (from the host elements) is available. Run a development build (ng serve) to inspect properties, inputs, outputs and listeners."));
        return;
      }
      if (!n.inst) { detail.appendChild(ui.el("div", "ng-note", "Production build: properties are not available.")); return; }
      const G = ng();
      const inst = n.inst;
      const meta = safe(() => G.getDirectiveMetadata(inst), null);
      const inputs = meta ? safe(() => Object.keys(meta.inputs || {}), []) : [];
      const outputs = meta ? safe(() => Object.keys(meta.outputs || {}), []) : [];
      const apply = () => { try { G.applyChanges(inst); } catch (e) {} };
      if (inputs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "inputs"));
        inputs.forEach((pub) => { const priv = safe(() => { const m = meta.inputs[pub]; return typeof m === "string" ? m : (m && m[0]) || pub; }, pub); propRow(detail, pub, safe(() => inst[priv]), (v) => { inst[priv] = v; apply(); }); });
      }
      if (outputs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "outputs"));
        outputs.forEach((o) => detail.appendChild(ui.el("div", "ng-prop", "(" + o + ")")));
      }
      const skip = new Set(inputs.map((p) => safe(() => { const m = meta.inputs[p]; return typeof m === "string" ? m : (m && m[0]) || p; }, p)).concat(outputs));
      const props = safe(() => Object.keys(inst), []).filter((k) => !skip.has(k) && !/^(__|ɵ)/.test(k));
      detail.appendChild(ui.el("div", "ng-sec", "properties"));
      if (!props.length) detail.appendChild(ui.el("div", "ng-note", "(none)"));
      props.forEach((k) => propRow(detail, k, safe(() => inst[k]), (v) => { inst[k] = v; apply(); }));
      const dirs = safe(() => Array.from(G.getDirectives(n.el)), []);
      if (dirs.length) { detail.appendChild(ui.el("div", "ng-sec", "directives on the host")); dirs.forEach((d) => detail.appendChild(ui.el("div", "ng-prop", safe(() => d.constructor.name, "directive")))); }
      const lis = safe(() => Array.from(G.getListeners(n.el)), []);
      if (lis.length) {
        detail.appendChild(ui.el("div", "ng-sec", "listeners"));
        lis.forEach((l) => detail.appendChild(ui.el("div", "ng-prop", "(" + safe(() => l.name, "?") + ")  " + safe(() => l.type, "") + (safe(() => l.useCapture, false) ? " · capture" : ""))));
      }
      const provs = safe(() => Array.from(G.ɵgetInjectorProviders(G.getInjector(n.el))), []);
      if (provs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "injector providers"));
        provs.slice(0, 40).forEach((p) => detail.appendChild(ui.el("div", "ng-prop", safe(() => p.token && (p.token.name || p.token._desc || String(p.token)), "token"))));
      }
      if (meta) {
        detail.appendChild(ui.el("div", "ng-sec", "change detection"));
        detail.appendChild(ui.el("div", "ng-prop", safe(() => meta.onPush ? "OnPush" : "Default", "Default") + safe(() => ["", " · emulated encapsulation", " · no encapsulation", " · shadow DOM"][meta.encapsulation] || "", "")));
      }
      detail.appendChild(ui.el("div", "ng-sec", "parents"));
      let p = n.parent, any = false;
      while (p && p.kind !== "app") { any = true; const o = ui.el("div", "ng-prop", p.name); o.style.cursor = "pointer"; o.style.color = "var(--glow-angular, #f06292)"; const t = p; o.addEventListener("click", () => { selected = t; renderTree(); renderDetail(false); }); detail.appendChild(o); p = p.parent; }
      if (!any) detail.appendChild(ui.el("div", "ng-note", "Root component"));
    }

    function selectFromDom(node) {
      rebuild(true);
      const x = (node);
      let best = null, bd = -1;
      (function w(list) { list.forEach((n) => { if (n.kind === "comp" && n.depth > bd && safe(() => { const e = (n.el); return e === x || e.contains(x); }, false)) { best = n; bd = n.depth; } w(n.children); }); })(roots);
      if (!best) { api.toast("No Angular component for this element"); return; }
      selected = best; let p = best.parent; while (p) { collapsed.delete(p.path); p = p.parent; }
      renderTree(); renderDetail(false);
    }

    return {
      onShow() { visible = true; rebuild(true); clearInterval(timer); timer = setInterval(() => { if (visible) rebuild(false); }, 1700); },
      onHide() { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate() { sig = ""; selected = null; if (visible) setTimeout(() => rebuild(true), 300); },
      onElementSelected(node) { if (visible) selectFromDom(node); },
      dispose() { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "angular",
    title: "Angular",
    icon: ICON,
    order: 61.5,
    detect: function () { return !!document.querySelector("[ng-version]"); },
    description: "Angular components: properties, signals, inputs, outputs, listeners",
    mount: createPanel
  });
})();

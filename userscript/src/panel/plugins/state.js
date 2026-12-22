/**
 * MobiDevTools v4 — built-in plugin: State
 *
 * A Redux DevTools-style inspector for state managers. page-hooks.js
 * implements the Redux DevTools extension protocol (window.__REDUX_DEVTOOLS_EXTENSION__,
 * __REDUX_DEVTOOLS_EXTENSION_COMPOSE__ and .connect()), so every library that
 * supports Redux DevTools reports to this tab:
 *   Redux, Redux Toolkit, Zustand (devtools middleware), NgRx store-devtools,
 *   Jotai (devtools), MobX-state-tree, Akita, Valtio, …
 *
 * Features: action log with filter, action payload, full state, state diff,
 * time travel (jump to any recorded state), dispatch a custom action,
 * pause/clear, JSON export.
 *
 * Built on the public plugin API, plus the store registry exposed by
 * page-hooks.js in the extension sandbox (modules.__MDT_HOOKS__.stores).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2L2 7l10 5 10-5-10-5z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"];
  const CSS = `
    .st-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .st-select { background:var(--bg2); color:var(--wht); border:1px solid var(--bdr); border-radius:3px; font:12px var(--ui); height:26px; max-width:180px; }
    .st-list { font:12px var(--mono); }
    .st-row { display:flex; align-items:center; gap:8px; padding:0 8px; min-height:${"var(--touch-sm)"}; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); cursor:pointer; -webkit-tap-highlight-color:transparent; }
    .st-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
    .st-row.sel { background:var(--glow-selected, #094771); }
    .st-row.cur { box-shadow:inset 3px 0 0 var(--org); }
    .st-row.future { opacity:.45; }
    .st-idx { color:var(--dim); width:34px; text-align:right; flex-shrink:0; }
    .st-type { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--glow-property, #9cdcfe); }
    .st-row.init .st-type { color:var(--dim); }
    .st-time { color:var(--dim); font-size:10px; flex-shrink:0; }
    .st-detail { padding:6px 10px 16px; }
    .st-tabs { display:flex; gap:4px; margin:6px 0 8px; flex-wrap:wrap; }
    .st-diff { font:12px var(--mono); }
    .st-change { padding:3px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
    .st-path { color:var(--pur); margin-bottom:2px; }
    .st-vals { display:flex; gap:6px; align-items:flex-start; flex-wrap:wrap; }
    .st-old { background:rgba(244,71,71,.12); border-radius:2px; padding:0 4px; text-decoration:line-through; text-decoration-color:rgba(244,71,71,.6); }
    .st-new { background:rgba(78,201,176,.12); border-radius:2px; padding:0 4px; }
    .st-arrow { color:var(--dim); }
    .st-note { color:var(--dim); font:12px/1.55 var(--ui); padding:4px 0; }
    .st-dispatch { display:flex; gap:4px; margin:6px 0; }
    .st-dispatch input { flex:1; }
    .st-banner { padding:6px 10px; background:rgba(215,186,125,.12); color:var(--wht); font:12px var(--ui); display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  `;

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function isObj(v) { return v !== null && typeof v === "object"; }
  function keysOf(v) { return safe(() => Object.keys(v), []); }
  function same(a, b) { return a === b || (a !== a && b !== b); }

  /* Recursive state diff — paths like todos.items[2].done */
  function diff(a, b, path, out, depth) {
    if (out.length >= 300) return;
    if (same(a, b)) return;
    const arrA = safe(() => Array.isArray(a), false), arrB = safe(() => Array.isArray(b), false);
    if (depth < 10 && isObj(a) && isObj(b) && arrA === arrB) {
      if (arrA) {
        const n = Math.max(safe(() => a.length, 0), safe(() => b.length, 0));
        for (let i = 0; i < n && out.length < 300; i++) diff(safe(() => a[i]), safe(() => b[i]), path + "[" + i + "]", out, depth + 1);
        return;
      }
      const keys = new Set(keysOf(a).concat(keysOf(b)));
      keys.forEach((k) => {
        const inA = safe(() => Object.prototype.hasOwnProperty.call(a, k), false), inB = safe(() => Object.prototype.hasOwnProperty.call(b, k), false);
        const p = path ? path + (/^[A-Za-z_$][\w$]*$/.test(k) ? "." + k : "[" + JSON.stringify(k) + "]") : k;
        if (inA && !inB) out.push({ path: p, kind: "removed", old: safe(() => a[k]) });
        else if (!inA && inB) out.push({ path: p, kind: "added", now: safe(() => b[k]) });
        else diff(safe(() => a[k]), safe(() => b[k]), p, out, depth + 1);
      });
      return;
    }
    out.push({ path: path || "(state)", kind: "changed", old: a, now: b });
  }

  function createPanel(container, api) {
    const ui = api.ui, H = modules.__MDT_HOOKS__ || null;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "st-wrap");
    container.appendChild(wrap);

    let storeIdx = 0, selected = -1, view = "action", filter = "", timer = null, lastVersion = -1, visible = false, follow = true;
    let shownAction, shownView, shownControl, dispatchDraft = "";
    let shownStoreCount = -1;

    const tb = ui.toolbar();
    const sel = ui.el("select", "st-select");
    sel.addEventListener("change", () => { storeIdx = +sel.value; selected = -1; follow = true; renderAll(); });
    const search = ui.input("Filter actions", (v) => { filter = v.trim().toLowerCase(); renderList(); });
    search.style.flex = "1";
    const pauseBtn = ui.button("❚❚", () => { const s = store(); if (!s) return; s.paused = !s.paused; renderStores(); });
    pauseBtn.title = "Pause / resume recording";
    const clearBtn = ui.button("Clear", () => {
      const s = store();
      const active = s?.actions[s.current < 0 ? s.actions.length - 1 : s.current];
      if (!active) return;
      const baseline = { ...active, type: "@@INIT", action: { type: "@@INIT" }, ts: Date.now() };
      s.actions.splice(0, s.actions.length, baseline);
      s.current = -1; selected = 0; follow = true; H.storeVersion++;
      renderAll();
    });
    const exportBtn = ui.button("⬇ JSON", () => {
      const s = store(); if (!s) return;
      const W = api.page.window;
      const data = s.actions.map((a) => ({ type: a.type, time: new Date(a.ts).toISOString(), action: safe(() => JSON.parse(W.JSON.stringify(a.action)), String(a.action)), state: safe(() => JSON.parse(W.JSON.stringify(a.state)), null) }));
      ui.download("state-" + (s.name || "store").replace(/[^\w.-]+/g, "_") + ".json", JSON.stringify({ store: s.name, actions: data }, null, 2), "application/json");
    });
    [sel, search, pauseBtn, clearBtn, exportBtn].forEach((n) => tb.appendChild(n));
    wrap.appendChild(tb);
    const banner = ui.el("div", "st-banner"); banner.style.display = "none";
    wrap.appendChild(banner);
    const split = ui.split();
    wrap.appendChild(split.root);
    const list = ui.el("div", "st-list"); split.left.appendChild(list);
    const detail = ui.el("div", "st-detail"); split.right.appendChild(detail);

    const stores = () => (H && H.stores) || [];
    const store = () => stores()[storeIdx] || null;
    const canControl = s => s.kind !== "connect" || s.listeners.length > 0;

    function renderStores() {
      const ss = stores();
      if (shownStoreCount !== ss.length) {
        sel.replaceChildren();
        shownStoreCount = ss.length;
      }
      ss.forEach((s, i) => {
        const value = s.name + " (" + s.actions.length + ")";
        if (!sel.options[i]) {
          const option = ui.el("option", "", value);
          option.value = String(i);
          sel.append(option);
        } else if (sel.options[i].textContent !== value) sel.options[i].textContent = value;
      });
      const current = store();
      pauseBtn.classList.toggle("on", Boolean(current?.paused));
      pauseBtn.textContent = current?.paused ? "▶" : "❚❚";
      pauseBtn.setAttribute("aria-pressed", String(Boolean(current?.paused)));
      pauseBtn.disabled = !current;
      clearBtn.disabled = exportBtn.disabled = !current?.actions.length;
      sel.value = String(storeIdx);
      sel.style.display = ss.length > 1 ? "" : "none";
    }
    function empty() {
      list.textContent = ""; detail.textContent = "";
      const msg = !H || !H.supported ? "Page state capture is unavailable." :
        !H.early ? "Reload the page so that Glow can connect to the app's stores: state managers look for Redux DevTools only when the store is created." :
        "No store connected.\n\nSupported: Redux and Redux Toolkit (devTools on by default in development), Zustand with the devtools() middleware, NgRx with StoreDevtoolsModule, Jotai, MobX-state-tree, Akita and any library that supports Redux DevTools.\nPinia and Vuex are in the Vue tab.";
      list.appendChild(ui.empty(msg));
      if (H && H.supported && !H.early) list.appendChild(ui.button("↻ Reload page", () => api.page.reload()));
    }
    function renderAll() {
      if (!stores().length) { renderStores(); empty(); return; }
      renderStores(); renderList(); renderDetail();
    }
    function fmtDelta(a, prev) {
      if (!prev) return new Date(a.ts).toLocaleTimeString();
      const d = a.ts - prev.ts;
      return "+" + (d < 1000 ? d + " ms" : (d / 1000).toFixed(1) + " s");
    }
    function renderList() {
      const s = store(); if (!s) return;
      const scroll = list.scrollTop;
      list.textContent = "";
      const frag = document.createDocumentFragment();
      const cur = s.current;
      s.actions.forEach((a, i) => {
        if (filter && a.type.toLowerCase().indexOf(filter) < 0) return;
        const row = ui.el("div", "st-row" + (i === selected ? " sel" : "") + (i === 0 && /INIT/.test(a.type) ? " init" : "") + (cur >= 0 && i === cur ? " cur" : "") + (cur >= 0 && i > cur ? " future" : ""));
        row.appendChild(ui.el("span", "st-idx", String(i)));
        row.appendChild(ui.el("span", "st-type", a.type));
        row.appendChild(ui.el("span", "st-time", fmtDelta(a, s.actions[i - 1])));
        ui.onTap(row, () => { selected = i; follow = i === s.actions.length - 1; renderList(); renderDetail(); });
        frag.appendChild(row);
      });
      list.appendChild(frag);
      const selRow = list.querySelector(".st-row.sel");
      list.scrollTop = scroll;
      if (selRow && follow) {
        const box = list.getBoundingClientRect();
        const row = selRow.getBoundingClientRect();
        if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
      }
      banner.style.display = cur >= 0 ? "" : "none";
      banner.textContent = "";
      if (cur >= 0) {
        banner.appendChild(document.createTextNode(s.kind === "connect" ? "Requested state #" + cur + "." : "Time travel: showing state #" + cur + "."));
        const latest = ui.button("Back to latest", () => {
          try {
            s.jump(s.actions.length - 1);
            s.current = -1; selected = s.actions.length - 1; follow = true;
            renderList(); renderDetail();
          } catch (error) { api.toast("Could not restore the latest state: " + error.message); }
        });
        latest.disabled = !canControl(s);
        banner.appendChild(latest);
      }
    }
    function renderDetail() {
      const s = store();
      if (!s) { detail.replaceChildren(); return; }
      if (selected < 0 || selected >= s.actions.length) selected = s.actions.length - 1;
      const a = s.actions[selected];
      if (!a) { detail.replaceChildren(); return; }
      const control = canControl(s);
      if (a === shownAction && view === shownView && control === shownControl && detail.children.length ||
          detail.querySelector("input:focus")) return;
      shownAction = a;
      shownView = view;
      shownControl = control;
      detail.replaceChildren();
      const head = ui.el("div", "mdt-dsec", "#" + selected + "  " + a.type);
      detail.appendChild(head);
      const tabs = ui.el("div", "st-tabs");
      [["action", "Action"], ["state", "State"], ["diff", "Diff"]].forEach(([id, label]) => {
        const b = ui.button(label, () => { view = id; renderDetail(); }); if (view === id) b.classList.add("on"); tabs.appendChild(b);
      });
      if (s.jump) {
        const j = ui.button("⏮ Jump to this state", () => {
          try { s.jump(selected); api.toast(s.kind === "connect" ? "Requested state #" + selected : "App state set to #" + selected); }
          catch (e) { api.toast("Jump failed: " + e.message); }
          renderList();
        });
        j.disabled = !control || a.state === undefined;
        tabs.appendChild(j);
      }
      detail.appendChild(tabs);
      if (view === "action") detail.appendChild(ui.inspect(a.action, { expanded: true }));
      else if (view === "state") detail.appendChild(ui.inspect(a.state, { expanded: true }));
      else {
        const prev = s.actions[selected - 1];
        if (!prev) { detail.appendChild(ui.el("div", "st-note", "Initial state — nothing to compare.")); }
        else {
          const out = []; diff(prev.state, a.state, "", out, 0);
          if (!out.length) detail.appendChild(ui.el("div", "st-note", "The state did not change."));
          const box = ui.el("div", "st-diff");
          out.forEach((c) => {
            const r = ui.el("div", "st-change");
            r.appendChild(ui.el("div", "st-path", c.path + (c.kind !== "changed" ? "  (" + c.kind + ")" : "")));
            const v = ui.el("div", "st-vals");
            if (c.kind !== "added") { const o = ui.el("span", "st-old"); o.appendChild(ui.inspect(c.old, {})); v.appendChild(o); }
            if (c.kind === "changed") v.appendChild(ui.el("span", "st-arrow", "→"));
            if (c.kind !== "removed") { const n = ui.el("span", "st-new"); n.appendChild(ui.inspect(c.now, {})); v.appendChild(n); }
            r.appendChild(v); box.appendChild(r);
          });
          if (out.length >= 300) box.appendChild(ui.el("div", "st-note", "First 300 changes shown."));
          detail.appendChild(box);
        }
      }
      if (s.dispatch && control) {
        detail.appendChild(ui.el("div", "mdt-dsec", "Dispatch an action"));
        const d = ui.el("div", "st-dispatch");
        const inp = ui.input('{"type": "counter/increment"}', value => { dispatchDraft = value; });
        inp.value = dispatchDraft;
        inp.addEventListener("blur", () => setTimeout(renderDetail, 0));
        const go = () => {
          let obj;
          try { obj = JSON.parse(inp.value); } catch (e) { api.toast("Invalid JSON"); return; }
          if (!obj || typeof obj.type !== "string") { api.toast("The action needs a \"type\""); return; }
          try { s.dispatch(api.page.window.JSON.parse(JSON.stringify(obj))); follow = true; api.toast((s.kind === "connect" ? "Sent " : "Dispatched ") + obj.type); }
          catch (e) { api.toast("Dispatch failed: " + e.message); }
        };
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
        d.appendChild(inp); d.appendChild(ui.button("Dispatch", go));
        detail.appendChild(d);
        if (s.kind === "connect") detail.appendChild(ui.el("div", "st-note", "Libraries connected through connect() (Zustand, NgRx…) decide whether they accept actions from devtools."));
      } else if (s.kind === "connect") detail.appendChild(ui.el("div", "st-note", "The store records actions. It needs a DevTools subscription to receive jump and dispatch requests."));
    }
    function poll() {
      if (!H || !visible || document.hidden) return;
      if (H.storeVersion === lastVersion) return;
      lastVersion = H.storeVersion;
      const s = store();
      if (s && follow && s.current < 0) selected = s.actions.length - 1;
      renderAll();
    }
    return {
      onShow() { visible = true; lastVersion = -1; poll(); clearInterval(timer); timer = setInterval(poll, 400); },
      onHide() { visible = false; clearInterval(timer); },
      dispose() { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "state",
    title: "State",
    icon: ICON,
    order: 62,
    description: "Redux, Redux Toolkit, Zustand, NgRx… actions, state, diff, time travel",
    mount: createPanel
  });
})();

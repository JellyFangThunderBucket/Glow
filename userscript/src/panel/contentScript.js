/* Glow panel, adapted from MobiDevTools 4.5.2 (MIT). */
(function () {
  "use strict";
  const MDT_VERSION = "__GLOW_VERSION__";
  const PANEL_T0 = Date.now();

  /* ═══════════════════════════════════════════════════════════
     DETECT ENVIRONMENT
  ═══════════════════════════════════════════════════════════ */
  const IS_FIREFOX = typeof InstallTrigger !== "undefined" || navigator.userAgent.includes("Firefox");
  const IS_MOBILE  = /Mobi|Android|iPhone|iPad|Touch/i.test(navigator.userAgent) || ("ontouchstart" in window);
  const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* ═══════════════════════════════════════════════════════════
     SHADOW HOST + STYLES
     Everything the panel draws lives inside a closed shadow root attached to
     a neutral <mobidevtools-host>. `all: initial` cuts CSS inheritance from
     the page; `display: contents` makes the host itself take no space.
  ═══════════════════════════════════════════════════════════ */
  const HOST = document.createElement("mobidevtools-host");
  HOST.dataset.glowTheme = glowTheme;
  HOST.style.setProperty("all", "initial", "important");
  HOST.style.setProperty("display", "contents", "important");
  const SHADOW = HOST.attachShadow({ mode: "closed" });
  installStyle(SHADOW, modules.MDT_STYLES(IS_MOBILE, IS_IOS).replace(/:root\s*\{/g, ":host {") + workspaceCSS + `
    .glow-heritage { color:${glowBrand.dark}; }
    :host([data-glow-theme="light"]) .glow-heritage { color:${glowBrand.light}; }
    :host([data-glow-theme="pixel"]) .glow-heritage { color:${glowBrand.light}; }`);
  /* Shadow-aware lookups for code that used document.* on our own UI */
  const $q = (sel) => SHADOW.querySelector(sel);
  const isToolNode = node => node?.matches?.(glowSurfaceSelector);
  /* Events that happen inside the panel stay inside the panel: without this a
     tap in MobiDevTools reached the page's own click/keyboard handlers
     ("click outside to close" menus, site shortcuts like "/" on GitHub…). */
  ["click", "dblclick", "auxclick", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend",
   "keydown", "keyup", "keypress", "input", "change", "beforeinput", "focusin", "focusout", "wheel",
   "contextmenu", "submit", "paste", "copy", "cut", "selectstart"].forEach(function (t) {
    /* passive for touch/wheel: stopping propagation never needs preventDefault,
       and a non-passive listener would make Firefox for Android delay scrolling */
    HOST.addEventListener(t, function (e) { e.stopPropagation(); }, /^(touch|wheel)/.test(t) ? { passive: true } : false);
  });
  /* Close a floating menu on a click/tap anywhere else (inside or outside the panel) */
  let activeDismiss;
  function onOutsideClick(menuEl, close, anchor) {
    activeDismiss?.();
    const scope = new AbortController();
    const opts = { capture: true, signal: scope.signal };
    function finish() {
      if (scope.signal.aborted) return;
      scope.abort();
      if (activeDismiss === finish) activeDismiss = null;
      close();
    }
    activeDismiss = finish;
    // The event that opened the menu is already past capture when this runs.
    SHADOW.addEventListener("click", event => {
      if (!event.composedPath().includes(menuEl) && !event.composedPath().includes(anchor)) finish();
    }, opts);
    document.addEventListener("click", event => { if (event.target !== HOST) finish(); }, opts);
    document.addEventListener("keydown", event => { if (event.key === "Escape") finish(); }, opts);
    return finish;
  }
  function placeContextMenu(menu, x, y) {
    const view = window.visualViewport;
    const left = (view?.offsetLeft || 0) + 4;
    const top = (view?.offsetTop || 0) + 4;
    const width = (view?.width || innerWidth) - 8;
    const height = (view?.height || innerHeight) - 8;
    Object.assign(menu.style, {
      boxSizing: "border-box", maxWidth: width + "px", maxHeight: height + "px",
      minWidth: Math.min(width, parseFloat(menu.style.minWidth) || 170) + "px",
      overflow: "auto", overscrollBehavior: "contain",
    });
    SHADOW.append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(left, Math.min(x, left + width - rect.width)) + "px";
    menu.style.top = Math.max(top, Math.min(y, top + height - rect.height)) + "px";
  }
  // Pointer movement cancels a hold without interrupting native scroll or selection.
  function onLongPress(container, targetOf, onPress) {
    let pending, fired;
    function stop() {
      clearTimeout(pending?.timer);
      pending = null;
    }
    container.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.pointerType !== "touch") { stop(); return; }
      fired = null;
      const target = targetOf(event);
      if (!target) return;
      stop();
      const { pointerId: id, clientX: x, clientY: y } = event;
      pending = { id, x, y, timer: setTimeout(() => {
        if (!target.isConnected || !pending || pending.id !== id) return;
        fired = { target, at: performance.now() };
        stop();
        onPress(target, x, y);
      }, 440) };
    }, { passive: true });
    container.addEventListener("pointermove", event => {
      if (pending?.id === event.pointerId && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 10) stop();
    }, { passive: true });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture", "scroll"]) {
      container.addEventListener(name, stop, { capture: true, passive: true });
    }
    container.addEventListener("click", event => {
      if (event.detail > 0 && fired?.target.contains(event.target) && performance.now() - fired.at < 850) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      fired = null;
    }, true);
    container.addEventListener("contextmenu", event => {
      if (event.pointerType === "touch" && (pending || fired)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (pending) {
          const target = targetOf(event);
          const { x, y } = pending;
          stop();
          if (target) {
            fired = { target, at: performance.now() };
            onPress(target, x, y);
          }
        }
      }
    }, true);
  }
  /* Keep the host attached even if the page rewrites <html>'s children */
  function attachHost() {
    if (!HOST.isConnected) document.documentElement.appendChild(HOST);
  }
  let hostRepair = 0;
  let lastHostRepair = 0;
  const hostWatcher = new MutationObserver(() => {
    if (HOST.isConnected || closed || !visible || hostRepair) return;
    hostRepair = setTimeout(() => {
      hostRepair = 0;
      if (!visible || closed || HOST.isConnected) return;
      lastHostRepair = performance.now();
      attachHost();
    }, Math.max(0, 180 - (performance.now() - lastHostRepair)));
  });

  /* ═══════════════════════════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════════════════════════ */
  const NS = "http://www.w3.org/2000/svg";
  function svg(paths, vb) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", vb || "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    paths.forEach(d => {
      if (d[0] === "C") { const [cx,cy,r] = d.slice(1).split(","); const c = document.createElementNS(NS,"circle"); c.setAttribute("cx",cx);c.setAttribute("cy",cy);c.setAttribute("r",r);s.appendChild(c); }
      else if (d[0] === "R") { const [x,y,w,h,rx] = d.slice(1).split(","); const r = document.createElementNS(NS,"rect"); r.setAttribute("x",x);r.setAttribute("y",y);r.setAttribute("width",w);r.setAttribute("height",h);if(rx)r.setAttribute("rx",rx);s.appendChild(r); }
      else { const p = document.createElementNS(NS,"path"); p.setAttribute("d",d); s.appendChild(p); }
    });
    return s;
  }
  function el(tag, cls) { const e = document.createElement(tag); if (tag === "button") e.type = "button"; if (cls) e.className = cls; return e; }
  function sp(cls, t) { const s = el("span", cls); if (t !== undefined) s.textContent = t; return s; }
  function tx(t) { return document.createTextNode(String(t)); }
  function trunc(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n-1) + "…" : s; }
  function ts() { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.${p3(d.getMilliseconds())}`; }
  function p2(n) { return n < 10 ? "0"+n : n; }
  function p3(n) { return n < 10 ? "00"+n : n < 100 ? "0"+n : n; }
  function fmtBytes(b) { return b == null || !Number.isFinite(b) || b < 0 ? "—" : b < 1024 ? b+"B" : b < 1048576 ? (b/1024).toFixed(1)+"KB" : (b/1048576).toFixed(2)+"MB"; }
  function dlText(name, txt) { const b = new Blob([txt], {type:"text/plain"}); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href=u; a.download=name; document.documentElement.appendChild(a); a.click(); document.documentElement.removeChild(a); setTimeout(() => URL.revokeObjectURL(u), 5000); }

  /* ═══════════════════════════════════════════════════════════
     STATE
  ═══════════════════════════════════════════════════════════ */
  const ST = {
    logs: [], net: [], history: [], hidx: -1,
    netSel: null, netDetTab: "headers",
    activeTab: "console", logFilter: "all", logSearch: "", netFilter: "", netTypeFilter: "all",
    paused: false, preserveLog: false,
    errCount: 0, warnCount: 0, netCount: 0,
    domSel: null,
    // Sources state
    srcFiles: [], srcSel: null, srcCache: Object.create(null),
    srcOpenTabs: [],       // Array of {url, type, name}
    srcActiveTab: null,
    srcBreakpoints: new Map(), // url → Set of line numbers
    srcNavCollapsed: IS_IOS || IS_MOBILE,
    srcDbgCollapsed: IS_IOS,
    srcPrettyPrint: false,
    srcCoverage: {},
    snippets: [],          // Array of {id, name, code}
    cspViolations: [],     // securitypolicyviolation events (Debugger ▸ CSP)
    lastResult: undefined, // $_
  };

  /* ═══════════════════════════════════════════════════════════
     SETTINGS — global (browser.storage.local), not per site
  ═══════════════════════════════════════════════════════════ */
  const SETTINGS_KEY = "mdtSettings";
  const SET = {
    preserveLog: false, maskCredentials: false, timestamps: false, groupSim: true, logXHR: false, showNetErrors: true,
    acHistory: true, eagerEval: true, keepHistory: true, historyAcrossReload: false, preserveNet: false, autoBeautify: true,
    panelHeight: 0, panelMaximized: false, lastTab: "console",
    watches: [], tabOrder: [], hiddenTabs: [], domSide: 0, aiOn: true, aiBubbles: true, aiExplain: ""
  };
  let _saveT = null;
  function flushSettings() {
    clearTimeout(_saveT);
    _saveT = null;
    void glowRuntime.settings.set({ [SETTINGS_KEY]: SET });
  }
  function saveSettings() {
    clearTimeout(_saveT);
    _saveT = setTimeout(flushSettings, 180);
  }
  flushPanelSettings = () => { if (_saveT != null) flushSettings(); };
  /* Re-fetching a page resource for the Sources/Network viewers: send the
     user's cookies only to the page's own origin, never to third parties. */
  function mdtCred(url) {
    try { return new URL(url, location.href).origin === location.origin ? "include" : "omit"; } catch (e) { return "omit"; }
  }
  /* Opt-in persistence is scoped to the current origin and tab. */
  const historySessionKey = "glow:console-command-history";
  function saveHistory() {
    if (!SET.keepHistory) {
      void glowRuntime.settings.remove("mdtHistory");
      writeSession(historySessionKey, null);
      return;
    }
    const recent = ST.history.slice(-300);
    void glowRuntime.settings.set({ mdtHistory: recent });
    let units = 0;
    const retained = [];
    if (SET.historyAcrossReload) {
      for (let index = recent.length - 1; index >= 0; index--) {
        const command = recent[index];
        if (command.length > 8192 || units + command.length > 65536) continue;
        units += command.length;
        retained.unshift(command);
      }
    }
    writeSession(historySessionKey, SET.historyAcrossReload ? retained : null);
  }

  /* ═══════════════════════════════════════════════════════════
     BUILD UI
  ═══════════════════════════════════════════════════════════ */
  const root = el("div"); root.id = "mdt-root";
  const handle = el("div"); handle.id = "mdt-handle"; root.appendChild(handle);
  const topbar = el("div"); topbar.id = "mdt-topbar"; root.appendChild(topbar);
  /* Tabs scroll independently of the window controls. */
  const tabStrip = el("div"); tabStrip.id = "mdt-tabstrip"; tabStrip.setAttribute("role", "tablist"); tabStrip.setAttribute("aria-label", "Glow panels"); topbar.appendChild(tabStrip);
  const tbActions = el("div"); tbActions.id = "mdt-tbactions"; topbar.appendChild(tbActions);
  const panelsEl = el("div"); panelsEl.id = "mdt-panels"; root.appendChild(panelsEl);
  /* 4.2: while picking, the panel shrinks to this bar so the page is free */
  const pickBar = el("div"); pickBar.id = "mdt-pickbar"; root.appendChild(pickBar);
  const pickBarTxt = el("span"); pickBarTxt.id = "mdt-pickbar-txt"; pickBar.appendChild(pickBarTxt);
  const pickBarCancel = el("button"); pickBarCancel.id = "mdt-pickbar-cancel"; pickBarCancel.textContent = "Cancel"; pickBar.appendChild(pickBarCancel);

  // Tab definitions live in icons-data.js (data-only module).
  const TABS = (modules.MDT_ICONS && modules.MDT_ICONS.TABS) || [];
  const tabEls = {}, badges = {};
  TABS.forEach(t => {
    const b = el("button","mdt-tab"); b.dataset.tab = t.id;
    if (t.id === "guide") { b.style.color="var(--org)"; }
    b.dataset.label = t.label;
    b.appendChild(svg(t.icon)); b.appendChild(tx(" "+t.label));
    if (t.id === "console") { const bg = sp("mdt-badge"); bg.style.display="none"; b.appendChild(bg); badges.err = bg; }
    if (t.id === "network") { const bg = sp("mdt-badge"); bg.style.display="none"; b.appendChild(bg); badges.net = bg; }
    b.addEventListener("click", () => switchTab(t.id));
    tabStrip.appendChild(b); tabEls[t.id] = b;
  });
  /* Minimize and close continue to use the existing page menu and extension action. */
  const minBtn = el("button"); minBtn.id = "mdt-minbtn"; minBtn.textContent = "\u2013";
  minBtn.title = "Minimize Glow";
  const menuBtn = el("button"); menuBtn.id = "mdt-menubtn"; menuBtn.textContent = "\u22ee";
  menuBtn.title = "Panels: show, hide, reorder (Ctrl+[ / Ctrl+] to switch)";
  menuBtn.setAttribute("aria-haspopup", "dialog"); menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleTabMenu(); }); tbActions.appendChild(menuBtn);
  minBtn.addEventListener("click", hidePanel); tbActions.appendChild(minBtn);
  const maxBtn = el("button"); maxBtn.id = "mdt-maxbtn";
  maxBtn.setAttribute("aria-controls", "mdt-panels");
  maxBtn.addEventListener("click", () => {
    endResize(true);
    SET.panelMaximized = !SET.panelMaximized;
    updateMaximizeControl();
    flushSettings();
    syncPanelViewport();
  });
  tbActions.appendChild(maxBtn);
  updateMaximizeControl();
  const closeBtn = el("button"); closeBtn.id = "mdt-closebtn"; closeBtn.textContent = "✕";
  closeBtn.title = "Close DevTools on this page";
  closeBtn.addEventListener("click", function () { closeDevTools(); }); tbActions.appendChild(closeBtn);

  function updateMaximizeControl() {
    const maximized = SET.panelMaximized;
    root.classList.toggle("mdt-maximized", maximized);
    maxBtn.title = maximized ? "Restore Glow size" : "Maximize Glow";
    maxBtn.setAttribute("aria-label", maxBtn.title);
    maxBtn.replaceChildren(svg(maximized ? ["M8 6h10v10", "R5,9,10,10,1"] : ["R5,5,14,14,1"]));
  }

  /* ── Elements panel ── */
  const pElements = el("div","mdt-panel"); pElements.id = "p-elements"; panelsEl.appendChild(pElements);
  const domOuter = el("div"); domOuter.id="mdt-dom-outer"; pElements.appendChild(domOuter);

  /* Toolbar */
  const domTB = el("div","mdt-toolbar");
  const domSearch = el("input","mdt-tbinput"); domSearch.type="text"; domSearch.placeholder="CSS selector or search…";
  domSearch.addEventListener("input", () => {
    const q=domSearch.value.trim();
    if(!q){renderDom(document.documentElement);}
    else{try{const f=document.querySelector(q);if(f){renderDom(document.documentElement,f);selectDomNode(f);}}catch(e){}}
  });
  domTB.appendChild(domSearch);
  /* Pick button — pointer/cursor icon (arrow + circle) */
  const pickBtn = el("button","mdt-tbtn mdt-pick-btn"); pickBtn.title="Select element in page to inspect (\u2318)";
  /* Cursor arrow icon as SVG */
  pickBtn.appendChild(svg(["M4 4l6 18 3-7 7-3z"],"0 0 24 24"));
  pickBtn.addEventListener("click",startInspect); domTB.appendChild(pickBtn);
  const refreshDomBtn = el("button","mdt-tbtn"); refreshDomBtn.title="Refresh DOM";
  refreshDomBtn.appendChild(svg(["M23 4v6h-6","M1 20v-6h6","M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"]));
  refreshDomBtn.addEventListener("click",()=>renderDom(document.documentElement)); domTB.appendChild(refreshDomBtn);
  domOuter.appendChild(domTB);

  /* Three-section: tree | styles, + breadcrumb at bottom */
  const domSplit = el("div"); domSplit.id="mdt-dom-split"; domOuter.appendChild(domSplit);
  const domTree = el("div"); domTree.id="mdt-dom-tree"; domSplit.appendChild(domTree);

  /* RIGHT — Styles sidebar */
  const domSide = el("div"); domSide.id="mdt-dom-side"; domSplit.appendChild(domSide);
  /* Sidebar tabs */
  const stylesTabs = el("div"); stylesTabs.id="mdt-styles-tabs"; domSide.appendChild(stylesTabs);
  const STABS = [["styles","Styles"],["computed","Computed"],["layout","Layout"],["listeners","Event Listeners"],["diagnostics","Diagnostics"]];
  let activeStyleTab = "styles";
  STABS.forEach(([id, label]) => {
  const b = el("button","mdt-stab"+(id==="styles"?" on":""));
  b.textContent = label;
  b.dataset.st = id;
  b.addEventListener("click", () => {
    activeStyleTab = id;
    stylesTabs.querySelectorAll(".mdt-stab").forEach(x => x.classList.toggle("on", x.dataset.st === id));
    stylesFilter.style.display = id === "styles" ? "flex" : "none";
    stylesBody.style.display    = (id === "styles" || id === "layout") ? "block" : "none";
    computedBody.style.display  = id === "computed"  ? "block" : "none";
    listenersBody.style.display = id === "listeners" ? "block" : "none";
    domDiagnostics.hidden = id !== "diagnostics";
    var target = ST.domSel || document.body;
    if (id === "styles") showStylesPanel(target, sfInput.value || "");
    else if (id === "layout") showLayoutPanel(target);
    else if (id === "computed") showComputedPanel(target);
    else if (id === "listeners") showListenersPanel(target);
    else if (id === "diagnostics") renderDomDiagnostics(target);
  });
  stylesTabs.appendChild(b);
});
  /* Filter bar */
  const stylesFilter = el("div"); stylesFilter.id="mdt-styles-filter"; domSide.appendChild(stylesFilter);
  const sfInput = el("input"); sfInput.placeholder="Filter"; sfInput.addEventListener("input",()=>{ if(ST.domSel)showStylesPanel(ST.domSel,sfInput.value); }); stylesFilter.appendChild(sfInput);
  const sfHov = el("button", "mdt-sf-btn");
  sfHov.textContent = ":hov";
  sfHov.title = "Preview CSS rules for :hover";
  sfHov.setAttribute("aria-pressed", "false");
  sfHov.addEventListener("click", () => {
    sfHov.setAttribute("aria-pressed", String(sfHov.classList.toggle("on")));
    refreshStyles();
  });
  stylesFilter.append(sfHov);
  const sfCls = el("button", "mdt-sf-btn");
  sfCls.textContent = ".cls";
  sfCls.title = "Edit selected element classes";
  sfCls.addEventListener("click", () => stylesBody.querySelector("[data-glow-class-editor] .mdt-style-val")?.click());
  stylesFilter.append(sfCls);
  const sfNew = el("button","mdt-sf-btn"); sfNew.textContent="+"; sfNew.title="New style rule for the selected element"; sfNew.addEventListener("click",function(){ if (ST.domSel) addNewRule(ST.domSel); }); stylesFilter.appendChild(sfNew);
  /* Styles body */
  const stylesBody = el("div"); stylesBody.id="mdt-styles-body"; domSide.appendChild(stylesBody);
  const computedBody = el("div"); computedBody.id="mdt-computed-body"; computedBody.style.display="none"; domSide.appendChild(computedBody);
  const listenersBody = el("div"); listenersBody.id="mdt-listeners-body";
listenersBody.style.cssText = "flex:1;overflow-y:auto;display:none;scrollbar-width:thin;-webkit-overflow-scrolling:touch;";
domSide.appendChild(listenersBody);
  const domDiagnostics = el("div", "glow-dom-diagnostics");
  domDiagnostics.hidden = true;
  domSide.append(domDiagnostics);
  function renderDomDiagnostics(node) {
    domDiagnostics.replaceChildren();
    if (!(node instanceof Element)) return;
    const section = title => domDiagnostics.append(sp("mdt-dsec", title));
    function entry(label, value) {
      const line = el("div", "mdt-drow");
      line.append(sp("mdt-dk", label), sp("mdt-dv", String(value)));
      domDiagnostics.append(line);
    }
    section("Accessibility signals");
    entry("Element", node.localName);
    entry("Declared role", node.getAttribute("role") || "No explicit role");
    entry("Keyboard tab index", node.tabIndex);
    entry("ARIA label attribute", node.getAttribute("aria-label") ?? "Absent");
    const ids = node.getAttribute("aria-labelledby")?.trim().split(/\s+/).filter(Boolean).slice(0, 10) || [];
    for (const id of ids) {
      const ref = node.getRootNode().getElementById?.(id);
      entry("Label reference", id + (ref ? " · found" : " · missing"));
    }
    entry("In an aria-hidden subtree", node.closest('[aria-hidden="true"]') ? "Yes" : "No in this tree");
    entry("In an inert subtree", node.closest("[inert]") ? "Yes" : "No in this tree");
    entry("Alt attribute", node.getAttribute("alt") ?? "Absent");
    domDiagnostics.append(sp("mdt-net-note", "DOM attributes and properties. The browser accessibility tree and computed accessible name require an inspector backend."));
    section("Web Animations");
    if (!glowRuntime.configure().animationInspection) {
      entry("Status", "Unavailable in this browser");
      return;
    }
    const animations = node.getAnimations().slice(0, 30);
    if (!animations.length) entry("Status", "No animations exposed for this element");
    for (const animation of animations) {
      const name = animation.animationName || animation.transitionProperty || animation.id || "Animation";
      const timing = animation.effect?.getComputedTiming();
      const time = typeof animation.currentTime === "number" ? animation.currentTime.toFixed(1) + " ms" : "Time unavailable";
      const progress = typeof timing?.progress === "number" ? " · " + Math.round(timing.progress * 100) + "%" : "";
      entry(name, animation.playState + " · " + time + progress);
    }
    domDiagnostics.append(actionRefresh("Refresh diagnostics", () => renderDomDiagnostics(node)));
  }
  function actionRefresh(label, run) {
    const button = el("button", "mdt-tbtn");
    button.textContent = label;
    button.addEventListener("click", run);
    return button;
  }
  const domSideInner = stylesBody; // alias for compatibility

  /* ── Resizable Styles sidebar (like Chrome's Elements splitter) ──
     Desktop: drag the vertical line. Phone: drag the grip bar with a finger.
     Double-tap / double-click cycles small → medium → large. Arrow keys move
     it by 16px. The size is saved for all sites (SET.domSide, px). */
  const domGut = el("div"); domGut.id = "mdt-dom-gutter";
  domGut.appendChild(el("span", "mdt-grip"));
  domGut.tabIndex = 0;
  domGut.setAttribute("role", "separator");
  domGut.setAttribute("aria-orientation", IS_MOBILE ? "horizontal" : "vertical");
  domGut.setAttribute("aria-label", "Resize the Styles pane");
  domGut.title = "Drag to resize · double-tap: small / medium / large";
  domSplit.insertBefore(domGut, domSide);
  const SIDE_MIN = IS_MOBILE ? 96 : 200;
  function stackStyles() { return IS_MOBILE && !(workspace.enabled && pElements.classList.contains("glow-wide-panel")); }
  function sideRoom() { const r = domSplit.getBoundingClientRect(); return stackStyles() ? r.height - 64 : r.width - 140; }
  function sideNow() { return stackStyles() ? domSide.offsetHeight : domSide.offsetWidth; }
  function setSide(px, save) {
    px = Math.round(Math.max(SIDE_MIN, Math.min(px, Math.max(SIDE_MIN, sideRoom()))));
    domSplit.style.setProperty(workspace.enabled && !stackStyles() ? "--glow-style-width" : "--mdt-side", px + "px");
    domGut.setAttribute("aria-valuenow", String(px));
    if (save && (!workspace.enabled || stackStyles())) { SET.domSide = px; saveSettings(); }
  }
  if (SET.domSide > 0) domSplit.style.setProperty("--mdt-side", SET.domSide + "px");
  new MutationObserver(function () { domSplit.classList.toggle("mdt-side-on", domSide.classList.contains("on")); })
    .observe(domSide, { attributes: true, attributeFilter: ["class"] });
  let sg = null, _sgRaf = 0, _sgTap = 0;
  domGut.addEventListener("pointerdown", function (e) {
    if (e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    const now = Date.now();
    if (now - _sgTap < 450) {                          /* double tap: cycle sizes */
      _sgTap = 0;
      const room = sideRoom(), cur = sideNow();
      const steps = stackStyles() ? [0.3, 0.55, 0.85].map(function (f) { return Math.round((room + 64) * f); })
                              : [280, Math.round((room + 140) * 0.45), Math.round((room + 140) * 0.7)];
      const lim = Math.max(SIDE_MIN, room);
      for (let i = 0; i < steps.length; i++) steps[i] = Math.min(lim, steps[i]);
      let next = steps[0];
      for (let i = 0; i < steps.length; i++) if (steps[i] > cur + 8) { next = steps[i]; break; }
      setSide(next, true);
      return;
    }
    _sgTap = now;
    sg = { x: e.clientX, y: e.clientY, start: sideNow(), id: e.pointerId, moved: false, target: sideNow() };
    try { domGut.setPointerCapture(e.pointerId); } catch (x) {}
    domGut.classList.add("drag"); domSplit.classList.add("mdt-splitting");
  });
  domGut.addEventListener("pointermove", function (e) {
    if (!sg || e.pointerId !== sg.id) return;
    e.preventDefault();
    const d = stackStyles() ? sg.y - e.clientY : sg.x - e.clientX;   /* up / left = bigger */
    if (Math.abs(d) > 3) sg.moved = true;
    sg.target = sg.start + d;
    if (_sgRaf) return;
    _sgRaf = requestAnimationFrame(function () { _sgRaf = 0; if (sg) setSide(sg.target, false); });
  });
  function endSide(e) {
    if (!sg || (e && e.pointerId !== sg.id)) return;
    const t = sg.target, moved = sg.moved; sg = null;
    if (_sgRaf) { cancelAnimationFrame(_sgRaf); _sgRaf = 0; }
    domGut.classList.remove("drag"); domSplit.classList.remove("mdt-splitting");
    if (moved) { _sgTap = 0; setSide(t, true); }
  }
  domGut.addEventListener("pointerup", endSide);
  domGut.addEventListener("pointercancel", endSide);
  domGut.addEventListener("lostpointercapture", endSide);
  domGut.addEventListener("keydown", function (e) {
    const grow = stackStyles() ? "ArrowUp" : "ArrowLeft", shrink = stackStyles() ? "ArrowDown" : "ArrowRight";
    let v = null;
    if (e.key === grow) v = sideNow() + 16;
    else if (e.key === shrink) v = sideNow() - 16;
    else if (e.key === "Home") v = SIDE_MIN;
    else if (e.key === "End") v = sideRoom();
    if (v === null) return;
    e.preventDefault(); e.stopPropagation(); setSide(v, true);
  });

  /* BOTTOM breadcrumb */
  const domBreadcrumb = el("div"); domBreadcrumb.id="mdt-dom-breadcrumb"; domOuter.appendChild(domBreadcrumb);

  /* ── Console panel — Chrome-identical layout ── */
  const pConsole = el("div","mdt-panel"); pConsole.id="p-console"; panelsEl.appendChild(pConsole);
  const conOuter = el("div"); conOuter.id="mdt-con-outer"; pConsole.appendChild(conOuter);

  /* Settings panel (hidden, toggled by gear icon) */
  const conSettings = el("div"); conSettings.id="mdt-con-settings"; conOuter.appendChild(conSettings);
  const CON_SETTINGS = [
    ["Preserve page logs across same-site reloads",          "preserveLog"],
    ["Show timestamps",                      "timestamps"],
    ["Group identical consecutive messages", "groupSim"],
    ["Log XMLHttpRequests / fetch",          "logXHR"],
    ["Show network & CSP errors",            "showNetErrors"],
    ["Autocomplete from history",            "acHistory"],
    ["Mask common credentials in network and storage", "maskCredentials"],
    ["Eager evaluation",                     "eagerEval"],
    ["Remember console history on this page",             "keepHistory"],
    ["Save command text in this tab’s site storage across reloads", "historyAcrossReload"],
  ];
  const conChecks = {};
  CON_SETTINGS.forEach(function (cfg) {
    const key = cfg[1];
    ST[key] = SET[key];
    const lbl = el("label", "mdt-con-ck");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = !!SET[key];
    cb.addEventListener("change", function () {
      ST[key] = SET[key] = cb.checked; saveSettings();
      if (key === "preserveLog") { try { glowRuntime.send({ action: "setPreserve", preserveLog: cb.checked }).catch(function () {}); } catch (e) {} }
      if (key === "timestamps" || key === "groupSim") { _needFull = true; renderLogs(); }
      if (key === "maskCredentials") setMask(cb.checked);
      if (key === "keepHistory" || key === "historyAcrossReload") saveHistory();
      if (key === "eagerEval") renderPreview();
    });
    conChecks[key] = cb;
    lbl.appendChild(cb); lbl.appendChild(tx(" " + cfg[0])); conSettings.appendChild(lbl);
  });
  function applyLoadedSettings(saved) {
    if (saved && typeof saved === "object") Object.keys(SET).forEach(function (key) {
      const value = saved[key];
      if (key === "watches" || key === "tabOrder" || key === "hiddenTabs") {
        if (Array.isArray(value)) SET[key] = value.filter(item => typeof item === "string").slice(0, 80);
      } else if (typeof value === typeof SET[key] && (typeof value !== "number" || Number.isFinite(value))) {
        SET[key] = value;
      }
    });
    CON_SETTINGS.forEach(function (cfg) { const k = cfg[1]; ST[k] = SET[k]; if (conChecks[k]) conChecks[k].checked = !!SET[k]; });
    restoreDockHeight();
    updateMaximizeControl();
    syncPanelViewport();
    if (netPreserve) netPreserve.checked = !!SET.preserveNet;
    setMask(SET.maskCredentials);
    applyTabLayout();
    if (SET.domSide > 0) domSplit.style.setProperty("--mdt-side", Math.round(SET.domSide) + "px");
    /* 4.5: the only AI left is Explain in the console. Whoever switched all AI off in 4.4 keeps it off. */
    if (SET.aiOn === false) { SET.aiExplain = "off"; SET.aiOn = true; }
    applyExplainMode();
  }

  /* 4.5: AI lives in the console only: sparkles next to each error explain it in place. */
  const aiHd = el("div", "mdt-con-hd"); aiHd.textContent = "AI"; conSettings.appendChild(aiHd);
  function aiExplainOn() { return SET.aiExplain !== "off" && SET.aiBubbles !== false; }
  const aiExLbl = el("label", "mdt-con-ck"), aiExCb = el("input"); aiExCb.type = "checkbox"; aiExCb.id = "mdt-ai-explain-toggle";
  aiExCb.addEventListener("change", function () {
    SET.aiExplain = aiExCb.checked ? "on" : "off"; SET.aiBubbles = aiExCb.checked;
    saveSettings(); applyExplainMode(); _needFull = true; renderLogs();
  });
  aiExLbl.appendChild(aiExCb); aiExLbl.appendChild(tx(" Sparkles to explain errors")); conSettings.appendChild(aiExLbl);
  function applyExplainMode() {
    const on = aiExplainOn();
    root.classList.toggle("mdt-ai-nobub", !on);
    aiExCb.checked = on;
  }

  /* Main toolbar */
  const conTB = el("div"); conTB.id="mdt-con-toolbar"; conOuter.appendChild(conTB);

  /* Clear button */
  const clrBtn = el("button","mdt-con-tbtn"); clrBtn.title="Clear console (Ctrl+L)";
  clrBtn.appendChild(svg(["M3 6h18","M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]));
  clrBtn.addEventListener("click",function(){ clearConsole(false); });
  conTB.appendChild(clrBtn);

  /* Stop/pause */
  const pauseBtn = el("button","mdt-con-tbtn"); pauseBtn.title="Pause log";
  pauseBtn.setAttribute("aria-label", pauseBtn.title);
  pauseBtn.setAttribute("aria-pressed", "false");
  pauseBtn.appendChild(svg(["M6 4h4v16H6z","M14 4h4v16h-4z"]));
  pauseBtn.addEventListener("click", () => {
    HOOKS?.flush();
    ST.paused = !ST.paused;
    _groupStack.length = 0;
    pauseBtn.classList.toggle("on", ST.paused);
    pauseBtn.title = ST.paused ? "Resume log" : "Pause log";
    pauseBtn.setAttribute("aria-pressed", String(ST.paused));
  });
  conTB.appendChild(pauseBtn);

  conTB.appendChild(el("div","mdt-con-sep"));

  /* Filter input — with magnifier */
  const logSearch = el("input"); logSearch.id="mdt-con-filter"; logSearch.type="text"; logSearch.placeholder="Filter";
  logSearch.setAttribute("autocorrect","off"); logSearch.setAttribute("autocapitalize","off"); logSearch.spellcheck=false;
  logSearch.addEventListener("input",()=>{ST.logSearch=logSearch.value.toLowerCase();renderLogs();});
  const filterField = el("div", "mdt-con-filter-field");
  filterField.append(svg(["C11,11,8", "M21 21l-4.35-4.35"]), logSearch);
  conTB.appendChild(filterField);

  /* Default levels dropdown */
  const levelsBtn = el("select"); levelsBtn.id="mdt-con-levels"; levelsBtn.title="Log levels";
  [["all","Default levels"],["verbose","Verbose"],["info","Info"],["warn","Warnings"],["error","Errors"]].forEach(([v,l])=>{
    const opt=el("option"); opt.value=v; opt.textContent=l; levelsBtn.appendChild(opt);
  });
  levelsBtn.addEventListener("change",()=>{ST.logFilter=levelsBtn.value;renderLogs();});
  conTB.appendChild(levelsBtn);

  conTB.appendChild(el("div","mdt-con-sep"));

  /* Settings gear */
  const settingsBtn = el("button","mdt-con-tbtn"); settingsBtn.title="Console settings";
  settingsBtn.appendChild(svg(["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"]));
  conSettings.setAttribute("aria-label", "Console settings");
  settingsBtn.setAttribute("aria-controls", conSettings.id);
  settingsBtn.setAttribute("aria-expanded", "false");
  settingsBtn.addEventListener("click", () => {
    const open = conSettings.classList.toggle("open");
    settingsBtn.classList.toggle("on", open);
    settingsBtn.setAttribute("aria-expanded", String(open));
  });
  conTB.appendChild(settingsBtn);

  /* Export */
  const expBtn = el("button","mdt-con-tbtn"); expBtn.title="Export log";
  expBtn.appendChild(svg(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"]));
  expBtn.addEventListener("click",function(){
    HOOKS?.flush();
    dlText("console-" + location.hostname + ".log", ST.logs.map(function(l){ return "[" + fmtTime(l.ts) + "][" + l.type.toUpperCase() + "] " + (l.count > 1 ? "(" + l.count + "\u00d7) " : "") + (SET.maskCredentials ? maskText(l.text || "") : l.text || "") + (l.src ? "  (" + l.src.label + ")" : "") + (l.stk ? "\n" + (SET.maskCredentials ? maskText(l.stk) : l.stk) : ""); }).join("\n"));
  });
  conTB.appendChild(expBtn);

  /* Log wrap */
  const logWrap = el("div"); logWrap.id="mdt-logwrap"; conOuter.appendChild(logWrap);
  // REPL — integrated inline Chrome-style
  const replWrap = el("div"); replWrap.id="mdt-replwrap";
  const acPop = el("div"); acPop.id="mdt-ac"; replWrap.appendChild(acPop);
  /* > prompt — same style as Chrome DevTools */
  const replPfx = el("div"); replPfx.id="mdt-replpfx"; replPfx.textContent="›"; replWrap.appendChild(replPfx);
  /* Editor: coloured copy underneath, transparent textarea on top (same grid cell, same metrics) */
  const replEd = el("div"); replEd.id="mdt-repl-ed";
  const replHL = el("pre"); replHL.id="mdt-repl-hl"; replHL.setAttribute("aria-hidden","true"); replEd.appendChild(replHL);
  const replEl = el("textarea"); replEl.id="mdt-repl"; replEl.rows=1;
  replEl.placeholder=""; replEl.setAttribute("aria-label","Console prompt"); replEl.wrap="soft";
  replEl.setAttribute("autocorrect","off"); replEl.setAttribute("autocapitalize","off"); replEl.setAttribute("autocomplete","off"); replEl.spellcheck=false;
  replEd.appendChild(replEl);
  replWrap.appendChild(replEd);
  /* Run button only on mobile */
  const replRun = el("button"); replRun.id="mdt-replrun"; replRun.title="Run"; replRun.setAttribute("aria-label","Run");
  replRun.appendChild(svg(["M7 4.5v15l12-7.5z"])); replRun.addEventListener("mousedown",function(e){e.preventDefault();}); replRun.addEventListener("click",runREPL); replWrap.appendChild(replRun);
  /* Eager evaluation preview, under the prompt */
  const replPrev = el("div"); replPrev.id="mdt-repl-prev"; replPrev.style.display="none"; replWrap.appendChild(replPrev);
  /* Key row, phones only */
  const replKeys = el("div"); replKeys.id="mdt-keys"; replWrap.appendChild(replKeys);
  conOuter.appendChild(replWrap);

  /* ══════════════════════════════════════════════════════════════
     SOURCES PANEL
  ══════════════════════════════════════════════════════════════ */
  const pSources = el("div","mdt-panel"); pSources.id="p-sources"; panelsEl.appendChild(pSources);
  const srcOuter = el("div"); srcOuter.id="mdt-src-outer"; pSources.appendChild(srcOuter);

  // Sub-tabs: Page / Snippets / Workspace
  const srcSubtabs = el("div"); srcSubtabs.id="mdt-src-subtabs"; srcOuter.appendChild(srcSubtabs);
  const srcTools = el("div"); srcTools.id = "mdt-src-tools"; srcSubtabs.appendChild(srcTools);
  const srcTabPage  = el("button","mdt-src-stab on");  srcTabPage.textContent="Page";     srcTools.appendChild(srcTabPage);
  const srcTabSnip  = el("button","mdt-src-stab");     srcTabSnip.textContent="Snippets";  srcTools.appendChild(srcTabSnip);
  const srcTabWs    = el("button","mdt-src-stab");     srcTabWs.textContent="Workspace";   srcTools.appendChild(srcTabWs);
  let sourceNavMode = "page";
  const srcTabMore  = el("button"); srcTabMore.id="mdt-src-stab-more"; srcTabMore.textContent="»"; srcSubtabs.appendChild(srcTabMore);
  srcTabMore.hidden = true;
  function syncSourceTools() {
    srcTabMore.hidden = srcTools.scrollWidth <= srcSubtabs.clientWidth - 8;
    const atEnd = srcTools.scrollLeft + srcTools.clientWidth >= srcTools.scrollWidth - 1;
    srcTabMore.textContent = atEnd ? "«" : "»";
    srcTabMore.title = atEnd ? "Back to first Sources controls" : "Show more Sources controls";
    srcTabMore.setAttribute("aria-label", srcTabMore.title);
  }
  srcTabMore.addEventListener("click", () => {
    const end = srcTools.scrollWidth - srcTools.clientWidth;
    srcTools.scrollLeft = srcTools.scrollLeft >= end - 1 ? 0 : end;
    syncSourceTools();
  });
  srcTools.addEventListener("scroll", syncSourceTools, { passive: true });
  new ResizeObserver(syncSourceTools).observe(srcSubtabs);
  srcTabPage.addEventListener("click", () => { showSourceNavigator("page"); collectSources(); });
  srcTabSnip.addEventListener("click", showSnippetsNav);
  srcTabWs.addEventListener("click", showWorkspaceNav);

  // Mobile toggle bar — always shown on mobile
  const srcMobileBar = el("div"); srcMobileBar.id="mdt-src-mobile-bar"; srcOuter.appendChild(srcMobileBar);
  // Files toggle
  const srcNavToggle = el("button","mdt-src-mob-btn"+(ST.srcNavCollapsed?"":" on"));
  srcNavToggle.appendChild(tx("📁 Files")); srcMobileBar.appendChild(srcNavToggle);
  // Snippets shortcut on mobile
  const srcSnipToggle = el("button","mdt-src-mob-btn");
  srcSnipToggle.appendChild(tx("📝 Snippets")); srcMobileBar.appendChild(srcSnipToggle);
  srcSnipToggle.addEventListener("click", showSnippetsNav);
  // Debugger toggle
  const srcDbgToggle = el("button","mdt-src-mob-btn"+(ST.srcDbgCollapsed?"":" on"));
  srcDbgToggle.appendChild(tx("🐛 Debugger")); srcMobileBar.appendChild(srcDbgToggle);
  // Beautify toggle (mobile-friendly duplicate of the "{ }" button in the status bar)
  const srcPrettyMobBtn = el("button","mdt-src-mob-btn"+(ST.srcPrettyPrint?" on":""));
  srcPrettyMobBtn.appendChild(tx("{ } Beautify")); srcMobileBar.appendChild(srcPrettyMobBtn);

  // Three-column layout
  const srcSplit = el("div"); srcSplit.id="mdt-src-split"; srcOuter.appendChild(srcSplit);

  // LEFT — File Navigator
  const srcNav = el("div"); srcNav.id="mdt-src-nav";
  if (ST.srcNavCollapsed) srcNav.classList.add("collapsed");
  srcSplit.appendChild(srcNav);

  // CENTER — Editor
  const srcEditorWrap = el("div"); srcEditorWrap.id="mdt-src-editor-wrap"; srcSplit.appendChild(srcEditorWrap);
  // File tabs
  const srcFileTabs = el("div"); srcFileTabs.id="mdt-src-filetabs"; srcEditorWrap.appendChild(srcFileTabs);
  // Editor
  const srcEditorEl = el("div"); srcEditorEl.id="mdt-src-editor"; srcEditorWrap.appendChild(srcEditorEl);
  const srcCode = el("div"); srcCode.id="mdt-src-code"; srcEditorEl.appendChild(srcCode);
  // Status bar
  const srcStatusbar = el("div"); srcStatusbar.id="mdt-src-statusbar"; srcEditorWrap.appendChild(srcStatusbar);
  const sbLeft = el("div"); sbLeft.className="sb-left"; srcStatusbar.appendChild(sbLeft);
  const srcPrettyBtn = el("button"); srcPrettyBtn.id="mdt-src-prettybtn"; srcPrettyBtn.textContent="{ }"; sbLeft.appendChild(srcPrettyBtn);
  const sbRight = el("div"); sbRight.className="sb-right"; srcStatusbar.appendChild(sbRight);
  const sbCtrlEnter = sp(null,"▶ Ctrl+Enter"); sbCtrlEnter.style.cssText="opacity:.7"; sbRight.appendChild(sbCtrlEnter);
  const sbCoverage = sp(null,"Coverage: n/a"); sbRight.appendChild(sbCoverage);

  // RIGHT — Debugger Sidebar
  const srcDbg = el("div"); srcDbg.id="mdt-src-dbg";
  if (ST.srcDbgCollapsed) srcDbg.classList.add("collapsed");
  srcSplit.appendChild(srcDbg);

  /* Firefox WebExtensions have no API to pause JavaScript (Chrome's
     chrome.debugger does not exist in Firefox). Instead of fake pause/step
     buttons, this sidebar offers tools that observe without stopping. */
  const dbgInfo = el("div"); dbgInfo.id = "mdt-dbg-status";
  dbgInfo.textContent = "Observe without pausing: live watch expressions, logpoints on requests, DOM changes and events. "
    + "For breakpoints and stepping on iPhone, connect to Safari Web Inspector on a Mac.";
  srcDbg.appendChild(dbgInfo);

  // Debugger sections
  function makeDbgSection(title, bodyBuilder) {
    const sec = el("div","mdt-dbg-sec");
    const hdr = el("div","mdt-dbg-sec-hdr");
    const arr = el("div","mdt-dbg-arrow open"); arr.textContent="▶"; hdr.appendChild(arr);
    const ttl = el("div","mdt-dbg-sec-title"); ttl.textContent=title; hdr.appendChild(ttl);
    const body = el("div","mdt-dbg-sec-body open");
    bodyBuilder(body, hdr);
    hdr.addEventListener("click",()=>{ const open=body.classList.toggle("open"); arr.classList.toggle("open",open); });
    sec.appendChild(hdr); sec.appendChild(body);
    srcDbg.appendChild(sec);
    return {sec,body};
  }
  function addRowInput(body, before, placeholder, onAdd) {
    const inp = el("input","mdt-tbinput"); inp.placeholder = placeholder; inp.style.cssText="width:calc(100% - 20px);margin:4px 10px;height:26px;";
    inp.spellcheck = false; inp.setAttribute("autocapitalize","off");
    body.insertBefore(inp, before); inp.focus();
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { const v = inp.value.trim(); if (v) onAdd(v); inp.remove(); } if (e.key === "Escape") inp.remove(); });
    inp.addEventListener("blur", function () { setTimeout(function () { inp.remove(); }, 150); });
  }
  function addLink(body, label, onClick) {
    const add = el("div","mdt-dbg-watch-add");
    const plus = el("span"); plus.style.cssText="font-size:14px;color:var(--acc);line-height:1"; plus.textContent="+";
    add.appendChild(plus); add.appendChild(sp(null, " " + label));
    add.addEventListener("click", function () { onClick(add); });
    body.appendChild(add);
    return add;
  }

  /* ── Watch (live) ── */
  ST.watches = [];
  let watchBody = null, watchAdd = null, _watchT = null;
  makeDbgSection("Watch", function (body, hdr) {
    watchBody = body;
    const rf = el("button","mdt-dbg-ctrl"); rf.title = "Refresh"; rf.textContent = "↻";
    rf.addEventListener("click", function (e) { e.stopPropagation(); refreshWatches(); });
    hdr.appendChild(rf);
    watchAdd = addLink(body, "Add watch expression", function (add) {
      addRowInput(body, add, "Expression, e.g. location.href", function (v) { ST.watches.push({ expr: v }); SET.watches = ST.watches.map(function (w) { return w.expr; }); saveSettings(); renderWatches(); });
    });
  });
  function renderWatches() {
    if (!watchBody) return;
    watchBody.querySelectorAll(".mdt-watch-row").forEach(function (r) { r.remove(); });
    ST.watches.forEach(function (w, i) {
      const row = el("div","mdt-dbg-bp-item mdt-watch-row");
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = w.expr + ": "; row.appendChild(lbl);
      const val = el("div","mdt-watch-val"); w.el = val; row.appendChild(val);
      const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
      rm.addEventListener("click", function () { ST.watches.splice(i, 1); SET.watches = ST.watches.map(function (x) { return x.expr; }); saveSettings(); renderWatches(); });
      row.appendChild(rm);
      watchBody.insertBefore(row, watchAdd);
    });
    refreshWatches();
  }
  function refreshWatches() {
    ST.watches.forEach(function (w) {
      if (!w.el) return;
      evaluate(w.expr).then(function (r) {
        w.el.textContent = "";
        if (r.ok) w.el.appendChild(INS ? INS.render(r.value, {}) : tx(String(r.value)));
        else w.el.appendChild(sp("mdt-i-err", "<" + errText(r.error) + ">"));
      });
    });
  }
  function watchLoop() {
    clearTimeout(_watchT);
    if (ST.watches.length && panelShown("sources") && !ST.srcDbgCollapsed && visible) refreshWatches();
    _watchT = setTimeout(watchLoop, 1500);
  }
  setTimeout(watchLoop, 1500);

  /* ── Line bookmarks (the gutter "breakpoints") ── */
  const {body:bpBody} = makeDbgSection("Line bookmarks", body => {
    const empty = el("div","mdt-dbg-empty"); empty.textContent="Tap a line number to bookmark it"; body.appendChild(empty);
  });

  /* ── XHR/fetch logpoints ── */
  ST.xhrLogpoints = [];
  let xhrBody = null, xhrAdd = null;
  makeDbgSection("XHR/fetch logpoints", function (body) {
    xhrBody = body;
    xhrAdd = addLink(body, "Log requests whose URL contains…", function (add) {
      addRowInput(body, add, "URL contains (* = any)", function (v) { ST.xhrLogpoints.push(v === "*" ? "" : v); renderXhrLogpoints(); });
    });
  });
  function renderXhrLogpoints() {
    xhrBody.querySelectorAll(".mdt-xlp").forEach(function (r) { r.remove(); });
    ST.xhrLogpoints.forEach(function (p, i) {
      const row = el("div","mdt-dbg-bp-item mdt-xlp");
      row.appendChild(el("div","mdt-dbg-bp-cb checked"));
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = p ? "URL contains “" + p + "”" : "Any XHR/fetch"; row.appendChild(lbl);
      const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
      rm.addEventListener("click", function () { ST.xhrLogpoints.splice(i, 1); renderXhrLogpoints(); });
      row.appendChild(rm);
      xhrBody.insertBefore(row, xhrAdd);
    });
  }
  function checkXhrLogpoints(n) {
    if (!ST.xhrLogpoints.length || !["xhr", "fetch"].includes(n.type) || n._lp || n.historical) return;
    const hit = ST.xhrLogpoints.some(function (p) { return !p || n.url.indexOf(p) >= 0; });
    if (!hit) return;
    n._lp = true;
    const display = networkDisplay(n);
    logMsg("warn", "⏸ XHR/fetch logpoint: " + (n.method || "") + " " + display.url + (display.originUrl ? "  (from " + display.originUrl + ")" : ""));
  }

  /* ── DOM change logpoints ── */
  const domWatchers = [];
  let domBpBody = null, domBpAdd = null;
  makeDbgSection("DOM change logpoints", function (body) {
    domBpBody = body;
    domBpAdd = addLink(body, "Watch the selected element ($0)…", function () {
      if (!ST.domSel) { toast("Select an element in the Elements panel first"); return; }
      addDomWatcher(ST.domSel, ["subtree", "attributes", "removal"]);
    });
  });
  function addDomWatcher(node, kinds) {
    const label = "<" + node.localName + (node.id ? "#" + node.id : "") + ">";
    const mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "attributes" && kinds.indexOf("attributes") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": attribute “" + m.attributeName + "” changed" + (m.oldValue != null ? " (was “" + m.oldValue + "”)" : ""));
        else if (m.type === "childList" && kinds.indexOf("subtree") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": subtree changed (+" + m.addedNodes.length + " / −" + m.removedNodes.length + " nodes in <" + (m.target.localName || "node") + ">)");
        else if (m.type === "characterData" && kinds.indexOf("subtree") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": text changed");
      });
      if (kinds.indexOf("removal") >= 0 && !node.isConnected) { logMsg("warn", "⏸ DOM logpoint " + label + ": node removed from the document"); }
    });
    const removalMo = new MutationObserver(() => {
      if (!node.isConnected) {
        logMsg("warn", "⏸ DOM logpoint " + label + ": node removed");
        removalMo.disconnect();
        mo.disconnect();
      }
    });
    const w = { node, mo, removalMo, label,
      observe() {
        if (!node.isConnected) return;
        mo.observe(node, { attributes: kinds.includes("attributes"), attributeOldValue: kinds.includes("attributes"),
          childList: kinds.includes("subtree"), subtree: true, characterData: kinds.includes("subtree") });
        if (kinds.includes("removal")) removalMo.observe(document.documentElement, { childList: true, subtree: true });
      },
    };
    w.observe();
    domWatchers.push(w);
    const row = el("div","mdt-dbg-bp-item");
    row.appendChild(el("div","mdt-dbg-bp-cb checked"));
    const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = label + " — subtree, attributes, removal"; row.appendChild(lbl);
    lbl.addEventListener("mouseenter", function () { highlightNode(node); });
    lbl.addEventListener("mouseleave", function () { highlightNode(null); });
    const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
    rm.addEventListener("click", function () { mo.disconnect(); if (removalMo) removalMo.disconnect(); domWatchers.splice(domWatchers.indexOf(w), 1); row.remove(); });
    row.appendChild(rm);
    domBpBody.insertBefore(row, domBpAdd);
    logMsg("info", "Watching DOM changes on " + label);
  }

  /* ── Event logpoints ── */
  const EVENT_CATS = {
    "Mouse": ["click","dblclick","mousedown","mouseup","contextmenu","wheel"],
    "Pointer": ["pointerdown","pointerup","pointercancel"],
    "Touch": ["touchstart","touchend","touchcancel"],
    "Keyboard": ["keydown","keyup"],
    "Form / Control": ["input","change","submit","reset","focus","blur","select","invalid"],
    "Clipboard": ["copy","cut","paste"],
    "Drag & drop": ["dragstart","dragend","drop"],
    "Load": ["load","DOMContentLoaded","beforeunload","pagehide","visibilitychange","hashchange","popstate"],
    "Media": ["play","pause","ended","error","seeked","volumechange"],
    "Animation": ["animationstart","animationend","transitionend"],
    "Scroll / Resize": ["scroll","resize"]
  };
  const _evLog = function (ev) {
    const t = ev.target;
    if (closed || t?.closest?.(glowSurfaceSelector)) return;
    const lbl = t && t.nodeType === 1 ? "<" + t.localName + (t.id ? "#" + t.id : "") + ">" : t === document ? "document" : "window";
    addLog({ type: "log", msg: "⏸ Event logpoint: " + ev.type + " on " + lbl, args: undefined });
  };
  const activeEventCats = new Set();
  let eventScope;
  function applyEventLogpoints() {
    eventScope?.abort();
    eventScope = new AbortController();
    const names = new Set([...activeEventCats].flatMap(category => EVENT_CATS[category]));
    for (const name of names) addEventListener(name, _evLog, { capture: true, passive: true, signal: eventScope.signal });
  }
  function suspendDebuggerCapture() {
    eventScope?.abort();
    for (const watcher of domWatchers) {
      watcher.mo.disconnect();
      watcher.removalMo?.disconnect();
    }
    for (const [node, { fn, list }] of _monitored) for (const type of list) {
      node.removeEventListener(type, fn, true);
    }
  }
  function resumeDebuggerCapture() {
    if (activeEventCats.size) applyEventLogpoints();
    for (const watcher of domWatchers) watcher.observe();
    for (const [node, { fn, list }] of _monitored) for (const type of list) {
      node.addEventListener(type, fn, { capture: true, passive: true });
    }
  }
  makeDbgSection("Event logpoints", function (body) {
    Object.keys(EVENT_CATS).forEach(function (cat) {
      const r = el("button","mdt-dbg-bp-item");
      r.setAttribute("role", "checkbox");
      r.setAttribute("aria-checked", "false");
      const cb = el("div","mdt-dbg-bp-cb"); r.appendChild(cb);
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = cat; lbl.title = EVENT_CATS[cat].join(", "); r.appendChild(lbl);
      r.addEventListener("click", function () {
        const on = !cb.classList.contains("checked");
        cb.classList.toggle("checked", on);
        if (on) activeEventCats.add(cat); else activeEventCats.delete(cat);
        r.setAttribute("aria-checked", String(on));
        applyEventLogpoints();
      });
      body.appendChild(r);
    });
  });

  /* ── Global listeners (window & document) ── */
  let globalBody = null;
  makeDbgSection("Global listeners", function (body, hdr) {
    globalBody = body;
    const rf = el("button","mdt-dbg-ctrl"); rf.title = "Refresh"; rf.textContent = "↻";
    rf.addEventListener("click", function (e) { e.stopPropagation(); renderGlobalListeners(); });
    hdr.appendChild(rf);
    body.appendChild(el("div","mdt-dbg-empty")).textContent = "Tap ↻ to list";
  });
  function renderGlobalListeners() {
    globalBody.textContent = "";
    if (!HOOKS || !HOOKS.listenerTracking) { globalBody.appendChild(el("div","mdt-dbg-empty")).textContent = "Listener tracking unavailable"; return; }
    let n = 0;
    [[window, "window"], [document, "document"]].forEach(function (p) {
      (HOOKS.listenersFor(p[0]) || []).forEach(function (r) {
        n++;
        const row = el("div","mdt-dbg-bp-item");
        const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = p[1] + " · " + r.type + (r.capture ? " (capture)" : ""); row.appendChild(lbl);
        const loc = srcFromStack(r.where);
        if (loc) { const l = sp("mdt-dbg-bp-loc", loc.label); l.style.cursor = "pointer"; l.addEventListener("click", function () { openSourceAt(loc.url, loc.line); }); row.appendChild(l); }
        globalBody.appendChild(row);
      });
    });
    if (!n) globalBody.appendChild(el("div","mdt-dbg-empty")).textContent = "No listeners on window/document";
  }

  /* ── CSP violations ── */
  let cspBody = null;
  makeDbgSection("CSP violations", function (body) {
    cspBody = body;
    body.appendChild(el("div","mdt-dbg-empty")).textContent = "No CSP violations";
  });
  function renderCspList() {
    if (!cspBody) return;
    cspBody.textContent = "";
    if (!ST.cspViolations.length) { cspBody.appendChild(el("div","mdt-dbg-empty")).textContent = "No CSP violations"; return; }
    ST.cspViolations.slice(-50).reverse().forEach(function (v) {
      const row = el("div","mdt-dbg-bp-item");
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = v.directive + " → " + (v.blocked || "inline"); lbl.title = v.sample || ""; row.appendChild(lbl);
      if (v.file) { const loc = sp("mdt-dbg-bp-loc", (v.file.split("/").pop() || v.file) + ":" + v.line); row.appendChild(loc); }
      cspBody.appendChild(row);
    });
  }

  // Mobile toggle handlers
  function setSourceNavigatorOpen(open) {
    ST.srcNavCollapsed = !open;
    srcNav.classList.toggle("collapsed", !open);
    srcNavToggle.classList.toggle("on", open);
    srcNavToggle.setAttribute("aria-expanded", String(open));
  }
  function showSourceNavigator(mode) {
    if (mode !== sourceNavMode) {
      sourceNavMode = mode;
      srcNav.replaceChildren();
      srcNav.style.removeProperty("height");
    }
    for (const [id, button] of [["page", srcTabPage], ["snippets", srcTabSnip], ["workspace", srcTabWs]]) {
      button.classList.toggle("on", mode === id);
    }
    setSourceNavigatorOpen(true);
  }
  srcNavToggle.addEventListener("click", () => {
    setSourceNavigatorOpen(ST.srcNavCollapsed);
    if (!ST.srcNavCollapsed && sourceNavMode === "page") collectSources();
  });
  srcDbgToggle.addEventListener("click",()=>{
    ST.srcDbgCollapsed = !ST.srcDbgCollapsed;
    srcDbg.classList.toggle("collapsed",ST.srcDbgCollapsed);
    srcDbgToggle.classList.toggle("on",!ST.srcDbgCollapsed);
  });

  // Pretty print — keeps the status-bar button and the mobile-bar button in sync
  function togglePretty() {
    const f = ST.srcActiveTab;
    if (!f || f.isSnippet || f.isWorkspace || !["js", "css", "html"].includes(f.type)) return;
    ST.srcPrettyPrint = !ST.srcPrettyPrint;
    srcPrettyBtn.style.color = ST.srcPrettyPrint ? "var(--glow-status-active, var(--acc))" : "#fff";
    srcPrettyBtn.textContent = ST.srcPrettyPrint ? "{ } ✓" : "{ }";
    srcPrettyMobBtn.classList.toggle("on", ST.srcPrettyPrint);
    /* 4.4: re-render from the cache (no new download) and keep the reading position */
    const max = srcEditorEl.scrollHeight - srcEditorEl.clientHeight;
    const frac = max > 0 ? srcEditorEl.scrollTop / max : 0;
    if (Object.hasOwn(ST.srcCache, f.url)) {
      renderSrcCode(ST.srcCache[f.url], f.type, f.url); updateStatusBar(f);
      const m2 = srcEditorEl.scrollHeight - srcEditorEl.clientHeight;
      if (frac > 0 && m2 > 0) { srcEditorEl.scrollTop = Math.round(frac * m2); paintSrc(); }
    } else loadSrcFile(f, true);
  }
  function updateSourceControls() {
    const file = ST.srcActiveTab;
    const pretty = Boolean(file && !file.isSnippet && !file.isWorkspace && ["js", "css", "html"].includes(file.type));
    srcPrettyBtn.disabled = srcPrettyMobBtn.disabled = !pretty;
    srcPrettyMobBtn.title = pretty ? "Toggle formatting" : "Select a page script, stylesheet, or HTML file to format";
    srcFindBtn.disabled = !file;
    if (!file) srcFindBar.classList.remove("on");
    srcFindInfo.textContent = "";
    sbCtrlEnter.hidden = !file?.isSnippet;
  }
  srcPrettyBtn.addEventListener("click", togglePretty);
  srcPrettyMobBtn.addEventListener("click", togglePretty);

  /* ── Find bar (Ctrl+F in Sources) ── */
  const srcFindBar = el("div", "mdt-src-findbar");
  const srcFindInp = el("input", "mdt-tbinput"); srcFindInp.placeholder = "Find in file"; srcFindInp.spellcheck = false; srcFindInp.setAttribute("autocapitalize", "off");
  const srcFindInfo = sp("mdt-src-findinfo", "");
  const srcFindPrev = el("button", "mdt-chip"); srcFindPrev.textContent = "↑";
  const srcFindNext = el("button", "mdt-chip"); srcFindNext.textContent = "↓";
  const srcFindClose = el("button", "mdt-chip"); srcFindClose.textContent = "✕";
  srcFindPrev.setAttribute("aria-label", "Previous match");
  srcFindNext.setAttribute("aria-label", "Next match");
  srcFindClose.setAttribute("aria-label", "Close find");
  [srcFindInp, srcFindInfo, srcFindPrev, srcFindNext, srcFindClose].forEach(function (n) { srcFindBar.appendChild(n); });
  srcEditorWrap.insertBefore(srcFindBar, srcEditorEl);
  function doFind(back) {
    const r = findInSource(srcFindInp.value, back);
    srcFindInfo.textContent = srcFindInp.value ? (r ? r.n + "/" + r.of : "0 results") : "";
  }
  srcFindInp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doFind(e.shiftKey); } if (e.key === "Escape") srcFindBar.classList.remove("on"); });
  srcFindPrev.addEventListener("click", function () { doFind(true); });
  srcFindNext.addEventListener("click", function () { doFind(false); });
  srcFindClose.addEventListener("click", function () { srcFindBar.classList.remove("on"); });
  function openFind() { if (!ST.srcActiveTab) return; srcFindBar.classList.add("on"); srcFindInp.focus(); srcFindInp.select(); }
  pSources.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); openFind(); } });
  const srcFindBtn = el("button", "mdt-src-stab mdt-src-tool"); srcFindBtn.textContent = "🔍"; srcFindBtn.title = "Find in file (Ctrl+F)";
  srcFindBtn.addEventListener("click", openFind);
  srcTools.appendChild(srcFindBtn);
  const srcZipBtn = el("button", "mdt-src-stab mdt-src-tool"); srcZipBtn.textContent = "⬇ .zip"; srcZipBtn.title = "Download all page sources (HTML, JS, CSS) as a .zip";
  let sourceArchive;
  srcZipBtn.addEventListener("click", () => {
    if (sourceArchive) {
      offerSourceArchive(sourceArchive);
      sourceArchive = null;
      srcZipBtn.textContent = "⬇ .zip";
      return;
    }
    downloadAllSources();
  });
  srcTools.appendChild(srcZipBtn);
  updateSourceControls();

  /* ── Save all sources as a .zip (store method, no dependencies) ── */
  const _crcTable = (function () { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = _crcTable[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function makeZip(files) {
    const enc = new TextEncoder(); const parts = []; const central = []; let offset = 0;
    const d = new Date(); const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      const name = enc.encode(f.name), data = f.data, crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    const cdSize = central.reduce(function (n, p) { return n + p.length; }, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: "application/zip" });
  }
  function zipPath(url, isDoc) {
    try {
      const u = new URL(url);
      let p = u.pathname;
      if (isDoc || p.endsWith("/")) p = p.replace(/\/?$/, "/") + (isDoc && !/\.[a-z0-9]+$/i.test(u.pathname) ? "index.html" : "");
      if (isDoc && /\.[a-z0-9]+$/i.test(u.pathname)) p = u.pathname;
      p = (u.hostname + p).replace(/[^\w.\-\/]/g, "_").replace(/\/+/g, "/").replace(/\/$/, "/index");
      return p;
    } catch (e) { return "file_" + Math.random().toString(36).slice(2); }
  }
  function downloadAllSources() {
    srcZipBtn.disabled = true;
    collectSources();
    const files = ST.srcFiles.filter(function (f) { return !f.isSnippet && !f.isWorkspace; });
    toast("Packing " + files.length + " files…");
    const enc = new TextEncoder(); const used = new Set(); const out = [];
    let i = 0, skipped = 0;
    const next = function () {
      if (i >= files.length) {
        const inline = Array.from(document.querySelectorAll("style")).map(function (s) { return s.textContent; }).filter(Boolean);
        if (inline.length) out.push({ name: location.hostname + "/_inline-styles.css", data: enc.encode(inline.join("\n\n/* ---- */\n\n")) });
        const scripts = Array.from(document.querySelectorAll("script:not([src])")).map(function (s) { return s.textContent; }).filter(Boolean);
        if (scripts.length) out.push({ name: location.hostname + "/_inline-scripts.js", data: enc.encode(scripts.join("\n\n/* ---- */\n\n")) });
        out.push({ name: location.hostname + "/_dom-snapshot.html", data: enc.encode(pageSnapshot()) });
        srcZipBtn.disabled = false;
        const archive = { blob: makeZip(out), name: location.hostname.replace(/[^\w.-]/g, "_") + "-sources.zip" };
        if (navigator.userActivation?.isActive === false) {
          sourceArchive = archive;
          srcZipBtn.textContent = "Save .zip";
          toast("Archive ready. Tap Save .zip" + (skipped ? " · " + skipped + " unavailable" : ""));
        } else {
          offerSourceArchive(archive);
          toast("Download requested for " + out.length + " files" + (skipped ? " · " + skipped + " unavailable" : ""));
        }
        return;
      }
      const f = files[i++];
      const p = ST.srcCache[f.url] != null ? Promise.resolve(ST.srcCache[f.url])
        : modules.network.fetch(f.url, { cache: "force-cache", credentials: mdtCred(f.url) }).then(r => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        });
      p.then(function (txt) {
        let name = zipPath(f.url, f.isDoc);
        while (used.has(name)) name = name.replace(/(\.\w+)?$/, "_" + used.size + "$1");
        used.add(name);
        out.push({ name: name, data: enc.encode(txt) });
      }).catch(() => { skipped++; }).then(next);
    };
    next();
  }
  function offerSourceArchive({ blob, name }) {
    const link = el("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    document.documentElement.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ── Network panel ── */
  const pNetwork = el("div","mdt-panel"); pNetwork.id="p-network"; panelsEl.appendChild(pNetwork);
  const netTB = el("div","mdt-toolbar");
  const netClr = el("button","mdt-tbtn"); netClr.title="Clear network log"; netClr.appendChild(svg(["M3 6h18","M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]));
  netClr.addEventListener("click",function(){
    ST.net=[]; ST.netById.clear(); ST.netCount=0; networkRevision++; closeNetDetail(); _netNeedFull=true;
    updateBadges(); renderNet(); netDetail.classList.remove("on");
    try { glowRuntime.send({ action: "clearNet" }).catch(function(){}); } catch(e) {}
  });
  netTB.appendChild(netClr);
  const netSearch = el("input","mdt-tbinput"); netSearch.type="text"; netSearch.placeholder="Filter  (status:404  method:post  domain:x  -exclude)";
  netSearch.setAttribute("autocapitalize","off"); netSearch.spellcheck=false;
  netSearch.addEventListener("input", function () {
    ST.netFilter = netSearch.value.toLowerCase().trim();
    _netTokens = ST.netFilter.match(/(?:[^\s"]+|"[^"]*")+/g)?.map(token => token.replace(/"/g, "")) || [];
    _netNeedFull = true;
    schedNet();
  }); netTB.appendChild(netSearch);
  const netPreserveLbl = el("label","mdt-net-preserve"); const netPreserve = el("input"); netPreserve.type="checkbox"; netPreserve.title="Save request metadata in this tab’s site storage across reloads";
  netPreserve.addEventListener("change",function(){ SET.preserveNet = netPreserve.checked; saveSettings(); try { glowRuntime.send({ action: "setPreserve", preserveNet: netPreserve.checked }).catch(function(){}); } catch(e) {} });
  netPreserveLbl.appendChild(netPreserve); netPreserveLbl.appendChild(tx(" Preserve log")); netTB.appendChild(netPreserveLbl);
  const maskButton = el("button", "mdt-chip");
  maskButton.textContent = "Mask";
  maskButton.title = "Mask common credentials in network, storage, and exported logs";
  maskButton.setAttribute("aria-pressed", "false");
  maskButton.addEventListener("click", () => { setMask(!SET.maskCredentials); saveSettings(); });
  netTB.appendChild(maskButton);
  const netExp = el("button","mdt-tbtn"); netExp.title="Export HAR"; netExp.appendChild(svg(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"])); netExp.addEventListener("click",exportHAR); netTB.appendChild(netExp);
  const compareHarButton = el("button", "mdt-chip");
  compareHarButton.textContent = "Compare HAR";
  compareHarButton.title = "Compare a local HAR file with the current capture";
  compareHarButton.addEventListener("click", openHarComparison);
  netTB.append(compareHarButton);
  const bodyBudget = el("select", "mdt-chip");
  bodyBudget.setAttribute("aria-label", "Response body cache limit");
  bodyBudget.title = "Response body cache limit";
  for (const size of [1, 2, 4]) {
    const option = el("option");
    option.value = String(size);
    option.textContent = size + " MiB bodies";
    bodyBudget.append(option);
  }
  const savedBudget = readSession("glow:network-body-budget", 2);
  bodyBudget.value = [1, 2, 4].includes(savedBudget) ? String(savedBudget) : "2";
  modules.network.setBodyBudget(Number(bodyBudget.value));
  bodyBudget.addEventListener("change", () => {
    modules.network.setBodyBudget(Number(bodyBudget.value));
    writeSession("glow:network-body-budget", Number(bodyBudget.value));
  });
  netTB.appendChild(bodyBudget);
  pNetwork.appendChild(netTB);
  const netChips = el("div","mdt-toolbar mdt-net-chips");
  [["all","All"],["xhr","Fetch/XHR"],["doc","Doc"],["css","CSS"],["script","JS"],["font","Font"],["img","Img"],["media","Media"],["ws","WS"],["sse","SSE"],["beacon","Beacon"],["form","Form"],["other","Other"]].forEach(function(p){
    const b = el("button","mdt-chip"+(p[0]==="all"?" on":"")); b.textContent=p[1]; b.dataset.t=p[0];
    b.addEventListener("click",function(){ ST.netTypeFilter=p[0]; netChips.querySelectorAll(".mdt-chip").forEach(function(x){ x.classList.toggle("on",x.dataset.t===p[0]); }); _netNeedFull=true; renderNet(); });
    netChips.appendChild(b);
  });
  pNetwork.appendChild(netChips);
  const netHdr = el("div","mdt-net-hdr");
  ["","Method","Status","Name","Type","Size","Time"].forEach(h=>{ const s=el("span");s.textContent=h;netHdr.appendChild(s); });
  pNetwork.appendChild(netHdr);
  const netList = el("div"); netList.id="mdt-net-list"; pNetwork.appendChild(netList);
  const netSummary = el("div","mdt-net-summary"); pNetwork.appendChild(netSummary);
  const netDetail = el("div"); netDetail.id="mdt-net-detail";
  const netDetTabs = el("div"); netDetTabs.id="mdt-net-detail-tabs";
  ["headers","payload","preview","response","timing"].forEach(t=>{
    const b = el("button","mdt-ndt"+(t==="headers"?" on":"")); b.textContent=t.charAt(0).toUpperCase()+t.slice(1); b.dataset.t=t;
    b.addEventListener("click",()=>{ST.netDetTab=t;netDetTabs.querySelectorAll(".mdt-ndt").forEach(x=>x.classList.toggle("on",x.dataset.t===t));renderNetDetail();});
    netDetTabs.appendChild(b);
  });
  netDetail.appendChild(netDetTabs);
  const netDetBody = el("div"); netDetBody.id="mdt-net-detail-body"; netDetail.appendChild(netDetBody);
  pNetwork.appendChild(netDetail);

  /* ── Performance panel ── */
  const pPerf = el("div","mdt-panel"); pPerf.id="p-perf"; panelsEl.appendChild(pPerf);
  const perfScroll = el("div"); perfScroll.id="mdt-perf-scroll"; pPerf.appendChild(perfScroll);

  /* ── Application panel ── */
  const pStorage = el("div","mdt-panel"); pStorage.id="p-storage"; panelsEl.appendChild(pStorage);
  const storScroll = el("div"); storScroll.id="mdt-stor-scroll"; storScroll.style.display="none"; pStorage.appendChild(storScroll); // legacy hidden
  const appOuter = el("div"); appOuter.id="mdt-app-outer"; pStorage.appendChild(appOuter);
  // Mobile nav toggle
  const appMobToggle = el("button"); appMobToggle.id="mdt-app-mob-toggle"; appOuter.appendChild(appMobToggle);
  appMobToggle.setAttribute("aria-controls", "mdt-app-nav");
  appMobToggle.setAttribute("aria-expanded", "false");
  var mtIcon=el("span");mtIcon.textContent="☰";appMobToggle.appendChild(mtIcon);var mtLbl=el("span");mtLbl.textContent=" Storage";appMobToggle.appendChild(mtLbl);
  // Left nav
  const appNav = el("div"); appNav.id="mdt-app-nav"; appOuter.appendChild(appNav);
  function setStorageNavigator(open) {
    appNav.classList.toggle("mobile-open", open);
    appMobToggle.setAttribute("aria-expanded", String(open));
  }
  appMobToggle.addEventListener("click", () => setStorageNavigator(!appNav.classList.contains("mobile-open")));
  // Right detail
  const appDetail = el("div"); appDetail.id="mdt-app-detail"; appOuter.appendChild(appDetail);
  // Detail toolbar
  const appToolbar = el("div"); appToolbar.id="mdt-app-toolbar"; appDetail.appendChild(appToolbar);
  const appFilter = el("input"); appFilter.id="mdt-app-filter"; appFilter.placeholder="Filter"; appFilter.addEventListener("input",function(){appFilterTable(appFilter.value);}); appToolbar.appendChild(appFilter);
  const appRefreshBtn = el("button","mdt-app-tbtn"); appRefreshBtn.title="Refresh"; appRefreshBtn.textContent="↻"; appRefreshBtn.addEventListener("click",function(){loadAppSection(appCurrentSection);}); appToolbar.appendChild(appRefreshBtn);
  const appClearBtn = el("button","mdt-app-tbtn danger"); appClearBtn.title="Clear selected"; appClearBtn.textContent="🗑 Clear"; appClearBtn.addEventListener("click",function(){appClearCurrent();}); appToolbar.appendChild(appClearBtn);
  // Table wrap
  const appTableWrap = el("div"); appTableWrap.id="mdt-app-table-wrap"; appDetail.appendChild(appTableWrap);
  // Preview pane
  const appPreview = el("div"); appPreview.id="mdt-app-preview"; appPreview.classList.add("hidden"); appDetail.appendChild(appPreview);
  // App state
  var appCurrentSection = null;
  var appCurrentRows = [];
  var appSelRow = null;

  /* ── UA panel ── */
  const pUA = el("div","mdt-panel"); pUA.id="p-ua"; panelsEl.appendChild(pUA);
  const uaScroll = el("div"); uaScroll.id="mdt-ua-scroll"; pUA.appendChild(uaScroll);

  /* ── Guide panel ── */
  const pGuide = el("div","mdt-panel"); pGuide.id="p-guide"; panelsEl.appendChild(pGuide);
  const guideScroll = el("div"); guideScroll.id="mdt-guide-scroll"; pGuide.appendChild(guideScroll);

  /* inspect overlay */
  const iov = el("div"); iov.id="mdt-iov"; SHADOW.appendChild(iov);
  const ihl = el("div"); ihl.id="mdt-ihl"; SHADOW.appendChild(ihl);
  /* 4.2: outline that stays on the selected element (like Firefox's inspector) */
  const isel = el("div"); isel.id="mdt-isel"; SHADOW.appendChild(isel);
  const iselLbl = el("div"); iselLbl.id="mdt-isel-lbl"; SHADOW.appendChild(iselLbl);
  const mdtCloseToast = el("div"); mdtCloseToast.id="mdt-closetoast"; SHADOW.appendChild(mdtCloseToast);
  const itip = el("div"); itip.id="mdt-itip"; SHADOW.appendChild(itip);
  /* Custom animated pick cursor */
  const pickCursor = el("div"); pickCursor.id="mdt-pick-cursor"; SHADOW.appendChild(pickCursor);
  const pcRing = el("div","mdt-pick-ring"); pickCursor.appendChild(pcRing);
  const pcDot = el("div","mdt-pick-dot"); pickCursor.appendChild(pcDot);
  const pcH = el("div","mdt-pick-cross-h"); pickCursor.appendChild(pcH);
  const pcV = el("div","mdt-pick-cross-v"); pickCursor.appendChild(pcV);

  SHADOW.appendChild(root);
  attachHost();

  /* Resize only the panel. The document spacer is updated once on release. */
  let resizeGesture = null;
  let resizeFrame = 0;
  let resizeSettleFrame = 0;
  let heightTransitionTimer;
  let lastHandleTap = null;
  const maxH = () => Math.floor((window.visualViewport?.height || window.innerHeight) * 0.94);
  const minH = (maximum = maxH()) => Math.min(IS_MOBILE ? 200 : 180, Math.floor(maximum * 0.84));
  const clampHeight = (height, maximum = maxH()) => Math.round(Math.max(minH(maximum), Math.min(maximum, height)));

  function setPanelHeight(height, animate = false) {
    const maximum = maxH();
    const size = clampHeight(height, maximum);
    clearTimeout(heightTransitionTimer);
    root.classList.toggle("mdt-height-transition", animate);
    root.style.height = size + "px";
    handle.setAttribute("aria-valuenow", String(size));
    handle.setAttribute("aria-valuemin", String(minH(maximum)));
    handle.setAttribute("aria-valuemax", String(maximum));
    if (visible) applyBodyPadding(size);
    if (workspace.enabled) workspace.setHeight(size);
    else SET.panelHeight = size;
    saveSettings();
    if (animate) {
      heightTransitionTimer = setTimeout(() => root.classList.remove("mdt-height-transition"), 180);
    }
  }

  function beginResize(kind, id, x, y) {
    if (resizeGesture || !visible) return false;
    cancelAnimationFrame(resizeSettleFrame);
    const start = root.offsetHeight;
    const inlineHeight = root.style.height;
    if (root.classList.contains("mdt-height-transition")) {
      clearTimeout(heightTransitionTimer);
      root.classList.remove("mdt-height-transition");
      root.style.height = start + "px";
    }
    resizeGesture = {
      kind, id, x, y, start, inlineHeight, target: start, maximum: maxH(),
      began: performance.now(), moved: false, travelled: false,
    };
    root.classList.add("mdt-grabbing");
    return true;
  }

  function moveResize(x, y) {
    const gesture = resizeGesture;
    const delta = gesture.y - y;
    gesture.travelled ||= Math.hypot(x - gesture.x, delta) > 7;
    if (!gesture.moved && Math.abs(delta) < 4) return;
    gesture.moved = true;
    gesture.target = clampHeight(gesture.start + delta, gesture.maximum);
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (resizeGesture !== gesture) return;
      // Set the preview height and translation together so the grip never
      // flashes at the full-height position while the first move is processed.
      root.classList.add("mdt-resizing");
      root.style.height = gesture.maximum + "px";
      root.style.transform = "translateY(" + (gesture.maximum - gesture.target) + "px)";
    });
  }

  function endResize(cancelled = false) {
    const gesture = resizeGesture;
    if (!gesture) return;
    resizeGesture = null;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
    root.classList.remove("mdt-grabbing");

    if (gesture.moved) {
      lastHandleTap = null;
      root.style.removeProperty("transform");
      if (cancelled) root.style.height = gesture.inlineHeight;
      else setPanelHeight(gesture.target);
      resizeSettleFrame = requestAnimationFrame(() => {
        resizeSettleFrame = requestAnimationFrame(() => root.classList.remove("mdt-resizing"));
      });
    } else {
      root.classList.remove("mdt-resizing");
      root.style.height = gesture.inlineHeight;
      const time = performance.now();
      if (cancelled || gesture.travelled || time - gesture.began > 330) lastHandleTap = null;
      else if (lastHandleTap?.kind === gesture.kind && time - lastHandleTap.time < 330 &&
          Math.hypot(lastHandleTap.x - gesture.x, lastHandleTap.y - gesture.y) < 24) {
        lastHandleTap = null;
        const maximum = maxH();
        setPanelHeight(gesture.start < maximum * 0.8 ? maximum : maximum * 0.55, true);
      } else lastHandleTap = { kind: gesture.kind, x: gesture.x, y: gesture.y, time };
    }
    syncPanelViewport();
  }

  handle.tabIndex = 0;
  handle.setAttribute("role", "separator");
  handle.setAttribute("aria-label", "Resize Glow");
  handle.setAttribute("aria-orientation", "horizontal");

  // Safari's scrolling pipeline can start before a pointermove reaches this
  // shadow tree. Cancel native touch scrolling at the handle, from touchstart.
  // TouchEvents keep their original target even as the handle moves.
  const hasTouchEvents = typeof window.TouchEvent === "function";
  const activeTouch = event => resizeGesture?.kind === "touch" &&
    Array.from(event.changedTouches).find(touch => touch.identifier === resizeGesture.id);
  handle.addEventListener("touchstart", event => {
    if (resizeGesture?.kind === "touch" && event.touches.length > 1) {
      endResize(true);
      return;
    }
    if (event.touches.length !== 1 || !event.cancelable) return;
    const point = event.touches[0];
    if (beginResize("touch", point.identifier, point.clientX, point.clientY)) event.preventDefault();
  }, { passive: false });
  handle.addEventListener("touchmove", event => {
    const point = activeTouch(event);
    if (!point) return;
    if (!event.cancelable || event.touches.length !== 1) {
      endResize(true);
      return;
    }
    event.preventDefault();
    moveResize(point.clientX, point.clientY);
  }, { passive: false });
  handle.addEventListener("touchend", event => {
    const point = activeTouch(event);
    if (!point) return;
    if (event.cancelable) event.preventDefault();
    moveResize(point.clientX, point.clientY);
    endResize();
  }, { passive: false });
  handle.addEventListener("touchcancel", event => {
    if (activeTouch(event)) endResize(true);
  }, { passive: true });

  const activePointer = event => resizeGesture?.kind === "pointer" && event.pointerId === resizeGesture.id;
  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || (hasTouchEvents && event.pointerType === "touch")) return;
    if (!beginResize("pointer", event.pointerId, event.clientX, event.clientY)) return;
    try { handle.setPointerCapture(event.pointerId); }
    catch { endResize(true); return; }
    event.preventDefault();
  });
  handle.addEventListener("pointermove", event => {
    if (activePointer(event)) moveResize(event.clientX, event.clientY);
  });
  handle.addEventListener("pointerup", event => {
    if (!activePointer(event)) return;
    moveResize(event.clientX, event.clientY);
    endResize();
  });
  for (const eventName of ["pointercancel", "lostpointercapture"]) {
    handle.addEventListener(eventName, event => { if (activePointer(event)) endResize(true); });
  }
  for (const eventName of ["blur", "pagehide"]) {
    window.addEventListener(eventName, () => endResize(true));
  }
  handle.addEventListener("keydown", event => {
    if (resizeGesture) {
      if (event.key === "Escape") { event.preventDefault(); endResize(true); }
      return;
    }
    const size = { ArrowUp: root.offsetHeight + 24, ArrowDown: root.offsetHeight - 24, Home: minH(), End: maxH() }[event.key];
    if (size == null) return;
    event.preventDefault();
    setPanelHeight(size);
  });
  handle.title = "Drag to resize · double-tap to change height";

  /* ═══════════════════════════════════════════════════════════
     PANEL SHOW/HIDE
  ═══════════════════════════════════════════════════════════ */
  let visible = false;
  function showPanel() {
    const wasVisible = visible;
    visible = true;
      attachHost();
    hostWatcher.observe(document.documentElement, { childList: true });
    root.classList.add("open");
    root.inert = false;
    mdtCloseToast.classList.remove("on");
    syncPanelViewport();
    updateSel();
    applyBodyPadding();
    if (!wasVisible) {
      if (closed) resumeDebuggerCapture();
      setMask(SET.maskCredentials);
      syncWorkspacePanels();
      resumeLayoutOverlays();
    }
    void glowRuntime.send({ action: "panelStateChanged", visible: true });
  }
  function hidePanel() {
    const wasVisible = visible;
    visible = false;
      if (inspecting) cancelPick();
    endResize(true);
    closeTabMenu();
    activeDismiss?.();
    htmlEditorOverlay?.remove();
    const focused = SHADOW.activeElement;
    if (focused) focused.blur();
    focusedPlugin()?.active.blur();
    root.classList.remove("open");
    root.inert = true;
    workspace.hide();
    mapLookup?.abort();
    if (wasVisible) syncWorkspacePanels();
    if (_fraf != null) { cancelAnimationFrame(_fraf); _fraf = null; }
    suspendLayoutOverlays();
    updateSel();
    removeBodyPadding();
    void glowRuntime.send({ action: "panelStateChanged", visible: false });
  }
  // The spacer lets the user scroll the page's last content above Glow.
  // Keep any part of it that is supporting the current page scroll position.
  let spacer = null;
  let spacerHeight = 0;
  let desiredSpacerHeight = 0;
  let spacerFrame = 0;
  let waitingToShrinkSpacer = false;
  function fitPageSpacer() {
    if (!spacer?.isConnected) return;
    let height = desiredSpacerHeight;
    const scroller = document.scrollingElement;
    if (scroller && spacerHeight > height) {
      const available = Math.max(0, scroller.scrollHeight - scroller.clientHeight - Math.max(0, scroller.scrollTop));
      height = Math.max(height, Math.ceil(spacerHeight - available));
    }
    if (height !== spacerHeight) {
      spacerHeight = height;
      spacer.style.setProperty("height", height + "px", "important");
    }
    const deferred = height > desiredSpacerHeight;
    if (deferred !== waitingToShrinkSpacer) {
      waitingToShrinkSpacer = deferred;
      if (deferred) window.addEventListener("scroll", scheduleSpacerShrink, { passive: true });
      else window.removeEventListener("scroll", scheduleSpacerShrink);
    }
  }
  function scheduleSpacerShrink() {
    if (spacerFrame || resizeGesture) return;
    spacerFrame = requestAnimationFrame(() => {
      spacerFrame = 0;
      if (!resizeGesture) fitPageSpacer();
    });
  }
  function removeBodyPadding() {
    window.removeEventListener("scroll", scheduleSpacerShrink);
    cancelAnimationFrame(spacerFrame);
    spacerFrame = 0;
    waitingToShrinkSpacer = false;
    spacer?.remove();
    spacerHeight = 0;
  }
  function applyBodyPadding(height = root.offsetHeight) {
    if (workspace.enabled && root.dataset.glowDock !== "bottom" && !SET.panelMaximized) height = 0;
    if (!spacer) {
      spacer = document.createElement("glow-page-spacer");
      spacer.setAttribute("aria-hidden", "true");
      for (const [property, value] of Object.entries({
        all: "initial", display: "block", width: "0", "pointer-events": "none", visibility: "hidden",
        "overflow-anchor": "none",
      })) spacer.style.setProperty(property, value, "important");
    }
    if (!spacer.isConnected) document.documentElement.append(spacer);
    desiredSpacerHeight = height;
    fitPageSpacer();
  }

function togglePanel() { visible ? hidePanel() : showPanel(); }
/* Closing stops capture and clears automatic reopening on reload. */
function closeDevTools(silent) {
  hidePanel();
  hostWatcher.disconnect();
  clearTimeout(hostRepair);
  hostRepair = 0;
  suspendDebuggerCapture();
  updateSel();
  try { glowRuntime.send({ action: "closeDevTools" }); } catch (e) {}
  if (silent) return;
  mdtCloseToast.textContent = "Reopen Glow from Safari Extensions or with Option/Alt + Shift + G.";
  mdtCloseToast.classList.add("on");
  clearTimeout(closeDevTools._t);
  closeDevTools._t = setTimeout(function () { mdtCloseToast.classList.remove("on"); }, 4000);
}

  /* ═══════════════════════════════════════════════════════════
     TAB SWITCH
  ═══════════════════════════════════════════════════════════ */
  const PANEL_MAP = { elements:pElements, console:pConsole, sources:pSources, network:pNetwork, perf:pPerf, storage:pStorage, ua:pUA, guide:pGuide };

  /* ── Plugin tabs (React, Vue, third-party) — see plugin-api.js / PLUGINS.md ── */
  const pluginState = {};     // id → { def, panel, handle, api }
  function addPluginTab(def) {
    if (pluginState[def.id] || tabEls[def.id]) return;
    const b = el("button", "mdt-tab mdt-tab-plugin"); b.dataset.tab = def.id;
    b.dataset.label = def.title;
    b.appendChild(svg(def.icon)); b.appendChild(tx(" " + def.title));
    if (def.description) b.title = def.description;
    b.addEventListener("click", function () { switchTab(def.id); });
    tabStrip.insertBefore(b, tabEls.guide && tabEls.guide.parentNode === tabStrip ? tabEls.guide : null);
    tabEls[def.id] = b;
    if (def.detect) { b.style.display = "none"; b.dataset.detecting = "1"; }
    const p = el("div", "mdt-panel mdt-plugin-panel"); p.id = "p-plugin-" + def.id;
    panelsEl.appendChild(p);
    PANEL_MAP[def.id] = p;
    pluginState[def.id] = { def: def, panel: p, handle: null, api: null };
    applyTabLayout();
  }
  function pluginHook(id, name, arg) {
    const st = pluginState[id];
    if (!st || !st.handle || typeof st.handle[name] !== "function") return;
    try { st.handle[name](arg); } catch (e) { logMsg("error", "[plugin " + id + "] " + name + "() failed: " + e.message, e.stack || ""); }
  }
  function showPlugin(id) {
    const st = pluginState[id];
    if (!st.mounted) {
      st.mounted = true;
      st.api = st.api || makePluginApi(st.def);
      try { st.handle = st.def.mount(st.panel, st.api) || {}; }
      catch (e) {
        st.handle = {};
        const err = el("div", "mdt-plugin-error");
        err.textContent = "The \u201c" + st.def.title + "\u201d plugin failed to start: " + e.message;
        st.panel.appendChild(err);
        logMsg("error", "[plugin " + id + "] mount() failed: " + e.message, e.stack || "");
      }
    }
    pluginHook(id, "onShow");
  }
  /* Framework tabs appear only when the page uses that framework */
  function runDetectors() {
    let changed = false;
    Object.keys(pluginState).forEach(function (id) {
      const st = pluginState[id], b = tabEls[id];
      if (!st.def.detect || !b || b.dataset.detecting !== "1") return;
      let ok = false;
      try { ok = !!st.def.detect(st.api || (st.api = makePluginApi(st.def))); } catch (e) { ok = false; }
      if (ok) { b.style.display = ""; delete b.dataset.detecting; changed = true; applyTabLayout(); }
    });
    return changed;
  }
  setInterval(function () { if (visible && !document.hidden) runDetectors(); }, 3000);
  function pluginsEmit(name, arg) {
    Object.keys(pluginState).forEach(function (id) {
      const st = pluginState[id];
      if (st.api) st.api._emit(name, arg);
      if (name === "navigate") pluginHook(id, "onNavigate", arg);
      if (name === "elementSelected") pluginHook(id, "onElementSelected", arg);
    });
  }
  if (modules.MDT_PLUGINS) {
    modules.MDT_PLUGINS.list().forEach(addPluginTab);
    modules.MDT_PLUGINS.onRegister(function (def) { addPluginTab(def); });
  }

  const workspace = createWorkspace({
    root, grid: panelsEl, tools: tbActions, panels: PANEL_MAP,
    available: visibleTabIds, title: id => tabEls[id]?.dataset.label || id,
    onLayout(id) {
      if (id && id !== ST.activeTab) switchTab(id);
      else syncWorkspacePanels();
      syncPanelViewport();
    },
    placeMenu: placeContextMenu, outside: onOutsideClick,
  });
  const shownPanels = new Set();
  let keyboardPanel = "";
  let portraitTab = "";
  const readyPanels = new Set();
  const paneObserver = new ResizeObserver(records => {
    for (const { target, contentRect } of records) {
      const wide = workspace.enabled && contentRect.width >= (target === pNetwork ? 650 : 480);
      target.classList.toggle("glow-wide-panel", wide);
      if (target === pElements) domGut.setAttribute("aria-orientation", stackStyles() ? "horizontal" : "vertical");
    }
  });
  for (const panel of [pElements, pNetwork, pStorage, pSources]) paneObserver.observe(panel);

  function restoreDockHeight() {
    const height = workspace.enabled ? workspace.height : SET.panelHeight;
    root.style.height = height > 0 ? height + "px" : "";
  }

  function panelShown(id) { return visible && workspace.has(id); }
  function syncWorkspacePanels() {
    workspace.render(ST.activeTab, keyboardPanel);
    for (const id of shownPanels) {
      if (panelShown(id)) continue;
      shownPanels.delete(id);
      if (pluginState[id]) pluginHook(id, "onHide");
      if (id === "perf" && _fraf != null) { cancelAnimationFrame(_fraf); _fraf = null; }
    }
    if (!visible) return;
    for (const id of Object.keys(PANEL_MAP)) {
      if (!panelShown(id) || shownPanels.has(id)) continue;
      shownPanels.add(id);
      if (id === "perf") renderPerf();
      if (id === "storage" && !readyPanels.has(id)) renderStorage();
      if (id === "ua") renderUA();
      if (id === "guide" && !readyPanels.has(id)) renderGuide();
      if (id === "elements" && !domTree.children.length) renderDom(document.documentElement);
      if (id === "sources") collectSources();
      if (id === "network") flushNet();
      if (id === "console") flushLogs();
      if (pluginState[id]) showPlugin(id);
      readyPanels.add(id);
    }
  }

  function switchTab(id, fromRotation = false) {
    if (!PANEL_MAP[id]) id = "console";
    if (Array.isArray(SET.hiddenTabs) && SET.hiddenTabs.indexOf(id) >= 0) {
      SET.hiddenTabs = SET.hiddenTabs.filter(function (x) { return x !== id; }); saveSettings(); applyTabLayout();
    }
    const prev = ST.activeTab;
    const showStorageAgain = id === "storage" && !panelShown(id) && readyPanels.has(id) && !fromRotation;
    ST.activeTab = id;
    if (!fromRotation) workspace.keepTab(id, prev);
    for (const [key, button] of Object.entries(tabEls)) {
      const selected = key === id;
      button.classList.toggle("on", selected);
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("aria-controls", PANEL_MAP[key]?.id || "");
    }
    for (const [key, panel] of Object.entries(PANEL_MAP)) {
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-label", tabEls[key]?.dataset.label || key);

    }
    if (tabEls[id]) {
      const button = tabEls[id].getBoundingClientRect();
      const strip = tabStrip.getBoundingClientRect();
      if (button.left < strip.left) tabStrip.scrollLeft += button.left - strip.left;
      else if (button.right > strip.right) tabStrip.scrollLeft += button.right - strip.right;
    }
    syncWorkspacePanels();
    if (showStorageAgain) loadAppSection(appCurrentSection);
    if (!fromRotation && !workspace.enabled && id !== "guide" && SET.lastTab !== id) { SET.lastTab = id; saveSettings(); }
  }

  /* ═══════════════════════════════════════════════════════════
     4.3 — PANEL CUSTOMIZATION (Chrome DevTools "More tools" style)
     Show / hide / reorder the main panels; saved in mdtSettings.
     Desktop: drag tabs in the bar. Everywhere: ⋮ menu with grips + arrows.
  ═══════════════════════════════════════════════════════════ */
  function stripTabs() { return Array.prototype.filter.call(tabStrip.children, function (b) { return b.classList.contains("mdt-tab"); }); }
  function isHiddenTab(id) { return Array.isArray(SET.hiddenTabs) && SET.hiddenTabs.indexOf(id) >= 0; }
  function visibleTabIds() { return stripTabs().filter(function (b) { return b.dataset.detecting !== "1" && !isHiddenTab(b.dataset.tab); }).map(function (b) { return b.dataset.tab; }); }
  function applyTabLayout() {
    if (!tabStrip) return;
    const order = Array.isArray(SET.tabOrder) ? SET.tabOrder : [];
    const tabs = stripTabs();
    tabs.forEach(function (b, i) { if (b.dataset.idx === undefined) b.dataset.idx = String(i); });
    tabs.sort(function (a, b) {
      const ai = order.indexOf(a.dataset.tab), bi = order.indexOf(b.dataset.tab);
      return (ai >= 0 ? ai : order.length + +a.dataset.idx) - (bi >= 0 ? bi : order.length + +b.dataset.idx);
    });
    tabs.forEach(function (b) { tabStrip.appendChild(b); b.classList.toggle("mdt-tab-hidden", isHiddenTab(b.dataset.tab)); });
    updateStripFade();
  }
  function commitTabOrder() {
    const now = stripTabs().map(function (b) { return b.dataset.tab; });
    const old = Array.isArray(SET.tabOrder) ? SET.tabOrder : [];
    old.forEach(function (id) { if (now.indexOf(id) < 0) now.push(id); });  // keep plugins of other sites
    SET.tabOrder = now; saveSettings();
  }
  function setTabHidden(id, hide) {
    let h = Array.isArray(SET.hiddenTabs) ? SET.hiddenTabs.slice() : [];
    if (hide) {
      if (visibleTabIds().filter(function (x) { return x !== id; }).length === 0) { toast("At least one panel must stay visible"); return false; }
      if (h.indexOf(id) < 0) h.push(id);
    } else h = h.filter(function (x) { return x !== id; });
    SET.hiddenTabs = h; saveSettings(); applyTabLayout();
    if (hide && ST.activeTab === id) switchTab(visibleTabIds()[0]);
    else if (workspace.enabled) syncWorkspacePanels();
    return true;
  }
  function resetTabLayout() { SET.tabOrder = []; SET.hiddenTabs = []; saveSettings(); applyTabLayout(); }
  /* soft fade on the strip edge when more tabs are hidden by scrolling */
  function updateStripFade() {
    const l = tabStrip.scrollLeft > 2, r = tabStrip.scrollLeft + tabStrip.clientWidth < tabStrip.scrollWidth - 2;
    tabStrip.classList.toggle("ovf-l", l); tabStrip.classList.toggle("ovf-r", r);
  }
  tabStrip.addEventListener("scroll", updateStripFade, { passive: true });
  window.addEventListener("resize", updateStripFade, { passive: true });
  /* mouse wheel scrolls the strip horizontally (desktop, narrow windows) */
  tabStrip.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && tabStrip.scrollWidth > tabStrip.clientWidth) { tabStrip.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });

  /* drag tabs in the bar (mouse/pen) — like Chrome */
  let _tabDrag = null, _suppressTabClick = false;
  tabStrip.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const b = e.target.closest && e.target.closest(".mdt-tab"); if (!b || b.parentNode !== tabStrip) return;
    _tabDrag = { b: b, x: e.clientX, on: false, id: e.pointerId };
  });
  tabStrip.addEventListener("pointermove", function (e) {
    const d = _tabDrag; if (!d || e.pointerId !== d.id) return;
    if (!d.on) { if (Math.abs(e.clientX - d.x) < 6) return; d.on = true; d.b.classList.add("mdt-dragging"); try { tabStrip.setPointerCapture(e.pointerId); } catch (x) {} }
    const others = stripTabs().filter(function (t) { return t !== d.b && !t.classList.contains("mdt-tab-hidden") && t.style.display !== "none"; });
    for (let i = 0; i < others.length; i++) {
      const r = others[i].getBoundingClientRect();
      if (e.clientX < r.left + r.width / 2) { if (d.b.nextSibling !== others[i]) tabStrip.insertBefore(d.b, others[i]); return; }
    }
    if (others.length) { const last = others[others.length - 1]; if (last.nextSibling !== d.b) tabStrip.insertBefore(d.b, last.nextSibling); }
  });
  function endTabDrag(e) {
    const d = _tabDrag; if (!d || (e && e.pointerId !== d.id)) return;
    _tabDrag = null;
    if (d.on) { d.b.classList.remove("mdt-dragging"); _suppressTabClick = true; setTimeout(function () { _suppressTabClick = false; }, 0); commitTabOrder(); }
  }
  tabStrip.addEventListener("pointerup", endTabDrag);
  tabStrip.addEventListener("pointercancel", endTabDrag);
  tabStrip.addEventListener("click", function (e) { if (_suppressTabClick) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* Ctrl+[ / Ctrl+] — previous / next panel (Chrome shortcut) */
  root.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || (e.key !== "[" && e.key !== "]")) return;
    const ids = visibleTabIds(); if (!ids.length) return;
    let i = ids.indexOf(ST.activeTab); i = (i + (e.key === "]" ? 1 : ids.length - 1)) % ids.length;
    e.preventDefault(); switchTab(ids[i]);
  });

  /* ⋮ menu: every panel (jump, show/hide, reorder) — a bottom sheet on phones */
  const tabMenuBack = el("div"); tabMenuBack.id = "mdt-tmback"; root.appendChild(tabMenuBack);
  const tabMenu = el("div"); tabMenu.id = "mdt-tabmenu"; tabMenu.setAttribute("role", "dialog"); tabMenu.setAttribute("aria-label", "Panels"); root.appendChild(tabMenu);
  tabMenuBack.addEventListener("click", function () { closeTabMenu(); });
  function tabMenuEsc(e) { if (e.key === "Escape" && tabMenu.classList.contains("on")) { e.stopPropagation(); e.preventDefault(); closeTabMenu(); try { menuBtn.focus(); } catch (x) {} } }
  root.addEventListener("keydown", tabMenuEsc, true);
  tabMenu.tabIndex = -1;
  let cancelTabDrag;
  function closeTabMenu() {
    cancelTabDrag?.();
    document.removeEventListener("keydown", tabMenuEsc, true);
    tabMenu.classList.remove("on");
    tabMenuBack.classList.remove("on");
    menuBtn.classList.remove("on");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  function toggleTabMenu() { if (tabMenu.classList.contains("on")) closeTabMenu(); else openTabMenu(); }
  function openTabMenu() {
    renderTabMenu();
    if (!IS_MOBILE) tabMenu.style.top = (topbar.offsetTop + topbar.offsetHeight + 4) + "px";
    tabMenu.classList.add("on"); tabMenuBack.classList.add("on"); menuBtn.classList.add("on");
    menuBtn.setAttribute("aria-expanded", "true");
    document.addEventListener("keydown", tabMenuEsc, true);  /* Esc works even if focus fell back to the page */
    const f = tabMenu.querySelector(".mdt-tabm-name"); if (f && !IS_MOBILE) f.focus();
  }
  function renderTabMenu() {
    const hadFocus = tabMenu.contains(SHADOW.activeElement);
    const savedScroll = tabMenu.scrollTop;
    cancelTabDrag?.();
    while (tabMenu.firstChild) tabMenu.removeChild(tabMenu.firstChild);
    const head = el("div", "mdt-tabm-head"); head.appendChild(tx("Panels"));
    const reset = el("button", "mdt-tabm-reset"); reset.textContent = "Restore defaults";
    reset.addEventListener("click", function () { resetTabLayout(); renderTabMenu(); });
    head.appendChild(reset); tabMenu.appendChild(head);

    const themeLabel = el("label", "mdt-tabm-theme");
    const themePicker = el("select");
    for (const [id, theme] of Object.entries(glowThemes)) {
      const option = el("option");
      option.value = id;
      option.textContent = theme.label;
      themePicker.append(option);
    }
    themePicker.value = glowTheme;
    themePicker.addEventListener("change", function () {
      setGlowTheme(themePicker.value);
      HOST.dataset.glowTheme = glowTheme;
      for (const layer of pageLayers.values()) applyPageLayerTheme(layer);
    });
    themeLabel.append(tx("Theme"), themePicker);
    tabMenu.appendChild(themeLabel);

    const list = el("div", "mdt-tabm-list"); tabMenu.appendChild(list);
    const tabs = stripTabs().filter(function (b) { return b.dataset.detecting !== "1" && b.style.display !== "none"; });
    tabs.forEach(function (b, i) {
      const id = b.dataset.tab, hidden = isHiddenTab(id);
      const row = el("div", "mdt-tabm-row" + (hidden ? " off" : "") + (ST.activeTab === id ? " cur" : "")); row.dataset.tab = id;
      const grip = el("span", "mdt-tabm-grip"); grip.textContent = "⠇⠇"; grip.title = "Drag to reorder"; row.appendChild(grip);
      const cb = el("input", "mdt-tabm-ck"); cb.type = "checkbox"; cb.checked = !hidden; cb.title = hidden ? "Show in the bar" : "Hide from the bar";
      cb.setAttribute("aria-label", (hidden ? "Show " : "Hide ") + b.dataset.label);
      cb.addEventListener("change", function () { if (!setTabHidden(id, !cb.checked)) cb.checked = true; renderTabMenu(); });
      row.appendChild(cb);
      const name = el("button", "mdt-tabm-name");
      const ic = b.querySelector("svg"); if (ic) name.appendChild(ic.cloneNode(true));
      name.appendChild(tx(" " + (b.dataset.label || id)));
      if (hidden) { const h = sp("mdt-tabm-hint"); h.textContent = "hidden"; name.appendChild(h); }
      name.addEventListener("click", function () { closeTabMenu(); switchTab(id); });
      row.appendChild(name);
      const up = el("button", "mdt-tabm-arr"); up.textContent = "▲"; up.title = "Move left"; up.disabled = i === 0;
      const dn = el("button", "mdt-tabm-arr"); dn.textContent = "▼"; dn.title = "Move right"; dn.disabled = i === tabs.length - 1;
      up.addEventListener("click", function () { moveTab(id, -1); });
      dn.addEventListener("click", function () { moveTab(id, 1); });
      row.appendChild(up); row.appendChild(dn);
      list.appendChild(row);
      grip.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0 || cancelTabDrag) return;
        event.preventDefault();
        try { list.setPointerCapture(event.pointerId); } catch { return; }
        const pointer = event.pointerId;
        const scope = new AbortController();
        const signal = scope.signal;
        const initial = [...list.children];
        let y = event.clientY;
        let moved = false;
        let frame = 0;
        function place() {
          if (!moved) return;
          const neighbors = [...list.children].filter(item => item !== row);
          const next = neighbors.find(item => {
            const rect = item.getBoundingClientRect();
            return y < rect.top + rect.height / 2;
          });
          if ((next || null) !== row.nextElementSibling) {
            // Capture belongs to a stable element because the grip moves with its row.
            list.insertBefore(row, next || null);
          }
        }
        function scroll() {
          const rect = tabMenu.getBoundingClientRect();
          const delta = y < rect.top + 40 ? -9 : y > rect.bottom - 40 ? 9 : 0;
          if (delta) tabMenu.scrollTop += delta;
          place();
          frame = requestAnimationFrame(scroll);
        }
        function end(commit) {
          if (!cancelTabDrag) return;
          cancelTabDrag = null;
          scope.abort();
          cancelAnimationFrame(frame);
          row.classList.remove("drag");
          if (!commit && moved) {
            initial.forEach(item => list.append(item));
          } else if (moved) {
            [...list.children].forEach(item => tabStrip.append(tabEls[item.dataset.tab]));
            commitTabOrder();
            applyTabLayout();
            renderTabMenu();
          }
        }
        cancelTabDrag = () => end(false);
        list.addEventListener("pointermove", next => {
          if (next.pointerId !== pointer) return;
          y = next.clientY;
          if (!moved && Math.abs(y - event.clientY) > 7) {
            moved = true;
            row.classList.add("drag");
            frame = requestAnimationFrame(scroll);
          }
        }, { signal });
        list.addEventListener("pointerup", next => { if (next.pointerId === pointer) end(true); }, { signal });
        for (const name of ["pointercancel", "lostpointercapture"]) {
          list.addEventListener(name, next => { if (next.pointerId === pointer) end(false); }, { signal });
        }
      });
    });
    const foot = el("div", "mdt-tabm-foot");
    foot.textContent = IS_MOBILE ? "Tap a panel to open it · drag ⠇⠇ to reorder" : "Tip: drag tabs in the bar to reorder · Ctrl+[ / Ctrl+] switch panels";
    tabMenu.appendChild(foot);
    tabMenu.scrollTop = savedScroll;
    if (hadFocus && !tabMenu.contains(SHADOW.activeElement)) { try { tabMenu.focus({ preventScroll: true }); } catch (x) {} }
  }
  function moveTab(id, dir) {
    const tabs = stripTabs(); const i = tabs.indexOf(tabEls[id]); const j = i + dir;
    if (i < 0 || j < 0 || j >= tabs.length) return;
    if (dir < 0) tabStrip.insertBefore(tabs[i], tabs[j]); else tabStrip.insertBefore(tabs[i], tabs[j].nextSibling);
    commitTabOrder(); applyTabLayout(); renderTabMenu();
    const r = tabMenu.querySelector('[data-tab="' + id + '"] .mdt-tabm-arr' + (dir < 0 ? "" : ":last-child")); if (r && !r.disabled) r.focus();
  }

  /* ═══════════════════════════════════════════════════════════
     LOGGER — rich console entries
     entry = { seq, type, args?|msg?, stk, src{url,line,label}, ts, count,
               depth, parents[], group?, table?, expand?, text }
     `args` are live page values rendered by MDT_INSPECTOR (expandable).
  ═══════════════════════════════════════════════════════════ */
  const INS = modules.MDT_INSPECTOR || null;
  const HOOKS = modules.__MDT_HOOKS__ || null;
  const W = window;
  function waive(v) { return v; }
  let _logSeq = 0, _renderIdx = 0, _needFull = true;
  const _dirty = new Set();
  const _groupStack = [];
  const collapsedGroups = new Set();
  let _syncQueue = [], _syncTimer = null;

  function entryText(e) {
    if (e.msg !== undefined) return e.msg;
    if (!e.args) return "";
    try { return e.args.map(function (a) { return INS ? INS.summary(a, 0) : String(a); }).join(" "); } catch (x) { return ""; }
  }
  function logMsg(type, msg, stk, extra) {
    return addLog(Object.assign({ type: type, msg: String(msg), stk: stk || "" }, extra || {}));
  }
  function addLog(e) {
    if (ST.paused && e.type !== "input" && e.type !== "result") return null;
    if (e.group === "end") { if (_groupStack.length) _groupStack.pop(); return null; }
    e.seq = ++_logSeq;
    e.ts = e.ts || Date.now();
    e.count = 1;
    e.parents = _groupStack.slice();
    e.depth = e.parents.length;
    /* The plain-text form (search, export, preserve-log) is computed lazily */
    if (!("text" in e)) Object.defineProperty(e, "text", { configurable: true, enumerable: true,
      get: function () { const t = entryText(e); Object.defineProperty(e, "text", { value: t, writable: true, enumerable: true }); return t; } });
    if (!e.src && e.srcStack) e.src = srcFromStack(e.srcStack);
    else if (!e.src && e.stackRec) {
      /* source location resolved on first use (rendering, dedupe, preserve-log) */
      const rec = e.stackRec; delete e.stackRec;
      Object.defineProperty(e, "src", { configurable: true, enumerable: true,
        get: function () { const v = srcFromStack(rec.stack); Object.defineProperty(e, "src", { value: v, writable: true, enumerable: true }); return v; } });
    }
    if (ST.groupSim && !e.group && e.type !== "input" && e.type !== "result" && e.type !== "nav" && ST.logs.length) {
      const last = ST.logs[ST.logs.length - 1];
      if (last.type === e.type && !last.group && last.depth === e.depth && sameMessage(last, e) &&
          ((last.src && last.src.label) || "") === ((e.src && e.src.label) || "")) {
        last.count++; last.ts = e.ts; _dirty.add(last); schedRender(); return last;
      }
    }
    ST.logs.push(e);
    if (e.group === "start" || e.group === "startCollapsed") {
      _groupStack.push(e.seq);
      if (e.group === "startCollapsed") collapsedGroups.add(e.seq);
    }
    if (e.type === "error") { ST.errCount++; updateBadges(); }
    else if (e.type === "warn") { ST.warnCount++; updateBadges(); }
    if (ST.logs.length > 7000) {
      for (const item of ST.logs.splice(0, 1000)) {
        collapsedGroups.delete(item.seq);
        _dirty.delete(item);
      }
      _needFull = true;
    }
    if (!e.restored && e.type !== "input") queueSync(e);
    schedRender();
    return e;
  }

  /* Consecutive duplicates: same text, or the same primitive arguments
     (objects are compared by identity — never by an expensive preview). */
  function sameMessage(a, b) {
    if (a.msg !== undefined || b.msg !== undefined) return a.msg === b.msg && a.msg !== undefined;
    const x = a.args || [], y = b.args || [];
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  /* Preserve log: ship a text copy of each line to the background so the
     next document of this tab can show it (like Chrome's "Preserve log"). */
  function queueSync(e) {
    if (!ST.preserveLog) return;
    _syncQueue.push(e);
    if (_syncQueue.length > 3000) _syncQueue.splice(0, _syncQueue.length - 3000);
    if (!_syncTimer) _syncTimer = setTimeout(flushSync, 800);
  }
  function flushSync() {
    if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
    if (!_syncQueue.length) return;
    const items = _syncQueue.map(function (e) {
      return { type: e.type, text: (e.text || "").slice(0, 4000), ts: e.ts, src: e.src ? e.src.label : "", srcUrl: e.src ? e.src.url : "", srcLine: e.src ? e.src.line : 0 };
    });
    _syncQueue = [];
    try { glowRuntime.send({ action: "logAppend", items: items }).catch(function () {}); } catch (x) {}
  }
  flushPreservedLogs = flushSync;

  function srcFromStack(stack) {
    const lines = String(stack || "").split("\n");
    for (let i = 0; i < lines.length; i++) {
      const m = /((?:https?|file|blob):\/\/[^\s()]+?):(\d+)(?::(\d+))?\)?\s*$/.exec(lines[i]);
      if (m && !/(?:moz-extension:|safari-web-extension:|\bGlow[.-]user\.js(?:[?#]|$))/.test(m[1])) {
        const name = (m[1].split(/[?#]/)[0].split("/").pop()) || m[1];
        return { url: m[1], line: +m[2], col: +(m[3] || 0), label: name + ":" + m[2] };
      }
    }
    return null;
  }
  function cleanStack(stack) {
    return String(stack || "").split("\n").filter(function (l) { return l.trim() && !/moz-extension:\/\//.test(l); }).join("\n");
  }

  let _rt = null;
  function schedRender() {
    if (_rt) return;
    _rt = requestAnimationFrame(function () { _rt = null; if (visible && panelShown("console")) flushLogs(); });
  }
  function passes(e) {
    const lvl = ST.logFilter || "all";
    if (e.type !== "input" && e.type !== "result" && e.type !== "nav") {
      if (lvl === "all") { if (e.type === "debug") return false; }
      else if (lvl === "info") { if (e.type !== "info" && e.type !== "log") return false; }
      else if (lvl !== "verbose" && e.type !== lvl) return false;
    }
    if (ST.logSearch && (e.text || "").toLowerCase().indexOf(ST.logSearch) < 0) return false;
    for (let i = 0; i < e.parents.length; i++) if (collapsedGroups.has(e.parents[i])) return false;
    return true;
  }
  /* One malformed entry must never take the whole console down */
  modules.__MDT_ERRORS__ = modules.__MDT_ERRORS__ || [];
  function internalError(where, err) {
    modules.__MDT_ERRORS__.push(where + ": " + (err && err.message) + "\n" + (err && err.stack || ""));
    if (modules.__MDT_ERRORS__.length > 50) modules.__MDT_ERRORS__.shift();
  }
  const logModel = new WeakMap();
  function safeEntry(entry) {
    let row;
    try { row = buildEntry(entry); }
    catch (error) {
      internalError("buildEntry", error);
      row = el("div", "mdt-logentry " + (entry.type || "log"));
      row.appendChild(sp("mdt-le-msg", entry.text || entry.msg || "(unrenderable message)"));
    }
    logModel.set(row, entry);
    return row;
  }
  /* The DOM holds at most RENDER_CAP rows (like any real DevTools console);
     older matching messages are one tap away. */
  const RENDER_CAP = IS_MOBILE ? 600 : 1000;
  let _extraShown = 0, _moreRow = null;
  function moreRow(hidden) {
    const r = el("button", "mdt-log-more");
    r.textContent = "\u25b2 " + hidden + " earlier message" + (hidden > 1 ? "s" : "") + " \u2014 tap to show 500 more";
    r.addEventListener("click", function () { _extraShown += 500; _needFull = true; const h = logWrap.scrollHeight; renderLogs(); logWrap.scrollTop = logWrap.scrollHeight - h; });
    return r;
  }
  function renderLogs() {
    _needFull = false; _dirty.clear();
    const frag = document.createDocumentFragment();
    const shown = [];
    ST.logs.forEach(function (e) { e._row = null; if (passes(e)) shown.push(e); });
    const cap = RENDER_CAP + _extraShown;
    const start = Math.max(0, shown.length - cap);
    _moreRow = start > 0 ? moreRow(start) : null;
    if (_moreRow) frag.appendChild(_moreRow);
    for (let i = start; i < shown.length; i++) frag.appendChild(shown[i]._row = safeEntry(shown[i]));
    logWrap.textContent = "";
    logWrap.appendChild(frag);
    _renderIdx = ST.logs.length;
    logWrap.scrollTop = logWrap.scrollHeight;
  }
  function trimRows() {
    let n = logWrap.childElementCount - (_moreRow ? 1 : 0);
    const cap = RENDER_CAP + _extraShown;
    if (n <= cap + 200) return;
    let removed = 0;
    while (n > cap) {
      const first = _moreRow ? _moreRow.nextElementSibling : logWrap.firstElementChild;
      if (!first) break;
      const model = logModel.get(first);
      if (model) model._row = null;
      first.remove(); n--; removed++;
    }
    const prevHidden = _moreRow ? parseInt(_moreRow.textContent.replace(/\D+/, ""), 10) || 0 : 0;
    const nr = moreRow(prevHidden + removed);
    if (_moreRow) _moreRow.replaceWith(nr); else logWrap.insertBefore(nr, logWrap.firstChild);
    _moreRow = nr;
  }
  function flushLogs() {
    if (_needFull) return renderLogs();
    const stick = logWrap.scrollTop + logWrap.clientHeight >= logWrap.scrollHeight - 40;
    _dirty.forEach(function (e) { if (e._row && e._row.isConnected) { const r = safeEntry(e); e._row.replaceWith(r); e._row = r; } });
    _dirty.clear();
    if (_renderIdx < ST.logs.length) {
      const entries = ST.logs.slice(_renderIdx).filter(passes);
      if (entries.length > RENDER_CAP + _extraShown) return renderLogs();
      const fragment = document.createDocumentFragment();
      for (const entry of entries) fragment.appendChild(entry._row = safeEntry(entry));
      _renderIdx = ST.logs.length;
      logWrap.appendChild(fragment);
      trimRows();
    }
    if (stick) logWrap.scrollTop = logWrap.scrollHeight;
  }

  function fmtTime(t) { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds()) + "." + p3(d.getMilliseconds()); }

  function buildEntry(e) {
    if (e.type === "nav") {
      const n = el("div", "mdt-lognav");
      n.textContent = "Navigated to " + e.text;
      return n;
    }
    const row = el("div", "mdt-logentry " + e.type + (e.group ? " grp" : "") + (e.restored ? " restored" : ""));
    if (e.depth) row.style.paddingLeft = (6 + e.depth * 14) + "px";
    if (e.type === "input") {
      const pfx = sp("mdt-le-ic mdt-in-pfx", "›");
      const msg = el("div", "mdt-le-msg mdt-in-code"); paintCode(msg, e.text);
      row.appendChild(pfx); row.appendChild(msg);
      row.addEventListener("click", function () { if (String(window.getSelection()).length) return; replEl.value = e.text; replEl.focus(); replEl.selectionStart = replEl.selectionEnd = replEl.value.length; autoHRepl(); });
      row.title = "Click to edit again";
      return row;
    }
    const ic = el("span", "mdt-le-ic");
    if (e.type === "error") { ic.textContent = "✖"; ic.style.color = "var(--red)"; }
    else if (e.type === "warn") { ic.textContent = "⚠"; ic.style.color = "var(--yel)"; }
    else if (e.type === "info") { ic.textContent = "ℹ"; ic.style.color = "var(--info)"; }
    else if (e.type === "result") { ic.textContent = "‹"; ic.style.color = "var(--dim)"; }
    else if (e.type === "debug") { ic.textContent = "•"; ic.style.color = "var(--dim)"; }
    row.appendChild(ic);

    const body = el("div", "mdt-le-body");
    const m = el("div", "mdt-le-msg");
    if (e.group) {
      const arr = sp("mdt-grp-arrow", collapsedGroups.has(e.seq) ? "▶" : "▼");
      m.appendChild(arr);
      row.classList.add("mdt-grp-head");
      row.addEventListener("click", function (ev) {
        if (ev.target.closest(".mdt-i-tree,.mdt-i-node,.mdt-le-src")) return;
        if (collapsedGroups.has(e.seq)) collapsedGroups.delete(e.seq); else collapsedGroups.add(e.seq);
        _needFull = true; renderLogs();
      });
    }
    if (e.args && INS) {
      try {
        if (e.table) m.appendChild(INS.table(e.args[0], e.args[1]));
        else if (e.expand) m.appendChild(INS.render(e.args[0], { expanded: true }));
        else INS.formatArgs(e.args).forEach(function (n, i) { if (i) m.appendChild(document.createTextNode(" ")); m.appendChild(n); });
      } catch (x) { m.appendChild(document.createTextNode(e.text)); }
    } else {
      m.appendChild(document.createTextNode(e.text));
    }
    body.appendChild(m);
    if (e.stk) {
      const stk = el("div", "mdt-le-stk");
      const lines = e.stk.split("\n");
      lines.slice(0, 12).forEach(function (l) {
        const ln = el("div", "mdt-stk-line");
        const loc = srcFromStack(l);
        ln.textContent = l;
        if (loc) { ln.classList.add("link"); ln.addEventListener("click", function (ev) { ev.stopPropagation(); openSourceAt(loc.url, loc.line); }); }
        stk.appendChild(ln);
      });
      if (lines.length > 12) stk.appendChild(sp("mdt-stk-more", "… " + (lines.length - 12) + " more frames"));
      body.appendChild(stk);
    }
    row.appendChild(body);

    if (e.count > 1) { const cnt = el("span", "mdt-cnt"); cnt.textContent = e.count; row.appendChild(cnt); }
    const meta = el("div", "mdt-le-meta");
    if (ST.timestamps) meta.appendChild(sp("mdt-le-ts", fmtTime(e.ts)));
    if (e.src) {
      const srcEl = el("span", "mdt-le-src"); srcEl.textContent = e.src.label; srcEl.title = e.src.url + ":" + e.src.line;
      srcEl.addEventListener("click", function (ev) { ev.stopPropagation(); openSourceAt(e.src.url, e.src.line); });
      meta.appendChild(srcEl);
      if (e.src.col && /^https?:/.test(e.src.url)) {
        const mapped = el("button", "mdt-style-action-btn");
        mapped.textContent = "↪";
        mapped.title = mapped.ariaLabel = "Open original source from map";
        mapped.addEventListener("click", event => {
          event.stopPropagation();
          void showOriginalSource(e.src.url, e.src.line, e.src.col);
        });
        meta.append(mapped);
      }
    } else if (e.restored && e.srcLabel) meta.appendChild(sp("mdt-le-src", e.srcLabel));
    if ((e.type === "error" || e.type === "warn") && modules.MDT_AI && aiExplainOn()) {
      const ask = el("button", "mdt-ai-ask");
      ask.title = e.type === "error" ? "Explain this error" : "Explain this warning";
      ask.setAttribute("aria-label", ask.title);
      ask.appendChild(modules.MDT_AI.icon());
      ask.setAttribute("aria-expanded", e._aiPanel ? "true" : "false");
      ask.addEventListener("click", function (ev) { ev.stopPropagation(); aiExplainEntry(e, row, body, ask); });
      ask.addEventListener("dblclick", function (ev) { ev.stopPropagation(); });
      row.classList.add("mdt-ai-row");
      m.appendChild(ask);
    }
    if (meta.childNodes.length && !meta.parentNode) row.appendChild(meta);
    /* an open explanation survives re-renders (repeated errors, filters) */
    if (e._aiPanel && aiExplainOn()) { body.appendChild(e._aiPanel); row.classList.add("mdt-ai-open"); }

    row.addEventListener("dblclick", async event => {
      if (String(SHADOW.getSelection?.() || window.getSelection()).trim()) return;
      if (event.target.closest("button,input,[role=button]")) return;
      const text = e.text + (e.stk ? "\n" + e.stk : "");
      if (await copyText(SET.maskCredentials ? maskText(text) : text)) flash(row);
    });
    return row;
  }
  function flash(n) { n.classList.add("mdt-flash"); setTimeout(function () { n.classList.remove("mdt-flash"); }, 600); }

  function clearConsole(fromPage) {
    if (!fromPage) HOOKS?.flush();
    ST.logs = []; ST.errCount = 0; ST.warnCount = 0;
    _groupStack.length = 0; collapsedGroups.clear(); _dirty.clear(); _needFull = true;
    updateBadges(); renderLogs();
    _syncQueue = [];
    try { glowRuntime.send({ action: "logClear" }).catch(function () {}); } catch (x) {}
    if (fromPage) logMsg("info", "console.clear() was called by the page");
  }

  function updateBadges() {
    if (badges.err) { badges.err.textContent = ST.errCount > 99 ? "99+" : ST.errCount; badges.err.style.display = ST.errCount ? "" : "none"; }
    if (badges.net) { badges.net.textContent = ST.netCount > 999 ? "999+" : ST.netCount; badges.net.style.display = ST.netCount ? "" : "none"; }
  }

  /* ═══════════════════════════════════════════════════════════
     PAGE HOOKS → console
  ═══════════════════════════════════════════════════════════ */
  function onHookRecord(r) {
    switch (r.kind) {
      case "console":
        addLog({ type: r.level === "debug" ? "debug" : r.level, args: r.args, group: r.group, table: r.table,
                 expand: r.expand, stk: r.showStack ? cleanStack(r.stack) : "", stackRec: r, ts: r.ts });
        break;
      case "clear": if (!ST.paused) clearConsole(true); break;
      case "error":
        addLog({ type: "error", msg: "Uncaught " + String(r.message || "Error").replace(/^Uncaught\s+/, ""),
                 stk: cleanStack(r.stack), src: r.file ? srcFromStack(r.file + ":" + r.line + ":" + r.col) : null, ts: r.ts });
        break;
      case "rejection":
        addLog({ type: "error", msg: "Uncaught (in promise) " + r.message, stk: cleanStack(r.stack), srcStack: r.stack, ts: r.ts });
        break;
      case "resource-error":
        if (ST.showNetErrors) addLog({ type: "error", msg: "Failed to load resource: <" + r.tag + "> " + r.url, ts: r.ts });
        break;
      case "csp":
        ST.cspViolations.push(r); if (ST.cspViolations.length > 200) ST.cspViolations.shift();
        renderCspList();
        if (ST.showNetErrors) addLog({ type: "warn", msg: "Content-Security-Policy blocked " + (r.blocked || "inline code") + " (" + r.directive + ")" + (r.sample ? " — " + r.sample : ""),
                 src: r.file ? srcFromStack(r.file + ":" + r.line + ":0") : null, ts: r.ts });
        break;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     REPL + AUTOCOMPLETE
  ═══════════════════════════════════════════════════════════ */
  const JS_KEYWORDS = ["async","await","break","case","catch","class","const","continue","debugger","default","delete","do","else","export","extends","false","finally","for","function","if","import","in","instanceof","let","new","null","of","return","static","super","switch","this","throw","true","try","typeof","undefined","var","void","while","with","yield"];
  const CL_NAMES = ["$0","$_","$","$$","$x","copy","inspect","clear","keys","values","dir","table","monitorEvents","unmonitorEvents","getEventListeners"];

  /* 4.5: Chrome-style prompt. Live syntax colours, eager preview, completion at the caret
     with ghost text, auto-closed brackets, smart indent, history that keeps your draft,
     and a key row on phones. Nothing here ever runs page code while you type. */
  const JS_KW_SET = new Set(JS_KEYWORDS);
  const JS_NO_RX = new Set(["this", "super", "null", "true", "false", "undefined"]);
  const RX_LIT = /\/(?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
  const RX_NUMBER = /(?:0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?)/y;
  const RX_WORD = /[A-Za-z_$\u0080-￿][\w$\u0080-￿]*/y;
  /* Whole-text tokenizer (comments, strings and templates may span lines).
     out.open = the caret at the end of src would be inside a string or comment. */
  function replTokens(src) {
    const out = []; out.open = false;
    const n = src.length, tm = []; let i = 0, depth = 0, prev = null;
    const add = function (c, t) { out.push([c, t]); if (c !== "cmt" && t.trim()) prev = [c, t]; };
    const tmpl = function (start) {
      while (i < n) {
        if (src[i] === "\\") { i += 2; continue; }
        if (src[i] === "`") { i++; add("str", src.slice(start, i)); return; }
        if (src[i] === "$" && src[i + 1] === "{") { add("str", src.slice(start, i)); add("op", "${"); i += 2; tm.push(depth); return; }
        i++;
      }
      i = n; out.open = true; add("str", src.slice(start));
    };
    while (i < n) {
      const c = src[i], c2 = src[i + 1];
      if (/\s/.test(c)) { const s = i; while (i < n && /\s/.test(src[i])) i++; out.push(["", src.slice(s, i)]); continue; }
      if (c === "/" && c2 === "/") { let e = src.indexOf("\n", i); if (e < 0) { e = n; out.open = true; } add("cmt", src.slice(i, e)); i = e; continue; }
      if (c === "/" && c2 === "*") { let e = src.indexOf("*/", i + 2); if (e < 0) { e = n; out.open = true; } else e += 2; add("cmt", src.slice(i, e)); i = e; continue; }
      if (c === "'" || c === "\"") {
        let j = i + 1, closed = false;
        while (j < n && src[j] !== "\n") { if (src[j] === "\\") { j += 2; continue; } if (src[j] === c) { closed = true; j++; break; } j++; }
        j = Math.min(j, n); if (!closed && j >= n) out.open = true;
        add("str", src.slice(i, j)); i = j; continue;
      }
      if (c === "`") { const s = i; i++; tmpl(s); continue; }
      if (c === "}" && tm.length && tm[tm.length - 1] === depth) { tm.pop(); add("op", "}"); i++; tmpl(i); continue; }
      if (c === "/") {
        const rxOk = !prev || (prev[0] === "op" && !/[)\]}]$/.test(prev[1])) || (prev[0] === "kw" && !JS_NO_RX.has(prev[1]));
        if (rxOk) { RX_LIT.lastIndex = i; const m = RX_LIT.exec(src); if (m) { add("rx", m[0]); i += m[0].length; continue; } }
      }
      if (/\d/.test(c) || (c === "." && /\d/.test(c2 || ""))) { RX_NUMBER.lastIndex = i; const m = RX_NUMBER.exec(src); if (m) { add("num", m[0]); i += m[0].length; continue; } }
      RX_WORD.lastIndex = i; const w = RX_WORD.exec(src);
      if (w) {
        const afterDot = prev && prev[0] === "op" && /\.$/.test(prev[1]);
        const t = w[0], next = src.slice(i + t.length).match(/^\s*(.)/);
        let k = "";
        if (afterDot) k = next && next[1] === "(" ? "fn" : "prop";
        else if (JS_KW_SET.has(t)) k = "kw";
        else if (next && next[1] === "(") k = "fn";
        else if (/^[A-Z]/.test(t)) k = "cls";
        add(k, t); i += t.length; continue;
      }
      if (c === "{") depth++; else if (c === "}") depth = Math.max(0, depth - 1);
      if (c === "?" && c2 === ".") { add("op", "?."); i += 2; continue; }
      add("op", c); i++;
    }
    return out;
  }
  function paintCode(box, src) {
    if (src.length > 20000) { box.appendChild(tx(src)); return; }
    replTokens(src).forEach(function (t) { box.appendChild(t[0] ? sp("tok-" + t[0], t[1]) : tx(t[1])); });
  }

  /* Eager preview: a tiny expression interpreter of our own, so nothing is ever evaluated
     by the JS engine. Page functions and page-defined getters are never called and page
     objects are never coerced: anything else stops the preview. */
  const BAIL = { bail: true }, SHORT = { short: true };
  function bail() { throw BAIL; }
  const isPrim = function (v) { return v === null || (typeof v !== "object" && typeof v !== "function"); };
  const isNativeFn = function (f) {
    try { return /^\s*function\s+[\w$ ]+\(\)\s*\{\s*\[native code\]\s*\}\s*$/.test(Function.prototype.toString.call(f)); } catch (x) { return false; }
  };
  function getProp(o, k) {
    let c = o, g = 0, d = null;
    try { while (c && g++ < 24 && !(d = Object.getOwnPropertyDescriptor(c, k))) c = Object.getPrototypeOf(c); } catch (x) { bail(); }
    if (!d) return undefined;
    if ("value" in d) return waive(d.value);
    if (!d.get) return undefined;
    if (!isNativeFn(d.get)) bail();
    try { return waive(Function.prototype.call.call(d.get, o)); } catch (x) { bail(); }
  }
  function member(o, k) {
    if (o === null || o === undefined) bail();
    if (typeof k !== "string" && typeof k !== "number") bail();
    if (typeof o === "string") { if (k === "length") return o.length; if (typeof k === "number" || /^\d+$/.test(k)) return o[k]; return undefined; }
    if (typeof o !== "object" && typeof o !== "function") return undefined;
    return getProp(o, String(k));
  }
  const PURE = {
    str: new Set(["at", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith", "includes", "indexOf", "lastIndexOf", "localeCompare", "normalize", "replace", "replaceAll", "slice", "split", "startsWith", "substring", "toLowerCase", "toString", "toUpperCase", "trim", "trimEnd", "trimStart", "valueOf"]),
    num: new Set(["toExponential", "toFixed", "toPrecision", "toString", "valueOf"]),
    math: new Set(["abs", "acos", "asin", "atan", "atan2", "cbrt", "ceil", "cos", "exp", "floor", "hypot", "log", "log10", "log2", "max", "min", "pow", "round", "sign", "sin", "sqrt", "tan", "trunc"]),
    number: new Set(["isFinite", "isInteger", "isNaN", "isSafeInteger", "parseFloat", "parseInt"]),
    arr: new Set(["at", "concat", "includes", "indexOf", "join", "lastIndexOf", "slice"]),
    dom: new Set(["closest", "contains", "getAttribute", "getElementById", "getElementsByClassName", "getElementsByTagName", "hasAttribute", "matches", "querySelector", "querySelectorAll"]),
    fn: { parseInt: parseInt, parseFloat: parseFloat, isNaN: isNaN, isFinite: isFinite, String: String, Number: Number, Boolean: Boolean,
      encodeURIComponent: encodeURIComponent, decodeURIComponent: decodeURIComponent, encodeURI: encodeURI, decodeURI: decodeURI, atob: atob, btoa: btoa },
  };
  function pureCall(o, k, a) {
    const t = typeof o, prims = a.every(isPrim);
    if (t === "string") { if (!PURE.str.has(k) || !prims) bail(); return String.prototype[k].apply(o, a); }
    if (t === "number") { if (!PURE.num.has(k) || !prims) bail(); return Number.prototype[k].apply(o, a); }
    if (o === null || (t !== "object" && t !== "function")) bail();
    if (o === Math) { if (!PURE.math.has(k) || !prims) bail(); return Math[k].apply(Math, a); }
    if (o === Number) { if (!PURE.number.has(k) || !prims) bail(); return Number[k].apply(Number, a); }
    if (o === Array) { if (k !== "isArray") bail(); return Array.isArray(a[0]); }
    if (o === Object) { if ((k !== "keys" && k !== "getOwnPropertyNames") || !a[0] || isPrim(a[0])) bail(); try { return Object[k](a[0]); } catch (x) { bail(); } }
    if (o === JSON) { if (!prims) bail(); if (k === "parse" || k === "stringify") return JSON[k](a[0]); bail(); }
    if (Array.isArray(o)) {
      if (!PURE.arr.has(k) || !prims || o.length > 100000) bail();
      if ((k === "join" || k === "concat") && !Array.prototype.every.call(o, isPrim)) bail();
      return Array.prototype[k].apply(o, a);
    }
    if (PURE.dom.has(k) && a.length && a.every(function (x) { return typeof x === "string"; }) && typeof getProp(o, "nodeType") === "number") {
      const f = getProp(o, k);
      if (typeof f !== "function" || !isNativeFn(f)) bail();
      try { return waive(Function.prototype.apply.call(f, o, a)); } catch (x) { bail(); }
    }
    bail();
  }
  function globalValue(name) {
    if (name === "undefined") return undefined;
    if (name === "NaN") return NaN;
    if (name === "Infinity") return Infinity;
    if (name === "$0") { if (ST.domSel) return waive(ST.domSel); return undefined; }
    if (name === "$_") return ST.lastResult;
    if (name === "Math") return Math;
    if (name === "JSON") return JSON;
    if (name === "Number") return Number;
    if (name === "Object") return Object;
    if (name === "Array") return Array;
    if (!W) bail();
    let c = W, g = 0, d = null;
    try { while (c && g++ < 24 && !(d = Object.getOwnPropertyDescriptor(c, name))) c = Object.getPrototypeOf(c); } catch (x) { bail(); }
    if (!d) bail();
    return getProp(W, name);
  }
  function pageHas(name) { try { return !!W && name in W; } catch (x) { return true; } }
  function globalCall(name, a) {
    if (name === "$" || name === "$$") {
      if (pageHas(name) || typeof a[0] !== "string") bail();
      try { return name === "$" ? document.querySelector(a[0]) : Array.from(document.querySelectorAll(a[0])); } catch (x) { bail(); }
    }
    if (!Object.prototype.hasOwnProperty.call(PURE.fn, name)) bail();
    const own = W ? getProp(W, name) : undefined;
    if (own !== undefined && !isNativeFn(own)) bail();
    if (name !== "Boolean" && !a.every(isPrim)) bail();
    return PURE.fn[name].apply(null, a);
  }
  /* Expression parser → closures. No assignment, no ++/--, no new, no arrows, no functions. */
  function parseExpr(src) {
    let i = 0, nodes = 0, level = 0;
    const n = src.length;
    const ws = function () { while (i < n && /\s/.test(src[i])) i++; };
    const step = function () { if (++nodes > 400) bail(); };
    const eat = function (s) { ws(); if (src.startsWith(s, i)) { i += s.length; return true; } return false; };
    const LV = [["??"], ["||"], ["&&"], ["|"], ["^"], ["&"], ["===", "!==", "==", "!="], ["<=", ">=", "<", ">"], [">>>", "<<", ">>"], ["+", "-"], ["*", "/", "%"]];
    const opAt = function (list) {
      ws();
      for (let q = 0; q < list.length; q++) {
        const op = list[q];
        if (!src.startsWith(op, i)) continue;
        const nx = src[i + op.length];
        if (nx === "=" && !/^[=!<>]/.test(op)) bail();
        if ((op === "|" && nx === "|") || (op === "&" && nx === "&") || (op === "+" && nx === "+") || (op === "-" && nx === "-") || (op === "*" && nx === "*") || (op === "<" && nx === "<") || (op === ">" && nx === ">")) continue;
        if (op === "/" && (nx === "/" || nx === "*")) bail();
        return op;
      }
      return null;
    };
    const prim2 = function (x, y) { if (!isPrim(x) || !isPrim(y)) bail(); };
    const BIN = {
      "===": function (x, y) { return x === y; }, "!==": function (x, y) { return x !== y; },
      "==": function (x, y) { if (typeof x === "object" && x || typeof y === "object" && y) { if (isPrim(x) || isPrim(y)) bail(); } return x == y; },
      "!=": function (x, y) { if (typeof x === "object" && x || typeof y === "object" && y) { if (isPrim(x) || isPrim(y)) bail(); } return x != y; },
      "<": function (x, y) { prim2(x, y); return x < y; }, ">": function (x, y) { prim2(x, y); return x > y; },
      "<=": function (x, y) { prim2(x, y); return x <= y; }, ">=": function (x, y) { prim2(x, y); return x >= y; },
      "+": function (x, y) { prim2(x, y); return x + y; }, "-": function (x, y) { prim2(x, y); return x - y; },
      "*": function (x, y) { prim2(x, y); return x * y; }, "/": function (x, y) { prim2(x, y); return x / y; },
      "%": function (x, y) { prim2(x, y); return x % y; },
      "|": function (x, y) { prim2(x, y); return x | y; }, "^": function (x, y) { prim2(x, y); return x ^ y; },
      "&": function (x, y) { prim2(x, y); return x & y; }, "<<": function (x, y) { prim2(x, y); return x << y; },
      ">>": function (x, y) { prim2(x, y); return x >> y; }, ">>>": function (x, y) { prim2(x, y); return x >>> y; },
    };
    function ternary() {
      if (++level > 40) bail();
      const c = binary(0);
      ws();
      if (src[i] === "?" && src[i + 1] !== "." && src[i + 1] !== "?") {
        i++; const a = ternary(); if (!eat(":")) bail(); const b = ternary();
        level--; return function () { return c() ? a() : b(); };
      }
      level--; return c;
    }
    function binary(l) {
      if (l >= LV.length) return power();
      let left = binary(l + 1), op;
      while ((op = opAt(LV[l]))) {
        step(); i += op.length;
        const a = left, b = binary(l + 1);
        if (op === "??") left = function () { const v = a(); return v === null || v === undefined ? b() : v; };
        else if (op === "||") left = function () { return a() || b(); };
        else if (op === "&&") left = function () { return a() && b(); };
        else { const f = BIN[op]; left = function () { return f(a(), b()); }; }
      }
      return left;
    }
    function power() {
      const a = unary(); ws();
      if (src.startsWith("**", i)) {
        if (src[i + 2] === "=") bail();
        i += 2; const b = power();
        return function () { const x = a(), y = b(); prim2(x, y); return x ** y; };
      }
      return a;
    }
    function unary() {
      ws(); step();
      if (src.startsWith("++", i) || src.startsWith("--", i)) bail();
      const c = src[i];
      if (c === "!") { i++; const a = unary(); return function () { return !a(); }; }
      if (c === "-" || c === "+" || c === "~") {
        i++; const a = unary();
        return function () { const v = a(); if (!isPrim(v)) bail(); return c === "-" ? -v : c === "+" ? +v : ~v; };
      }
      const kw = /^(typeof|void|delete|new|await|yield|function|class|async)\b/.exec(src.slice(i, i + 9));
      if (kw) {
        if (kw[1] === "typeof") { i += 6; const a = unary(); return function () { try { return typeof a(); } catch (x) { if (x === BAIL) return "undefined"; throw x; } }; }
        if (kw[1] === "void") { i += 4; const a = unary(); return function () { a(); return undefined; }; }
        bail();
      }
      return chain();
    }
    function args() {
      const out = [];
      ws();
      if (eat(")")) return out;
      for (;;) { if (src.startsWith("...", i)) bail(); out.push(ternary()); if (eat(")")) return out; if (!eat(",")) bail(); ws(); }
    }
    function chain() {
      let base = primary(), ident = base.ident || null, recv = null, key = null;
      for (;;) {
        ws(); step();
        const opt = src.startsWith("?.", i) && !/\d/.test(src[i + 2] || "");
        if (opt) i += 2;
        const isDot = opt ? /[A-Za-z_$]/.test(src[i] || "") : src[i] === "." && src[i + 1] !== ".";
        if (isDot) {
          if (!opt) i++;
          ws(); RX_WORD.lastIndex = i; const m = RX_WORD.exec(src); if (!m) bail();
          i += m[0].length;
          const o = base, k = m[0];
          recv = o; key = function () { return k; }; ident = null;
          base = wrapMember(o, key, opt);
          continue;
        }
        if (src[i] === "[") {
          i++; const kx = ternary(); if (!eat("]")) bail();
          const o = base;
          recv = o; key = kx; ident = null;
          base = wrapMember(o, kx, opt);
          continue;
        }
        if (src[i] === "(") {
          i++; const ax = args(), r = recv, kf = key, id = ident;
          if (id) base = function () { return globalCall(id, ax.map(function (f) { return f(); })); };
          else if (r) base = function () {
            const o = r();
            if (o === null || o === undefined) { if (opt) throw SHORT; bail(); }
            const k = kf(); if (typeof k !== "string") bail();
            return pureCall(o, k, ax.map(function (f) { return f(); }));
          };
          else bail();
          recv = null; key = null; ident = null;
          continue;
        }
        if (src[i] === "`") bail();
        if (opt) bail();
        break;
      }
      const end = base;
      return function () { try { return end(); } catch (x) { if (x === SHORT) return undefined; throw x; } };
    }
    function wrapMember(o, kf, opt) {
      return function () {
        const v = o();
        if ((v === null || v === undefined) && opt) throw SHORT;
        return member(v, kf());
      };
    }
    function primary() {
      ws(); step();
      const c = src[i];
      if (c === undefined) bail();
      if (c === "(") { i++; const a = ternary(); if (!eat(")")) bail(); return a; }
      if (c === "[") {
        i++; const items = [];
        for (;;) { if (eat("]")) break; if (src.startsWith("...", i)) bail(); items.push(ternary()); if (eat("]")) break; if (!eat(",")) bail(); }
        return function () { return items.map(function (f) { return f(); }); };
      }
      if (c === "{") {
        i++; const props = [];
        for (;;) {
          if (eat("}")) break;
          ws(); let k;
          if (src[i] === "'" || src[i] === "\"") { const s = strLit(); k = s; }
          else { RX_WORD.lastIndex = i; const m = RX_WORD.exec(src); if (!m) bail(); k = m[0]; i += k.length; }
          if (eat(":")) props.push([k, ternary()]);
          else { const nm = k; props.push([k, function () { return globalValue(nm); }]); }
          if (eat("}")) break;
          if (!eat(",")) bail();
        }
        return function () { const o = {}; props.forEach(function (p) { o[p[0]] = p[1](); }); return o; };
      }
      if (c === "'" || c === "\"") { const s = strLit(); return function () { return s; }; }
      if (c === "`") return template();
      if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] || ""))) {
        RX_NUMBER.lastIndex = i; const m = RX_NUMBER.exec(src); if (!m) bail();
        i += m[0].length;
        const t = m[0].replace(/_/g, "");
        const v = /n$/.test(t) ? BigInt(t.slice(0, -1)) : Number(t);
        return function () { return v; };
      }
      RX_WORD.lastIndex = i; const w = RX_WORD.exec(src);
      if (!w) bail();
      const name = w[0]; i += name.length;
      if (name === "true") return function () { return true; };
      if (name === "false") return function () { return false; };
      if (name === "null") return function () { return null; };
      if (name === "this") return function () { return W || bail(); };
      if (JS_KW_SET.has(name) && name !== "undefined") bail();
      ws(); if (src.startsWith("=>", i)) bail();
      const f = function () { return globalValue(name); };
      f.ident = name;
      return f;
    }
    function strLit() {
      const q = src[i]; let j = i + 1, out = "";
      while (j < n && src[j] !== q) {
        if (src[j] === "\n") bail();
        if (src[j] === "\\") {
          const e = src[j + 1], map = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", "\"": "\"", "`": "`", "0": "\0" };
          if (!(e in map)) bail();
          out += map[e]; j += 2; continue;
        }
        out += src[j++];
      }
      if (j >= n) bail();
      i = j + 1; return out;
    }
    function template() {
      i++; const parts = []; let cur = "";
      while (i < n && src[i] !== "`") {
        if (src[i] === "\\") bail();
        if (src[i] === "$" && src[i + 1] === "{") {
          parts.push(cur); cur = ""; i += 2;
          const a = ternary(); if (!eat("}")) bail();
          parts.push(a); continue;
        }
        cur += src[i++];
      }
      if (i >= n) bail();
      i++; parts.push(cur);
      return function () { return parts.map(function (p) { if (typeof p === "string") return p; const v = p(); if (!isPrim(v) || typeof v === "symbol") bail(); return String(v); }).join(""); };
    }
    const fn = ternary();
    eat(";"); ws();
    if (i < n) bail();
    return fn;
  }
  function safeEval(code) {
    try { return { ok: true, value: parseExpr(code)() }; }
    catch (x) { return { ok: false }; }
  }
  function prevValue(v, depth) {
    try {
      const t = typeof v;
      if (v === null) return "null";
      if (t === "string") { const s = v.length > 300 ? v.slice(0, 300) + "…" : v; return depth ? "'" + s.replace(/\n/g, "\\n") + "'" : "'" + s.replace(/\n/g, "\\n") + "'"; }
      if (t === "bigint") return String(v) + "n";
      if (t === "symbol") return String(v);
      if (t !== "object" && t !== "function") return String(v);
      if (t === "function") { const nm = getProp(v, "name"); return "ƒ " + (typeof nm === "string" ? nm : "") + "()"; }
      const nt = getProp(v, "nodeType");
      if (typeof nt === "number") {
        if (nt === 9) return "#document";
        if (nt === 3) return "#text";
        if (nt !== 1) return String(getProp(v, "nodeName") || "Node");
        const id = getProp(v, "id"), cl = getProp(v, "className");
        return String(getProp(v, "localName") || "element") + (id ? "#" + id : "") + (typeof cl === "string" && cl.trim() ? "." + cl.trim().split(/\s+/).join(".") : "");
      }
      if (Array.isArray(v)) {
        if (depth > 0) return "Array(" + v.length + ")";
        const a = []; for (let q = 0; q < v.length && q < 8; q++) a.push(prevValue(v[q], depth + 1));
        return "(" + v.length + ") [" + a.join(", ") + (v.length > 8 ? ", …" : "") + "]";
      }
      const tag = Object.prototype.toString.call(v).slice(8, -1);
      const len = getProp(v, "length");
      if (typeof len === "number" && tag !== "Object" && tag !== "Window") return tag + "(" + len + ")";
      if (tag === "Window") return "Window";
      if (depth > 0) return tag === "Object" ? "{…}" : tag;
      const parts = [], ks = Object.keys(v);
      for (let q = 0; q < ks.length && parts.length < 6; q++) {
        const d = Object.getOwnPropertyDescriptor(v, ks[q]);
        parts.push(ks[q] + ": " + (d && "value" in d ? prevValue(waive(d.value), depth + 1) : "(…)"));
      }
      return (tag === "Object" ? "" : tag + " ") + "{" + parts.join(", ") + (ks.length > 6 ? ", …" : "") + "}";
    } catch (x) { return ""; }
  }
  let _prevT = null;
  function schedPreview() { clearTimeout(_prevT); _prevT = setTimeout(renderPreview, IS_MOBILE ? 120 : 50); }
  function renderPreview() {
    const code = replEl.value.trim();
    let text = "";
    if (SET.eagerEval !== false && code && code.length < 2000 && !/^\s*(?:\/\/|\/\*)/.test(code)) {
      const r = safeEval(code);
      if (r.ok) { text = prevValue(r.value, 0); if (text === code.replace(/;$/, "") || (r.value === undefined && !/undefined|void/.test(code))) text = ""; }
    }
    replPrev.textContent = text;
    replPrev.style.display = text ? "" : "none";
  }

  /* Editor */
  const PAIRS = { "(": ")", "[": "]", "{": "}", "\"": "\"", "'": "'", "`": "`" };
  let acItems = [], acIdx = -1, acMoved = false, acGhost = "", _edBusy = false;
  function refreshEd() {
    replHL.textContent = "";
    const v = replEl.value;
    paintCode(replHL, v);
    if (acGhost && replEl.selectionStart === v.length) replHL.appendChild(sp("mdt-repl-ghost", acGhost));
    replHL.appendChild(tx("​"));
  }
  function caretRect() {
    const pos = replEl.selectionStart;
    const w = document.createTreeWalker(replHL, NodeFilter.SHOW_TEXT);
    let left = pos, node;
    while ((node = w.nextNode())) {
      const len = node.nodeValue.length;
      if (left <= len) {
        const r = document.createRange();
        r.setStart(node, left); r.setEnd(node, left);
        const rc = r.getClientRects();
        if (rc.length) return rc[rc.length - 1];
        return r.getBoundingClientRect();
      }
      left -= len;
    }
    return replHL.getBoundingClientRect();
  }
  function keepCaretVisible() {
    const c = caretRect(), b = replEd.getBoundingClientRect();
    if (c.bottom > b.bottom) replEd.scrollTop += c.bottom - b.bottom + 2;
    else if (c.top < b.top) replEd.scrollTop -= b.top - c.top + 2;
  }
  function onEdit() {
    updateAC();
    refreshEd(); keepCaretVisible(); schedPreview();
  }
  function edInsert(text, back) {
    replEl.focus();
    _edBusy = true;
    let ok = false;
    try { ok = document.execCommand("insertText", false, text); } catch (x) {}
    if (!ok) replEl.setRangeText(text, replEl.selectionStart, replEl.selectionEnd, "end");
    _edBusy = false;
    if (back) { const p = replEl.selectionEnd - back; replEl.setSelectionRange(p, p); }
    ST.hidx = -1;
    onEdit();
  }
  function typeChar(ch) {
    const s = replEl.selectionStart, e = replEl.selectionEnd, v = replEl.value;
    const close = PAIRS[ch], isQuote = ch === "\"" || ch === "'" || ch === "`";
    if (s !== e && close) { const sel = v.slice(s, e); edInsert(ch + sel + close); replEl.setSelectionRange(s + 1, s + 1 + sel.length); refreshEd(); return true; }
    if (s !== e) return false;
    const open = replTokens(v.slice(0, s)).open, next = v[s] || "", prev = v[s - 1] || "";
    if (next === ch && (")]}".indexOf(ch) >= 0 || (isQuote && open))) { replEl.setSelectionRange(s + 1, s + 1); hideAC(); refreshEd(); schedPreview(); return true; }
    if (!close || open) return false;
    if (next && !/[\s)\]},;:.]/.test(next)) return false;
    if (isQuote && /[\w$]/.test(prev)) return false;
    edInsert(ch + close, 1);
    return true;
  }
  function smartNewline() {
    const s = replEl.selectionStart, v = replEl.value;
    const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s), ind = (line.match(/^[ \t]*/) || [""])[0];
    const prev = v.slice(0, s).replace(/[ \t]+$/, "").slice(-1), next = v[replEl.selectionEnd] || "";
    const opens = "([{".indexOf(prev) >= 0 && prev !== "";
    if (opens && next && PAIRS[prev] === next) { edInsert("\n" + ind + "  \n" + ind, ind.length + 1); return; }
    edInsert("\n" + ind + (opens ? "  " : ""));
  }
  function historyStep(dir) {
    if (dir > 0 && ST.hidx >= ST.history.length - 1) return;
    if (dir < 0 && ST.hidx < 0) return;
    if (ST.hidx === -1) ST.hdraft = replEl.value;
    ST.hidx += dir;
    replEl.value = ST.hidx < 0 ? (ST.hdraft || "") : (ST.history[ST.history.length - 1 - ST.hidx] || "");
    replEl.selectionStart = replEl.selectionEnd = replEl.value.length;
    hideAC(); refreshEd(); keepCaretVisible(); schedPreview();
  }
  replEl.addEventListener("beforeinput", function (e) {
    if (_edBusy || e.isComposing) return;
    if (e.inputType === "insertText" && e.data && e.data.length === 1) { if (typeChar(e.data)) e.preventDefault(); return; }
    if (e.inputType === "deleteContentBackward") {
      const v = replEl.value, se = replEl.selectionEnd;
      /* Phone keyboards (Gboard) first select the character to delete, so the caret is not collapsed here */
      const s = replEl.selectionStart === se ? se : (IS_MOBILE && se - replEl.selectionStart === 1 ? se : -1);
      if (s > 0 && PAIRS[v[s - 1]] && PAIRS[v[s - 1]] === v[s]) {
        e.preventDefault();
        replEl.setSelectionRange(s - 1, s + 1);
        _edBusy = true;
        let ok = false;
        try { ok = document.execCommand("delete"); } catch (x) {}
        if (!ok) replEl.setRangeText("", s - 1, s + 1, "end");
        _edBusy = false;
        onEdit();
      }
    }
  });
  /* Phone keyboards (Gboard) commit a bracket or quote inside the word being composed, with no plain "insertText":
     once the composition ends, redo that last character through typeChar so pairs still close and overtype. */
  if (IS_MOBILE) replEl.addEventListener("compositionend", function (e) {
    const ch = (e.data || "").slice(-1);
    if (!ch || (!PAIRS[ch] && ")]}".indexOf(ch) < 0)) return;
    setTimeout(function () {
      const s = replEl.selectionStart;
      if (s !== replEl.selectionEnd || s < 1 || replEl.value[s - 1] !== ch) return;
      replEl.setRangeText("", s - 1, s, "end");
      if (!typeChar(ch)) edInsert(ch);
    }, 0);
  });
  replEl.addEventListener("keydown", function (e) {
    const open = acItems.length && acPop.style.display === "flex";
    const atEnd = replEl.selectionStart === replEl.value.length && replEl.selectionEnd === replEl.value.length;
    if (open) {
      if (e.key === "ArrowDown") { e.preventDefault(); acIdx = acIdx >= acItems.length - 1 ? 0 : acIdx + 1; acMoved = true; updateACsel(); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); acIdx = acIdx <= 0 ? acItems.length - 1 : acIdx - 1; acMoved = true; updateACsel(); return; }
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); applyAC(acItems[Math.max(acIdx, 0)]); return; }
      if (e.key === "Enter" && !e.shiftKey && acMoved && acIdx >= 0) { e.preventDefault(); applyAC(acItems[acIdx]); return; }
      if (e.key === "ArrowRight" && atEnd && acGhost) { e.preventDefault(); applyAC(acItems[Math.max(acIdx, 0)]); return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hideAC(); refreshEd(); return; }
    }
    if (e.key === " " && e.ctrlKey) { e.preventDefault(); updateAC(true); refreshEd(); return; }
    if (e.key === "Enter") {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); runREPL(); return; }
      /* Like Chrome: a new line when the code is unfinished or the caret is not at the end */
      if (e.shiftKey || !atEnd || isIncomplete(replEl.value)) { e.preventDefault(); smartNewline(); return; }
      e.preventDefault(); runREPL(); return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const s = replEl.selectionStart, v = replEl.value, ls = v.lastIndexOf("\n", s - 1) + 1, sp2 = /^ {1,2}/.exec(v.slice(ls));
        if (sp2) { replEl.setRangeText("", ls, ls + sp2[0].length, "preserve"); onEdit(); }
      } else edInsert("  ");
      return;
    }
    if (e.key === "ArrowUp" && !replEl.value.slice(0, replEl.selectionStart).includes("\n")) { e.preventDefault(); historyStep(1); return; }
    if (e.key === "ArrowDown" && !replEl.value.slice(replEl.selectionEnd).includes("\n")) { e.preventDefault(); historyStep(-1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") { e.preventDefault(); clearConsole(false); return; }
  });
  replEl.addEventListener("input", function () { if (!_edBusy) { ST.hidx = -1; onEdit(); } });
  let _lastCaret = -1;
  function caretMoved() {
    const p = replEl.selectionStart;
    if (p === _lastCaret) return;
    _lastCaret = p;
    if (acItems.length && !(acItems[0].start <= p && p === acItems[0].pos)) hideAC();
    refreshEd();
  }
  replEl.addEventListener("keyup", caretMoved);
  replEl.addEventListener("click", caretMoved);
  replEl.addEventListener("scroll", function () { replEl.scrollTop = 0; });
  replEl.addEventListener("focus", function () { replWrap.classList.add("kb"); syncPanelViewport(); });
  replEl.addEventListener("blur", function () { setTimeout(function () { if (SHADOW.activeElement !== replEl) { hideAC(); refreshEd(); replWrap.classList.remove("kb"); syncPanelViewport(); } }, 150); });
  /* autoHRepl keeps its name for the callers that set the value directly */
  function autoHRepl() { ST.hidx = -1; hideAC(); refreshEd(); keepCaretVisible(); schedPreview(); }
  function isIncomplete(code) {
    const sc = scanJS(code);
    return sc.depth > 0 || sc.unterminated;
  }

  /* Safari can pan and shrink the visual viewport independently of the layout
     viewport when its keyboard or browser controls move. */
  let viewportFrame = 0;
  let unfocusedViewport;
  let lastSourceEditor;
  let lastSourceEditorHeight = 0;
  function syncPanelViewport() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => {
      viewportFrame = 0;
      if (!visible || resizeGesture) return;
      const vv = window.visualViewport;
      const height = vv?.height || innerHeight;
      const top = vv?.offsetTop || 0;
      const pluginFocus = focusedPlugin();
      const active = SHADOW.activeElement || pluginFocus?.active;
      const focused = active?.matches("input, textarea, [contenteditable=true]");
      const unzoomedHeight = height * (vv?.scale || 1);
      if (!focused) unfocusedViewport = { width: innerWidth, height: unzoomedHeight };
      const referenceHeight = unfocusedViewport?.width === innerWidth ? unfocusedViewport.height : innerHeight;
      const keyboard = IS_MOBILE && Boolean(focused) && Math.max(innerHeight, referenceHeight) - unzoomedHeight >= 72;
      const sourceEditor = active?.matches(".mdt-snip-ta") ? active : null;
      const compactEditing = IS_MOBILE && Boolean(sourceEditor) && (keyboard || height < 420);
      const previousKeyboard = keyboardPanel;
      keyboardPanel = keyboard && active ? pluginFocus?.id || Object.keys(PANEL_MAP).find(id => PANEL_MAP[id].contains(active)) || "" : "";
      const changedOrientation = workspace.orient(workspaceLandscape(innerWidth, innerHeight, vv?.width || innerWidth));

      root.style.setProperty("--glow-view-top", top + "px");
      const left = vv?.offsetLeft || 0;
      const width = vv?.width || innerWidth;
      root.style.setProperty("--glow-view-left", left + "px");
      root.style.setProperty("--glow-view-width", width + "px");
      root.style.setProperty("--glow-view-bottom", Math.max(0, innerHeight - top - height) + "px");
      root.style.setProperty("--glow-view-full-height", height + "px");
      root.style.setProperty("--glow-view-height", Math.floor(height * 0.94) + "px");
      root.style.setProperty("--glow-view-min", Math.floor(Math.min(200, height * 0.8)) + "px");
      root.classList.toggle("glow-keyboard", keyboard);
      root.classList.toggle("glow-source-editing", compactEditing);
      if (htmlEditorOverlay?.isConnected) Object.assign(htmlEditorOverlay.style, {
        left: left + "px", top: top + "px", width: width + "px", height: height + "px",
      });

      if (changedOrientation) {
        if (workspace.enabled) portraitTab = ST.activeTab;
        restoreDockHeight();
        const target = workspace.enabled ? workspace.main : portraitTab;
        if (target && target !== ST.activeTab && visibleTabIds().includes(target)) switchTab(target, true);
        else syncWorkspacePanels();
      } else if (keyboardPanel !== previousKeyboard) syncWorkspacePanels();

      if (active === replEl) keepCaretVisible();
      if (sourceEditor) {
        const editorHeight = sourceEditor.clientHeight;
        if (sourceEditor !== lastSourceEditor || editorHeight < lastSourceEditorHeight) keepSourceCaretVisible(sourceEditor);
        lastSourceEditorHeight = editorHeight;
      }
      lastSourceEditor = sourceEditor;
      if (!keyboard && !compactEditing) {
        const spacer = workspace.enabled && root.dataset.glowDock !== "bottom" && !SET.panelMaximized ? 0 : root.offsetHeight;
        if (spacer !== desiredSpacerHeight) applyBodyPadding(spacer);
      }
      updateSel();
      if (panelShown("ua")) renderUA();
      syncPageLayers();
    });
  }
  function keepSourceCaretVisible(editor) {
    if (editor.selectionStart !== editor.selectionEnd || !editor.clientHeight) return;
    const style = getComputedStyle(editor);
    const lineHeight = parseFloat(style.lineHeight);
    const line = editor.value.slice(0, editor.selectionStart).split("\n").length - 1;
    const top = parseFloat(style.paddingTop) + line * lineHeight;
    if (top < editor.scrollTop) editor.scrollTop = top;
    else if (top + lineHeight > editor.scrollTop + editor.clientHeight) {
      editor.scrollTop = top + lineHeight - editor.clientHeight;
    }
  }
  window.visualViewport?.addEventListener("resize", syncPanelViewport, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncPanelViewport, { passive: true });
  window.addEventListener("resize", syncPanelViewport, { passive: true });
  SHADOW.addEventListener("focusin", syncPanelViewport);
  SHADOW.addEventListener("focusout", syncPanelViewport);
  /* Key row for phones: what a soft keyboard hides, one tap away. */
  [["Tab", "tab"], ["↑", "up"], ["↓", "down"], ["←", "left"], ["→", "right"], "(", ")", "{", "}", "[", "]", "\"", "'", "`", ".", "=", ";", ",", ":", "=>", "$", "!", "?", "+", "-", "*", "/", "<", ">", "&", "|"].forEach(function (k) {
    const lab = Array.isArray(k) ? k[0] : k, act = Array.isArray(k) ? k[1] : null;
    const b = el("button", "mdt-key" + (act ? " nav" : "")); b.type = "button"; b.textContent = lab; b.dataset.k = act || lab;
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.addEventListener("click", function (e) {
      e.preventDefault(); replEl.focus();
      const s = replEl.selectionStart;
      if (act === "tab") { if (acItems.length && acPop.style.display === "flex") applyAC(acItems[Math.max(acIdx, 0)]); else edInsert("  "); }
      else if (act === "up") historyStep(1);
      else if (act === "down") historyStep(-1);
      else if (act === "left") { replEl.setSelectionRange(Math.max(0, s - 1), Math.max(0, s - 1)); caretMoved(); }
      else if (act === "right") {
        if (acGhost && s === replEl.value.length) applyAC(acItems[Math.max(acIdx, 0)]);
        else { replEl.setSelectionRange(s + 1, s + 1); caretMoved(); }
      }
      else if (lab.length > 1 || !typeChar(lab)) edInsert(lab);
    });
    replKeys.appendChild(b);
  });
  /* Click on the empty part of the console: back to the prompt, like Chrome (not on phones: no surprise keyboard). */
  if (!IS_MOBILE) {
    conOuter.addEventListener("click", function (e) {
      if (e.target !== conOuter && e.target !== logWrap) return;
      const sel = SHADOW.getSelection ? SHADOW.getSelection() : window.getSelection();
      if (sel && String(sel).length) return;
      replEl.focus();
    });
  }

  /* Property names of a page value, walking the prototype chain. Accessors
     defined by page scripts are never invoked (no side effects). */
  function propNames(obj) {
    const out = new Set(); let o = obj, guard = 0;
    while (o && guard++ < 12 && out.size < 3000) {
      try { Object.getOwnPropertyNames(o).forEach(function (k) { out.add(k); }); } catch (x) { break; }
      try { o = Object.getPrototypeOf(o); } catch (x) { break; }
    }
    return Array.from(out);
  }
  function descOf(obj, k) {
    let o = obj, g = 0, d = null;
    try { while (o && g++ < 12 && !(d = Object.getOwnPropertyDescriptor(o, k))) o = Object.getPrototypeOf(o); } catch (x) { return null; }
    return d;
  }
  /* Start of the expression that ends at the end of s (for completions after a dot). */
  function exprStart(s) {
    let j = s.length;
    const matchBack = function (e) {
      const opn = { ")": "(", "]": "[", "}": "{" };
      const stack = [s[e]]; let q = e - 1;
      while (q >= 0) {
        const c = s[q];
        if (c === "\"" || c === "'" || c === "`") { let z = q - 1; while (z >= 0 && (s[z] !== c || s[z - 1] === "\\")) z--; if (z < 0) return -1; q = z - 1; continue; }
        if (opn[c]) stack.push(c);
        else if (c === opn[stack[stack.length - 1]]) { stack.pop(); if (!stack.length) return q; }
        q--;
      }
      return -1;
    };
    while (j > 0) {
      const c = s[j - 1];
      if (/[\w$]/.test(c)) {
        while (j > 0 && /[\w$]/.test(s[j - 1])) j--;
        if (s[j - 1] === ".") { j--; if (s[j - 1] === "?") j--; continue; }
        return j;
      }
      if (c === ")" || c === "]") { j = matchBack(j - 1); if (j < 0) return -1; if (j > 0 && /[\w$)\]]/.test(s[j - 1])) continue; return j; }
      if (c === "\"" || c === "'") { let z = j - 2; while (z >= 0 && (s[z] !== c || s[z - 1] === "\\")) z--; return z; }
      return j === s.length ? -1 : j;
    }
    return j;
  }
  function updateAC(force) {
    acGhost = "";
    const pos = replEl.selectionStart, before = replEl.value.slice(0, pos);
    if (pos !== replEl.selectionEnd || replTokens(before).open) { hideAC(); return; }
    const pm = /[A-Za-z_$][\w$]*$/.exec(before);
    const partial = pm ? pm[0] : "";
    const head = before.slice(0, pos - partial.length);
    let baseExpr = null;
    if (/\.$/.test(head) && !/\.\.$/.test(head)) {
      const b = head.replace(/\??\.$/, ""), st = exprStart(b);
      if (st < 0) { hideAC(); return; }
      baseExpr = b.slice(st);
      if (/^\d+$/.test(baseExpr)) { hideAC(); return; }
    } else if (/\d$/.test(head) && partial) { hideAC(); return; }
    if (!baseExpr && !partial && !force) { hideAC(); return; }
    let pool = [];
    if (!baseExpr) {
      if (ST.acHistory) ST.history.slice(-50).reverse().forEach(function (h) { if (partial && h.startsWith(partial) && h !== partial && h.length < 80 && head.trim() === "") pool.push({ word: h, type: "history", replaceAll: true }); });
      CL_NAMES.forEach(function (w) { pool.push({ word: w, type: "command" }); });
      JS_KEYWORDS.forEach(function (w) { pool.push({ word: w, type: "keyword" }); });
      if (W) { try { propNames(W).forEach(function (w) { pool.push({ word: w, type: /^[A-Z]/.test(w) ? "class" : "global" }); }); } catch (x) {} }
    } else {
      const r = safeEval(baseExpr);
      if (!r.ok || r.value === null || r.value === undefined) { hideAC(); return; }
      const obj = isPrim(r.value) ? Object(r.value) : r.value;
      let own = new Set();
      try { Object.getOwnPropertyNames(obj).forEach(function (k) { own.add(k); }); } catch (x) {}
      propNames(obj).forEach(function (w) {
        if (!/^[A-Za-z_$][\w$]*$/.test(w)) return;
        const d = descOf(obj, w);
        pool.push({ word: w, type: d && typeof d.value === "function" ? "method" : "property", own: own.has(w) });
      });
    }
    const seen = new Set(), pl = partial.toLowerCase();
    let cands = pool.filter(function (c) {
      if (seen.has(c.word)) return false;
      const ok = c.replaceAll ? c.word.startsWith(partial) : (partial ? c.word.toLowerCase().startsWith(pl) : !c.word.startsWith("_"));
      if (ok) seen.add(c.word);
      return ok && c.word !== partial;
    });
    cands.sort(function (a, b) {
      const ap = a.word.startsWith(partial) ? 0 : 1, bp = b.word.startsWith(partial) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      if (!!b.own !== !!a.own) return (b.own ? 1 : 0) - (a.own ? 1 : 0);
      return a.word.length - b.word.length || a.word.localeCompare(b.word);
    });
    cands = cands.slice(0, 500);
    if (!cands.length) { hideAC(); return; }
    acItems = cands.map(function (c) { return Object.assign({ start: pos - partial.length, pos: pos, typed: partial }, c); });
    acIdx = IS_MOBILE ? -1 : 0; acMoved = false; _lastCaret = pos;
    acPop.textContent = "";
    acItems.forEach(function (c, i) {
      const d = el("div", "mdt-ac-item" + (i === acIdx ? " sel" : ""));
      const nm = el("span", "mdt-ac-name");
      if (partial) { nm.appendChild(sp("mdt-ac-hit", c.word.slice(0, partial.length))); nm.appendChild(tx(c.word.slice(partial.length))); } else nm.textContent = c.word;
      d.appendChild(nm);
      d.appendChild(sp("mdt-ac-type", c.type));
      d.addEventListener("mousedown", function (ev) { ev.preventDefault(); applyAC(c); });
      acPop.appendChild(d);
    });
    acPop.style.display = "flex";
    setGhost();
    placeAC(partial.length);
  }
  function setGhost() {
    const c = acItems[Math.max(acIdx, 0)];
    acGhost = c && replEl.selectionStart === replEl.value.length && c.word.startsWith(c.typed) ? c.word.slice(c.typed.length) : "";
  }
  function placeAC(chars) {
    refreshEd();
    const c = caretRect(), w = replWrap.getBoundingClientRect(), box = conOuter.getBoundingClientRect();
    const above = c.top - box.top, below = box.bottom - c.bottom, want = IS_MOBILE ? 200 : 216;
    const up = above >= want || above >= below;
    acPop.style.maxHeight = Math.max(80, Math.min(want, (up ? above : below) - 4)) + "px";
    if (up) { acPop.style.bottom = (w.bottom - c.top + 1) + "px"; acPop.style.top = "auto"; }
    else { acPop.style.top = (c.bottom - w.top + 1) + "px"; acPop.style.bottom = "auto"; }
    if (IS_MOBILE) { acPop.style.left = "0"; acPop.style.right = "0"; return; }
    const fs = parseFloat(getComputedStyle(replEl).fontSize) || 11;
    const pw = Math.min(460, w.width - 8), x = c.left - w.left - chars * fs * 0.6 - 8;
    acPop.style.right = "auto"; acPop.style.maxWidth = pw + "px";
    acPop.style.left = Math.max(0, Math.min(x, w.width - 240)) + "px";
  }
  function updateACsel() {
    acPop.querySelectorAll(".mdt-ac-item").forEach(function (n, i) { n.classList.toggle("sel", i === acIdx); if (i === acIdx) n.scrollIntoView({ block: "nearest" }); });
    setGhost(); refreshEd();
  }
  function applyAC(c) {
    const pos = replEl.selectionStart;
    replEl.setSelectionRange(c.start, pos);
    hideAC();
    edInsert(c.word);
    hideAC(); refreshEd();
  }
  function hideAC() { acPop.style.display = "none"; acItems = []; acIdx = -1; acMoved = false; acGhost = ""; }

  function runREPL() {
    const code = replEl.value.trim(); if (!code) return;
    addLog({ type: "input", msg: code });
    if (ST.history[ST.history.length - 1] !== code) ST.history.push(code);
    if (ST.history.length > 300) ST.history.shift();
    saveHistory();
    ST.hidx = -1; ST.hdraft = ""; replEl.value = ""; autoHRepl(); clearTimeout(_prevT); renderPreview();
    logWrap.scrollTop = logWrap.scrollHeight;
    evaluate(code).then(function (r) {
      if (r.ok) { ST.lastResult = r.value; addLog({ type: "result", args: [r.value] }); }
      else addLog({ type: "error", msg: "Uncaught " + errText(r.error), stk: r.stack || "" });
    });
  }
  function errText(e) {
    if (e === undefined || e === null) return String(e);
    try {
      if (typeof e === "object" && "message" in e) return (e.name || "Error") + ": " + e.message;
    } catch (x) {}
    try { return String(e); } catch (x) { return "Error"; }
  }

  // Console input is evaluated only with the page’s own JavaScript permissions.
  /* Minimal JS scanner: string/template/comment/regex aware. Returns the
     top-level statement boundaries, bracket depth and `await` usage. */
  function scanJS(src) {
    const res = { bounds: [0], depth: 0, unterminated: false, hasAwait: false, hasAsync: false };
    const n = src.length; let i = 0, depth = 0, prev = "";
    const tmpl = [];   // brace depth at which a template ${ … } started
    const REGEX_PREV = /^(?:|punc|kw)$/;
    while (i < n) {
      const c = src[i], c2 = src[i + 1];
      if (c === "/" && c2 === "/") { const e = src.indexOf("\n", i); i = e < 0 ? n : e; continue; }
      if (c === "/" && c2 === "*") { const e = src.indexOf("*/", i + 2); if (e < 0) { res.unterminated = true; i = n; } else i = e + 2; continue; }
      if (c === "'" || c === "\"") {
        let j = i + 1;
        while (j < n && src[j] !== c) { if (src[j] === "\\") j++; else if (src[j] === "\n") break; j++; }
        if (j >= n || src[j] !== c) res.unterminated = true;
        i = j + 1; prev = "word"; continue;
      }
      if (c === "`" || (c === "}" && tmpl.length && tmpl[tmpl.length - 1] === depth)) {
        if (c === "}") { tmpl.pop(); }
        let j = i + 1, closed = false;
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === "`") { closed = true; j++; break; }
          if (src[j] === "$" && src[j + 1] === "{") { tmpl.push(depth); j += 2; closed = "expr"; break; }
          j++;
        }
        if (!closed) res.unterminated = true;
        i = j; prev = closed === "expr" ? "punc" : "word"; continue;
      }
      if (c === "/" && REGEX_PREV.test(prev)) {
        let j = i + 1, cls = false;
        while (j < n) {
          const d = src[j];
          if (d === "\\") { j += 2; continue; }
          if (d === "\n") break;
          if (d === "[") cls = true; else if (d === "]") cls = false;
          else if (d === "/" && !cls) { j++; break; }
          j++;
        }
        while (j < n && /[a-z]/i.test(src[j])) j++;
        i = j; prev = "word"; continue;
      }
      if (c === "(" || c === "[" || c === "{") { depth++; prev = "punc"; i++; continue; }
      if (c === ")" || c === "]" || c === "}") {
        depth--; i++; prev = "close";
        if (c === "}" && depth === 0) res.bounds.push(i);
        continue;
      }
      if (c === ";" && depth === 0) { i++; res.bounds.push(i); prev = "punc"; continue; }
      if (c === "\n" && depth === 0) { res.bounds.push(-(i + 1)); i++; continue; }    // candidate (ASI)
      if (/[A-Za-z_$]/.test(c)) {
        let j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++;
        const w = src.slice(i, j);
        if (w === "await") res.hasAwait = true;
        if (w === "async") res.hasAsync = true;
        prev = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(w) ? "kw" : "word";
        i = j; continue;
      }
      if (/\s/.test(c)) { i++; continue; }
      prev = "punc"; i++;
    }
    res.depth = depth;
    return res;
  }
  const STMT_KW = /^(var|let|const|function|async\s+function|class|if|for|while|do|switch|try|throw|return|import|export|break|continue|else|catch|finally|debugger|label\s*:)\b/;
  /* Split code into { prefix, last, hoisted } for the REPL wrappers. */
  function prepareCode(code) {
    let src = code;
    // `{a: 1}` typed alone is an object literal in Chrome's console
    if (/^\s*\{[\s\S]*\}\s*$/.test(src) && !/^\s*\{\s*(?:let|const|var|if|for|while|function)\b/.test(src)) {
      const sc0 = scanJS(src);
      if (sc0.bounds.filter(function (b) { return b > 0 && b < src.trimEnd().length; }).length === 0) src = "(" + src + ")";
    }
    const sc = scanJS(src);
    // Resolve ASI candidates: a newline ends a statement unless the line
    // before ends with an operator or the next line starts with one.
    const bounds = [];
    sc.bounds.forEach(function (b) {
      if (b >= 0) { bounds.push(b); return; }
      const at = -b;
      const before = src.slice(0, at - 1).replace(/\s+$/, "");
      const after = src.slice(at).replace(/^\s+/, "");
      if (!before || !after) return;
      if (/[([{,;:?=+\-*/%&|^!~<>.]$/.test(before) || /\b(?:return|typeof|new|in|of|instanceof)$/.test(before)) return;
      if (/^[)\]}.,?:=+\-*/%&|^<>`(\[]/.test(after) || /^(?:in|of|instanceof)\b/.test(after)) return;
      bounds.push(at);
    });
    bounds.sort(function (a, b) { return a - b; });
    // Statement segments
    const segs = [];
    for (let k = 0; k < bounds.length; k++) {
      const s = bounds[k], e = k + 1 < bounds.length ? bounds[k + 1] : src.length;
      if (e > s && src.slice(s, e).trim()) segs.push({ s: s, e: e });
    }
    // Hoist top-level let/const/class into var so they persist
    let hoisted = "", cursor = 0;
    segs.forEach(function (g) {
      const text = src.slice(g.s, g.e);
      const lead = text.match(/^\s*/)[0].length;
      const at = g.s + lead;
      const rest = src.slice(at, g.e);
      let m;
      if ((m = /^(let|const)(?=[\s[{])/.exec(rest))) { hoisted += src.slice(cursor, at) + "var"; cursor = at + m[1].length; }
      else if ((m = /^class\s+([A-Za-z_$][\w$]*)/.exec(rest))) { hoisted += src.slice(cursor, at) + "var " + m[1] + " = "; cursor = at; }
    });
    hoisted += src.slice(cursor);
    // Last expression statement (for modes that cannot use eval's completion value)
    let prefix = hoisted, last = "";
    if (segs.length) {
      const g = segs[segs.length - 1];
      const lastText = src.slice(g.s, g.e).trim().replace(/;\s*$/, "");
      if (lastText && !STMT_KW.test(lastText) && !/^\{/.test(lastText) && !/^[A-Za-z_$][\w$]*\s*:(?!:)/.test(lastText)) {
        // An expression statement is never rewritten by the hoisting step, so
        // it is exactly the tail of `hoisted`.
        prefix = hoisted.slice(0, hoisted.length - (src.length - g.s));
        last = lastText;
      }
    }
    return { src: src, hoisted: hoisted, prefix: prefix, last: last, hasAwait: sc.hasAwait && !sc.hasAsync };
  }

  function makeCommandLineAPI() {
    const target = Object.create(null);
    function val(name, value) { if (!(name in W)) target[name] = value; }
    const def = val;
    val("$0", ST.domSel || undefined);
    val("$_", ST.lastResult);
    def("$", function (sel, root) { return (root || document).querySelector(sel); });
    def("$$", function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); });
    def("$x", function (xp, root) {
      const out = []; const r = document.evaluate(xp, root || document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (let i = 0; i < r.snapshotLength; i++) out.push(r.snapshotItem(i));
      return out;
    });
    def("copy", function (v) { const w = waive(v); return copyText(typeof w === "string" ? w : (INS ? INS.toJSON(w) : String(w))); });
    def("inspect", function (v) { const x = (v); if (x && x.nodeType === 1) { switchTab("elements"); renderDom(document.documentElement, x); selectDomNode(x); } else logMsg("result", INS ? INS.summary(waive(v), 0) : String(v)); });
    def("clear", function () { clearConsole(false); });
    def("keys", function (o) { return W.Object.keys(o); });
    def("values", function (o) { return W.Object.values(o); });
    def("dir", function (o) { addLog({ type: "log", args: [waive(o)], expand: true }); });
    def("table", function (o, cols) { addLog({ type: "log", args: [waive(o), waive(cols)], table: true }); });
    def("monitorEvents", function (node, types) { monitorEvents((node), waive(types)); });
    def("unmonitorEvents", function (node) { unmonitorEvents((node)); });
    def("getEventListeners", function (node) {
      const recs = HOOKS && HOOKS.listenersFor ? HOOKS.listenersFor((node)) : [];
      const o = Object.create(null);
      recs.forEach(function (r) {
        if (!o[r.type]) o[r.type] = [];
        const item = { useCapture: r.capture, once: r.once, passive: r.passive, type: r.type };
        try { item.listener = r.listener; } catch (x) {}
        o[r.type].push(item);
      });
      return o;
    });
    return target;
  }

  const _monitored = new Map();
  function monitorEvents(node, types) {
    const groups = { mouse: ["click","dblclick","mousedown","mouseup","mouseover","mouseout","mousemove","wheel"], key: ["keydown","keyup","keypress","input"], touch: ["touchstart","touchmove","touchend","touchcancel"], pointer: ["pointerdown","pointerup","pointermove","pointercancel"], control: ["resize","scroll","zoom","focus","blur","select","change","submit","reset"] };
    let list = [];
    [].concat(types || ["mouse","key","touch","control"]).forEach(function (t) { list = list.concat(groups[t] || [t]); });
    unmonitorEvents(node);
    const fn = ev => { if (!closed) addLog({ type: "log", args: [ev.type + ":", waive(ev)] }); };
    list = [...new Set(list)].filter(type => typeof type === "string");
    list.forEach(type => node.addEventListener(type, fn, { capture: true, passive: true }));
    _monitored.set(node, { fn: fn, list: list });
    logMsg("info", "Monitoring " + list.length + " event types on <" + (node.localName || "node") + ">");
  }
  function unmonitorEvents(node) {
    const m = _monitored.get(node); if (!m) return;
    m.list.forEach(function (t) { node.removeEventListener(t, m.fn, true); });
    _monitored.delete(node);
  }

  async function evaluate(code) {
    const prep = prepareCode(code);
    const key = "__glowConsole_" + Math.random().toString(36).slice(2);
    const scope = "with (window[" + JSON.stringify(key) + "])";
    try {
      window[key] = makeCommandLineAPI();
      const expression = prep.hasAwait
        ? "(async () => { " + scope + " {\n" + prep.prefix + "\n;return (" + (prep.last || "void 0") + "\n);\n} })()"
        : scope + " {\n" + prep.hoisted + "\n}";
      const result = (0, eval)(expression);
      const value = prep.hasAwait ? await result : result;
      return { ok: true, value };
    } catch (error) {
      if (error?.name === "EvalError") {
        return { ok: false, error: new Error("Safari or this page’s Content Security Policy blocked Console evaluation.") };
      }
      return { ok: false, error };
    } finally {
      delete window[key];
    }
  }

  // Network records from the page’s resource timing, Fetch, XHR, and WebSocket APIs.
  ST.netById = new Map();
  let _netNeedFull = true, _netRenderIdx = 0;
  const _netDirty = new Set();
  let _netTokens = [];
  let networkRevision = 0;
  const networkDisplayCache = new WeakMap();
  const graphqlInputs = new WeakMap();
  function networkDisplay(entry) {
    if (!SET.maskCredentials) return entry;
    if (!networkDisplayCache.has(entry)) networkDisplayCache.set(entry, maskedNetwork(entry));
    return networkDisplayCache.get(entry);
  }
  function setMask(value) {
    SET.maskCredentials = ST.maskCredentials = value;
    if (conChecks.maskCredentials) conChecks.maskCredentials.checked = value;
    maskButton.classList.toggle("on", value);
    maskButton.setAttribute("aria-pressed", String(value));
    void glowRuntime.send({ action: "setMask", enabled: value });
    _netNeedFull = true;
    schedNet();
    if (ST.netSel) renderNetDetail();
    if (panelShown("storage")) loadAppSection(appCurrentSection);
  }
  function closeNetDetail() {
    netDetail.classList.remove("on");
    ST.netSel = null;
    glowRuntime.context.select("request", null);
    netDetBody.textContent = "";
    netList.querySelector(".mdt-net-row.sel")?.classList.remove("sel");
  }
  function onNetBatch(list, removed = []) {
    networkRevision++;
    if (removed.length) {
      const ids = new Set(removed);
      const retained = [];
      let removedBeforeCursor = 0;
      for (let i = 0; i < ST.net.length; i++) {
        const entry = ST.net[i];
        if (!ids.has(entry.id)) retained.push(entry);
        else {
          if (i < _netRenderIdx) removedBeforeCursor++;
          ST.netById.delete(entry.id);
          _netDirty.delete(entry);
          netRowMap.get(entry.id)?.remove();
          netRowMap.delete(entry.id);
          if (ST.netSel === entry) closeNetDetail();
        }
      }
      ST.net = retained;
      _netRenderIdx -= removedBeforeCursor;
    }
    for (const incoming of list) {
      let entry = ST.netById.get(incoming.id);
      if (!entry) {
        entry = incoming;
        ST.net.push(entry);
        ST.netById.set(entry.id, entry);
      } else {
        Object.assign(entry, incoming);
        networkDisplayCache.delete(entry);
        _netDirty.add(entry);
      }
      if (!entry.graphql || graphqlInputs.get(entry) !== entry.reqBody) {
        graphqlInputs.set(entry, entry.reqBody);
        entry.graphql = observedGraphQLOperations(entry.reqBody, entry.url);
      }
      if (entry.historical || closed) continue;
      if (!entry.pending && !entry._logged) {
        const display = networkDisplay(entry);
        const kind = entry.type === "xhr" || entry.type === "fetch";
        if (entry.error || entry.status != null || (!kind && !entry.opaque)) entry._logged = true;
        if (entry.error && entry.error !== "Aborted" && ST.showNetErrors) {
          logMsg("error", (display.method || display.type) + " " + display.url + " · " + entry.error, "", { _net: true });
        } else if (entry.status >= 400 && ST.showNetErrors) {
          logMsg("error", (display.method || display.type) + " " + display.url + " · HTTP " + entry.status, "", { _net: true });
        } else if (entry._logged && SET.logXHR && kind && !entry.error) {
          logMsg("log", display.type + " finished loading: " + display.url, "", { _net: true });
        }
      }
      checkXhrLogpoints(entry);
    }
    if (ST.netCount !== ST.net.length) {
      ST.netCount = ST.net.length;
      updateBadges();
    }
    schedNet();
  }
  function statusText(e) {
    const m = /^\S+\s+\d+\s+(.*)$/.exec(e.statusText || "");
    return m ? m[1] : e.statusText || "";
  }
  let _nt = null;
  function schedNet() {
    if (_nt) return;
    _nt = requestAnimationFrame(function () { _nt = null; if (visible && panelShown("network")) flushNet(); });
  }
  function netPasses(n) {
    const tf = ST.netTypeFilter;
    if (tf !== "all") {
      if (tf === "xhr") { if (n.type !== "xhr" && n.type !== "fetch") return false; }
      else if (tf === "other") { if (["xhr","fetch","script","css","img","doc","font","media","ws","sse","beacon","form"].indexOf(n.type) >= 0) return false; }
      else if (n.type !== tf) return false;
    }
    if (!_netTokens.length) return true;
    const display = networkDisplay(n);
    return _netTokens.every(function (tok) {
      if (!tok) return true;
      let neg = false; if (tok[0] === "-" && tok.length > 1) { neg = true; tok = tok.slice(1); }
      let ok;
      const m = /^(status-code|status|method|domain|mime-type|larger-than|source|graphql):(.+)$/.exec(tok);
      if (m) {
        const v = m[2];
        if (m[1] === "status" || m[1] === "status-code") ok = /^[1-5]xx$/.test(v) ? String(n.status ?? "").startsWith(v[0]) : String(n.status ?? (n.error ? "error" : n.pending ? "pending" : "unavailable")) === v;
        else if (m[1] === "source") ok = [n.source, n.timingSource].filter(Boolean).join(" ").toLowerCase().includes(v);
        else if (m[1] === "graphql") ok = Boolean(n.graphql?.some(op => v === "true" || [op.type, op.name].some(label => label.toLowerCase().includes(v))));
        else if (m[1] === "method") ok = n.method.toLowerCase() === v;
        else if (m[1] === "domain") { try { ok = new URL(n.url).hostname.indexOf(v.replace(/^\*\.?/, "")) >= 0; } catch (x) { ok = false; } }
        else if (m[1] === "mime-type") ok = (n.mime || "").toLowerCase().includes(v);
        else { const lim = /^(\d+(?:\.\d+)?)(k(?:i?b)?|m(?:i?b)?|b)?$/.exec(v); ok = Boolean(lim && n.size != null && n.size > Number(lim[1]) * (lim[2]?.startsWith("k") ? 1024 : lim[2]?.startsWith("m") ? 1048576 : 1)); }
      } else ok = display.url.toLowerCase().includes(tok);
      return neg ? !ok : ok;
    });
  }
  const netRowMap = new Map();
  function renderNet() {
    _netNeedFull = false; _netDirty.clear();
    const scrollTop = netList.scrollTop;
    const stick = scrollTop + netList.clientHeight >= netList.scrollHeight - 40;
    netList.textContent = ""; netRowMap.clear();
    const frag = document.createDocumentFragment();
    ST.net.forEach(function (n) { if (netPasses(n)) { const r = buildNetRow(n); netRowMap.set(n.id, r); frag.appendChild(r); } });
    netList.appendChild(frag);
    _netRenderIdx = ST.net.length;
    netList.scrollTop = stick ? netList.scrollHeight : scrollTop;
    updateNetSummary();
  }
  function flushNet() {
    if (_netNeedFull) return renderNet();
    const stick = netList.scrollTop + netList.clientHeight >= netList.scrollHeight - 40;
    const selectionChanged = ST.netSel && _netDirty.has(ST.netSel);
    const pendingAdditions = new Set(ST.net.slice(_netRenderIdx));
    for (const entry of _netDirty) {
      const row = netRowMap.get(entry.id);
      const passes = netPasses(entry);
      if (row && !passes) { row.remove(); netRowMap.delete(entry.id); }
      else if (row) {
        const fresh = buildNetRow(entry);
        if (row.textContent !== fresh.textContent || row.className !== fresh.className) {
          row.replaceWith(fresh);
          netRowMap.set(entry.id, fresh);
        }
      } else if (passes && !pendingAdditions.has(entry)) {
        // A pending request can start matching a status/size filter on completion.
        return renderNet();
      }
    }
    _netDirty.clear();
    if (_netRenderIdx < ST.net.length) {
      const frag = document.createDocumentFragment();
      for (let i = _netRenderIdx; i < ST.net.length; i++) { const n = ST.net[i]; if (netPasses(n)) { const r = buildNetRow(n); netRowMap.set(n.id, r); frag.appendChild(r); } }
      _netRenderIdx = ST.net.length;
      netList.appendChild(frag);
    }
    if (selectionChanged) renderNetDetail(true);
    if (stick) netList.scrollTop = netList.scrollHeight;
    updateNetSummary();
  }
  function updateNetSummary() {
    if (!netSummary) return;
    let shown = 0, bytes = 0, known = 0, first = Infinity, last = 0;
    ST.net.forEach(function (n) {
      if (!netPasses(n)) return;
      shown++; if (n.size != null) { known++; bytes += n.size; }
      if (n.t0 < first) first = n.t0; const end = n.tEnd || n.t0; if (end > last) last = end;
    });
    netSummary.textContent = shown + " / " + ST.net.length + " requests · " + fmtBytes(known ? bytes : null) + " transferred" + (known && known < shown ? " (partial)" : "") + (shown ? " · " + Math.max(0, Math.round(last - first)) + " ms" : "");
  }
  const TYPE_ICONS = { xhr:"📡", fetch:"🛰", script:"📜", css:"🎨", img:"🖼", font:"🔤", media:"🎬", ws:"🔌", doc:"📄", iframe:"🪟", ping:"📍", manifest:"📋", other:"↗" };
  function buildNetRow(entry) {
    const n = networkDisplay(entry);
    const row = el("div", "mdt-net-row" + (n.pending ? " pend" : "") + (n.error || n.status >= 400 ? " err" : "") + (ST.netSel === entry ? " sel" : ""));
    row.appendChild(sp("nc-ico", TYPE_ICONS[n.type] || "↗"));
    const mc = ["GET","POST","PUT","DELETE","PATCH"].indexOf(n.method) >= 0 ? n.method : "X";
    row.appendChild(sp("mdt-method mdt-m-" + mc, n.method ? n.method.slice(0, 10) : "—"));
    const stEl = el("span");
    if (n.error) { stEl.textContent = "ERR"; stEl.className = "mdt-st-5"; stEl.title = n.error; }
    else if (n.pending && !n.status) { stEl.textContent = "…"; stEl.className = "mdt-st-x"; }
    else if (n.status) { stEl.textContent = n.status; stEl.className = "mdt-st-" + (n.status < 300 ? "2" : n.status < 400 ? "3" : n.status < 500 ? "4" : "5"); }
    else stEl.textContent = "—";
    row.appendChild(stEl);
    let name = n.url, host = "";
    try { const u = new URL(n.url); name = (u.pathname.split("/").pop() || u.hostname) + (u.search ? u.search.slice(0, 40) : ""); host = u.hostname; } catch (x) {}
    const nameEl = el("span", "nc-name"); nameEl.textContent = name; nameEl.title = n.url + (host ? "\n" + host : ""); row.appendChild(nameEl);
    const typeEl = el("span", "nc-dim"); typeEl.textContent = n.type + (n.fromCache ? " · cache" : ""); row.appendChild(typeEl);
    const sizeEl = el("span", "nc-dim"); sizeEl.textContent = n.fromCache && n.size <= 0 ? "(cache)" : fmtBytes(n.size); row.appendChild(sizeEl);
    const timeEl = el("span", "nc-time"); timeEl.textContent = n.dur != null ? n.dur + " ms" : n.pending ? "…" : "—"; row.appendChild(timeEl);
    row.addEventListener("click", function () {
      ST.netSel = entry;
      glowRuntime.context.select("request", entry.id);
      netList.querySelectorAll(".mdt-net-row.sel").forEach(function (r) { r.classList.remove("sel"); });
      row.classList.add("sel");
      netDetail.classList.add("on");
      renderNetDetail();
    });
    return row;
  }

  function hdrVal(list, name) { const h = (list || []).find(function (x) { return x.name.toLowerCase() === name; }); return h ? h.value : ""; }
  function shellQuote(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function reqBodyText(n) {
    if (!n.reqBody) return "";
    if (n.reqBody.kind === "raw") return n.reqBody.data;
    if (n.reqBody.kind === "form") {
      const parts = [];
      Object.keys(n.reqBody.data).forEach(function (k) { [].concat(n.reqBody.data[k]).forEach(function (v) { parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(v)); }); });
      return parts.join("&");
    }
    return "";
  }
  function asCurl(n) {
    let s = "curl " + shellQuote(n.url);
    if (n.method !== "GET") s += " -X " + shellQuote(n.method);
    (n.reqHeaders || []).forEach(function (h) { if (!/^(host|content-length|connection)$/i.test(h.name)) s += " \\\n  -H " + shellQuote(h.name + ": " + h.value); });
    if (n.reqBody?.kind === "form") {
      for (const [key, values] of Object.entries(n.reqBody.data)) {
        for (const value of values) if (!value.startsWith("[file: ")) s += " --form-string " + shellQuote(key + "=" + value);
      }
      return s;
    }
    const b = reqBodyText(n); if (b) s += " \\\n  --data-raw " + shellQuote(b);
    return s;
  }
  function asFetch(n) {
    const headers = Object.create(null);
    (n.reqHeaders || []).forEach(function (h) { if (!/^(host|content-length|connection|cookie|user-agent|accept-encoding|origin|referer|sec-)/i.test(h.name)) headers[h.name] = h.value; });
    const init = { method: n.method, headers };
    const b = reqBodyText(n);
    if (n.reqBody?.kind === "form") {
      delete headers["content-type"];
      const fields = Object.entries(n.reqBody.data).flatMap(([key, values]) => values
        .filter(value => !value.startsWith("[file: ")).map(value => "body.append(" + JSON.stringify(key) + ", " + JSON.stringify(value) + ");"));
      return "const body = new FormData();\n" + fields.join("\n") + "\nfetch(" + JSON.stringify(n.url) + ", { ... " +
        JSON.stringify(init) + ", body });";
    }
    if (b && n.method !== "GET" && n.method !== "HEAD") init.body = b;
    if (hdrVal(n.reqHeaders, "cookie")) init.credentials = "include";
    return "fetch(" + JSON.stringify(n.url) + ", " + JSON.stringify(init, null, 2) + ");";
  }

  let detailRevision = 0;
  function renderNetDetail(keepScroll = false) {
    const entry = ST.netSel;
    if (!entry) return;
    const n = networkDisplay(entry);
    const revision = ++detailRevision;
    const scroll = keepScroll ? netDetBody.scrollTop : 0;
    netDetBody.textContent = "";
    const tab = ST.netDetTab;
    function drow(k, v, cls) { const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk", k)); const vv = sp("mdt-dv" + (cls ? " " + cls : ""), v); r.appendChild(vv); netDetBody.appendChild(r); return vv; }
    function dsec(t, count) { const d = el("div", "mdt-dsec"); d.textContent = t + (count != null ? " (" + count + ")" : ""); netDetBody.appendChild(d); return d; }
    function hdrs(list) { (list || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (h) { const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk mdt-hdr-name", h.name + ":")); r.appendChild(sp("mdt-dv mdt-hdr-val", h.value != null ? h.value : "(binary)")); netDetBody.appendChild(r); }); }
    function note(t) { const d = el("div", "mdt-net-note"); d.textContent = t; netDetBody.appendChild(d); return d; }

    // action bar
    const bar = el("div", "mdt-net-actions");
    [["Copy URL", function () { return n.url; }], ["Copy as cURL", function () { return asCurl(n); }], ["Copy as fetch", function () { return asFetch(n); }]].forEach(function (a) {
      const b = el("button", "mdt-chip"); b.textContent = a[0];
      if (a[0] !== "Copy URL" && (!n.method || !/^https?:/.test(n.url) || ["beacon", "form", "sse"].includes(n.type))) {
        b.disabled = true;
        b.title = "Safari did not expose a reproducible HTTP request.";
      }
      b.addEventListener("click", async () => {
        const incomplete = a[0] !== "Copy URL" && (n.reqHeaders == null ||
          n.reqBody?.truncated || n.reqBody?.kind === "form" || !n.reqBody && !n.bodyKnown || n.reqBody?.kind === "binary");
        const prefix = incomplete ? (a[0] === "Copy as cURL" ? "# " : "// ") +
          "Partial capture. Some headers or payload data may be omitted.\n" : "";
        if (await copyText(prefix + a[1]())) {
          b.textContent = "✓ Copied";
          setTimeout(() => { b.textContent = a[0]; }, 1100);
        }
      });
      bar.appendChild(b);
    });
    const op = el("button", "mdt-chip"); op.textContent = "Open"; op.disabled = !/^https?:/.test(entry.url); op.addEventListener("click", function () { window.open(entry.url, "_blank", "noopener,noreferrer"); }); bar.appendChild(op);
    const cl = el("button", "mdt-chip mdt-net-close"); cl.textContent = "✕"; cl.title = "Close details";
    cl.addEventListener("click", closeNetDetail);
    bar.appendChild(cl);
    if (["script", "css", "doc"].includes(entry.type) && /^https?:/.test(entry.url)) {
      const source = el("button", "mdt-chip");
      source.textContent = "View in Sources";
      source.addEventListener("click", () => openSourceAt(entry.url, 1));
      bar.insertBefore(source, cl);
    }
    netDetBody.appendChild(bar);

    if ((tab === "payload" || tab === "response" || tab === "preview") && ["ws", "sse"].includes(n.type)) {
      const direction = tab === "payload" ? "Outgoing" : "Incoming";
      dsec(direction + " messages");
      if (n.frameCount > n.frames?.length) note("Showing the latest retained messages.");
      const frames = (n.frames || []).filter(frame => frame.direction === direction);
      for (const frame of frames) drow(new Date(frame.at).toLocaleTimeString(),
        frame.text == null ? "Binary or non-text message" + (frame.bytes == null ? "" : " · " + frame.bytes + " bytes") :
          frame.text + (frame.truncated ? " …" : ""));
      if (!frames.length) note("No " + direction.toLowerCase() + " messages captured.");
    } else if (tab === "headers") {
      dsec("General");
      drow("Request URL", n.url);
      drow("Capture source", [n.source, n.timingSource].filter(Boolean).join(" + ") || "Unavailable");
      if (n.serviceWorker) drow("Service worker", "Involved (Resource Timing)");
      if (n.closeCode != null) drow("WebSocket close code", String(n.closeCode));
      if (n.redirected) drow("Redirect", "Followed by the browser");
      if (n.source?.includes("Timing")) note("Timing-only record. Request method, headers, and original bodies were not exposed.");
      if (["ws", "sse", "beacon", "form"].includes(n.type)) note("Page API observation. Handshake or delivery status may be unavailable.");
      drow("Request Method", n.method || "Unavailable");
      if (n.finalUrl && n.finalUrl !== n.url) drow("Final URL", n.finalUrl);
      if (n.protocol) drow("Protocol", n.protocol);
      if (n.observedState) drow("Connection", n.observedState);
      if (n.historical) note("Previous navigation. Only saved request metadata is available.");
      if (n.opaque) note("Safari returned an opaque response. The status, headers and body are unavailable.");
      drow("Status Code", n.error ? "Failed: " + n.error : n.status ? n.status + " " + statusText(n) + (n.fromCache ? " (from cache)" : "") : n.pending ? "pending" : "Unavailable", n.status >= 400 || n.error ? "red" : n.status ? "grn" : "");
      if (n.ip) drow("Remote Address", n.ip);
      drow("Type", n.type + (n.mime ? " · " + n.mime : ""));
      if (n.originUrl && n.originUrl !== n.url) drow("Initiator", n.originUrl);
      if (n.thirdParty) drow("Third party", "yes");
      if (n.classification && n.classification.thirdParty && n.classification.thirdParty.length) drow("Classified as", n.classification.thirdParty.join(", "), "yel");
      dsec("Response Headers", n.resHeaders?.length); n.resHeaders ? hdrs(n.resHeaders) : note("Response headers unavailable to this page.");
      dsec("Request Headers", n.reqHeaders?.length); n.reqHeaders ? hdrs(n.reqHeaders) : note("Request headers unavailable. Safari does not expose wire headers.");
    } else if (tab === "payload") {
      if (n.graphql?.length) {
        dsec("GraphQL operations (inferred from payload)", n.graphql.length);
        for (const operation of n.graphql) drow(operation.type || "Operation", (operation.name || "Name unavailable") +
          (operation.persisted ? " · persisted query" : ""));
      }
      let any = false;
      try {
        const u = new URL(n.url);
        if (u.search) {
          any = true; dsec("Query String Parameters");
          u.searchParams.forEach(function (v, k) { drow(k, v); });
        }
      } catch (x) {}
      if (n.reqBody) {
        any = true;
        if (n.reqBody.kind === "form") {
          dsec("Form Data" + (n.reqBody.truncated ? " (truncated)" : ""));
          Object.keys(n.reqBody.data).forEach(function (k) { [].concat(n.reqBody.data[k]).forEach(function (v) { drow(k, v); }); });
        } else if (n.reqBody.kind === "raw") {
          dsec("Request Payload" + (n.reqBody.truncated ? " (truncated)" : ""));
          showTextBody(n.reqBody.data, hdrVal(n.reqHeaders, "content-type"));
        } else note(n.reqBody.data);
      }
      if (!n.reqBody) note(n.bodyKnown ? "No request body was supplied." : n.requestBodyReason || "No request body was captured.");
    } else if (tab === "response" || tab === "preview") {
      const current = () => ST.netSel === entry && ST.netDetTab === tab && revision === detailRevision;
      function showResponse(response) {
        if (!current()) return;
        if (response.note) note(response.note);
        const body = SET.maskCredentials ? maskText(response.body, response.mime || n.mime) : response.body;
        if (body == null) { note("No readable response body was captured."); return; }
        if (tab === "preview" && INS) {
          try {
            const box = el("div", "mdt-net-preview");
            box.appendChild(INS.render(JSON.parse(body), { expanded: true }));
            netDetBody.appendChild(box);
            return;
          } catch {}
        }
        showTextBody(body, response.mime || n.mime, tab === "response");
        netDetBody.scrollTop = scroll;
      }
      const captured = modules.network.body(n.id) ?? entry._resp;
      if (captured) showResponse(captured);
      else {
        note(n.bodyReason || (n.pending ? "Waiting for the response." : "The original body is unavailable."));
        const image = tab === "preview" && (n.type === "img" || /^image\//i.test(n.mime || ""));
        if (!n.historical && !n.pending && !n.opaque && /^https?:/.test(entry.url) &&
            (n.method === "GET" || !n.method && !["xhr", "fetch", "ws", "sse", "beacon", "form"].includes(n.type))) {
          const load = el("button", "mdt-chip");
          load.textContent = image ? "Load image preview" : "Load resource again";
          let failure;
          load.addEventListener("click", async () => {
            load.disabled = true;
            failure?.remove();
            if (image) {
              const img = el("img", "mdt-net-img");
              img.alt = "Response image preview";
              img.referrerPolicy = "no-referrer";
              if (new URL(entry.url).origin !== location.origin) img.crossOrigin = "anonymous";
              img.addEventListener("load", () => { if (current()) load.remove(); }, { once: true });
              img.addEventListener("error", () => {
                if (!current()) return;
                img.remove();
                failure = note("Safari could not load the image preview.");
                load.disabled = false;
              }, { once: true });
              img.src = entry.url;
              netDetBody.appendChild(img);
              return;
            }
            const result = await refetch(entry, current);
            if (!current()) return;
            if (result.body == null) {
              failure = note(result.note || "Safari did not expose a readable response.");
              load.disabled = false;
              return;
            }
            entry._resp = result;
            load.remove();
            showResponse(result);
          });
          netDetBody.appendChild(load);
        }
      }
    } else if (tab === "timing") {
      dsec("Timing");
      drow("Started at", new Date(n.t0).toLocaleTimeString() + "." + p3(Math.round(n.t0 % 1000)));
      const phases = [];
      if (n.tSend) phases.push(["Queueing / connection", n.t0, n.tSend]);
      if (n.tHeaders && n.tSend) phases.push(["Waiting for server (TTFB)", n.tSend, n.tHeaders]);
      else if (n.observedHeaders) phases.push(["Start to observed response", n.t0, n.observedHeaders]);
      if (n.tEnd && n.tHeaders) phases.push([n.observation ? "Headers to XHR completion" : "Content download", n.tHeaders, n.tEnd]);
      const total = (n.tEnd || n.tHeaders || n.tSend || n.t0) - n.t0 || 1;
      phases.forEach(function (ph) {
        const d = Math.max(0, ph[2] - ph[1]);
        const r = el("div", "mdt-tm-row");
        r.appendChild(sp("mdt-tm-k", ph[0]));
        const track = el("div", "mdt-tm-track");
        const bar2 = el("div", "mdt-tm-bar");
        bar2.style.left = ((ph[1] - n.t0) / total * 100).toFixed(2) + "%";
        bar2.style.width = Math.max(0.8, d / total * 100).toFixed(2) + "%";
        track.appendChild(bar2); r.appendChild(track);
        r.appendChild(sp("mdt-tm-v", d.toFixed(1) + " ms"));
        netDetBody.appendChild(r);
      });
      drow("Total", n.dur != null ? n.dur + " ms" : n.pending ? "Pending" : "Unavailable");
      drow("Transferred", fmtBytes(n.size));
      note("Timings use WebKit’s Resource Timing and page request APIs. Some phases are unavailable.");
    }
    netDetBody.scrollTop = scroll;
  }
  function showTextBody(txt, mime, allowPretty) {
    const box = el("div", "mdt-net-body");
    let shown = txt;
    let type = /json/.test(mime || "") ? "json" : /javascript|ecmascript/.test(mime || "") ? "js" : /css/.test(mime || "") ? "css" : /html|xml|svg/.test(mime || "") ? "html" : "";
    if (!type) { try { JSON.parse(txt); type = "json"; } catch (x) {} }
    if (type === "json") { try { shown = JSON.stringify(JSON.parse(txt), null, 2); } catch (x) {} }
    const big = shown.length > 400000;
    if (big) shown = shown.slice(0, 400000);
    const pre = el("pre", "mdt-net-pre");
    const lines = shown.split("\n");
    lines.slice(0, 5000).forEach(function (line, i) {
      const ln = el("div", "mdt-net-line");
      if (type === "js" || type === "json") highlightJS(ln, line);
      else if (type === "css") highlightCSS(ln, line);
      else if (type === "html") highlightHTML(ln, line);
      else ln.textContent = line;
      if (!line) ln.textContent = "​";
      pre.appendChild(ln);
    });
    box.appendChild(pre);
    if (big || lines.length > 5000) box.appendChild(el("div", "mdt-net-note")).textContent = "Display shortened. Copy to get the full captured preview.";
    const cp = el("button", "mdt-chip"); cp.textContent = "Copy response"; cp.addEventListener("click", async () => { if (await copyText(txt)) cp.textContent = "✓ Copied"; });
    netDetBody.appendChild(cp);
    netDetBody.appendChild(box);
  }
  async function refetch(entry, current) {
    try {
      const response = await modules.network.fetch(entry.url, {
        cache: "force-cache", credentials: mdtCred(entry.url), signal: AbortSignal.timeout?.(12000),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      if (!response.body) return { body: null, note: "Safari did not expose a readable response." };
      if (!current()) { void response.body.cancel().catch(() => {}); return { body: null }; }
      const result = await modules.network.readBody(response.body);
      if (!result) return { body: null, note: "The resource preview was canceled or timed out." };
      return { ...result, mime: response.headers.get("content-type"),
        note: "Loaded again. This is a new read, not the original response." +
          (result.truncated ? " Body preview truncated at the capture limit." : "") };
    } catch (error) { return { body: null, note: "Could not load the resource: " + error.message }; }
  }

  let importedHar = null;
  function openHarComparison() {
    activeDismiss?.();
    const menu = el("div", "glow-har-compare");
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-label", "Compare network sessions");
    const label = el("label");
    const file = el("input");
    file.type = "file";
    file.accept = ".har,application/json";
    label.append("Choose a local HAR file", file);
    const close = actionRefresh("Close", () => dismiss());
    const summary = el("div");
    menu.append(label, close, summary);
    const bounds = compareHarButton.getBoundingClientRect();
    placeContextMenu(menu, bounds.right - 475, bounds.bottom);
    const dismiss = onOutsideClick(menu, () => menu.remove(), compareHarButton);
    function compare() {
      summary.replaceChildren();
      if (!importedHar) { summary.textContent = "Choose the baseline to compare with the retained live requests."; return; }
      const current = summarizeHar({ log: { entries: ST.net.filter(item => !item.historical).map(item => ({
        request: { method: item.method, url: item.url }, response: { status: item.status }, time: item.dur,
      })) } }, location.origin);
      const describe = ({ rows, omitted }) => {
        const comparable = rows.filter(row => row.duration != null);
        return rows.length + " requests · " + rows.filter(row => row.status >= 400).length +
          " HTTP errors · " + comparable.length + " measured" + (omitted ? " · " + omitted + " omitted" : "");
      };
      summary.append(sp("mdt-dsec", "Imported baseline"), sp("", describe(importedHar)),
        sp("mdt-dsec", "Live capture"), sp("", describe(current)));
      const counts = rows => {
        const result = new Map();
        for (const item of rows) {
          if (!item.route) continue;
          const key = (item.method || "—") + " " + item.route;
          const group = result.get(key) || { count: 0, measured: 0, total: 0 };
          group.count++;
          if (item.duration != null) { group.measured++; group.total += item.duration; }
          result.set(key, group);
        }
        return result;
      };
      const baseline = counts(importedHar.rows), live = counts(current.rows);
      summary.append(sp("mdt-dsec", "Requests by method and path"));
      const keys = [...new Set([...live.keys(), ...baseline.keys()])].sort();
      for (const key of keys.slice(0, 100)) {
        const before = baseline.get(key), after = live.get(key);
        const format = data => !data ? "0" : data.count + (data.measured ? " · " + (data.total / data.measured).toFixed(0) + " ms avg" : " · timing unavailable");
        const row = el("div", "mdt-net-note");
        row.textContent = key + "  |  " + format(before) + " → " + format(after);
        summary.append(row);
      }
      if (keys.length > 100) summary.append(sp("mdt-net-note", "Showing 100 of " + keys.length + " paths."));
    }
    file.addEventListener("change", async () => {
      const selected = file.files[0];
      if (!selected) return;
      try {
        if (selected.size > 5 * 1024 * 1024) throw new Error("Choose a HAR file up to 5 MiB.");
        const parsed = summarizeHar(JSON.parse(await selected.text()), location.origin);
        if (!menu.isConnected || selected !== file.files[0]) return;
        importedHar = parsed;
        compare();
      } catch (error) { if (menu.isConnected) summary.textContent = error.message; }
    });
    menu.insertBefore(actionRefresh("Refresh comparison", compare), summary);
    menu.insertBefore(actionRefresh("Clear baseline", () => { importedHar = null; file.value = ""; compare(); }), summary);
    compare();
  }

  function exportHAR() {
    const entries = ST.net.map(entry => {
      const n = networkDisplay(entry);
      const queryString = [...new URL(n.url).searchParams].map(([name, value]) => ({ name, value }));
      const body = reqBodyText(n);
      const response = modules.network.body(n.id);
      const text = SET.maskCredentials ? maskText(response?.body, response?.mime) : response?.body;
      const wait = n.tHeaders != null && n.tSend != null ? Math.max(0, n.tHeaders - n.tSend) : -1;
      const receive = n.tEnd != null && n.tHeaders != null ? Math.max(0, n.tEnd - n.tHeaders) : -1;
      const timingKnown = wait >= 0 || receive >= 0;
      const httpVersion = /^(?:h2|h3)$/.test(n.protocol || "") ? "HTTP/" + n.protocol.slice(1) : n.protocol || "";
      return {
        startedDateTime: new Date(n.t0).toISOString(), time: n.dur ?? (timingKnown ? Math.max(wait, 0) + Math.max(receive, 0) : -1),
        request: { method: n.method || "", url: n.url, httpVersion, headers: n.reqHeaders || [],
          queryString, cookies: [], headersSize: -1, bodySize: -1,
          postData: n.reqBody?.kind === "form" ? { mimeType: "multipart/form-data", params:
            Object.entries(n.reqBody.data).flatMap(([name, values]) => values.map(value => ({ name, value }))) } :
            n.reqBody?.kind === "raw" ? { mimeType: hdrVal(n.reqHeaders, "content-type"), text: body } : undefined },
        response: { status: n.status ?? 0, statusText: statusText(n), httpVersion, headers: n.resHeaders || [],
          cookies: [], content: { size: n.decodedSize ?? -1, mimeType: n.mime || "", text },
          redirectURL: hdrVal(n.resHeaders, "location"), headersSize: -1, bodySize: n.encodedSize ?? -1 },
        cache: {}, timings: { send: -1, wait, receive },
        _glow: { methodUnavailable: !n.method, statusUnavailable: n.status == null, source: n.source || n.type, timingSource: n.timingSource, transferSize: n.size,
          requestHeadersUnavailable: n.reqHeaders == null, responseHeadersUnavailable: n.resHeaders == null,
          requestBodyState: n.reqBody ? (n.reqBody.truncated ? "truncated" : "captured") : n.bodyKnown ? "empty" : "unavailable",
          responseBodyState: response ? (response.truncated ? "truncated" : "captured") : "unavailable",
          requestBodyReason: n.requestBodyReason, responseBodyReason: n.bodyReason,
          observation: n.observedState, serviceWorker: n.serviceWorker, frames: n.frames },
      };
    });
    dlText("glow-" + location.hostname + ".har", JSON.stringify({
      log: { version: "1.2", creator: { name: "Glow", version: MDT_VERSION }, entries },
    }, null, 2));
  }

  /* resource errors are reported by page-hooks.js */


  /* ═══════════════════════════════════════════════════════════
     ELEMENTS / DOM — lazy virtual rendering
  ═══════════════════════════════════════════════════════════ */

  // Node → DOM row map for selection
  // WeakMap: DOM node → its opening row element
  const domNodeMap = new WeakMap();
  const domRowMap = new WeakMap();
  let domRenderScheduled = false;
  let domRenderIntent;
  const userExpanded = new WeakMap();

  function indentPx(d) { return d * 12 + 4; }

  /* ══ renderDom ══ */
  function renderDom(rootNode, hlNode) {
    domRenderIntent = { rootNode, hlNode };
    if (domRenderScheduled) return;
    domRenderScheduled = true;
    requestAnimationFrame(() => {
      domRenderScheduled = false;
      const intent = domRenderIntent;
      const fragment = document.createDocumentFragment();
      const scroll = domTree.scrollTop;
      buildDomNode(intent.rootNode, 0, intent.hlNode, fragment);
      domTree.replaceChildren(fragment);
      domTree.scrollTop = scroll;
      if (intent.hlNode) requestAnimationFrame(() => {
        const row = domNodeMap.get(intent.hlNode);
        if (!row?.isConnected || row.classList.contains("sel") === false) return;
        const a = row.getBoundingClientRect(), b = domTree.getBoundingClientRect();
        if (a.top < b.top || a.bottom > b.bottom) domTree.scrollTop += a.top - b.top - b.height / 3;
      });
    });
  }

  /* ══ buildDomNode — space between tag and attrs is guaranteed ══ */
  function buildDomNode(node, depth, hlNode, container) {
    /* TEXT */
    if (node.nodeType === Node.TEXT_NODE) {
      var t = node.textContent.trim();
      if (!t) return;
      var tr = el("div","mdt-dtextrow");
      tr.style.paddingLeft = (indentPx(depth) + 14) + "px";
      tr.appendChild(sp("mdt-txt", '"\u200b' + trunc(t, 60) + '"'));
      container.appendChild(tr); return;
    }
    /* COMMENT */
    if (node.nodeType === Node.COMMENT_NODE) {
      var ct = node.textContent.trim(); if (!ct) return;
      var cr = el("div","mdt-dtextrow");
      cr.style.paddingLeft = (indentPx(depth) + 14) + "px";
      cr.appendChild(sp("mdt-cmt", "<!-- " + trunc(ct, 60) + " -->"));
      container.appendChild(cr); return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    var tag = node.tagName.toLowerCase();
    var isVoid = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag);

    var kids = [];
    for (var ci = 0; ci < node.childNodes.length; ci++) {
      var ch = node.childNodes[ci];
      if (isToolNode(ch)) continue;            /* never show our own UI */
      if (ch.nodeType === Node.ELEMENT_NODE) kids.push(ch);
      else if (ch.nodeType === Node.TEXT_NODE && ch.textContent.trim()) kids.push(ch);
      else if (ch.nodeType === Node.COMMENT_NODE && ch.textContent.trim()) kids.push(ch);
    }
    var hasKids = !isVoid && kids.length > 0;
    var isSel = (node === hlNode);

    /* Opening row */
    var row = el("div", "mdt-drow2" + (isSel ? " sel" : ""));
    row.style.paddingLeft = indentPx(depth) + "px";
    domNodeMap.set(node, row);
    domRowMap.set(row, node);

    /* Arrow toggle — 14px wide placeholder always present */
    var tog = el(hasKids ? "button" : "span", "mdt-dtog");
    if (hasKids) tog.setAttribute("aria-label", "Toggle " + tag + " children");
    tog.textContent = hasKids ? "\u25b6" : " ";
    tog.style.visibility = hasKids ? "visible" : "hidden";
    row.appendChild(tog);

    /* Build the full tag text as ONE text node to guarantee spaces:
       "<tag attr="val" attr2="val2">"
       We build it as a span with child spans for coloring. */
    var lt = sp("mdt-tag", "<");   row.appendChild(lt);
    var tn = sp("mdt-tag", tag);   row.appendChild(tn);

    /* Attributes — order: id, class, rest */
    var attrs = Array.from(node.attributes);
    var idA = null, clA = null, rest = [];
    for (var ai = 0; ai < attrs.length; ai++) {
      if (attrs[ai].name === "id") idA = attrs[ai];
      else if (attrs[ai].name === "class") clA = attrs[ai];
      else rest.push(attrs[ai]);
    }
    var ordered = [];
    if (idA) ordered.push(idA);
    if (clA) ordered.push(clA);
    for (var ri = 0; ri < rest.length; ri++) ordered.push(rest[ri]);

    var maxAttrs = 5;
    for (var oi = 0; oi < Math.min(ordered.length, maxAttrs); oi++) {
      var a = ordered[oi];
      /* Each attribute: [space][name][=]["value"] */
      row.appendChild(sp("mdt-sp", " "));          /* ← explicit space span */
      row.appendChild(sp("mdt-an", a.name));
      row.appendChild(sp("mdt-eq", "="));
      row.appendChild(sp("mdt-av", '"' + trunc(a.value, 40) + '"'));
    }
    if (ordered.length > maxAttrs) {
      row.appendChild(sp("mdt-sp", " "));
      row.appendChild(sp("mdt-txt", "\u2026"));
    }

    if (isVoid) {
      row.appendChild(sp("mdt-tag", ">"));
    } else if (!hasKids) {
      row.appendChild(sp("mdt-tag", "></"));
      row.appendChild(sp("mdt-tag", tag));
      row.appendChild(sp("mdt-tag", ">"));
    } else {
      row.appendChild(sp("mdt-tag", ">"));
    }

    /* ⋮ mini menu button — shown on hover / always on touch */
    var menuBtn = el("button", "mdt-dom-menubtn");
    menuBtn.textContent = "⋮";
    menuBtn.title = "Actions…";
    menuBtn.addEventListener("click", function(e) {
      e.stopPropagation();
      /* Position the menu near the button */
      var r = menuBtn.getBoundingClientRect();
      showDomContextMenu(node, r.left, r.bottom + 2);
    });
    row.appendChild(menuBtn);

    /* Right-click context menu for DOM editing */
    row.addEventListener("contextmenu", function(e) {
      e.preventDefault(); e.stopPropagation();
      showDomContextMenu(node, e.clientX, e.clientY);
    });
    row.addEventListener("click", function(e) { e.stopPropagation(); selectDomNode(node); });
    container.appendChild(row);

    if (!hasKids) return;

    /* Children wrapper — lazy */
    const cw = el("div");
    cw._loaded = false;
    let expand = isSel || isAncestorOf(node, hlNode) || (userExpanded.get(node) ?? depth < 3);
    function populate() {
      if (cw._loaded) return;
      cw._loaded = true;
      const batchSize = 120;
      let next = 0;
      const reveal = hlNode && kids.findIndex(child => child === hlNode || isAncestorOf(child, hlNode));
      // Make a very wide sibling list navigable without building thousands of rows
      // before the first tap. A targeted reveal still renders the selected branch.
      const picked = typeof reveal === "number" && reveal >= batchSize ? reveal : -1;
      let more;
      function appendBatch() {
        more?.remove();
        const fragment = document.createDocumentFragment();
        const count = Math.min(kids.length, next + batchSize);
        for (; next < count; next++) {
          if (next === picked && cw._picked) continue;
          buildDomNode(kids[next], depth + 1, hlNode, fragment);
        }
        if (cw._picked && next <= picked) cw.insertBefore(fragment, cw._picked);
        else cw.append(fragment);
        if (next < kids.length) {
          more = el("button", "mdt-chip mdt-dom-more");
          more.textContent = "Show next " + Math.min(batchSize, kids.length - next) + " of " + (kids.length - next) + " children";
          more.addEventListener("click", appendBatch);
          if (cw._picked && next <= picked) cw.insertBefore(more, cw._picked);
          else cw.append(more);
        }
      }
      appendBatch();
      if (picked !== -1) {
        cw._picked = el("div");
        buildDomNode(kids[picked], depth + 1, hlNode, cw._picked);
        cw.append(cw._picked);
      }
    }

    const closeRow = el("div", "mdt-dclose");
    closeRow.style.paddingLeft = indentPx(depth) + "px";
    const closeSpacer = el("span", "mdt-dtog");
    closeSpacer.style.visibility = "hidden";
    closeRow.append(closeSpacer, sp("mdt-tag", "</"), sp("mdt-tag", tag), sp("mdt-tag", ">"));
    function setExpanded(reveal) {
      if (reveal) populate();
      cw.style.display = closeRow.style.display = reveal ? "" : "none";
      tog.textContent = reveal ? "▼" : "▶";
      tog.setAttribute("aria-expanded", String(reveal));
    }
    setExpanded(expand);
    tog.addEventListener("click", event => {
      event.stopPropagation();
      expand = !expand;
      userExpanded.set(node, expand);
      setExpanded(expand);
    });

    container.appendChild(cw);
    container.appendChild(closeRow);
  }

  function isAncestorOf(anc, node) {
    if (!anc || !node) return false;
    var c = node.parentElement;
    while (c) { if (c === anc) return true; c = c.parentElement; }
    return false;
  }

  /* ══ selectDomNode ══ */
 function selectDomNode(node) {
  if (!node) return;
  domTree.querySelectorAll(".mdt-drow2.sel").forEach(function(r){ r.classList.remove("sel"); });
  ST.domSel = node;
  glowRuntime.context.select("element", node);
  updateSel();
  var row = domNodeMap.get(node);
  if (row) row.classList.add("sel");
  domSide.classList.add("on");
  requestAnimationFrame(() => {
    if (!row?.isConnected || ST.domSel !== node) return;
    const bounds = domTree.getBoundingClientRect();
    const selected = row.getBoundingClientRect();
    if (selected.top < bounds.top) domTree.scrollTop += selected.top - bounds.top;
    else if (selected.bottom > bounds.bottom) domTree.scrollTop += selected.bottom - bounds.bottom;
  });
  updateBreadcrumb(node);
  if (_pluginListeners.has("elementSelected") || Object.keys(pluginState).length) pluginsEmit("elementSelected", node);
  if (activeStyleTab === "computed") {
    showComputedPanel(node);
  } else if (activeStyleTab === "listeners") {
    showListenersPanel(node);
  } else if (activeStyleTab === "diagnostics") {
    renderDomDiagnostics(node);
  } else if (activeStyleTab === "layout") {
    showLayoutPanel(node);
  } else {
    showStylesPanel(node, sfInput.value || "");
  }
}
  /* ══ Breadcrumb ══ */
  function updateBreadcrumb(node) {
    domBreadcrumb.textContent = "";
    var chain = [];
    var c = node;
    while (c && c.nodeType === Node.ELEMENT_NODE) { chain.unshift(c); c = c.parentElement; }
    chain.forEach(function(n, i) {
      if (i > 0) { var s = el("span","mdt-bc-sep"); s.textContent = " \u203a "; domBreadcrumb.appendChild(s); }
      var item = el("span","mdt-bc-item" + (n === node ? " active" : ""));
      item.appendChild(sp("mdt-bc-tag", n.tagName.toLowerCase()));
      if (n.id) item.appendChild(sp("mdt-bc-id", "#" + n.id));
      if (n.className && typeof n.className === "string" && n.className.trim()) {
        n.className.trim().split(/\s+/).slice(0, 3).forEach(function(cls) {
          if (cls) item.appendChild(sp("mdt-bc-cls", "." + cls));
        });
      }
      item.addEventListener("click", function() { selectDomNode(n); });
      domBreadcrumb.appendChild(item);
    });
    domBreadcrumb.scrollLeft = domBreadcrumb.scrollWidth;
  }

  /* ═══════════════════════════════════════════════════════════════
     STYLES SIDEBAR — FULL LIVE EDITING (computed + inline + copy/delete/add)
  ══════════════════════════════════════════════════════════════════ */

  /* Copy to clipboard helper */
  async function copyText(text) {
    function legacyCopy() {
      const previous = SHADOW.activeElement;
      const field = el("textarea");
      field.value = String(text);
      field.readOnly = true;
      field.style.cssText = "position:fixed;opacity:0;inset:0 auto auto 0;pointer-events:none;font-size:16px";
      SHADOW.appendChild(field);
      try {
        field.focus({ preventScroll: true });
        field.setSelectionRange(0, field.value.length);
        return document.execCommand("copy");
      } catch { return false; }
      finally { field.remove(); previous?.focus({ preventScroll: true }); }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text));
        toast("Copied to clipboard");
        return true;
      }
    } catch { /* A denied clipboard API may still allow selection-based copy. */ }
    if (legacyCopy()) { toast("Copied to clipboard"); return true; }
    toast("Safari blocked copying. Select and copy the text manually.");
    return false;
  }

  /* ── showStylesPanel: inline style + the real matched CSS rules ── */
  function refreshStyles() { if (ST.domSel) showStylesPanel(ST.domSel, sfInput.value || ""); }

  const INHERITED = /^(--.*|color|font|font-.*|line-height|letter-spacing|word-spacing|text-align|text-align-last|text-indent|text-transform|text-shadow|white-space|visibility|cursor|direction|list-style.*|quotes|color-scheme|caret-color|tab-size|word-break|overflow-wrap|hyphens|-webkit-text-fill-color|text-rendering|writing-mode|orphans|widows|border-collapse|border-spacing|empty-cells|caption-side|pointer-events|accent-color)$/;

  function splitTopLevel(str, sepChar) {
    const out = []; let depth = 0, q = null, cur = "";
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (q) { cur += c; if (c === "\\") { cur += str[++i] || ""; continue; } if (c === q) q = null; continue; }
      if (c === "\"" || c === "'") { q = c; cur += c; continue; }
      if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      if (c === sepChar && depth === 0) { out.push(cur); cur = ""; continue; }
      cur += c;
    }
    if (cur.trim()) out.push(cur);
    return out;
  }
  function parseDecls(style) {
    // cssText keeps shorthands (margin: 4px) instead of the expanded longhands
    const decls = [];
    let text = "";
    try { text = style.cssText || ""; } catch (e) {}
    splitTopLevel(text, ";").forEach(function (d) {
      const i = d.indexOf(":"); if (i < 0) return;
      const prop = d.slice(0, i).trim(); let val = d.slice(i + 1).trim();
      if (!prop) return;
      let important = false;
      if (/!\s*important\s*$/i.test(val)) { important = true; val = val.replace(/\s*!\s*important\s*$/i, ""); }
      decls.push({ prop: prop.startsWith("--") ? prop : prop.toLowerCase(), val: val, important: important });
    });
    return decls;
  }
  function specificity(selector) {
    const parts = { ids: 0, classes: 0, types: 0 };
    const tokens = /\\(?:[\da-fA-F]{1,6}\s?|.)|#[\w-]+|\.[\w-]+|\[(?:[^"'\]]|"[^"]*"|'[^']*')*\]|::?[\w-]+|[\w-]+/g;
    let lastIndex = 0;
    let token;
    while ((token = tokens.exec(selector))) {
      const value = token[0];
      const start = token.index;
      const delimited = !start || /[\s>+~]/.test(selector.slice(lastIndex, start));
      lastIndex = tokens.lastIndex;
      if (value.startsWith("#")) parts.ids++;
      else if (/^[.[]/.test(value)) parts.classes++;
      else if (/^::|^:(before|after|first-line|first-letter)$/.test(value)) parts.types++;
      else if (value.startsWith(":")) {
        if (selector[lastIndex] !== "(") { parts.classes++; continue; }
        let level = 1, end = lastIndex + 1, quote = "";
        for (; end < selector.length && level; end++) {
          const char = selector[end];
          if (char === "\\") { end++; continue; }
          if (quote) { if (char === quote) quote = ""; continue; }
          if (char === '"' || char === "'") quote = char;
          else if (char === "(") level++;
          else if (char === ")") level--;
        }
        const inside = selector.slice(lastIndex + 1, end - 1);
        const nth = /^:nth-(?:last-)?child$/i.test(value);
        if (nth || !/^:(is|not|has|matches|where)$/i.test(value)) parts.classes++;
        if (/^:(is|not|has|matches)$/i.test(value) || nth && /\s+of\s+/i.test(inside)) {
          const alternatives = nth ? inside.split(/\s+of\s+/i).slice(1).join(" of ") : inside;
          const weight = Math.max(0, ...splitTopLevel(alternatives, ",").map(specificity));
          parts.ids += Math.floor(weight / 1000000);
          parts.classes += Math.floor(weight / 1000) % 1000;
          parts.types += weight % 1000;
        }
        tokens.lastIndex = lastIndex = end;
      } else if (delimited && /^[a-zA-Z][\w-]*$/.test(value)) parts.types++;
    }
    return parts.ids * 1000000 + parts.classes * 1000 + parts.types;
  }
  function sheetLabel(href, ownerNode) {
    if (href) { const f = href.split(/[?#]/)[0].split("/").pop(); return f || href; }
    if (ownerNode && ownerNode.id === "mobidevtools-inspector-stylesheet") return "inspector-stylesheet";
    return "<style>";
  }
  function collectMatched(node, simulateHover = false) {
    const out = [], blocked = [], simulated = [];
    const imports = new Set();
    let order = 0;
    function walk(rules, href, owner, inMedia, context = "") {
      if (!rules) return;
      for (let i = 0; i < rules.length; i++) {
        const r = rules[i]; order++;
        let type = 0; try { type = r.type; } catch (e) {}
        if (type === 4) { let ok = false; try { ok = window.matchMedia(r.media.mediaText).matches; } catch (e) {} if (ok) walk(r.cssRules, href, owner, r.media.mediaText, context); continue; }
        if (type === 12) { let ok = true; try { ok = CSS.supports(r.conditionText); } catch (e) {} if (ok) walk(r.cssRules, href, owner, inMedia, context); continue; }
        if (type === 3) {
          try {
            const imported = r.styleSheet;
            if (!imported || imports.has(imported) || r.media?.mediaText && !matchMedia(r.media.mediaText).matches ||
                r.supportsText && !CSS.supports(r.supportsText)) continue;
            imports.add(imported);
            walk(imported.cssRules, imported.href || href, imported.ownerNode || owner, inMedia,
              r.layerName != null ? "@layer " + r.layerName : context);
          } catch { if (r.href) blocked.push(r.href); }
          continue;
        }
        if (type === 1) {
          let selText = ""; try { selText = r.selectorText; } catch (e) {}
          if (!selText) continue;
          let best = -1;
          splitTopLevel(selText, ",").forEach(function (p) { p = p.trim(); try { if (node.matches(p)) best = Math.max(best, specificity(p)); } catch (e) {} });
          if (simulateHover && best < 0) {
            // Only a terminal simple :hover can be previewed without changing page state.
            const possible = splitTopLevel(selText, ",").filter(selector => {
              const simple = /^([#.*\w-]*):hover$/.exec(selector.trim());
              try { return simple && node.matches(simple[1] || "*"); } catch { return false; }
            });
            if (possible.length && simulated.length < 40) simulated.push({ selector: possible.join(", "), rule: r });
          }
          if (best >= 0) out.push({ rule: r, selector: selText, spec: best, order: order, href: href, owner: owner, media: inMedia || "", context });
          continue;
        }
        let kids = null; try { kids = r.cssRules; } catch (e) {}
        if (kids && !/^@(?:keyframes|starting-style)/i.test(r.cssText)) {
          const grouping = String(r.cssText).slice(0, String(r.cssText).indexOf("{")).trim();
          walk(kids, href, owner, inMedia, grouping || context);
        }
      }
    }
    const sheets = [];
    try {
      const root = node.getRootNode();
      sheets.push(...(root.styleSheets || []), ...(root.adoptedStyleSheets || []));
    } catch {}
    sheets.forEach(function (sh) {
      try { if (sh.disabled) return; } catch (e) {}
      let ok = true;
      try { if (sh.media && sh.media.mediaText) ok = window.matchMedia(sh.media.mediaText).matches; } catch (e) {}
      if (!ok) return;
      let rules = null;
      try { rules = sh.cssRules; } catch (e) { blocked.push(sh.href || "(stylesheet)"); return; }
      walk(rules, sh.href || "", sh.ownerNode, "");
    });
    out.sort(function (a, b) { return b.spec - a.spec || b.order - a.order; });
    return { rules: out, blocked, simulated, uncertain: blocked.length > 0 || out.some(match => match.context) };
  }
  /* Which declaration wins for each property (to strike-through the losers) */
  function computeWinners(blocks) {
    const win = Object.create(null);
    const order = [];
    blocks.forEach(function (b, bi) { b.decls.forEach(function (d, di) {
      if (!d.disabled) order.push({ b: bi, d: di, decl: d, inline: b.inline });
    }); });
    const rank = function (o) { return o.decl.important ? (o.inline ? 0 : 1) : (o.inline ? 2 : 3); };
    order.slice().sort(function (x, y) { return rank(x) - rank(y) || x.b - y.b; }).forEach(function (o) {
      if (!(o.decl.prop in win)) win[o.decl.prop] = o.b + ":" + o.d;
    });
    return win;
  }
  function uniqueSelector(n) {
    if (n.id) return "#" + CSS.escape(n.id);
    let s = n.localName;
    const cls = (n.getAttribute("class") || "").trim().split(/\s+/).filter(function (c) { return /^[A-Za-z_-][\w-]*$/.test(c); });
    if (cls.length) s += "." + cls.slice(0, 3).join(".");
    return s;
  }
  function addNewRule(node) {
    let st = document.getElementById("mobidevtools-inspector-stylesheet");
    if (!st) { st = document.createElement("style"); st.id = "mobidevtools-inspector-stylesheet"; (document.head || document.documentElement).appendChild(st); }
    try { st.sheet.insertRule(uniqueSelector(node) + " {}", st.sheet.cssRules.length); } catch (e) { logMsg("error", "Could not add rule: " + e.message); }
    refreshStyles();
  }

  const disabledDeclarations = new WeakMap();
  function styleDeclarations(style) {
    const live = parseDecls(style);
    const disabled = disabledDeclarations.get(style);
    if (!disabled) return live;
    for (const item of live) disabled.delete(item.prop);
    return live.concat([...disabled.values()]);
  }

  function showStylesPanel(node, filter) {
    stylesBody.textContent = "";
    if (!node || !node.tagName) return;
    const f = (filter || "").toLowerCase().trim();
    const previewHover = sfHov.classList.contains("on");
    const matched = collectMatched(node, previewHover);
    const blocks = [{ inline: true, decls: styleDeclarations(node.style) }];
    matched.rules.forEach(function (m) { blocks.push({ inline: false, m: m, decls: styleDeclarations(m.rule.style) }); });
    const winners = computeWinners(blocks);
    const visibleDecl = function (d) { return !f || d.prop.indexOf(f) >= 0 || d.val.toLowerCase().indexOf(f) >= 0; };

    blocks.forEach(function (b, bi) {
      const rules = b.decls.map(function (d, di) {
        return { ...d, overridden: !d.disabled && !matched.uncertain && winners[d.prop] !== bi + ":" + di };
      }).filter(visibleDecl);
      if (!b.inline && f && !rules.length && b.m.selector.toLowerCase().indexOf(f) < 0) return;
      if (b.inline) {
        stylesBody.appendChild(buildStyleBlock("element.style", null, rules, node, { editable: true, deletable: true, addable: true, copyable: true, emptyMsg: "" }));
      } else {
        const blk = buildStyleBlock(b.m.selector, b.m.href, rules, b.m.rule, { editable: true, deletable: true, addable: true, copyable: true, emptyMsg: "" });
        const src = sp("mdt-style-src", sheetLabel(b.m.href, b.m.owner) + (b.m.media ? "  @media " + b.m.media : "") + (b.m.context ? "  " + b.m.context : ""));
        src.title = (b.m.href || "inline <style>") + (b.m.media ? "\n@media " + b.m.media : "");
        if (b.m.href) { src.classList.add("link"); src.addEventListener("click", function (e) { e.stopPropagation(); openSourceAt(b.m.href, 0, b.m.selector); }); }
        blk.insertBefore(src, blk.firstChild);
        stylesBody.appendChild(blk);
      }
    });

    if (matched.uncertain) stylesBody.appendChild(sp("mdt-net-note",
      "Some cascade conditions or stylesheets are unavailable. Computed shows the resolved values."));
    /* Inherited from ancestors (only inherited properties) */
    let anc = node.parentElement, depth = 0;
    while (anc && depth < 8) {
      const am = collectMatched(anc);
      const ablocks = [{ inline: true, decls: styleDeclarations(anc.style).filter(function (d) { return INHERITED.test(d.prop); }) }];
      am.rules.forEach(function (m) { ablocks.push({ inline: false, m: m, decls: styleDeclarations(m.rule.style).filter(function (d) { return INHERITED.test(d.prop); }) }); });
      const shown = ablocks.filter(function (b) { return b.decls.some(visibleDecl); });
      if (shown.length) {
        const h = el("div", "mdt-style-inh");
        h.appendChild(tx("Inherited from "));
        const link = sp("mdt-style-inh-sel", uniqueSelector(anc));
        const target = anc;
        link.addEventListener("click", function () { selectDomNode(target); renderDom(document.documentElement, target); });
        h.appendChild(link);
        stylesBody.appendChild(h);
        shown.forEach(function (b) {
        const rules = b.decls.filter(visibleDecl);
          const blk = buildStyleBlock(b.inline ? "style attribute" : b.m.selector, null, rules, b.inline ? anc : b.m.rule, { editable: true, deletable: true, addable: false, copyable: true });
          if (!b.inline) blk.insertBefore(sp("mdt-style-src", sheetLabel(b.m.href, b.m.owner)), blk.firstChild);
          blk.classList.add("inherited");
          stylesBody.appendChild(blk);
        });
      }
      anc = anc.parentElement; depth++;
    }

    if (matched.blocked.length) {
      const n = el("div", "mdt-style-note");
      n.textContent = matched.blocked.length + " stylesheet(s) could not be read (cross-origin without CORS): " + matched.blocked.slice(0, 3).map(function (h) { return sheetLabel(h); }).join(", ");
      stylesBody.appendChild(n);
    }
    if (previewHover) {
      stylesBody.append(sp("mdt-net-note", "Hover preview shows simple matching rules. Browser hover state and computed values remain live."));
      for (const { selector, rule } of matched.simulated) {
        const declarations = parseDecls(rule.style).filter(visibleDecl);
        if (!f || declarations.length) stylesBody.append(buildStyleBlock(selector, null, declarations, rule, { copyable: true }));
      }
      if (!matched.simulated.length) stylesBody.append(sp("mdt-net-note", "No additional simple :hover rules matched."));
    }
    /* id / class / tag editor */
    stylesBody.appendChild(makeInfoBlock(node));
  }
/* ════════════════════════════════════════════════════════
   LAYOUT PANEL — box model + CSS Grid / Flexbox overlays
══════════════════════════════════════════════════════════ */
const gridOv = el("div"); gridOv.id = "mdt-grid-ov"; SHADOW.appendChild(gridOv);
const layoutOverlays = new Set();
function suspendLayoutOverlays() {
  clearInterval(_ovTimer);
  _ovTimer = null;
  gridOv.style.display = "none";
}
function resumeLayoutOverlays() { if (layoutOverlays.size) drawLayoutOverlays(); }
let _ovTimer = null;
function trackList(v) {
  return String(v || "").split(/\s+/).filter(function (t) { return /^-?[\d.]+px$/.test(t); }).map(parseFloat);
}
function drawLayoutOverlays() {
  if (!visible || document.hidden) return;
  gridOv.textContent = "";
  layoutOverlays.forEach(function (n) {
    if (!n.isConnected) { layoutOverlays.delete(n); return; }
    let cs, r;
    try { cs = getComputedStyle(n); r = n.getBoundingClientRect(); } catch (e) { return; }
    const isGrid = /grid/.test(cs.display), isFlex = /flex/.test(cs.display);
    const box = el("div", "mdt-ov-box " + (isGrid ? "grid" : "flex"));
    box.style.left = r.left + "px"; box.style.top = r.top + "px"; box.style.width = r.width + "px"; box.style.height = r.height + "px";
    gridOv.appendChild(box);
    const tag = el("div", "mdt-ov-tag"); tag.textContent = uniqueSelector(n) + (isGrid ? "  grid" : "  flex");
    tag.style.left = r.left + "px"; tag.style.top = Math.max(0, r.top - 16) + "px";
    gridOv.appendChild(tag);
    const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    const x0 = r.left + bl + pl, y0 = r.top + bt + pt;
    if (isGrid) {
      const cols = trackList(cs.gridTemplateColumns), rows = trackList(cs.gridTemplateRows);
      const cg = parseFloat(cs.columnGap) || 0, rg = parseFloat(cs.rowGap) || 0;
      const gw = cols.reduce(function (a, b) { return a + b; }, 0) + cg * Math.max(0, cols.length - 1);
      const gh = rows.reduce(function (a, b) { return a + b; }, 0) + rg * Math.max(0, rows.length - 1);
      let x = x0;
      cols.forEach(function (w, i) {
        line("v", x, y0, gh, i + 1);
        if (i < cols.length - 1 && cg) gap(x + w, y0, cg, gh);
        x += w + (i < cols.length - 1 ? cg : 0);
      });
      if (cols.length) line("v", x, y0, gh, cols.length + 1);
      let y = y0;
      rows.forEach(function (h, i) {
        line("h", x0, y, gw, i + 1);
        if (i < rows.length - 1 && rg) gap(x0, y + h, gw, rg);
        y += h + (i < rows.length - 1 ? rg : 0);
      });
      if (rows.length) line("h", x0, y, gw, rows.length + 1);
    } else if (isFlex) {
      Array.from(n.children).slice(0, 200).forEach(function (c) {
        let cr; try { cr = c.getBoundingClientRect(); } catch (e) { return; }
        const it = el("div", "mdt-ov-item");
        it.style.left = cr.left + "px"; it.style.top = cr.top + "px"; it.style.width = cr.width + "px"; it.style.height = cr.height + "px";
        gridOv.appendChild(it);
      });
    }
  });
  function line(dir, x, y, len, num) {
    const l = el("div", "mdt-ov-line " + dir);
    if (dir === "v") { l.style.left = x + "px"; l.style.top = y + "px"; l.style.height = len + "px"; }
    else { l.style.left = x + "px"; l.style.top = y + "px"; l.style.width = len + "px"; }
    gridOv.appendChild(l);
    const b = el("div", "mdt-ov-num"); b.textContent = num;
    b.style.left = (dir === "v" ? x - 6 : x - 16) + "px"; b.style.top = (dir === "v" ? y - 14 : y - 6) + "px";
    gridOv.appendChild(b);
  }
  function gap(x, y, w, h) {
    const g = el("div", "mdt-ov-gap");
    g.style.left = x + "px"; g.style.top = y + "px"; g.style.width = w + "px"; g.style.height = h + "px";
    gridOv.appendChild(g);
  }
  gridOv.style.display = layoutOverlays.size ? "block" : "none";
  if (layoutOverlays.size && !_ovTimer) _ovTimer = setInterval(drawLayoutOverlays, 700);
  if (!layoutOverlays.size && _ovTimer) { clearInterval(_ovTimer); _ovTimer = null; }
}
window.addEventListener("scroll", function () { if (layoutOverlays.size) requestAnimationFrame(drawLayoutOverlays); }, { passive: true, capture: true });
window.addEventListener("resize", function () { if (layoutOverlays.size) requestAnimationFrame(drawLayoutOverlays); });
function toggleOverlay(n, on) {
  if (on) layoutOverlays.add(n); else layoutOverlays.delete(n);
  drawLayoutOverlays();
}

function showLayoutPanel(node) {
  stylesBody.textContent = "";
  if (!node || !node.tagName) return;
  let cs = null, rect = null;
  try { cs = getComputedStyle(node); rect = node.getBoundingClientRect(); } catch (e) {}
  if (cs && rect) stylesBody.appendChild(buildBoxModelDiagram(node, cs, rect));
  const disp = cs ? cs.display : "";
  const sec = el("div", "mdt-layout-sec");
  const h = el("div", "mdt-dsec"); h.textContent = /grid/.test(disp) ? "Grid container" : /flex/.test(disp) ? "Flex container" : "Layout"; sec.appendChild(h);
  const props = /grid/.test(disp)
    ? ["display", "grid-template-columns", "grid-template-rows", "grid-auto-flow", "column-gap", "row-gap", "justify-items", "align-items", "justify-content", "align-content"]
    : /flex/.test(disp)
      ? ["display", "flex-direction", "flex-wrap", "justify-content", "align-items", "align-content", "column-gap", "row-gap"]
      : ["display", "position", "box-sizing", "float", "overflow", "z-index"];
  props.forEach(function (p) {
    const r = el("div", "mdt-drow");
    r.appendChild(sp("mdt-dk", p));
    r.appendChild(sp("mdt-dv", cs ? cs.getPropertyValue(p) : ""));
    sec.appendChild(r);
  });
  if (/grid|flex/.test(disp)) {
    const lbl = el("label", "mdt-con-ck");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = layoutOverlays.has(node);
    cb.addEventListener("change", function () { toggleOverlay(node, cb.checked); });
    lbl.appendChild(cb); lbl.appendChild(tx(" Show overlay on the page"));
    sec.appendChild(lbl);
  }
  // parent flex/grid context (flex item / grid item)
  const par = node.parentElement;
  if (par) {
    let pcs = null; try { pcs = getComputedStyle(par); } catch (e) {}
    if (pcs && /flex|grid/.test(pcs.display)) {
      const ih = el("div", "mdt-dsec"); ih.textContent = (/grid/.test(pcs.display) ? "Grid" : "Flex") + " item"; sec.appendChild(ih);
      (/grid/.test(pcs.display) ? ["grid-column", "grid-row", "grid-area", "justify-self", "align-self", "order"] : ["flex", "flex-grow", "flex-shrink", "flex-basis", "align-self", "order"]).forEach(function (p) {
        const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk", p)); r.appendChild(sp("mdt-dv", cs.getPropertyValue(p))); sec.appendChild(r);
      });
    }
  }
  stylesBody.appendChild(sec);

  // all grid / flex containers of the page, like Chrome's Layout pane
  const listSec = el("div", "mdt-layout-sec");
  const lh = el("div", "mdt-dsec"); lh.textContent = "Grid & flex containers on this page"; listSec.appendChild(lh);
  const found = { grid: [], flex: [] };
  const all = document.body ? document.body.getElementsByTagName("*") : [];
  for (let i = 0; i < all.length && i < 4000; i++) {
    const n = all[i];
    let d = ""; try { d = getComputedStyle(n).display; } catch (e) { continue; }
    if (/grid/.test(d)) found.grid.push(n); else if (/flex/.test(d)) found.flex.push(n);
  }
  [["grid", "Grid"], ["flex", "Flex"]].forEach(function (k) {
    const list = found[k[0]];
    const sub = el("div", "mdt-layout-sub"); sub.textContent = k[1] + " (" + list.length + ")"; listSec.appendChild(sub);
    list.slice(0, 60).forEach(function (n) {
      const lbl = el("label", "mdt-con-ck mdt-layout-item");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = layoutOverlays.has(n);
      cb.addEventListener("change", function () { toggleOverlay(n, cb.checked); });
      const name = sp("mdt-layout-sel", uniqueSelector(n));
      name.addEventListener("mouseenter", function () { highlightNode(n); });
      name.addEventListener("mouseleave", function () { highlightNode(null); });
      name.addEventListener("click", function (e) { e.preventDefault(); selectDomNode(n); renderDom(document.documentElement, n); });
      lbl.appendChild(cb); lbl.appendChild(name);
      listSec.appendChild(lbl);
    });
    if (list.length > 60) listSec.appendChild(el("div", "mdt-style-note")).textContent = "… " + (list.length - 60) + " more";
  });
  stylesBody.appendChild(listSec);
}

/* ════════════════════════════════════════════════════════
   COMPUTED PANEL — Box model diagram + computed properties
   Mirrors the "Computed" pane of Chrome DevTools
══════════════════════════════════════════════════════════ */
function showComputedPanel(node) {
  computedBody.textContent = "";
  if (!node || !node.tagName) {
    var hint = el("div");
    hint.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
    hint.textContent = "Select an element to see its computed styles";
    computedBody.appendChild(hint);
    return;
  }

  var cs;
var rect;
try {
  cs = window.getComputedStyle(node);
  rect = node.getBoundingClientRect();
} catch (e) {
  cs = null; rect = null;
}
if (!cs || !rect) {
  computedBody.textContent = "";
  var msg = el("div");
  msg.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
  msg.textContent = "Cannot compute styles for this node";
  computedBody.appendChild(msg);
  return;
}

  /* ── BOX MODEL DIAGRAM ── */
  computedBody.appendChild(buildBoxModelDiagram(node, cs, rect));

  /* ── FILTER INPUT ── */
  var filterRow = el("div");
  filterRow.style.cssText = "padding:6px 10px;border-bottom:1px solid var(--bdr);background:var(--bg1);";
  var fInp = el("input");
  fInp.placeholder = "Filter";
  fInp.style.cssText = "width:100%;background:var(--bg2);border:1px solid var(--bdr);border-radius:3px;color:var(--wht);padding:3px 8px;font-size:11px;font-family:var(--ui);outline:none;height:22px;-webkit-appearance:none;";
  filterRow.appendChild(fInp);

  /* Checkbox "Show all" */
  var showAllRow = el("label");
  showAllRow.style.cssText = "display:flex;align-items:center;gap:5px;padding:6px 10px;font-size:11px;font-family:var(--ui);color:var(--wht);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  var showAllCb = el("input"); showAllCb.type = "checkbox";
  showAllCb.style.cssText = "accent-color:var(--acc);width:12px;height:12px;cursor:pointer;";
  showAllRow.appendChild(showAllCb);
  showAllRow.appendChild(tx(" Show all"));
  filterRow.appendChild(showAllRow);

  computedBody.appendChild(filterRow);

  /* ── COMPUTED PROPERTIES LIST ── */
  var propsList = el("div");
  propsList.style.cssText = "padding:4px 0;";
  computedBody.appendChild(propsList);

  function rebuild() {
    propsList.textContent = "";
    var filter = fInp.value.toLowerCase().trim();
    var showAll = showAllCb.checked;

    /* Collect every property, in alphabetical order */
    var allProps = [];
    for (var i = 0; i < cs.length; i++) {
      var name = cs[i];
      var val = cs.getPropertyValue(name);
      if (!val) continue;
      /* "Show all" filter — like Chrome, default/uninteresting values are hidden */
      if (!showAll && isDefaultValue(name, val)) continue;
      if (filter && !name.includes(filter) && !val.toLowerCase().includes(filter)) continue;
      allProps.push({ name: name, val: val });
    }
    allProps.sort(function(a, b) { return a.name.localeCompare(b.name); });

    if (!allProps.length) {
      var none = el("div");
      none.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
      none.textContent = filter ? "No properties match filter" : "Toggle 'Show all' to see all properties";
      propsList.appendChild(none);
      return;
    }

    allProps.forEach(function(p) {
      propsList.appendChild(buildComputedRow(node, p.name, p.val, cs));
    });
  }

  fInp.addEventListener("input", rebuild);
  showAllCb.addEventListener("change", rebuild);
  rebuild();
}
/* ════════════════════════════════════════════════════════
   EVENT LISTENERS PANEL
   addEventListener() registrations come from page-hooks.js (with the
   file:line where they were added); "on*" property handlers (onclick,
   onsubmit, …) are read directly from the nodes.
══════════════════════════════════════════════════════════ */
function showListenersPanel(node) {
  listenersBody.textContent = "";
  if (!node || !node.tagName) {
    var hint = el("div");
    hint.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
    hint.textContent = "Select an element to see its listeners";
    listenersBody.appendChild(hint);
    return;
  }

  /* Info header */
  var info = el("div");
  info.style.cssText = "padding:8px 12px;background:rgba(var(--glow-accent-rgb, 86,156,214),.06);border-bottom:1px solid var(--bdr);font-size:10px;font-family:var(--ui);color:var(--dim);line-height:1.5;";
  var tracking = !!(HOOKS && HOOKS.listenerTracking);
  var infoT = el("div"); infoT.style.cssText = "color:var(--wht);font-weight:600;margin-bottom:2px;";
  infoT.textContent = tracking ? "Event listeners (addEventListener + on* handlers)" : "\u2139 Limited inspection";
  info.appendChild(infoT);
  info.appendChild(tx(tracking
    ? (HOOKS.early ? "Listeners of this element, its ancestors, document and window. Tap a location to open it in Sources. Once listeners are recorded registrations and may have already fired."
                   : "Glow lists observed registrations. Reload with Glow open to capture listeners registered earlier in page startup.")
    : "Shows on-property handlers only (page hooks unavailable)."));
  var ancLbl = el("label"); ancLbl.style.cssText = "display:flex;align-items:center;gap:5px;margin-top:5px;color:var(--wht);cursor:pointer;";
  var ancCb = el("input"); ancCb.type = "checkbox"; ancCb.checked = ST.listenersAncestors !== false;
  ancCb.addEventListener("change", function () { ST.listenersAncestors = ancCb.checked; showListenersPanel(node); });
  ancLbl.appendChild(ancCb); ancLbl.appendChild(tx(" Ancestors (incl. document & window)"));
  info.appendChild(ancLbl);
  listenersBody.appendChild(info);

  /* All "on*" event handlers of the node and its ancestors */
  var EVENT_PROPS = [
    "onclick","ondblclick","oncontextmenu","onmousedown","onmouseup","onmousemove","onmouseover","onmouseout","onmouseenter","onmouseleave",
    "onkeydown","onkeyup","onkeypress",
    "onfocus","onblur","onfocusin","onfocusout","onchange","oninput","onsubmit","onreset","onselect",
    "onload","onunload","onerror","onabort","onbeforeunload",
    "ontouchstart","ontouchend","ontouchmove","ontouchcancel",
    "onpointerdown","onpointerup","onpointermove","onpointerover","onpointerout","onpointerenter","onpointerleave","onpointercancel",
    "ondrag","ondragstart","ondragend","ondragenter","ondragover","ondragleave","ondrop",
    "onscroll","onresize","onwheel",
    "onanimationstart","onanimationend","onanimationiteration","ontransitionend",
    "oncopy","oncut","onpaste",
    "onplay","onpause","onended","onvolumechange","onseeked","onseeking","ontimeupdate","onloadeddata"
  ];

  /* Chain: element → ancestors → document → window */
  var chain = [];
  var cur = node;
  while (cur && cur.nodeType === 1) {
    chain.push(cur);
    if (ST.listenersAncestors === false) break;
    cur = cur.parentElement;
    if (chain.length > 40) break;
  }
  if (ST.listenersAncestors !== false) { chain.push(document); chain.push(window); }

  var grouped = Object.create(null);
  function addHit(type, hit) { (grouped[type] = grouped[type] || []).push(hit); }
  /* addEventListener registrations (page-hooks.js) */
  if (tracking) {
    chain.forEach(function (n, depth) {
      var recs = [];
      try { recs = HOOKS.listenersFor(n) || []; } catch (e) {}
      recs.forEach(function (r) {
        addHit(r.type, { node: n, depth: depth, fn: r.listener, kind: "listener", rec: r, capture: r.capture, passive: r.passive, once: r.once, where: r.where });
      });
    });
  }
  /* on* property handlers */
  EVENT_PROPS.forEach(function(prop) {
    chain.forEach(function(n, depth) {
      var f = null;
      try { f = n[prop]; } catch (e) {}
      if (typeof f === "function") addHit(prop.slice(2), { node: n, depth: depth, fn: f, kind: "property", prop: prop });
    });
  });

  var list = el("div");
  list.style.cssText = "padding:4px 0;";

  var keys = Object.keys(grouped).sort();
  if (!keys.length) {
    var none = el("div");
    none.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);font-style:italic;";
    none.textContent = "No visible listener registrations on this element or the selected ancestors";
    list.appendChild(none);
  } else {
    keys.forEach(function(evtName) {
      list.appendChild(buildListenerSection(evtName, grouped[evtName], node));
    });
  }
  listenersBody.appendChild(list);

  /* Section: useful implicit bindings (button type, form action, etc.) */
  if (node.tagName === "FORM" || node.tagName === "BUTTON" || node.tagName === "INPUT" || node.tagName === "A") {
    list.appendChild(buildSemanticBindings(node));
  }
}

function buildListenerSection(evtName, hits, selectedNode) {
  var sec = el("div");
  sec.style.cssText = "border-bottom:1px solid var(--bdr);";

  /* Header espandibile */
  var head = el("div");
  head.style.cssText = "display:flex;align-items:center;gap:6px;padding:5px 10px;cursor:pointer;background:var(--bg1);font-size:11px;font-family:var(--ui);-webkit-tap-highlight-color:transparent;";
  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:9px;width:10px;display:inline-block;text-align:center;transition:transform .15s;transform:rotate(90deg);";
  arr.textContent = "▶";
  head.appendChild(arr);
  var nameSpan = el("span");
  nameSpan.style.cssText = "color:var(--glow-function, #dcdcaa);font-weight:600;flex:1;";
  nameSpan.textContent = evtName;
  head.appendChild(nameSpan);
  var count = el("span");
  count.style.cssText = "color:var(--dim);font-size:10px;";
  count.textContent = hits.length + (hits.length === 1 ? " handler" : " handlers");
  head.appendChild(count);
  sec.appendChild(head);

  /* Body with each handler */
  var body = el("div");
  body.style.cssText = "background:var(--bg);";
  hits.forEach(function(hit) {
    body.appendChild(buildHandlerRow(hit, selectedNode));
  });
  sec.appendChild(body);

  /* Toggle */
  head.addEventListener("click", function() {
    var open = body.style.display !== "none";
    body.style.display = open ? "none" : "";
    arr.style.transform = open ? "rotate(0deg)" : "rotate(90deg)";
  });

  return sec;
}

function buildHandlerRow(hit, selectedNode) {
  var row = el("div");
  row.style.cssText = "padding:5px 10px 5px 26px;border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);";

  /* Line 1: node the handler is attached to + "self" marker */
  var top = el("div");
  top.style.cssText = "display:flex;align-items:baseline;gap:6px;font-family:var(--mono);font-size:10px;margin-bottom:3px;";

  var isEl = hit.node && hit.node.nodeType === 1;
  var label = hit.node === window ? "Window" : hit.node === document ? "#document"
            : "<" + hit.node.tagName.toLowerCase() + (hit.node.id ? "#" + hit.node.id : "") + ">";
  var tagSpan = sp(null, label);
  tagSpan.style.cssText = "color:var(--acc);cursor:pointer;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  tagSpan.title = isEl ? "Click to select this node" : "";
  if (isEl) tagSpan.addEventListener("click", function() {
    switchTab("elements");
    selectDomNode(hit.node);
  });
  top.appendChild(tagSpan);
  var flags = [];
  if (hit.kind === "property") flags.push(hit.prop);
  else { if (hit.capture) flags.push("capture"); if (hit.passive) flags.push("passive"); if (hit.once) flags.push("once"); }
  if (flags.length) { var fl = sp(null, flags.join(" \u00b7 ")); fl.style.cssText = "color:var(--org);font-size:9px;font-family:var(--ui);"; top.appendChild(fl); }

  if (hit.node === selectedNode) {
    var self = sp(null, "self");
    self.style.cssText = "color:var(--grn);font-size:9px;font-family:var(--ui);background:rgba(78,201,176,.15);padding:1px 5px;border-radius:2px;";
    top.appendChild(self);
  } else {
    var ancestor = sp(null, "ancestor +" + hit.depth);
    ancestor.style.cssText = "color:var(--dim);font-size:9px;font-family:var(--ui);";
    top.appendChild(ancestor);
  }
  row.appendChild(top);

  /* Registration site (addEventListener call) */
  if (hit.where) {
    var loc = srcFromStack(hit.where);
    if (loc) {
      var whereEl = el("div"); whereEl.style.cssText = "font-family:var(--mono);font-size:10px;color:var(--acc);cursor:pointer;margin-bottom:3px;text-decoration:underline dotted;";
      whereEl.textContent = "\u21b3 " + loc.label;
      whereEl.title = loc.url + ":" + loc.line;
      whereEl.addEventListener("click", function () { openSourceAt(loc.url, loc.line); });
      row.appendChild(whereEl);
    }
  }

  /* Line 2: handler source (preview) */
  var fnSrc;
  try {
    var fnObj = hit.fn;
    if (fnObj && typeof fnObj === "object" && typeof fnObj.handleEvent === "function") fnObj = fnObj.handleEvent;
    fnSrc = Function.prototype.toString.call(fnObj);
  }
  catch (e) { fnSrc = "[native function]"; }
  /* Tronca se troppo lungo */
  var preview = fnSrc.length > 200 ? fnSrc.slice(0, 200) + "…" : fnSrc;
  var code = el("pre");
  code.style.cssText = "margin:0;padding:5px 8px;background:var(--bg2);border-radius:3px;font-family:var(--mono);font-size:10px;color:var(--wht);white-space:pre-wrap;word-break:break-word;line-height:1.5;max-height:120px;overflow-y:auto;";
  code.textContent = preview;
  row.appendChild(code);

  /* "Remove" button */
  var actions = el("div");
  actions.style.cssText = "display:flex;gap:6px;margin-top:4px;";
  var rmBtn = el("button");
  rmBtn.style.cssText = "background:transparent;border:1px solid var(--bdr);color:var(--red);border-radius:3px;padding:2px 8px;font-size:10px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  rmBtn.textContent = "Remove";
  rmBtn.addEventListener("click", function() {
    /* Find which on* property it is */
    var EVENT_PROPS = ["onclick","ondblclick","oncontextmenu","onmousedown","onmouseup","onmousemove","onmouseover","onmouseout","onmouseenter","onmouseleave","onkeydown","onkeyup","onkeypress","onfocus","onblur","onchange","oninput","onsubmit","onreset","onload","onerror","ontouchstart","ontouchend","ontouchmove","onpointerdown","onpointerup","onpointermove","onscroll","onwheel","oncopy","oncut","onpaste"];
    if (hit.kind === "listener" && HOOKS && HOOKS.removeListener) HOOKS.removeListener(hit.node, hit.rec);
    else EVENT_PROPS.forEach(function(prop) {
      if (hit.node[prop] === hit.fn) hit.node[prop] = null;
    });
    showListenersPanel(selectedNode);
  });
  actions.appendChild(rmBtn);

  /* "Log to console" button */
  var logBtn = el("button");
  logBtn.style.cssText = "background:transparent;border:1px solid var(--bdr);color:var(--acc);border-radius:3px;padding:2px 8px;font-size:10px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  logBtn.textContent = "Log";
  logBtn.addEventListener("click", function() {
    logMsg("info", "Handler on <" + hit.node.tagName.toLowerCase() + ">:\n" + fnSrc);
  });
  actions.appendChild(logBtn);

  row.appendChild(actions);
  return row;
}

/* Useful semantic bindings: form action, button type, anchor href, etc. */
function buildSemanticBindings(node) {
  var sec = el("div");
  sec.style.cssText = "border-top:1px solid var(--bdr);padding:6px 12px;background:var(--bg1);font-size:10px;font-family:var(--ui);";

  var title = el("div");
  title.style.cssText = "color:var(--dim);text-transform:uppercase;letter-spacing:.06em;font-weight:600;margin-bottom:4px;";
  title.textContent = "Semantic bindings";
  sec.appendChild(title);

  var rows = [];
  if (node.tagName === "FORM") {
    if (node.action) rows.push(["action", node.action]);
    if (node.method) rows.push(["method", node.method]);
  }
  if (node.tagName === "BUTTON" || node.tagName === "INPUT") {
    if (node.type) rows.push(["type", node.type]);
    if (node.form) rows.push(["form", "<form" + (node.form.id ? "#" + node.form.id : "") + ">"]);
  }
  if (node.tagName === "A") {
    if (node.href) rows.push(["href", node.href]);
    if (node.target) rows.push(["target", node.target]);
  }
  if (!rows.length) {
    var n = el("div"); n.style.color = "var(--dim)"; n.style.fontStyle = "italic"; n.textContent = "(no implicit bindings)";
    sec.appendChild(n);
  } else {
    rows.forEach(function(pair) {
      var r = el("div");
      r.style.cssText = "display:flex;gap:8px;padding:1px 0;font-family:var(--mono);";
      var k = sp(null, pair[0]); k.style.cssText = "color:var(--org);min-width:60px;";
      var v = sp(null, pair[1]); v.style.cssText = "color:var(--wht);word-break:break-all;flex:1;";
      r.appendChild(k); r.appendChild(v);
      sec.appendChild(r);
    });
  }
  return sec;
}
/* Whether a value is "default/uninteresting" — hidden unless "Show all" is checked */
function isDefaultValue(name, val) {
  if (val === "" || val === "auto" || val === "none" || val === "normal" ||
      val === "0px" || val === "0" || val === "initial" ||
      val === "rgba(0, 0, 0, 0)" || val === "transparent") return true;
  if (/^-/.test(name) && val === "0px") return true;  /* -webkit-* */
  return false;
}

/* One row of the computed list; expands to show the winning rule */
function buildComputedRow(node, name, val, cs) {
  var row = el("div");
  row.style.cssText = "border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);";

  /* Row header: ▶ name: value; */
  var head = el("div");
  head.style.cssText = "display:flex;align-items:baseline;padding:2px 8px;font-size:11px;font-family:var(--mono);cursor:pointer;-webkit-tap-highlight-color:transparent;min-height:" + (IS_MOBILE ? "22px" : "17px") + ";";

  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:8px;width:10px;flex-shrink:0;transition:transform .15s;display:inline-block;text-align:center;";
  arr.textContent = "▶";
  head.appendChild(arr);

  /* Color swatch for color properties */
  var isColor = /color$|^background-color$|^fill$|^stroke$/.test(name);
  if (isColor && val && val !== "rgba(0, 0, 0, 0)") {
    var sw = el("span");
    sw.style.cssText = "display:inline-block;width:9px;height:9px;border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.25);border-radius:1px;margin-right:4px;flex-shrink:0;background:" + val + ";";
    head.appendChild(sw);
  }

  var nameSpan = sp(null, name);
  nameSpan.style.cssText = "color:var(--glow-property, #9cdcfe);flex-shrink:0;";
  head.appendChild(nameSpan);

  head.appendChild(sp(null, ": "));

  var valSpan = sp(null, val);
  valSpan.style.cssText = "color:" + (isColor ? "var(--glow-string, #ce9178)" : "var(--wht)") + ";word-break:break-all;flex:1;";
  head.appendChild(valSpan);

  head.appendChild(sp(null, ";"));

  row.appendChild(head);

  /* Expandable body: CSS cascade trace */
  var body = el("div");
  body.style.cssText = "display:none;padding:2px 0 4px 26px;background:rgba(var(--glow-ink-rgb, 255,255,255),.02);";
  row.appendChild(body);

  var loaded = false;
  head.addEventListener("click", function() {
    var open = body.style.display !== "none";
    if (open) {
      body.style.display = "none";
      arr.style.transform = "rotate(0deg)";
    } else {
      body.style.display = "";
      arr.style.transform = "rotate(90deg)";
      if (!loaded) {
        loaded = true;
        populateCascadeTrace(body, node, name, val);
      }
    }
  });

  return row;
}

/* Where a computed value comes from: the CSS rules that define it */
function populateCascadeTrace(container, node, propName, computedVal) {
  const matched = collectMatched(node);
  const candidates = [{ selector: "element.style", source: "inline", style: node.style, inline: true },
    ...matched.rules.map(match => ({
      selector: match.selector, source: sheetLabel(match.href, match.owner) +
        (match.context ? " " + match.context : ""), style: match.rule.style, inline: false,
    }))].flatMap(item => {
      const value = item.style.getPropertyValue(propName);
      return value ? [{ ...item, value, important: item.style.getPropertyPriority(propName) === "important" }] : [];
    });
  candidates.sort((a, b) => Number(b.important) - Number(a.important) || Number(b.inline) - Number(a.inline));
  if (matched.uncertain) container.appendChild(sp("mdt-net-note", "Some cascade conditions or stylesheets are unavailable."));
  for (const [index, item] of candidates.slice(0, 15).entries()) {
    container.appendChild(buildTraceLine(item.selector, item.source, propName,
      item.value + (item.important ? " !important" : ""), index === 0 && !matched.uncertain));
  }
  if (!candidates.length) container.appendChild(sp("mdt-net-note",
    "No accessible matching declaration. This value can come from inheritance, shorthand, or browser defaults."));
}

function buildTraceLine(selector, source, propName, val, isWinning) {
  var line = el("div");
  line.style.cssText = "display:flex;flex-direction:column;gap:1px;padding:3px 8px;border-left:" + (isWinning ? "2px solid var(--grn)" : "2px solid transparent") + ";margin:1px 0;";

  var top = el("div");
  top.style.cssText = "display:flex;align-items:baseline;gap:6px;font-family:var(--mono);font-size:10px;";
  var sel = sp(null, selector);
  sel.style.cssText = "color:var(--glow-function, #dcdcaa);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  sel.title = selector;
  top.appendChild(sel);

  var src = sp(null, source ? (source.split("/").pop() || "inline") : "inline");
  src.style.cssText = "color:var(--dim);font-size:9px;font-family:var(--ui);flex-shrink:0;";
  top.appendChild(src);
  line.appendChild(top);

  var rule = el("div");
  rule.style.cssText = "padding-left:8px;font-family:var(--mono);font-size:10px;" + (isWinning ? "" : "opacity:.5;text-decoration:line-through;");
  var pn = sp(null, propName); pn.style.color = "var(--glow-property, #9cdcfe)";
  var pv = sp(null, val); pv.style.color = "var(--wht)";
  rule.appendChild(pn); rule.appendChild(tx(": ")); rule.appendChild(pv); rule.appendChild(tx(";"));
  line.appendChild(rule);

  return line;
}

/* ════════════════════════════════════════════════════════
   BOX MODEL DIAGRAM — riquadri concentrici come Chrome
══════════════════════════════════════════════════════════ */
/* ════════════════════════════════════════════════════════
   BOX MODEL DIAGRAM — versione bulletproof
   Garantisce: nessun "NaN", "undefined" o "null" a schermo.
══════════════════════════════════════════════════════════ */

/* The ONLY function that produces a printable value.
   Accepts anything, always returns a clean string. */
function safeBoxValue(raw) {
  /* parseFloat handles "12px" strings and numbers, and returns NaN for anything else */
  var n = parseFloat(raw);
  /* Not a finite number (NaN, Infinity, -Infinity, null, undefined) → "—" */
  if (typeof n !== "number" || !isFinite(n)) return "—";
  /* Zero → "—" like Chrome */
  if (n === 0) return "—";
  /* Numero valido: arrotonda */
  var r = Math.round(n);
  /* Sanity check finale */
  if (!isFinite(r)) return "—";
  return String(r);
}

/* Content-box width/height, computed defensively */
function safeContentSize(rect, b, p) {
  var rw = (rect && typeof rect.width  === "number" && isFinite(rect.width))  ? rect.width  : 0;
  var rh = (rect && typeof rect.height === "number" && isFinite(rect.height)) ? rect.height : 0;
  var bl = parseFloat(b.l)  || 0;
  var br = parseFloat(b.r)  || 0;
  var bt = parseFloat(b.t)  || 0;
  var bb = parseFloat(b.bb) || 0;
  var pl = parseFloat(p.l)  || 0;
  var pr = parseFloat(p.r)  || 0;
  var pt = parseFloat(p.t)  || 0;
  var pb = parseFloat(p.bb) || 0;
  var w = rw - bl - br - pl - pr;
  var h = rh - bt - bb - pt - pb;
  if (!isFinite(w) || w < 0) w = 0;
  if (!isFinite(h) || h < 0) h = 0;
  return { w: Math.round(w), h: Math.round(h) };
}

function buildBoxModelDiagram(node, cs, rect) {
  var wrap = el("div");
  wrap.style.cssText = "padding:10px 10px 8px;background:var(--bg1);border-bottom:1px solid var(--bdr);";

  var title = el("div");
  title.style.cssText = "font-size:9px;font-weight:600;color:var(--dim);font-family:var(--ui);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px;";
  title.textContent = "Box Model";
  wrap.appendChild(title);

  /* Element not rendered: show a placeholder and stop */
  if (!cs || !rect || (rect.width === 0 && rect.height === 0)) {
    var ph = el("div");
    ph.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:10px;font-family:var(--ui);font-style:italic;background:var(--bg2);border-radius:3px;";
    ph.textContent = "Element is not rendered";
    wrap.appendChild(ph);
    return wrap;
  }

  /* The 12 raw values (4 sides × 3 layers) */
  var raw = {
    mt: cs.marginTop,    mr: cs.marginRight,  mb: cs.marginBottom,    ml: cs.marginLeft,
    bt: cs.borderTopWidth, br: cs.borderRightWidth, bb: cs.borderBottomWidth, bl: cs.borderLeftWidth,
    pt: cs.paddingTop,   pr: cs.paddingRight, pb: cs.paddingBottom,   pl: cs.paddingLeft
  };
  /* Calcola content size */
  var size = safeContentSize(
    rect,
    { t: raw.bt, r: raw.br, bb: raw.bb, l: raw.bl },
    { t: raw.pt, r: raw.pr, bb: raw.pb, l: raw.pl }
  );

  /* Diagram container */
  var box = el("div");
  box.style.cssText = "display:flex;justify-content:center;font-family:var(--mono);font-size:10px;line-height:1;";

  /* Costruisci i 3 layer */
  var marginLayer  = makeBoxLayer("margin",  "rgba(247,202,135,.18)", "rgba(247,202,135,.55)", raw.mt, raw.mr, raw.mb, raw.ml);
  var borderLayer  = makeBoxLayer("border",  "rgba(196,196,128,.20)", "rgba(196,196,128,.60)", raw.bt, raw.br, raw.bb, raw.bl);
  var paddingLayer = makeBoxLayer("padding", "rgba(147,196,125,.22)", "rgba(147,196,125,.60)", raw.pt, raw.pr, raw.pb, raw.pl);

  /* Centro: width × height */
  var content = el("div");
  content.style.cssText = "background:rgba(var(--glow-accent-rgb, 86,156,214),.25);border:1px dashed rgba(var(--glow-accent-rgb, 86,156,214),.6);padding:5px 12px;color:var(--wht);font-weight:600;text-align:center;min-width:60px;font-family:var(--mono);font-size:10px;line-height:1.2;";
  /* Final sanity check here too */
  var wText = isFinite(size.w) ? String(size.w) : "0";
  var hText = isFinite(size.h) ? String(size.h) : "0";
  content.textContent = wText + " × " + hText;

  /* Annida */
  paddingLayer.inner.appendChild(content);
  borderLayer.inner.appendChild(paddingLayer.outer);
  marginLayer.inner.appendChild(borderLayer.outer);
  box.appendChild(marginLayer.outer);
  wrap.appendChild(box);

  return wrap;
}

function makeBoxLayer(label, bgColor, borderColor, vT, vR, vB, vL) {
  var outer = el("div");
  outer.style.cssText = "position:relative;background:" + bgColor + ";border:1px solid " + borderColor + ";padding:13px 22px;";

  var lbl = el("div");
  lbl.style.cssText = "position:absolute;top:1px;left:3px;font-size:8px;font-family:var(--ui);font-weight:700;color:" + borderColor + ";text-transform:uppercase;letter-spacing:.04em;pointer-events:none;user-select:none;line-height:1;";
  lbl.textContent = label;
  outer.appendChild(lbl);

  var inner = el("div");
  inner.style.cssText = "position:relative;display:flex;justify-content:center;align-items:center;";
  outer.appendChild(inner);

  function makeValue(rawVal, posCss) {
    var s = el("div");
    s.style.cssText = "position:absolute;font-size:9px;color:var(--wht);font-family:var(--mono);line-height:1;pointer-events:none;" + posCss;
    /* Everything goes through here — output guaranteed clean */
    s.textContent = safeBoxValue(rawVal);
    return s;
  }

  inner.appendChild(makeValue(vT, "top:-10px;left:50%;transform:translateX(-50%);"));
  inner.appendChild(makeValue(vR, "right:-16px;top:50%;transform:translateY(-50%);"));
  inner.appendChild(makeValue(vB, "bottom:-10px;left:50%;transform:translateX(-50%);"));
  inner.appendChild(makeValue(vL, "left:-16px;top:50%;transform:translateY(-50%);"));

  return { outer: outer, inner: inner };
}

function buildLabel(text, color, posCss) {
  var l = el("span");
  l.style.cssText = "position:absolute;font-size:9px;font-family:var(--ui);font-weight:600;color:" + color + ";text-transform:uppercase;letter-spacing:.04em;pointer-events:none;" + posCss;
  l.textContent = text;
  return l;
}

function buildSideValue(val, posCss) {
  var v = el("span");
  v.style.cssText = "position:absolute;font-size:10px;font-family:var(--mono);color:var(--wht);pointer-events:none;" + posCss;
  v.textContent = val === 0 ? "—" : Math.round(val);
  return v;
}
  /* ══════════════════════════════════════════════════════
     buildStyleBlock — the core block builder
  ══════════════════════════════════════════════════════ */
  function buildStyleBlock(selectorText, sourceFile, rules, node, opts) {
    opts = opts || {};
    var wrap = el("div","mdt-style-block");

    /* ── Selector header row ── */
    var selRow = el("div","mdt-style-selector");
    selRow.style.cssText += "display:flex;align-items:baseline;justify-content:space-between;";

    var selLeft = el("span"); selLeft.style.cssText="display:flex;align-items:baseline;gap:0;flex:1;min-width:0;";
    var sname = el("span","mdt-style-selector-name");
    sname.textContent = opts.groupLabel ? "."+opts.groupLabel : selectorText;
    selLeft.appendChild(sname);
    selLeft.appendChild(sp("mdt-style-brace"," {"));
    selRow.appendChild(selLeft);

    /* Copy entire block button */
    var cpBlock = el("button","mdt-style-copy-btn");
    cpBlock.textContent="⎘"; cpBlock.title="Copy all rules";
    cpBlock.addEventListener("click",async function(e){
      e.stopPropagation();
      var txt = (opts.groupLabel||selectorText)+" {\n"+
        rules.filter(r => !r.disabled).map(function(r){return "  "+r.prop+": "+r.val+(r.important ? " !important" : "")+";";}).join("\n")+
        "\n}";
      if (!await copyText(txt)) return;
      cpBlock.textContent="✓"; setTimeout(function(){cpBlock.textContent="⎘";},1200);
    });
    selRow.appendChild(cpBlock);

    /* Add property button (+ icon in selector row) */
    if (opts.addable || opts.isComputed) {
      var addInline = el("button","mdt-style-copy-btn");
      addInline.textContent="+"; addInline.title="Add property";
      addInline.style.color="var(--grn)";
      addInline.addEventListener("click",function(e){
        e.stopPropagation();
        startAddProp(wrap, closeRow, node);
      });
      selRow.appendChild(addInline);
    }

    wrap.appendChild(selRow);

    /* ── Rules ── */
    var rulesWrap = el("div");
    if (!rules.length) {
      var eRow = el("div");
      eRow.style.cssText="padding:0 8px 2px 20px;font-size:11px;color:var(--dim);font-style:italic;font-family:var(--mono);";
      eRow.textContent = opts.emptyMsg || "No properties";
      rulesWrap.appendChild(eRow);
    } else {
      rules.forEach(function(rule) {
        rulesWrap.appendChild(buildRuleRow(rule.prop, rule.val, node, { ...opts, ...rule }));
      });
    }
    wrap.appendChild(rulesWrap);

    /* Add-property row (shown after clicking +) */
    if (opts.addable) {
      var addRow = el("div","mdt-style-addprop");
      addRow.textContent = "+ property";
      addRow.addEventListener("click",function(){ startAddProp(wrap, closeRow, node); });
      wrap.appendChild(addRow);
    }

    var closeRow = el("div","mdt-style-closebrace"); closeRow.textContent="}";
    wrap.appendChild(closeRow);
    return wrap;
  }

  /* ══════════════════════════════════════════════════════
     buildRuleRow — one "property: value;" line
     Features: checkbox, color swatch, edit prop, edit val,
               copy, delete, all touch-friendly
  ══════════════════════════════════════════════════════ */
  function splitImportant(v) {
    var m = /^(.*?)\s*!\s*important\s*$/i.exec(v);
    return m ? { val: m[1], prio: "important" } : { val: v, prio: "" };
  }
  function buildRuleRow(prop, val, node, opts) {
    var row = el("div","mdt-style-rule" + (opts.overridden || opts.disabled ? " overridden" : ""));
    row.style.cssText += "position:relative;";
    if (opts.overridden) row.title = "Overridden by a declaration with higher priority";

    /* ── Checkbox (toggle on/off as inline override) ── */
    var cb = el("input"); cb.type="checkbox"; cb.checked=!opts.disabled; cb.className="mdt-style-cb";
    cb.title = "Toggle property";
    cb.setAttribute("aria-label", "Toggle " + prop);
    cb.addEventListener("change",function() {
      try {
        if (cb.checked) {
          node.style.setProperty(prop, val, opts.important ? "important" : "");
          disabledDeclarations.get(node.style)?.delete(prop);
        } else {
          const disabled = disabledDeclarations.get(node.style) || new Map();
          node.style.removeProperty(prop);
          disabled.set(prop, { prop, val, important: opts.important, disabled: true });
          disabledDeclarations.set(node.style, disabled);
        }
      } catch (error) { toast("Could not change " + prop + ": " + error.message); }
      refreshStyles();
    });
    row.appendChild(cb);

    /* ── Color swatch ── */
    var isColorProp = /^color$|background(-color)?$|border-color|outline-color|fill$|stroke$/.test(prop);
    if (isColorProp && val) {
      var sw = el("span","mdt-cb");
      try { sw.style.background = val; } catch(ex){}
      sw.title = "Color: "+val;
      row.appendChild(sw);
    }

    /* ── Property name (click to edit) ── */
    var propSpan = sp("mdt-style-prop", prop);
    propSpan.title = "Click to edit property name";
    propSpan.style.cursor = "text";
    propSpan.addEventListener("click",function(e){
      e.stopPropagation();
      startEditPropName(propSpan, prop, val, node, row, opts);
    });
    row.appendChild(propSpan);

    row.appendChild(sp("mdt-style-colon",": "));

    /* ── Value (click to edit) ── */
    var valSpan = sp("mdt-style-val", val);
    if (isColorProp) valSpan.classList.add("color-val");
    valSpan.title = "Click to edit value  |  ↑↓ nudge numbers  |  Shift for ×10";
    valSpan.style.cursor = "text";
    valSpan.addEventListener("click",function(e){
      e.stopPropagation();
      startEditPropVal(valSpan, prop, val, node, row, opts);
    });
    row.appendChild(valSpan);

    if (opts.important) row.appendChild(sp("mdt-style-imp"," !important"));
    var semiSpan = sp("mdt-style-semi",";"); row.appendChild(semiSpan);

    /* ── Action buttons (appear on hover, always visible on mobile) ── */
    var actions = el("div","mdt-style-actions");

    /* Copy button */
    var cpBtn = el("button","mdt-style-action-btn"); cpBtn.textContent="⎘"; cpBtn.title="Copy rule";
    cpBtn.addEventListener("click",async function(e){
      e.stopPropagation();
      if (!await copyText(prop+": "+val+(opts.important ? " !important" : "")+";")) return;
      cpBtn.textContent="✓"; setTimeout(function(){cpBtn.textContent="⎘";},1000);
    });
    actions.appendChild(cpBtn);

    /* Delete button */
    if (opts.deletable !== false) {
      var delBtn = el("button","mdt-style-action-btn"); delBtn.textContent="✕"; delBtn.title="Delete property";
      delBtn.style.color="var(--red)";
      delBtn.addEventListener("click",function(e){
        e.stopPropagation();
        try {
          node.style.removeProperty(prop);
          disabledDeclarations.get(node.style)?.delete(prop);
        } catch (error) { toast("Could not remove " + prop + ": " + error.message); return; }
        row.style.opacity="0"; row.style.transition="opacity .15s";
        setTimeout(function(){
          row.remove();
          refreshStyles();
        }, 150);
      });
      actions.appendChild(delBtn);
    }

    row.appendChild(actions);
    return row;
  }

  /* ── Edit property VALUE inline ── */
  function startEditPropVal(span, prop, oldVal, node, row, opts) {
    if (row.querySelector(".mdt-style-editinput")) return; // already editing
    var inp = el("input"); inp.className="mdt-style-editinput";
    inp.value = oldVal;
    inp.style.width = Math.max(60, Math.min(180, oldVal.length * 7)) + "px";
    span.style.display="none";
    row.insertBefore(inp, span.nextSibling);
    inp.focus(); inp.select();
    const original = node.style.getPropertyValue(prop);
    const priority = node.style.getPropertyPriority(prop);

    function commit() {
      if (!inp.isConnected) return;
      var nv = inp.value.trim();
      if (nv && nv !== oldVal) {
        var pv = splitImportant(nv);
        if (!writeCssDeclaration(node.style, prop, pv.val, pv.prio || (opts.important ? "important" : ""))) {
          node.style.setProperty(prop, original, priority);
        }
      }
      inp.remove(); span.style.display="";
      refreshStyles();
    }
    inp.addEventListener("blur", function(e) {
      /* Avoid commit when clicking delete/copy buttons */
      setTimeout(commit, 80);
    });
    inp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); inp.blur(); }
      if (e.key==="Escape") { inp.remove(); node.style.setProperty(prop, original, priority); span.style.display=""; return; }
      /* ↑↓ nudge numeric values */
      if (e.key==="ArrowUp"||e.key==="ArrowDown") {
        var m = inp.value.match(/^(-?\d+(?:\.\d+)?)(px|em|rem|%|vh|vw|pt|deg|ms|s)?(.*)$/);
        if (m) {
          var delta = e.shiftKey ? 10 : (e.altKey ? 0.1 : 1);
          var n = parseFloat(m[1]) + (e.key==="ArrowUp" ? delta : -delta);
          inp.value = parseFloat(n.toFixed(3)) + (m[2]||"") + (m[3]||"");
          e.preventDefault();
          /* Live preview while nudging */
          if (!opts.disabled) node.style.setProperty(prop, inp.value, priority);
        }
      }
    });
  }

  /* ── Edit property NAME inline ── */
  function startEditPropName(span, oldProp, val, node, row, opts) {
    if (row.querySelector(".mdt-style-editinput")) return;
    var inp = el("input"); inp.className="mdt-style-editinput";
    inp.value = oldProp;
    inp.style.width = Math.max(80, oldProp.length * 7) + "px";
    span.style.display="none";
    row.insertBefore(inp, span.nextSibling);
    inp.focus(); inp.select();

    function commit() {
      if (!inp.isConnected) return;
      var np = inp.value.trim();
      if (!np.startsWith("--")) np = np.toLowerCase();
      if (np && np !== oldProp) {
        if (writeCssDeclaration(node.style, np, val, opts.important ? "important" : "")) {
          node.style.removeProperty(oldProp);
          disabledDeclarations.get(node.style)?.delete(oldProp);
        }
      }
      inp.remove(); span.style.display="";
      refreshStyles();
    }
    inp.addEventListener("blur", function(){ setTimeout(commit, 80); });
    inp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); inp.blur(); }
      if (e.key==="Escape") { inp.remove(); span.style.display=""; }
      if (e.key==="Tab") { e.preventDefault(); inp.blur(); }
    });
  }
  function writeCssDeclaration(style, name, value, priority) {
    try {
      if (!CSS.supports(name, value)) throw new Error("Invalid CSS declaration");
      style.setProperty(name, value, priority);
      disabledDeclarations.get(style)?.delete(name);
      return true;
    } catch (error) {
      toast(error.message + ": " + name);
      return false;
    }
  }

  /* ── Add new property (inline row) ── */
  function startAddProp(blockEl, beforeEl, node) {
    /* Don't add duplicate add-rows */
    if (blockEl.querySelector(".mdt-style-addrow-active")) return;
    var newRow = el("div","mdt-style-rule mdt-style-addrow-active");
    var sp2 = el("span"); sp2.style.cssText="width:14px;flex-shrink:0;display:inline-block;"; newRow.appendChild(sp2);
    var propInp = el("input"); propInp.className="mdt-style-editinput";
    propInp.placeholder="property"; propInp.style.width="90px"; propInp.autocomplete="off";
    var colon = sp("mdt-style-colon",": ");
    var valInp = el("input"); valInp.className="mdt-style-editinput";
    valInp.placeholder="value"; valInp.style.width="80px"; valInp.autocomplete="off";
    var semi = sp("mdt-style-semi",";");
    newRow.appendChild(propInp); newRow.appendChild(colon);
    newRow.appendChild(valInp); newRow.appendChild(semi);
    blockEl.insertBefore(newRow, beforeEl);
    propInp.focus();

    function commit() {
      if (!newRow.isConnected) return;
      var p = propInp.value.trim(), v = valInp.value.trim();
      if (!p.startsWith("--")) p = p.toLowerCase();
      if (p && v) { var pv = splitImportant(v); if (!writeCssDeclaration(node.style, p, pv.val, pv.prio)) return; }
      refreshStyles();
    }
    function cancel() { newRow.remove(); }
    propInp.addEventListener("keydown",function(e){
      if (e.key==="Tab"||e.key==="Enter") { e.preventDefault(); valInp.focus(); }
      if (e.key==="Escape") cancel();
    });
    valInp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); commit(); }
      if (e.key==="Escape") cancel();
    });
    valInp.addEventListener("blur",function(){ setTimeout(function(){
      if (!propInp.value.trim() && !valInp.value.trim()) cancel();
      else if (propInp.value.trim() && valInp.value.trim()) commit();
    }, 150); });
  }

  /* ── Info block: element id / class / tag editor ── */
  function makeInfoBlock(node) {
    var wrap = el("div","mdt-style-block");
    var hdr = el("div","mdt-style-selector");
    hdr.style.cssText += "display:flex;align-items:baseline;justify-content:space-between;";
    var hLeft = el("span");
    hLeft.appendChild(sp("mdt-style-selector-name","Element"));
    hLeft.appendChild(sp("mdt-style-brace"," {"));
    hdr.appendChild(hLeft);
    /* Copy element info button */
    var cpEl = el("button","mdt-style-copy-btn"); cpEl.textContent="⎘"; cpEl.title="Copy element selector";
    cpEl.addEventListener("click",function(){
      var sel = node.tagName.toLowerCase();
      if (node.id) sel += "#"+node.id;
      if (node.className && typeof node.className==="string") sel += "."+node.className.trim().split(/\s+/).join(".");
      copyText(sel);
      cpEl.textContent="✓"; setTimeout(function(){cpEl.textContent="⎘";},1200);
    });
    hdr.appendChild(cpEl);
    wrap.appendChild(hdr);

    function makeEditRow(label, getter, setter, readOnly) {
      var row = el("div","mdt-style-rule");
      var sp0 = el("span"); sp0.style.cssText="width:14px;flex-shrink:0;display:inline-block;"; row.appendChild(sp0);
      row.appendChild(sp("mdt-style-prop",label));
      row.appendChild(sp("mdt-style-colon",": "));
      var valSpan = sp("mdt-style-val", getter()||"(none)");
      if (!readOnly) {
        valSpan.style.cursor="text"; valSpan.title="Click to edit";
        valSpan.addEventListener("click",function(e){
          e.stopPropagation();
          var inp = el("input"); inp.className="mdt-style-editinput";
          inp.value=getter()||""; inp.style.width="130px";
          valSpan.style.display="none"; row.insertBefore(inp,valSpan.nextSibling);
          inp.focus(); inp.select();
          function commit(){
            var nv=inp.value.trim(); setter(nv);
            valSpan.textContent=getter()||(nv?"":"(none)");
            inp.remove(); valSpan.style.display="";
            updateBreadcrumb(node);
          }
          inp.addEventListener("blur",function(){setTimeout(commit,80);});
          inp.addEventListener("keydown",function(e){
            if(e.key==="Enter"){e.preventDefault();inp.blur();}
            if(e.key==="Escape"){inp.remove();valSpan.style.display="";}
          });
        });
      }
      row.appendChild(valSpan);
      row.appendChild(sp("mdt-style-semi",";"));
      /* Copy button */
      var actions = el("div","mdt-style-actions");
      var cpRow = el("button","mdt-style-action-btn"); cpRow.textContent="⎘"; cpRow.title="Copy";
      cpRow.addEventListener("click", async function(e) { e.stopPropagation(); if (await copyText(label+": "+getter())) { cpRow.textContent="✓"; setTimeout(() => { cpRow.textContent="⎘"; },1000); } });
      actions.appendChild(cpRow);
      row.appendChild(actions);
      return row;
    }

    wrap.appendChild(makeEditRow("id", function(){return node.id;}, function(v){node.id=v;}));
    const classes = makeEditRow("class", () => node.getAttribute("class"), value => node.setAttribute("class", value));
    classes.dataset.glowClassEditor = "";
    wrap.append(classes);
    wrap.appendChild(makeEditRow("tag", function(){return node.tagName?node.tagName.toLowerCase():"";}, null, true));
    wrap.appendChild(makeEditRow("children", function(){return String(node.childElementCount||0);}, null, true));
    wrap.appendChild(sp("mdt-style-closebrace","}"));
    return wrap;
  }

  function showNodeProps(node) { selectDomNode(node); }

  /* ═══════════════════════════════════════════════════════════
     DOM CONTEXT MENU + HTML EDITOR
  ═══════════════════════════════════════════════════════════ */
  var domCtxMenu = null;

  function removeDomContextMenu() {
    if (domCtxMenu) { domCtxMenu.remove(); domCtxMenu = null; }
  }

  function showDomContextMenu(node, x, y) {
    activeDismiss?.();
    removeDomContextMenu();
    var menu = el("div");
    menu.style.cssText = "position:fixed;z-index:2147483647;background:var(--bg2);border:1px solid var(--bdr);border-radius:5px;box-shadow:0 6px 24px rgba(0,0,0,.8);font-size:12px;font-family:var(--ui);min-width:210px;overflow:hidden;padding:4px 0;";
    domCtxMenu = menu;

    function mkSep() {
      var s = el("div"); s.style.cssText = "height:1px;background:var(--bdr);margin:3px 0;"; return s;
    }
    function mkItem(icon, label, action, danger) {
      var item = el("div");
      item.style.cssText = "display:flex;align-items:center;gap:8px;padding:7px 14px;cursor:pointer;color:"+(danger?"var(--red)":"var(--wht)")+";transition:background .08s;-webkit-tap-highlight-color:transparent;";
      var ic = el("span"); ic.textContent = icon; ic.style.cssText = "font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb = el("span"); lb.textContent = label; lb.style.flex = "1";
      item.appendChild(ic); item.appendChild(lb);
      item.addEventListener("mouseenter", function(){ item.style.background="var(--bg3)"; });
      item.addEventListener("mouseleave", function(){ item.style.background=""; });
      item.addEventListener("click", function(e){
        e.stopPropagation(); removeDomContextMenu();
        try { action(); } catch (error) { toast("Could not apply " + label.toLowerCase() + ": " + error.message); }
      });
      return item;
    }

    /* Header: tag info */
    var hdr = el("div");
    hdr.style.cssText = "padding:5px 14px;color:var(--dim);font-size:10px;font-family:var(--mono);border-bottom:1px solid var(--bdr);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
    var tagName = node.tagName ? node.tagName.toLowerCase() : "node";
    var tagId   = node.id ? "#"+node.id : "";
    var tagCls  = node.className && typeof node.className === "string" && node.className.trim() ? "."+node.className.trim().split(/\s+/).slice(0,2).join(".") : "";
    hdr.textContent = "<" + tagName + tagId + tagCls + ">";
    menu.appendChild(hdr);

    /* ── Edit ── */
    menu.appendChild(mkItem("✏️", "Edit as HTML", function() { showHtmlEditor(node); }));
    menu.appendChild(mkItem("📋", "Copy outerHTML", function() {
      void copyText(node.outerHTML);
    }));
    menu.appendChild(mkItem("⎘",  "Copy selector", function() {
      void copyText(uniqueSelector(node));
    }));

    menu.appendChild(mkSep());

    /* ── Add/Insert ── */
    menu.appendChild(mkItem("➕", "Add child element", function() {
      var tag = prompt("Tag name:", "div"); if (!tag) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.appendChild(newEl);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));
    menu.appendChild(mkItem("⬆️", "Insert element before", function() {
      var tag = prompt("Tag name:", "div"); if (!tag || !node.parentNode) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.parentNode.insertBefore(newEl, node);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));
    menu.appendChild(mkItem("⬇️", "Insert element after", function() {
      var tag = prompt("Tag name:", "div"); if (!tag || !node.parentNode) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.parentNode.insertBefore(newEl, node.nextSibling);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));

    menu.appendChild(mkSep());

    /* ── Attribute / Class ── */
    menu.appendChild(mkItem("🏷️", "Edit attribute…", function() {
      var attrName = prompt("Attribute name:"); if (!attrName) return;
      var cur = node.getAttribute(attrName) || "";
      var attrVal = prompt("Value for ["+attrName+"]:", cur);
      if (attrVal === null) return;
      if (attrVal === "") node.removeAttribute(attrName);
      else node.setAttribute(attrName, attrVal);
      renderDom(document.documentElement, node);
      selectDomNode(node);
    }));
    menu.appendChild(mkItem("🎨", "Toggle class…", function() {
      var cls = prompt("Class name to toggle:"); if (!cls) return;
      node.classList.toggle(cls.trim());
      updateBreadcrumb(node);
      refreshStyles();
      renderDom(document.documentElement, node);
      selectDomNode(node);
    }));
    menu.appendChild(mkItem("👁", "Toggle visibility", function() {
      node.style.visibility = node.style.visibility === "hidden" ? "" : "hidden";
      refreshStyles();
    }));

    menu.appendChild(mkSep());

    /* ── Delete ── */
    menu.appendChild(mkItem("🗑", "Delete element", function() {
      if (!confirm("Delete <"+tagName+"> from page?")) return;
      var parent = node.parentNode;
      if (parent) {
        parent.removeChild(node);
        ST.domSel = null;
        domSide.classList.remove("on");
        renderDom(document.documentElement);
        logMsg("warn", "Deleted <"+tagName+">");
      }
    }, true));

    placeContextMenu(menu, x, y);
    onOutsideClick(menu, removeDomContextMenu);
  }

  /* ── Full HTML editor overlay ── */
  let htmlEditorOverlay;
  function showHtmlEditor(node) {
    htmlEditorOverlay?.remove();
    var overlay = el("div");
    htmlEditorOverlay = overlay;
    overlay.className = "mdt-html-editor";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Edit element HTML");
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100dvh;z-index:2147483647;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;";
    var box = el("div");
    box.style.cssText = "background:var(--bg1);border:1px solid var(--bdr);border-radius:6px;width:100%;max-width:600px;display:flex;flex-direction:column;height:min(80dvh, 100%);box-shadow:0 8px 40px rgba(0,0,0,.9);overflow:hidden;";
    /* Header */
    var hdr = el("div"); hdr.style.cssText="display:flex;align-items:center;padding:10px 14px;border-bottom:1px solid var(--bdr);gap:8px;background:var(--bg2);flex-shrink:0;";
    var htitle = el("span"); htitle.style.cssText="font-size:12px;font-family:var(--ui);color:var(--wht);font-weight:600;flex:1;"; htitle.textContent="Edit as HTML — <"+(node.tagName||"").toLowerCase()+">";
    var hint = el("span"); hint.style.cssText="font-size:11px;color:var(--dim);font-family:var(--ui);"; hint.textContent="Ctrl+Enter to apply";
    hdr.appendChild(htitle); hdr.appendChild(hint); box.appendChild(hdr);
    /* Textarea */
    var ta = el("textarea");
    ta.style.cssText="flex:1;background:var(--bg);border:none;color:var(--wht);font-size:"+(IS_MOBILE ? "16px" : "12px")+";font-family:var(--mono);padding:8px 12px;outline:none;resize:none;min-height:0;overflow-y:auto;-webkit-appearance:none;tab-size:2;line-height:1.5;";
    ta.value = node.outerHTML; ta.spellcheck=false; ta.autocorrect="off"; ta.autocapitalize="off";
    box.appendChild(ta);
    /* Footer */
    var footer = el("div"); footer.style.cssText="display:flex;gap:8px;padding:10px 14px;border-top:1px solid var(--bdr);background:var(--bg2);flex-shrink:0;";
    var applyBtn = el("button"); applyBtn.style.cssText="background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:4px;padding:7px 18px;font-size:12px;font-weight:700;font-family:var(--ui);cursor:pointer;";
    applyBtn.textContent="Apply";
    var cancelBtn = el("button"); cancelBtn.style.cssText="background:var(--bg3);border:1px solid var(--bdr);color:var(--wht);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;";
    cancelBtn.textContent="Cancel";
    var statusEl = el("span"); statusEl.style.cssText="font-size:11px;font-family:var(--ui);color:var(--dim);flex:1;align-self:center;";
    footer.appendChild(applyBtn); footer.appendChild(cancelBtn); footer.appendChild(statusEl);
    box.appendChild(footer); overlay.appendChild(box);
    SHADOW.appendChild(overlay);
    syncPanelViewport();
    if (!IS_MOBILE) ta.focus({ preventScroll: true });

    function doApply() {
      try {
        /* The user's own edited markup, parsed in an inert document */
        var parser = new DOMParser();
        var doc2 = parser.parseFromString(ta.value, "text/html");
        var newNode = doc2.body.firstChild;
        if (!newNode) { statusEl.textContent="Invalid HTML"; statusEl.style.color="var(--red)"; return; }
        if (node.parentNode) {
          node.parentNode.replaceChild(newNode, node);
          overlay.remove();
          renderDom(document.documentElement, newNode);
          selectDomNode(newNode);
          logMsg("info","HTML edited: <"+newNode.tagName.toLowerCase()+">");
        }
      } catch(ex) {
        statusEl.textContent="Error: "+ex.message; statusEl.style.color="var(--red)";
      }
    }
    applyBtn.addEventListener("click", doApply);
    cancelBtn.addEventListener("click", function(){ overlay.remove(); });
    ta.addEventListener("keydown", function(e) {
      if (e.key==="Escape") { overlay.remove(); }
      if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) { e.preventDefault(); doApply(); }
    });
    overlay.addEventListener("click", function(e){ if(e.target===overlay) overlay.remove(); });
  }

  onLongPress(domTree, event => event.target.closest("button, .mdt-dtog") ? null : event.target.closest(".mdt-drow2"),
    (row, x, y) => {
      const node = domRowMap.get(row);
      if (node?.isConnected) showDomContextMenu(node, x, y);
    });

  /* ═══════════════════════════════════════════════════════════
     INSPECT PICK
  ═══════════════════════════════════════════════════════════ */
  let inspecting = false;
  function startInspect() {
    if (inspecting) { stopInspect(); if (_pickCb) { const cb = _pickCb; _pickCb = null; cb(null); } return; }
    inspecting = true;
    pickBarTxt.textContent = IS_MOBILE ? "Tap an element to inspect it" : "Click an element to inspect it \u00b7 Esc to cancel";
    root.classList.add("mdt-picking");
    if (visible) applyBodyPadding();
    updateSel();
    iov.classList.add("on");
    pickBtn.classList.add("on");
    pickBtn.style.color = "var(--acc)";
    pickCursor.classList.add("on");
    logMsg("info", "Click any element to inspect it. Esc to cancel.");
  }
  function stopInspect() {
    inspecting = false;
    if (root.classList.contains("mdt-picking")) { root.classList.remove("mdt-picking"); if (visible) applyBodyPadding(); }
    iov.classList.remove("on");
    ihl.style.display = "none";
    itip.style.display = "none";
    pickBtn.classList.remove("on");
    pickBtn.style.color = "";
    pickCursor.classList.remove("on");
  }
  function getTarget(x, y) {
  iov.style.pointerEvents = "none";
  /* Temporarily disable the panel while picking */
  var prevPE = root.style.pointerEvents;
  root.style.pointerEvents = "none";
  var t = document.elementFromPoint(x, y);
  iov.style.pointerEvents = "";
  root.style.pointerEvents = prevPE;
  /* Our UI lives in a shadow root: from the document it is just HOST */
  if (!t || isToolNode(t)) return null;
  return t;
}
  /* Highlight any page node (used by the inspector, React/Vue tabs, plugins) */
  function highlightNode(n) {
    let x = null;
    try { x = n ? (n) : null; } catch (e) {}
    if (x && x.nodeType === 3) x = x.parentElement;
    if (!x || x.nodeType !== 1 || !x.isConnected) { if (!inspecting) { ihl.style.display = "none"; itip.style.display = "none"; } return; }
    hlTarget(x);
  }
  function hlTarget(t, mx, my) {
    if (!t||t===iov||t===root||t===pickCursor) return;
    if (mx !== undefined) {
      pickCursor.style.left = (mx-10)+"px";
      pickCursor.style.top  = (my-10)+"px";
    }
    var r = t.getBoundingClientRect();
    ihl.style.cssText = "position:fixed;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;z-index:2147483644;border:2px solid var(--acc);background:rgba(var(--glow-accent-rgb, 86,156,214),.1);display:block;pointer-events:none;border-radius:1px;";
    itip.textContent = "";
    itip.appendChild(sp("mdt-tag", t.tagName.toLowerCase()));
    if (t.id) { itip.appendChild(sp(null,"#"+t.id)); }
    if (t.className && typeof t.className==="string" && t.className.trim()) {
      t.className.trim().split(" ").slice(0,3).forEach(function(c){ if(c) itip.appendChild(sp("mdt-bc-cls","."+c)); });
    }
    var sz=el("div"); sz.style.cssText="font-size:10px;color:var(--dim);margin-top:2px;";
    sz.textContent=Math.round(r.width)+"x"+Math.round(r.height)+"px";
    itip.appendChild(sz);
    var tipW=260, tipX=Math.min(Math.max(r.left,4),window.innerWidth-tipW-4);
    var tipY=r.top>60?r.top-58:r.bottom+6;
    itip.style.cssText="position:fixed;left:"+tipX+"px;top:"+tipY+"px;display:block;z-index:2147483645;background:var(--bg);border:1px solid var(--acc);border-radius:4px;padding:5px 10px;font-size:11px;color:var(--wht);font-family:var(--mono);pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.6);max-width:"+tipW+"px;";
  }
  let pickFrame = 0;
  let pickPoint;
  iov.addEventListener("pointermove", event => {
    if (!inspecting || event.pointerType === "touch") return;
    pickPoint = [event.clientX, event.clientY];
    if (pickFrame) return;
    pickFrame = requestAnimationFrame(() => {
      pickFrame = 0;
      if (inspecting) hlTarget(getTarget(...pickPoint), ...pickPoint);
    });
  }, { passive: true });
  function cancelPick() { stopInspect(); if (_pickCb) { const cb=_pickCb; _pickCb=null; cb(null); } updateSel(); }
  pickBarCancel.addEventListener("click", cancelPick);
  document.addEventListener("keydown",function(e){
    if (e.key !== "Escape") return;
    if (inspecting) { cancelPick(); return; }
    if (ST.domSel && isel.style.display === "block") clearSel();      /* Esc on the page removes the outline */
  });
  /* ── 4.2: persistent outline on the selected element ──
     Follows scroll, resize and layout changes. Hidden while the panel is
     minimized or closed, while picking, and when the node leaves the page. */
  let _selHidden = false, _selRaf = 0, _selKey = "", _selLast = null;
  function clearSel() { _selHidden = true; isel.style.display = "none"; iselLbl.style.display = "none"; }
  function updateSel() {
    if (_selRaf) return;
    _selRaf = requestAnimationFrame(drawSel);
  }
  function drawSel() {
    _selRaf = 0;
    const n = ST.domSel;
    let x = null;
    try { x = n ? (n) : null; } catch (e) {}
    if (x && x.nodeType === 3) x = x.parentElement;
    if (!visible || inspecting || !x || x.nodeType !== 1 || !x.isConnected || x === document.documentElement || x === document.body) {
      isel.style.display = "none"; iselLbl.style.display = "none"; _selKey = ""; return;
    }
    if (x !== _selLast) { _selHidden = false; _selLast = x; }
    if (_selHidden) return;
    const r = x.getBoundingClientRect();
    const panelTop = root.getBoundingClientRect().top;
    const key = [r.left, r.top, r.width, r.height, panelTop, window.innerWidth].map(Math.round).join(",");
    if (key === _selKey) return;
    _selKey = key;
    if (r.bottom < 0 || r.top > panelTop || r.right < 0 || r.left > window.innerWidth || (r.width === 0 && r.height === 0)) {
      isel.style.display = "none"; iselLbl.style.display = "none"; return;
    }
    isel.style.left = r.left + "px"; isel.style.top = r.top + "px";
    isel.style.width = Math.max(2, r.width) + "px";
    isel.style.height = Math.max(2, Math.min(r.height, panelTop - r.top)) + "px";
    isel.style.display = "block";
    iselLbl.textContent = "";
    iselLbl.appendChild(sp("mdt-tag", x.tagName.toLowerCase()));
    if (x.id) iselLbl.appendChild(sp(null, "#" + x.id));
    if (x.className && typeof x.className === "string" && x.className.trim()) {
      x.className.trim().split(/\s+/).slice(0, 2).forEach(function (c) { iselLbl.appendChild(sp("mdt-bc-cls", "." + c)); });
    }
    iselLbl.appendChild(sp("mdt-isel-sz", " " + Math.round(r.width) + "\u00d7" + Math.round(r.height)));
    iselLbl.style.display = "block";
    const lh = 20, lx = Math.min(Math.max(r.left, 2), Math.max(2, window.innerWidth - iselLbl.offsetWidth - 2));
    const ly = r.top >= lh + 2 ? r.top - lh - 1 : Math.min(r.bottom + 1, panelTop - lh - 1);
    iselLbl.style.left = lx + "px"; iselLbl.style.top = Math.max(0, ly) + "px";
  }
  window.addEventListener("scroll", updateSel, { passive: true, capture: true });
  window.addEventListener("resize", updateSel, { passive: true });
  /* layout changes that fire no event (animations, content loading): cheap
     poll, only while there is something to follow */
  setInterval(function () { if (visible && ST.domSel && !_selHidden && !document.hidden) updateSel(); }, 300);
  /* A plugin can ask for one element (api.page.pick()) instead of opening Elements */
  let _pickCb = null;
  function pickElement() {
    return new Promise(function (res) { if (_pickCb) _pickCb(null); _pickCb = res; if (!inspecting) startInspect(); });
  }
  function finishPick(t) {
    stopInspect();
    if (_pickCb) { const cb = _pickCb; _pickCb = null; cb(t || null); return; }
    switchTab("elements"); renderDom(document.documentElement, t); if (t) selectDomNode(t);
  }
  iov.addEventListener("click", event => {
    if (!inspecting) return;
    event.preventDefault();
    event.stopPropagation();
    const target = getTarget(event.clientX, event.clientY);
    if (target) finishPick(target);
  });

  /* ═══════════════════════════════════════════════════════════
     SOURCES PANEL
  ═══════════════════════════════════════════════════════════ */

  /* Build file tree structure from script/stylesheet URLs */
  function buildFileTree(files) {
    const root = { name:"top", children:Object.create(null), files:[], type:"root" };
    files.forEach(f => {
      let urlObj;
      try { urlObj = new URL(f.url); } catch { urlObj = null; }
      if (!urlObj) { root.files.push(f); return; }
      const host = urlObj.hostname;
      if (!root.children[host]) root.children[host] = { name:host, children:Object.create(null), files:[], type:"host" };
      const hostNode = root.children[host];
      const parts = urlObj.pathname.split("/").filter(Boolean);
      const fname = f.name || (parts.pop() || urlObj.pathname) + urlObj.search;
      if (f.name) parts.pop();
      let cur = hostNode;
      parts.forEach(part => {
        if (!cur.children[part]) cur.children[part] = { name:part, children:Object.create(null), files:[], type:"dir" };
        cur = cur.children[part];
      });
      cur.files.push({ ...f, name: fname });
    });
    return root;
  }

  function renderFileTree(node, depth, container) {
    // Root node: render children directly
    if (node.type === "root") {
      // "top" virtual node
      const topRow = el("div","mdt-tree-node");
      topRow.style.paddingLeft = "4px";
      const arr = el("div","mdt-tree-arrow open"); arr.textContent="▶"; topRow.appendChild(arr);
      const ico = el("div","mdt-tree-icon"); ico.textContent="▼"; ico.style.display="none"; topRow.appendChild(ico);
      const lbl = el("div","mdt-tree-label"); lbl.textContent="top"; topRow.appendChild(lbl);
      container.appendChild(topRow);
      const childWrap = el("div","mdt-tree-children open");
      Object.values(node.children).forEach(child => renderFileTree(child, depth+1, childWrap));
      node.files.forEach(f => renderFileLeaf(f, depth+1, childWrap));
      container.appendChild(childWrap);
      topRow.addEventListener("click", () => {
        const open = childWrap.classList.toggle("open");
        arr.textContent = open ? "▶" : "▶";
        arr.classList.toggle("open", open);
      });
      return;
    }
    // Host or directory node
    const row = el("div","mdt-tree-node");
    row.style.paddingLeft = (depth * 14 + 4) + "px";
    const arr = el("div","mdt-tree-arrow open"); arr.textContent="▶"; row.appendChild(arr);
    const ico = el("div","mdt-tree-icon");
    ico.textContent = node.type === "host" ? "☁" : "📁";
    ico.style.fontSize = "11px";
    row.appendChild(ico);
    const lbl = el("div","mdt-tree-label"); lbl.textContent = node.name; row.appendChild(lbl);
    container.appendChild(row);
    const childWrap = el("div","mdt-tree-children open");
    Object.values(node.children).forEach(child => renderFileTree(child, depth+1, childWrap));
    node.files.forEach(f => renderFileLeaf(f, depth+1, childWrap));
    container.appendChild(childWrap);
    row.addEventListener("click", e => {
      e.stopPropagation();
      const open = childWrap.classList.toggle("open");
      arr.classList.toggle("open", open);
    });
  }

  function renderFileLeaf(f, depth, container) {
    const row = el("div","mdt-tree-node"+(ST.srcActiveTab&&ST.srcActiveTab.url===f.url?" selected":""));
    row.style.paddingLeft = (depth * 14 + 18) + "px";
    const ico = el("div","mdt-tree-icon"); ico.textContent = f.type==="js"?"📄":(f.type==="css"?"🎨":(f.type==="html"?"🌐":"📄")); ico.style.fontSize="11px"; row.appendChild(ico);
    const lbl = el("div","mdt-tree-label"); lbl.textContent = f.name||f.url.split("/").pop()||f.url; lbl.title = f.url; row.appendChild(lbl);
    container.appendChild(row);
    function doSelect(e) {
      e.stopPropagation();
      openSrcTab(f);
      srcNav.querySelectorAll(".mdt-tree-node").forEach(n=>n.classList.remove("selected"));
      row.classList.add("selected");
    }
    row.addEventListener("click", doSelect);   /* click never fires after a scroll gesture */
  }

  let sourceInventory = "";
  function collectSources() {
    const scripts = Array.from(document.scripts).map(s=>s.src).filter(Boolean);
    const styles  = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l=>l.href).filter(Boolean);
    // Include the current HTML document as the first entry
    const docUrl = location.href;
    const docName = (location.pathname.split("/").filter(Boolean).pop()) || "index.html";
    if (IS_MOBILE && !sourceInventory && sourceNavMode === "page") setSourceNavigatorOpen(true);
    const list = new Map([[docUrl, { url: docUrl, type: "html", name: docName, isDoc: true }]]);
    const add = (url, type) => {
      if (/^(?:https?:|blob:)/.test(url) && !list.has(url)) list.set(url, { url, type });
    };
    scripts.forEach(url => add(url, "js"));
    styles.forEach(url => add(url, "css"));
    for (const entry of ST.net) {
      if (entry.historical) continue;
      if (entry.type === "script" || /(?:javascript|ecmascript)/i.test(entry.mime || "")) add(entry.url, "js");
      if (entry.type === "css" || /^text\/css/i.test(entry.mime || "")) add(entry.url, "css");
    }
    // CSS imports and adopted sources can appear in CSSOM without a link tag.
    const seen = new Set();
    function walkSheets(sheets) {
      for (const sheet of sheets) {
        if (seen.has(sheet)) continue;
        seen.add(sheet);
        if (sheet.href) add(sheet.href, "css");
        try { for (const rule of sheet.cssRules || []) if (rule.styleSheet) walkSheets([rule.styleSheet]); } catch {}
      }
    }
    walkSheets(document.styleSheets);
    ST.srcFiles = [...list.values()];
    const signature = ST.srcFiles.map(file => file.type + ":" + file.url).join("\n");
    if (sourceNavMode === "page" && (sourceInventory !== signature || !srcNav.children.length)) {
      sourceInventory = signature;
      const previousScroll = srcNav.scrollTop;
      const tree = buildFileTree(ST.srcFiles);
      srcNav.replaceChildren();
      renderFileTree(tree, 0, srcNav);
      srcNav.scrollTop = previousScroll;
    }

    // Show empty state in editor if no tab open
    if (!ST.srcActiveTab) {
      updateSourceControls();
      sbLeft.replaceChildren(srcPrettyBtn);
      srcCode.textContent = "";
      const empty = el("div"); empty.id = "mdt-src-code-empty";
      var emptyInner = el("div");
      var emptyIcon = el("div"); emptyIcon.style.cssText="font-size:28px;margin-bottom:12px"; emptyIcon.textContent="📄"; emptyInner.appendChild(emptyIcon);
      var emptyTitle = el("div"); emptyTitle.style.cssText="color:var(--wht);margin-bottom:6px"; emptyTitle.textContent="Select a file to view its source"; emptyInner.appendChild(emptyTitle);
      var emptyDesc = el("div"); emptyDesc.style.fontSize="12px"; emptyDesc.textContent="Scripts and stylesheets from this page appear in the file tree"; emptyInner.appendChild(emptyDesc);
      empty.appendChild(emptyInner);
      srcCode.appendChild(empty);
      sbCoverage.textContent = "Coverage: n/a";
    }
  }

  /* ════════════════════════════════════════════════════
     SNIPPETS — create/edit/run/persist JS snippets
  ════════════════════════════════════════════════════ */

  const snippetKeyPrefix = "glow:snippet:";
  let snippetReadFailed = false;

  function readSavedSnippet(key) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch (error) {
      if (error instanceof SyntaxError) return null;
      throw error;
    }
    if (!saved || typeof saved.name !== "string" || typeof saved.code !== "string") return null;
    return { id: key.slice(snippetKeyPrefix.length), name: saved.name, code: saved.code, persisted: true };
  }

  function loadSavedSnippets() {
    try {
      return Object.keys(localStorage).filter(key => key.startsWith(snippetKeyPrefix))
        .sort().map(readSavedSnippet).filter(Boolean);
    } catch {
      snippetReadFailed = true;
      return [];
    }
  }

  function saveSnippet(snip, changes = {}) {
    Object.assign(snip, changes);
    const hadPendingChanges = Boolean(snip.pending);
    snip.pending = { ...snip.pending, ...changes };
    try {
      // Read the current record so an edit in one tab preserves a separate rename in another.
      const key = snippetKeyPrefix + snip.id;
      const previous = readSavedSnippet(key);
      if (snip.persisted && !previous) throw new Error("The saved copy was removed from this site.");
      const { name, code } = { ...(previous || snip), ...snip.pending };
      localStorage.setItem(key, JSON.stringify({ name, code }));
      snip.persisted = true;
      snip.pending = null;
    } catch (error) {
      if (!hadPendingChanges) toast("Could not save this snippet: " + error.message);
    }
    updateSnippetSaveStatus();
  }

  function updateSnippetSaveStatus() {
    const status = $q("#mdt-snippet-save-status");
    if (!status) return;
    const unsaved = ST.snippets.some(snip => snip.pending);
    const message = unsaved ? "Unsaved changes will be lost when you leave this page." :
      snippetReadFailed ? "Could not load saved snippets from this site." :
      "Saves on this site. Site scripts can read saved snippets.";
    if (status.textContent !== message) status.textContent = message;
    status.classList.toggle("warn", unsaved || snippetReadFailed);
  }

  function genSnipId() { return "snip_"+ Date.now() + "_" + Math.random().toString(36).slice(2,6); }

  function showSnippetsNav() {
    showSourceNavigator("snippets");
    srcNav.textContent = "";
    srcNav.style.display = "";

    // On mobile: give the nav more height when it lists snippets
    if (IS_MOBILE) {
      srcNav.style.height = "45vh";
    }

    var navWrap = el("div"); navWrap.id="mdt-snippets-nav"; srcNav.appendChild(navWrap);

    /* Header */
    var hdr = el("div"); hdr.id="mdt-snippets-nav-hdr"; navWrap.appendChild(hdr);
    var lbl = el("span"); lbl.textContent="Snippets"; hdr.appendChild(lbl);
    var newBtn = el("button"); newBtn.id="mdt-snippets-new-btn"; newBtn.textContent="+"; newBtn.title="New snippet";
    newBtn.addEventListener("click", function(){ createSnippet(); });
    hdr.appendChild(newBtn);
    const status = el("div");
    status.id = "mdt-snippet-save-status";
    status.setAttribute("role", "status");
    navWrap.appendChild(status);
    updateSnippetSaveStatus();

    /* List */
    var list = el("div"); list.id="mdt-snippets-list"; navWrap.appendChild(list);
    renderSnippetList(list);

  }

  function renderSnippetList(list) {
    list.textContent = "";
    if (!ST.snippets.length) {
      var empty = el("div");
      empty.style.cssText = "padding:20px 12px;color:var(--dim);font-size:11px;font-family:var(--ui);text-align:center;line-height:1.8;";
      var ei = el("div"); ei.style.cssText="font-size:24px;margin-bottom:8px;opacity:.4;"; ei.textContent="📝";
      var et = el("div"); et.style.cssText="color:var(--wht);opacity:.6;font-weight:600;"; et.textContent="No snippets yet";
      var es = el("div"); es.textContent="Click + to create your first snippet";
      empty.appendChild(ei); empty.appendChild(et); empty.appendChild(es);
      list.appendChild(empty);
      return;
    }
    ST.snippets.forEach(function(snip) {
      var row = el("div","mdt-snippet-item"+(ST.srcActiveTab?.snipId===snip.id?" active":""));
      row.dataset.snippet = snip.id;

      /* Icon */
      var ic = el("span","snip-icon"); ic.textContent="📝"; row.appendChild(ic);

      /* Name — click to rename inline */
      var nm = el("span","snip-name"); nm.textContent=snip.name; nm.title=snip.name;
      nm.addEventListener("click", function(e){
        e.stopPropagation();
        startInlineRename(snip, nm, row);
      });
      row.appendChild(nm);

      /* Action buttons */
      var actions = el("div","mdt-snip-actions");

      /* ▶ Run */
      var runBtn = el("button","mdt-snip-act run"); runBtn.textContent="▶"; runBtn.title="Run snippet (Ctrl+Enter)";
      runBtn.addEventListener("click", function(e){ e.stopPropagation(); runSnippet(snip); });
      actions.appendChild(runBtn);

      /* ✏ Rename */
      var renBtn = el("button","mdt-snip-act rename"); renBtn.textContent="✏"; renBtn.title="Rename";
      renBtn.addEventListener("click", function(e){
        e.stopPropagation();
        startInlineRename(snip, nm, row);
      });
      actions.appendChild(renBtn);

      /* 🗑 Delete */
      var delBtn = el("button","mdt-snip-act del"); delBtn.textContent="🗑"; delBtn.title="Delete snippet";
      delBtn.addEventListener("click", function(e){
        e.stopPropagation();
        deleteSnippet(snip);
      });
      actions.appendChild(delBtn);

      row.appendChild(actions);

      /* Click row = open editor */
      row.addEventListener("click", function(e){ if (e.target.closest(".mdt-snip-act")) return; openSnippetEditor(snip); });

      /* Right-click = context menu */
      row.addEventListener("contextmenu", function(e){
        e.preventDefault(); e.stopPropagation();
        showSnippetContextMenu(snip, e.clientX, e.clientY);
      });

      list.appendChild(row);
    });
  }

  /* Inline rename — replaces the name with an input inside the row */
  function startInlineRename(snip, nmSpan, row) {
    /* Avoid a double rename */
    if (row.querySelector(".snip-rename-inp")) return;

    var inp = el("input","snip-rename-inp");
    inp.value = snip.name;
    inp.style.flex = "1";
    nmSpan.style.display = "none";
    row.insertBefore(inp, nmSpan.nextSibling);
    inp.focus();
    inp.select();

    function commit() {
      if (!inp.isConnected) return;
      var newName = inp.value.trim();
      if (newName && newName !== snip.name) {
        saveSnippet(snip, { name: newName });
        /* Update the open tab, if any */
        var tab = ST.srcOpenTabs.find(function(t){ return t.snipId === snip.id; });
        if (tab) {
          tab.name = newName;
          const label = [...srcFileTabs.querySelectorAll(".mdt-filetab-name")].find(item => item.title === tab.url);
          if (label) label.textContent = newName;
          const close = label?.nextElementSibling;
          if (close) close.setAttribute("aria-label", "Close " + newName);
        }
      }
      inp.remove();
      nmSpan.textContent = snip.name;
      nmSpan.title = snip.name;
      nmSpan.style.display = "";
    }

    inp.addEventListener("blur", commit);
    inp.addEventListener("keydown", function(e){
      if (e.key === "Enter")  { e.preventDefault(); inp.blur(); }
      if (e.key === "Escape") { inp.remove(); nmSpan.style.display=""; }
    });
    /* Stop click propagation so row click doesn't fire */
    inp.addEventListener("click", function(e){ e.stopPropagation(); });
  }

  function createSnippet() {
    let index = ST.snippets.length + 1;
    while (ST.snippets.some(item => item.name === "Script snippet #" + index)) index++;
    var name = "Script snippet #"+index;
    var defaultCode = "// "+name+"\nconsole.log('Hello from MobiDevTools!');\n";
    var snip = { id:genSnipId(), name:name, code:defaultCode };
    ST.snippets.push(snip);
    saveSnippet(snip);
    showSnippetsNav();
    openSnippetEditor(snip);
  }

  function openSnippetEditor(snip) {
    if (IS_MOBILE) srcNav.style.height = "28vh";
    openSrcTab({ url: "__snip__" + snip.id, type: "js", name: snip.name, isSnippet: true, snipId: snip.id });
  }

  function renderSnippetCode(snip) {
  srcCode.textContent = ""; srcCode.classList.remove("mdt-virt"); _srcView = null;
  updateSnippetStatusBar(snip);

  var wrap = el("div", "mdt-snip-editor-wrap");
  var gutter = el("div", "mdt-snip-gutter");
  var ta = el("textarea", "mdt-snip-ta");
  ta.setAttribute("aria-label", "Snippet code");
  ta.wrap = "off";
  ta.value = snip.code;
  ta.spellcheck = false;
  ta.setAttribute("autocorrect", "off");
  ta.setAttribute("autocapitalize", "off");
  ta.setAttribute("autocomplete", "off");

  function syncGutter() {
    var n = ta.value.split("\n").length;
    var nums = "";
    for (var i = 1; i <= n; i++) nums += i + "\n";
    gutter.textContent = nums;
    gutter.scrollTop = ta.scrollTop;
  }

  ta.addEventListener("input", function() {
    saveSnippet(snip, { code: ta.value });
    syncGutter();
  });
  ta.addEventListener("scroll", function() { gutter.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", function(e) {
    if (e.key === "Tab") {
      e.preventDefault();
      var s = ta.selectionStart, end = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = s + 2;
      saveSnippet(snip, { code: ta.value }); syncGutter();
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); runSnippet(snip);
    }
  });

  wrap.append(gutter, ta);
  srcCode.appendChild(wrap);
  syncGutter();
  // On phones, let the user tap the visible editor to open the keyboard.
  if (!IS_MOBILE) ta.focus({ preventScroll: true });
}

  function renderWorkspaceEditor(fakeFile) {
    srcCode.classList.remove("mdt-virt"); _srcView = null;
  srcCode.textContent = "";
  updateWorkspaceStatusBar(fakeFile);

  // Find the real workspace file so it can be updated
  var match = fakeFile.url.match(/^workspace:\/\/([^\/]+)\/(.+)$/);
  if (!match) {
    var err = el("div");
    err.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err.textContent = "Cannot resolve workspace file";
    srcCode.appendChild(err);
    return;
  }
  var wsId = match[1], filePath = match[2];
  var ws = ST.workspaces.find(function(w) { return w.id === wsId; });
  if (!ws) {
    var err2 = el("div");
    err2.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err2.textContent = "Workspace was removed";
    srcCode.appendChild(err2);
    return;
  }
  var fileObj = ws.files.get(filePath);
  if (!fileObj) {
    var err3 = el("div");
    err3.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err3.textContent = "File not found in workspace";
    srcCode.appendChild(err3);
    return;
  }

  // Wrapper editor: gutter + textarea
  var wrap = el("div", "mdt-snip-editor-wrap");
  var gutter = el("div", "mdt-snip-gutter");
  var ta = el("textarea", "mdt-snip-ta");
  ta.setAttribute("aria-label", "Workspace file");
  ta.wrap = "off";
  ta.value = fileObj.content;
  ta.spellcheck = false;
  ta.setAttribute("autocorrect", "off");
  ta.setAttribute("autocapitalize", "off");
  ta.setAttribute("autocomplete", "off");

  function syncGutter() {
    var n = ta.value.split("\n").length;
    var nums = "";
    for (var i = 1; i <= n; i++) nums += i + "\n";
    gutter.textContent = nums;
    gutter.scrollTop = ta.scrollTop;
  }

  ta.addEventListener("input", function() {
    fileObj.content = ta.value;
    fakeFile._content = ta.value; // Update the fake file too
    fakeFile._dirty = true;        // Mark as modified
    syncGutter();
    updateWorkspaceStatusBar(fakeFile);
    renderFileTabs(); // Refresh to show the "modified" dot
  });

  ta.addEventListener("scroll", function() {
    gutter.scrollTop = ta.scrollTop;
  });

  ta.addEventListener("keydown", function(e) {
    // Tab → 2 spazi
    if (e.key === "Tab") {
      e.preventDefault();
      var s = ta.selectionStart, end = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = s + 2;
      fileObj.content = ta.value;
      fakeFile._content = ta.value;
      fakeFile._dirty = true;
      syncGutter();
      updateWorkspaceStatusBar(fakeFile);
      return;
    }
    // Ctrl+S → download
    if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      downloadWorkspaceFile(fileObj);
      fakeFile._dirty = false;
      updateWorkspaceStatusBar(fakeFile);
      renderFileTabs();
    }
  });

  wrap.append(gutter, ta);
  srcCode.appendChild(wrap);
  syncGutter();
  if (!IS_MOBILE) ta.focus({ preventScroll: true });
}

function updateWorkspaceStatusBar(fakeFile) {
  var sbLeft = $q("#mdt-src-statusbar .sb-left");
  if (!sbLeft) return;
  sbLeft.textContent = "";
  sbCoverage.textContent = "Workspace";

  // Indicatore "modificato"
  if (fakeFile._dirty) {
    var dot = el("span");
    dot.style.cssText = "color:var(--org);font-size:13px;margin-right:6px;";
    dot.textContent = "●";
    dot.title = "Unsaved changes";
    sbLeft.appendChild(dot);
  }

  // Download button
  var dlBtn = el("button");
  dlBtn.style.cssText = "background:" + (fakeFile._dirty ? "var(--org)" : "transparent") + ";border:" + (fakeFile._dirty ? "none" : "1px solid rgba(255,255,255,.3)") + ";color:" + (fakeFile._dirty ? "var(--glow-on-fill, #1e1e1e)" : "#fff") + ";border-radius:3px;padding:2px 10px;font-size:11px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  dlBtn.textContent = "💾 Download";
  dlBtn.title = "Download workspace file (Ctrl+S)";
  dlBtn.addEventListener("click", function() {
    var match = fakeFile.url.match(/^workspace:\/\/([^\/]+)\/(.+)$/);
    if (!match) return;
    var ws = ST.workspaces.find(function(w) { return w.id === match[1]; });
    if (!ws) return;
    var fileObj = ws.files.get(match[2]);
    if (!fileObj) return;
    downloadWorkspaceFile(fileObj);
    fakeFile._dirty = false;
    updateWorkspaceStatusBar(fakeFile);
    renderFileTabs();
  });
  sbLeft.appendChild(dlBtn);

  // Hint
  var hint = el("span");
  hint.style.cssText = "font-size:10px;color:rgba(255,255,255,.6);margin-left:8px;font-family:var(--ui);";
  hint.textContent = "Ctrl+S to download";
  sbLeft.appendChild(hint);
}

function downloadWorkspaceFile(fileObj) {
  dlText(fileObj.name, fileObj.content);
  logMsg("info", "💾 Downloaded: " + fileObj.name);
}

  function updateSnippetStatusBar(snip) {
    /* Replace pretty-print btn with Run button in statusbar */
    var sbLeft = $q("#mdt-src-statusbar .sb-left");
    if (!sbLeft) return;
    sbLeft.textContent="";
    var runBtn = el("button","mdt-snip-run-btn");
    runBtn.appendChild(tx("▶ Run snippet"));
    runBtn.title="Run snippet (Ctrl+Enter)";
    runBtn.addEventListener("click", function(){ runSnippet(snip); });
    sbLeft.appendChild(runBtn);
    var hint = el("span"); hint.style.cssText="font-size:10px;color:rgba(255,255,255,.6);margin-left:8px;font-family:var(--ui);";
    hint.textContent="Ctrl+Enter";
    sbLeft.appendChild(hint);
    sbCoverage.textContent = "Snippet";
  }

  function runSnippet(snip) {
    /* Switch to console to see output */
    switchTab("console");
    logMsg("info","\u25b6 Running snippet: "+snip.name);
    evaluate(snip.code).then(function (r) {
      if (r.ok) { ST.lastResult = r.value; if (r.value !== undefined) addLog({ type: "result", args: [r.value] }); }
      else addLog({ type: "error", msg: "Uncaught " + errText(r.error) });
    });
  }

  function renameSnippet(snip) {
    var nm = prompt("Rename snippet:", snip.name);
    if (!nm || !nm.trim()) return;
    saveSnippet(snip, { name: nm.trim() });
    showSnippetsNav();
    /* Update open tab name */
    var tab = ST.srcOpenTabs.find(function(t){return t.snipId===snip.id;});
    if (tab) { tab.name=snip.name; renderFileTabs(); }
  }

  function deleteSnippet(snip) {
    if (!confirm('Delete snippet: '+snip.name+'?')) return;
    if (snip.persisted) {
      try { localStorage.removeItem(snippetKeyPrefix + snip.id); } catch (error) {
        toast("Could not delete this snippet: " + error.message);
        return;
      }
    }
    ST.snippets = ST.snippets.filter(function(s){return s.id!==snip.id;});
    /* Close tab if open */
    closeSourceTabs(file => file.snipId === snip.id);
    showSnippetsNav();
  }

  function showSnippetContextMenu(snip, x, y) {
    activeDismiss?.();
    var menu = el("div"); menu.id="__snip_ctx";
    menu.style.cssText="position:fixed;z-index:2147483647;background:var(--bg2);border:1px solid var(--bdr);border-radius:5px;box-shadow:0 6px 24px rgba(0,0,0,.8);font-size:12px;font-family:var(--ui);min-width:170px;overflow:hidden;padding:4px 0;";
    function mkI(icon,label,action,danger){
      var item=el("div"); item.style.cssText="display:flex;align-items:center;gap:8px;padding:7px 14px;cursor:pointer;color:"+(danger?"var(--red)":"var(--wht)")+";transition:background .08s;-webkit-tap-highlight-color:transparent;";
      var ic=el("span"); ic.textContent=icon; ic.style.cssText="font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb=el("span"); lb.textContent=label; lb.style.flex="1";
      item.appendChild(ic); item.appendChild(lb);
      item.addEventListener("mouseenter",function(){item.style.background="var(--bg3)";});
      item.addEventListener("mouseleave",function(){item.style.background="";});
      item.addEventListener("click",function(e){e.stopPropagation();menu.remove();action();});
      return item;
    }
    menu.appendChild(mkI("▶","Run snippet",function(){runSnippet(snip);}));
    menu.appendChild(mkI("✏️","Rename",function(){renameSnippet(snip);}));
    menu.appendChild(mkI("📋","Copy code",function(){ void copyText(snip.code); }));
    menu.appendChild(mkI("🗑","Delete",function(){deleteSnippet(snip);},true));
    placeContextMenu(menu, x, y);
    onOutsideClick(menu, function(){ menu.remove(); });
  }
  onLongPress(srcNav, event => event.target.closest("button, input") ? null : event.target.closest(".mdt-snippet-item"), (row, x, y) => {
    const snip = ST.snippets.find(item => item.id === row.dataset.snippet);
    if (snip) showSnippetContextMenu(snip, x, y);
  });
  /* ════════════════════════════════════════════════════
   WORKSPACE — Import cartella locale (read-only)
   Funziona su Firefox Mobile, Firefox Desktop e Chrome.
══════════════════════════════════════════════════════ */

// Cache of loaded workspace files: path → {file, content, type}
ST.workspaces = ST.workspaces || [];

function showWorkspaceNav() {
  showSourceNavigator("workspace");
  srcNav.textContent = "";
  srcNav.style.display = "";

  var wrap = el("div");
  wrap.style.cssText = "display:flex;flex-direction:column;height:100%;";

  // Header with title and "Add folder" button
  var hdr = el("div");
  hdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:6px 10px;border-bottom:1px solid var(--bdr);background:var(--bg2);flex-shrink:0;min-height:32px;";

  var lbl = el("span");
  lbl.style.cssText = "font-size:10px;font-weight:600;color:var(--dim);font-family:var(--ui);text-transform:uppercase;letter-spacing:.06em;";
  lbl.textContent = "Workspaces (" + ST.workspaces.length + ")";
  hdr.appendChild(lbl);

  var addBtn = el("button");
  addBtn.style.cssText = "background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:3px;padding:4px 10px;font-size:11px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  addBtn.textContent = "+ Folder";
  addBtn.title = "Add another folder to workspace";
  addBtn.addEventListener("click", () => pickWorkspaceFiles(true));
  const addFiles = addBtn.cloneNode(false);
  addFiles.textContent = "+ Files";
  addFiles.title = "Add individual files to workspace";
  addFiles.addEventListener("click", () => pickWorkspaceFiles(false));
  const actions = el("div"); actions.style.cssText = "display:flex;gap:6px;flex-shrink:0";
  if ("webkitdirectory" in el("input")) actions.appendChild(addBtn);
  actions.appendChild(addFiles);
  hdr.appendChild(actions);

  wrap.appendChild(hdr);

  // Lista workspaces
  var list = el("div");
  list.style.cssText = "flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;";
  wrap.appendChild(list);

  if (!ST.workspaces.length) {
    var empty = el("div");
    empty.style.cssText = "padding:20px 14px;color:var(--dim);font-size:11px;font-family:var(--ui);text-align:center;line-height:1.8;";
    var ei = el("div"); ei.style.cssText = "font-size:32px;margin-bottom:10px;opacity:.4;"; ei.textContent = "📂";
    var et = el("div"); et.style.cssText = "color:var(--wht);opacity:.7;font-weight:600;margin-bottom:4px;"; et.textContent = "No folders loaded";
    var es = el("div"); es.textContent = "Choose a folder or select individual source files.";
    empty.appendChild(ei); empty.appendChild(et); empty.appendChild(es);
    list.appendChild(empty);
  } else {
    ST.workspaces.forEach(function(ws) {
      list.appendChild(renderWorkspaceCard(ws));
    });
  }

  srcNav.appendChild(wrap);
  if (IS_MOBILE) srcNav.style.height = "50vh";
}

// One collapsible "card" per workspace
function renderWorkspaceCard(ws) {
  var card = el("div");
  card.style.cssText = "border-bottom:1px solid var(--bdr);";

  // Workspace header (name + actions)
  var head = el("div");
  head.style.cssText = "display:flex;align-items:center;gap:6px;padding:6px 10px;background:var(--bg1);cursor:pointer;-webkit-tap-highlight-color:transparent;min-height:30px;";

  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:9px;width:10px;text-align:center;transition:transform .15s;flex-shrink:0;";
  arr.textContent = "▶";
  if (ws._expanded !== false) {
    arr.style.transform = "rotate(90deg)";
  }
  head.appendChild(arr);

  var folderIcon = el("span");
  folderIcon.style.cssText = "font-size:13px;flex-shrink:0;";
  folderIcon.textContent = "📁";
  head.appendChild(folderIcon);

  var nameEl = el("span");
  nameEl.style.cssText = "flex:1;color:var(--wht);font-family:var(--ui);font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  nameEl.textContent = ws.name;
  nameEl.title = ws.name + " (" + ws.files.size + " files)";
  head.appendChild(nameEl);

  var count = el("span");
  count.style.cssText = "color:var(--dim);font-size:10px;font-family:var(--ui);flex-shrink:0;";
  count.textContent = ws.files.size + " files";
  head.appendChild(count);

  // Remove-workspace button
  var rmBtn = el("button");
  rmBtn.style.cssText = "background:transparent;border:none;color:var(--dim);cursor:pointer;padding:4px 6px;font-size:13px;border-radius:3px;-webkit-tap-highlight-color:transparent;flex-shrink:0;";
  rmBtn.textContent = "✕";
  rmBtn.title = "Remove this workspace";
  rmBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    if (confirm('Remove workspace "' + ws.name + '"?')) {
      ST.workspaces = ST.workspaces.filter(function(w) { return w.id !== ws.id; });
      // Also close any open tabs of this workspace
      closeSourceTabs(file => file.isWorkspace && file.url.startsWith("workspace://" + ws.id + "/"));
      showWorkspaceNav();
    }
  });
  head.appendChild(rmBtn);

  card.appendChild(head);

  // Workspace content (file tree)
  var body = el("div");
  body.style.cssText = "background:var(--bg);";
  if (ws._expanded === false) body.style.display = "none";
  card.appendChild(body);

  renderWorkspaceTree(ws, body);

  // Toggle espansione
  head.addEventListener("click", function() {
    ws._expanded = !(ws._expanded !== false);
    if (ws._expanded) {
      body.style.display = "";
      arr.style.transform = "rotate(90deg)";
    } else {
      body.style.display = "none";
      arr.style.transform = "rotate(0deg)";
    }
  });

  return card;
}

function pickWorkspaceFiles(directory) {
  var inp = document.createElement("input");
  inp.type = "file";
  inp.style.display = "none";
  if (directory) inp.setAttribute("webkitdirectory", "");
  inp.setAttribute("multiple", "");

  inp.addEventListener("change", function() {
    var files = Array.from(inp.files || []);
    if (!files.length) { inp.remove(); return; }

    var rootName = files[0].webkitRelativePath.split("/")[0] || "Selected files";

    // If a workspace with the same name exists, add a suffix
    var existingNames = ST.workspaces.map(function(w) { return w.name; });
    var finalName = rootName;
    var suffix = 2;
    while (existingNames.includes(finalName)) {
      finalName = rootName + " (" + suffix + ")";
      suffix++;
    }

    var wsId = "ws_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    var newWs = {
      id: wsId,
      name: finalName,
      files: new Map(),
      addedAt: Date.now(),
      _expanded: true
    };

    // Filters: folders that are ALWAYS excluded
    var EXCLUDE_DIRS = /(^|\/)(node_modules|\.git|\.svn|\.hg|dist|build|\.next|\.nuxt|\.cache|coverage|target|\.idea|\.vscode|\.DS_Store|__pycache__|\.pytest_cache|venv|\.venv|env)(\/|$)/i;

    var TEXT_EXTS = ["js","mjs","cjs","jsx","ts","tsx","css","scss","sass","less","html","htm","xml","svg","json","md","txt","yml","yaml","vue","svelte","php","py","rb","go","java","c","cpp","h","hpp","sh","bash","zsh","rs","toml","ini","conf","env","gitignore","editorconfig"];

    var loaded = 0, skipped = 0;
    var totalToLoad = 0;

    // Pre-filtra per sapere quanti file caricheremo davvero
    var validFiles = files.filter(function(f) {
      if (EXCLUDE_DIRS.test(f.webkitRelativePath)) { skipped++; return false; }
      if (f.size > 2 * 1024 * 1024) { skipped++; return false; }
      var ext = (f.name.split(".").pop() || "").toLowerCase();
      var nameNoExt = f.name.startsWith(".") ? f.name.slice(1) : "";
      if (!TEXT_EXTS.includes(ext) && !TEXT_EXTS.includes(nameNoExt)) { skipped++; return false; }
      return true;
    });
    totalToLoad = validFiles.length;

    if (!totalToLoad) {
      toast("No supported text files selected");
      logMsg("warn", "📁 No readable text files found in \"" + rootName + "\" (skipped " + skipped + ")");
      inp.remove();
      return;
    }

    logMsg("info", "📁 Loading " + totalToLoad + " files from \"" + finalName + "\"…");

    function finalize() {
      if (newWs.files.size) {
        ST.workspaces.push(newWs);
        toast("Imported " + newWs.files.size + " file(s)" + (skipped ? " · " + skipped + " skipped" : ""));
        if (sourceNavMode === "workspace") showWorkspaceNav();
      } else toast("Could not read the selected files");
      inp.remove();
    }

    validFiles.forEach(function(f) {
      var reader = new FileReader();
      reader.onload = function() {
        var ext = (f.name.split(".").pop() || "").toLowerCase();
        const path = f.webkitRelativePath || rootName + "/" + f.name;
        newWs.files.set(path, {
          path,
          name: f.name,
          content: reader.result,
          type: detectFileType(ext),
          size: f.size,
          ext: ext
        });
        loaded++;
        if (loaded === totalToLoad) finalize();
      };
      reader.onerror = function() {
        skipped++;
        loaded++;
        if (loaded === totalToLoad) finalize();
      };
      reader.readAsText(f);
    });
  });
  inp.addEventListener("cancel", () => inp.remove(), { once: true });

  inp.style.display = "none";
  SHADOW.appendChild(inp);
  inp.click();
}

function detectFileType(ext) {
  if (["js","mjs","cjs","jsx","ts","tsx","vue","svelte"].includes(ext)) return "js";
  if (["css","scss","sass","less"].includes(ext)) return "css";
  if (["html","htm","xml","svg"].includes(ext)) return "html";
  if (ext === "json") return "json";
  return "text";
}

function renderWorkspaceTree(ws, container) {
  // Costruisci tree dalle path
  var tree = { children: Object.create(null), files: [], name: ws.name };
  ws.files.forEach(function(f) {
    var parts = f.path.split("/").slice(1); // skip root name
    var fname = parts.pop();
    var cur = tree;
    parts.forEach(function(p) {
      if (!cur.children[p]) cur.children[p] = { children: Object.create(null), files: [], name: p };
      cur = cur.children[p];
    });
    cur.files.push(Object.assign({}, f, { _displayName: fname }));
  });

  function renderNode(node, depth, parent) {
    // Folders first, sorted
    var dirNames = Object.keys(node.children).sort();
    dirNames.forEach(function(dirName) {
      var child = node.children[dirName];
      var row = el("div", "mdt-tree-node");
      row.style.paddingLeft = (depth * 14 + 4) + "px";
      var arr = el("div", "mdt-tree-arrow"); arr.textContent = "▶"; row.appendChild(arr);
      var ico = el("div", "mdt-tree-icon"); ico.textContent = "📁"; ico.style.fontSize = "11px"; row.appendChild(ico);
      var lb = el("div", "mdt-tree-label"); lb.textContent = child.name; row.appendChild(lb);
      parent.appendChild(row);

      var childWrap = el("div", "mdt-tree-children");
      renderNode(child, depth + 1, childWrap);
      parent.appendChild(childWrap);

      row.addEventListener("click", function(e) {
        e.stopPropagation();
        var open = childWrap.classList.toggle("open");
        arr.classList.toggle("open", open);
      });
    });

    // Then files, sorted
    var sortedFiles = node.files.slice().sort(function(a, b) {
      return a._displayName.localeCompare(b._displayName);
    });
    sortedFiles.forEach(function(f) {
      var row = el("div", "mdt-tree-node");
      row.style.paddingLeft = (depth * 14 + 18) + "px";
      var ico = el("div", "mdt-tree-icon");
      ico.textContent = f.type === "js" ? "📄" : f.type === "css" ? "🎨" : f.type === "html" ? "📃" : f.type === "json" ? "🔧" : "📋";
      ico.style.fontSize = "11px"; row.appendChild(ico);
      var lb = el("div", "mdt-tree-label"); lb.textContent = f._displayName; lb.title = f.path;
      row.appendChild(lb);
      parent.appendChild(row);

      function openWorkspaceFile(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        srcNav.querySelectorAll(".mdt-tree-node").forEach(function(n) { n.classList.remove("selected"); });
        row.classList.add("selected");
        // Unique URL that includes the workspace id
        var fakeUrl = "workspace://" + ws.id + "/" + f.path;
        var fakeFile = {
          url: fakeUrl,
          type: f.type === "js" || f.type === "css" ? f.type : "text",
          name: f._displayName,
          isWorkspace: true,
          _content: f.content,
          _wsName: ws.name
        };
        openSrcTab(fakeFile);
      }
      row.addEventListener("click", openWorkspaceFile);
    });
  }

  renderNode(tree, 0, container);
}

  function openSrcTab(f) {
    ST.srcActiveTab = ST.srcOpenTabs.find(t => t.url === f.url) || f;
    if (ST.srcActiveTab === f && !ST.srcOpenTabs.includes(f)) ST.srcOpenTabs.push(f);
    renderFileTabs();
    if (IS_MOBILE && !f.isSnippet && !(workspace.enabled && pSources.classList.contains("glow-wide-panel"))) setSourceNavigatorOpen(false);
    loadSrcFile(ST.srcActiveTab, false);
  }

  function closeSourceTabs(matches) {
    ST.srcOpenTabs = ST.srcOpenTabs.filter(file => !matches(file));
    if (ST.srcActiveTab && matches(ST.srcActiveTab)) {
      ST.srcActiveTab = ST.srcOpenTabs.at(-1) || null;
      if (ST.srcActiveTab) loadSrcFile(ST.srcActiveTab, false);
      else {
        sourceLoad?.abort();
        _srcView = null;
        srcCode.classList.remove("mdt-virt");
        collectSources();
      }
    }
    renderFileTabs();
  }

  function renderFileTabs() {
    updateSourceControls();
    srcNav.querySelectorAll(".mdt-snippet-item").forEach(row => row.classList.toggle("active", row.dataset.snippet === ST.srcActiveTab?.snipId));
    srcFileTabs.textContent = "";
    ST.srcOpenTabs.forEach(f => {
      const tab = el("div","mdt-filetab"+(ST.srcActiveTab&&ST.srcActiveTab.url===f.url?" active":""));
      const ico = el("div","mdt-filetab-icon"); ico.textContent = f.isSnippet?"📝":(f.type==="js"?"📄":(f.type==="css"?"🎨":(f.type==="html"?"🌐":"📄"))); tab.appendChild(ico);
      const nm = el("div","mdt-filetab-name"); nm.textContent = f.name||(f.url.split("/").pop()||f.url); nm.title=f.url||f.name; tab.appendChild(nm);
      const cls = el("button","mdt-filetab-close"); cls.textContent = "✕"; cls.setAttribute("aria-label", "Close " + (f.name || f.url)); tab.appendChild(cls);
      cls.addEventListener("click", e => {
        e.stopPropagation();
        closeSourceTabs(file => file.url === f.url);
      });
      tab.addEventListener("click", () => { ST.srcActiveTab=f; renderFileTabs(); loadSrcFile(f,false); });
      srcFileTabs.appendChild(tab);
    });
  }

  let sourceLoad;
  const sourceCacheOrder = new Map();
  function cacheSource(url, text) {
    ST.srcCache[url] = text;
    sourceCacheOrder.delete(url);
    sourceCacheOrder.set(url, text.length);
    let units = [...sourceCacheOrder.values()].reduce((total, size) => total + size, 0);
    for (const [old, size] of sourceCacheOrder) {
      if (units <= 12 * 1024 * 1024 && sourceCacheOrder.size <= 48) break;
      if (old === url) continue;
      sourceCacheOrder.delete(old);
      delete ST.srcCache[old];
      units -= size;
    }
    return text;
  }
  function pageSnapshot() {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll(glowSurfaceSelector)
      .forEach(node => node.remove());
    const doctype = document.doctype ? new XMLSerializer().serializeToString(document.doctype) + "\n" : "";
    return doctype + clone.outerHTML;
  }
  function loadSrcFile(f, force) {
    sourceLoad?.abort();
    sourceLoad = null;
    if (f.isSnippet) {
      const snippet = ST.snippets.find(item => item.id === f.snipId);
      if (snippet) { renderSnippetCode(snippet); return; }
    }
    if (f.isWorkspace) {
      renderWorkspaceEditor(f);
      return;
    }
    function display(text) {
      renderSrcCode(text, f.type, f.url);
      updateStatusBar(f, text);
    }
    if ((!force || f.isMapped) && Object.hasOwn(ST.srcCache, f.url)) {
      display(cacheSource(f.url, ST.srcCache[f.url]));
      return;
    }
    if (f.isMapped) {
      srcCode.replaceChildren(sp("mdt-net-note", "This mapped source was evicted. Open the original again from its generated file."));
      return;
    }
    const request = new AbortController();
    sourceLoad = request;
    srcCode.replaceChildren(sp("mdt-net-note", "Loading source…"));
    modules.network.fetch(f.url, { cache: "force-cache", credentials: mdtCred(f.url), signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      }).then(text => {
        if (sourceLoad === request && ST.srcActiveTab?.url === f.url) display(cacheSource(f.url, text));
      }).catch(error => {
        if (request.signal.aborted || sourceLoad !== request || ST.srcActiveTab?.url !== f.url) return;
        if (f.isDoc) {
          display(cacheSource(f.url, pageSnapshot()));
          toast("Original HTML unavailable. Showing the current DOM snapshot.");
        } else srcCode.replaceChildren(sp("mdt-net-note", "Could not load source: " + error.message));
      });
  }

  function updateStatusBar(f, txt) {
    if (!txt) txt = ST.srcCache[f.url]||"";
    let lines = txt ? txt.split("\n").length : 0;
    if (_srcView && _srcView.url === f.url && ST.srcPrettyPrint) lines = _srcView.lines.length;
    sbCoverage.textContent = "Lines: "+lines;
    /* Restore pretty-print button (may have been replaced by snippet run btn) */
    var sbLeft = $q("#mdt-src-statusbar .sb-left");
    if (sbLeft) { sbLeft.textContent=""; srcPrettyBtn.textContent = ST.srcPrettyPrint?"{ } ✓":"{ }"; sbLeft.appendChild(srcPrettyBtn); }
  }

  /* ── Virtualised source viewer: only the visible lines exist in the DOM ── */
  const SRC_LH = IS_MOBILE ? 22 : 19;
  const SRC_PAD = SRC_LH * 4;          /* empty room after the last line */
  const SRC_MAX = 8000000;             /* below every engine's max element height */
  let _srcView = null;
  /* scroll position inside the view -> virtual y (identity unless the file is huge) */
  function srcScale(v, vp) { return v.H < v.realH ? (v.realH - vp) / Math.max(1, v.H - vp) : 1; }
  function srcFirstVisible() {
    const v = _srcView; if (!v) return 0;
    const vp = srcEditorEl.clientHeight || 400, s = Math.max(0, srcEditorEl.scrollTop - v.view.offsetTop);
    return Math.max(0, Math.floor(s * srcScale(v, vp) / SRC_LH));
  }
  function renderSrcCode(txt, type, url) {
    srcCode.textContent = "";
    let content = txt;
    if (ST.srcPrettyPrint) {
      try {
        if (type==="js") content = prettifyJS(txt);
        else if (type==="css") content = prettifyCSS(txt);
        else if (type==="html") content = prettifyHTML(txt);
      } catch(e) { content = txt; }
    }
    const lines = content.split("\n");
    const longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
    if (!ST.srcPrettyPrint && (type === "js" || type === "css") && longest > 1500 && lines.length < 50) {
      const ban = el("div", "mdt-src-banner");
      ban.appendChild(tx("This file looks minified. "));
      const b = el("button", "mdt-chip"); b.textContent = "{ } Pretty-print";
      b.addEventListener("click", togglePretty);
      ban.appendChild(b);
      srcCode.appendChild(ban);
    }
    const view = el("div", "mdt-src-virtual");
    /* 4.4: the editor is the only scroller (the view used to shrink on phones and
       stop at ~50 lines), a few lines of room after the last one, and very long
       files are mapped onto a capped height (browsers limit element height). */
    srcCode.classList.add("mdt-virt");
    const realH = lines.length * SRC_LH + SRC_PAD;
    view.style.height = Math.min(realH, SRC_MAX) + "px";
    view.style.setProperty("--ln-w", (String(lines.length).length * 8 + 22) + "px");
    srcCode.appendChild(view);
    _srcView = { lines: lines, type: type, url: url, view: view, rows: new Map(), bps: ST.srcBreakpoints.get(url) || new Set(), mark: -1, realH: realH, H: Math.min(realH, SRC_MAX), off: 0 };
    srcEditorEl.scrollTop = 0; srcEditorEl.scrollLeft = 0;
    paintSrc();
    renderBreakpoints();
    const pend = ST.srcPendingLine;
    if (pend && pend.url === url) {
      ST.srcPendingLine = null;
      let target = (pend.line || 1) - 1;
      if (pend.needle) {
        const first = String(pend.needle).split(",")[0].trim();
        const i = lines.findIndex(function (l) { return l.indexOf(first) >= 0; });
        if (i >= 0) target = i;
      }
      const focusedView = _srcView;
      requestAnimationFrame(() => { if (_srcView === focusedView) gotoSrcLine(target); });
    }
  }
  function buildSrcLine(i) {
    const v = _srcView, lineNum = i + 1;
    const line = v.lines[i];
    const row = el("div", "mdt-src-line" + (v.bps.has(lineNum) ? " bp" : "") + (v.mark === i ? " hl" : ""));
    row.dataset.line = lineNum;
    row.style.top = (i * SRC_LH + v.off) + "px";
    const ln = el("span", "mdt-src-ln");
    const bpDot = el("span", "bp-dot"); ln.appendChild(bpDot);
    ln.appendChild(tx(lineNum));
    const codeSpan = el("span", "mdt-src-code-txt");
    if (line.length > 3000) {
      codeSpan.textContent = line.slice(0, 3000);
      codeSpan.appendChild(sp("mdt-src-trunc", "  … " + (line.length - 3000) + " more characters (use { } Pretty-print)"));
    } else if (v.type === "js") highlightJS(codeSpan, line);
    else if (v.type === "css") highlightCSS(codeSpan, line);
    else if (v.type === "html") highlightHTML(codeSpan, line);
    else codeSpan.textContent = line;
    row.appendChild(ln); row.appendChild(codeSpan);
    ln.addEventListener("click", function (e) { e.stopPropagation(); toggleBreakpoint(v.url, lineNum, row); });
    row.addEventListener("contextmenu", function (e) {
      e.preventDefault(); e.stopPropagation();
      showSrcContextMenu(v.url, lineNum, row, line, e.clientX, e.clientY);
    });
    return row;
  }
  function paintSrc() {
    const v = _srcView;
    if (!v || !v.view.isConnected) return;
    const s = Math.max(0, srcEditorEl.scrollTop - v.view.offsetTop);
    const h = srcEditorEl.clientHeight || 400;
    const k = srcScale(v, h), top = s * k;
    const off = k === 1 ? 0 : Math.round(s - top);
    const first = Math.max(0, Math.floor(top / SRC_LH) - 40);
    const last = Math.min(v.lines.length, Math.ceil((top + h) / SRC_LH) + 40);
    v.rows.forEach(function (row, i) { if (i < first || i >= last) { row.remove(); v.rows.delete(i); } });
    if (off !== v.off) { v.off = off; v.rows.forEach(function (row, i) { row.style.top = (i * SRC_LH + off) + "px"; }); }
    const frag = document.createDocumentFragment();
    for (let i = first; i < last; i++) if (!v.rows.has(i)) { const r = buildSrcLine(i); v.rows.set(i, r); frag.appendChild(r); }
    v.view.appendChild(frag);
  }
  let _paintQ = false;
  new ResizeObserver(() => {
    if (_srcView && visible && panelShown("sources")) paintSrc();
  }).observe(srcEditorEl);
  srcEditorEl.addEventListener("scroll", function () {
    if (_paintQ) return; _paintQ = true;
    requestAnimationFrame(function () { _paintQ = false; paintSrc(); });
  }, { passive: true });
  function gotoSrcLine(i) {
    const v = _srcView; if (!v || !Number.isFinite(i)) return;
    i = Math.max(0, Math.min(v.lines.length - 1, i));
    v.mark = i;
    const vp = srcEditorEl.clientHeight || 400;
    const y = Math.max(0, i * SRC_LH - Math.max(40, vp / 3));
    srcEditorEl.scrollTop = v.view.offsetTop + y / srcScale(v, vp);
    v.rows.forEach(function (r) { r.remove(); }); v.rows.clear();
    paintSrc();
  }
  /* Open a file (by URL) at a given line — used by console links, listeners, styles */
  function openSourceAt(url, line, needle) {
    if (!panelShown("sources")) switchTab("sources");
    glowRuntime.context.select("source", url);
    if (!ST.srcFiles.length) collectSources();
    let f = ST.srcFiles.find(function (x) { return x.url === url; });
    if (!f && url && url.split("#")[0] === location.href.split("#")[0]) f = ST.srcFiles.find(function (x) { return x.isDoc; });
    if (!f) {
      const type = /\.css(\?|#|$)/i.test(url) ? "css" : /\.(html?|php|aspx?)(\?|#|$)/i.test(url) ? "html" : "js";
      f = { url: url, type: type };
      ST.srcFiles.push(f);
    }
    ST.srcPendingLine = { url: f.url, line: line || 1, needle: needle || null };
    if (ST.srcActiveTab && ST.srcActiveTab.url === f.url && _srcView && _srcView.url === f.url) {
      ST.srcPendingLine = null;
      if (needle) {
        const first = String(needle).split(",")[0].trim();
        const i = _srcView.lines.findIndex(function (l) { return l.indexOf(first) >= 0; });
        if (i >= 0) { gotoSrcLine(i); return; }
      }
      gotoSrcLine((line || 1) - 1); return;
    }
    openSrcTab(f);
  }
  let mapLookup;
  async function showOriginalSource(url, line, column = 1) {
    mapLookup?.abort();
    const controller = new AbortController();
    mapLookup = controller;
    const limit = 1024 * 1024;
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const generated = new URL(url);
      if (generated.origin !== location.origin) throw new Error("Only same-origin source maps are read.");
      async function textOf(target) {
        if (target.origin !== location.origin) throw new Error("Cross-origin source map reads are unavailable.");
        const response = await modules.network.fetch(target.href, { credentials: "same-origin", signal: controller.signal, redirect: "error" });
        if (!response.ok || !response.body) throw new Error("The browser did not expose the source map file.");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let text = "", length = 0;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) return text + decoder.decode();
            length += value.length;
            if (length > limit) throw new Error("The source map file exceeds 1 MiB.");
            text += decoder.decode(value, { stream: true });
          }
        } finally { void reader.cancel().catch(() => {}); }
      }
      const source = ST.srcCache[url] ?? await textOf(generated);
      const directives = source.matchAll(/^[ \t]*(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=\s*([^\s*]+)/gm);
      let reference;
      for (const match of directives) reference = match[1];
      if (!reference) throw new Error("No sourceMappingURL directive was found.");
      const inline = /^data:application\/json(?:;charset=[^;,]+)?(;base64)?,(.*)$/i.exec(reference);
      const mapURL = inline ? generated : new URL(reference, generated);
      const content = inline ? (inline[1] ? new TextDecoder().decode(Uint8Array.from(atob(inline[2]), c => c.charCodeAt(0))) :
        decodeURIComponent(inline[2])) : await textOf(mapURL);
      if (content.length > limit) throw new Error("The source map exceeds 1 MiB.");
      const map = JSON.parse(content);
      const original = sourceMapLocation(map, line, Math.max(0, column - 1));
      if (!original) throw new Error("This generated position has no supported original mapping.");
      if (controller.signal.aborted || !visible) return;
      if (typeof original.content === "string") {
        const virtual = "sourcemap://" + encodeURIComponent(mapURL.href) + "/" + encodeURIComponent(original.file);
        const file = { url: virtual, type: /\.css$/i.test(original.file) ? "css" : "js", name: original.file, isMapped: true };
        cacheSource(virtual, original.content);
        if (!panelShown("sources")) switchTab("sources");
        ST.srcPendingLine = { url: virtual, line: original.line };
        openSrcTab(file);
      } else {
        const root = typeof map.sourceRoot === "string" && map.sourceRoot ? new URL(map.sourceRoot.replace(/\/?$/, "/"), mapURL) : mapURL;
        const originalURL = new URL(original.file, root);
        if (originalURL.origin !== location.origin) throw new Error("Original source content is unavailable to this page.");
        openSourceAt(originalURL.href, original.line);
      }
    } catch (error) {
      if (mapLookup === controller && visible) toast(controller.signal.aborted ? "Source map lookup stopped." : error.message);
    } finally {
      clearTimeout(timeout);
      if (mapLookup === controller) mapLookup = null;
    }
  }

  /* Find in file */
  function findInSource(q, backwards) {
    if (!q) return null;
    const editor = srcCode.querySelector(".mdt-snip-ta");
    if (editor) {
      const matches = [];
      const text = editor.value.toLowerCase(), needle = q.toLowerCase();
      for (let index = text.indexOf(needle); index !== -1; index = text.indexOf(needle, index + needle.length)) matches.push(index);
      if (!matches.length) return null;
      let index = backwards ? matches.findLastIndex(at => at < editor.selectionStart) :
        matches.findIndex(at => at >= editor.selectionEnd);
      if (index < 0) index = backwards ? matches.length - 1 : 0;
      editor.focus({ preventScroll: true });
      editor.setSelectionRange(matches[index], matches[index] + q.length);
      return { n: index + 1, of: matches.length };
    }
    const v = _srcView; if (!v || !q) return 0;
    const ql = q.toLowerCase();
    const hits = [];
    for (let i = 0; i < v.lines.length; i++) if (v.lines[i].toLowerCase().indexOf(ql) >= 0) hits.push(i);
    if (!hits.length) return 0;
    let idx = hits.findIndex(function (h) { return backwards ? h < v.mark : h > v.mark; });
    if (backwards) { const prevs = hits.filter(function (h) { return h < v.mark; }); idx = prevs.length ? hits.indexOf(prevs[prevs.length - 1]) : hits.length - 1; }
    if (idx < 0) idx = 0;
    gotoSrcLine(hits[idx]);
    return { n: idx + 1, of: hits.length };
  }

  onLongPress(srcCode, event => event.target.closest(".mdt-src-line"), (row, x, y) => {
    const url = ST.srcActiveTab?.url;
    const line = Number(row.dataset.line);
    if (url && Number.isInteger(line)) {
      showSrcContextMenu(url, line, row, row.querySelector(".mdt-src-code-txt")?.textContent || "", x, y);
    }
  });

  function toggleBreakpoint(url, line, rowEl) {
    if (!ST.srcBreakpoints.has(url)) ST.srcBreakpoints.set(url, new Set());
    const bps = ST.srcBreakpoints.get(url);
    if (_srcView && _srcView.url === url) _srcView.bps = bps;
    if (bps.has(line)) { bps.delete(line); rowEl?.classList.remove("bp"); }
    else { bps.add(line); rowEl?.classList.add("bp"); }
    renderBreakpoints();
  }

  /* ════════════════════════════════════════════════════════
     SOURCE EDITOR CONTEXT MENU
  ════════════════════════════════════════════════════════ */
  var srcCtxMenu = null;

  function showSrcContextMenu(url, lineNum, rowEl, lineText, x, y) {
    activeDismiss?.();
    /* Remove any existing menu */
    if (srcCtxMenu) { srcCtxMenu.remove(); srcCtxMenu = null; }

    var menu = el("div");
    menu.style.cssText = [
      "position:fixed",
      "z-index:2147483647",
      "background:var(--bg2)",
      "border:1px solid var(--bdr)",
      "border-radius:5px",
      "box-shadow:0 6px 24px rgba(0,0,0,.8)",
      "font-size:12px",
      "font-family:var(--ui)",
      "min-width:210px",
      "overflow:hidden",
      "padding:4px 0",
    ].join(";");

    /* Position — keep inside viewport */
    srcCtxMenu = menu;

    /* ── Helpers ── */
    function mkItem(icon, label, shortcut, action, danger) {
      var item = el("div");
      item.style.cssText = [
        "display:flex",
        "align-items:center",
        "gap:8px",
        "padding:6px 14px",
        "cursor:pointer",
        "color:" + (danger ? "var(--red)" : "var(--wht)"),
        "transition:background .08s",
        "-webkit-tap-highlight-color:transparent",
      ].join(";");
      var ic = el("span"); ic.textContent = icon;
      ic.style.cssText = "font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb = el("span"); lb.textContent = label;
      lb.style.cssText = "flex:1;";
      item.appendChild(ic); item.appendChild(lb);
      if (shortcut) {
        var sc = el("span"); sc.textContent = shortcut;
        sc.style.cssText = "color:var(--dim);font-size:10px;flex-shrink:0;";
        item.appendChild(sc);
      }
      item.addEventListener("mouseenter", function(){ item.style.background = "var(--bg3)"; });
      item.addEventListener("mouseleave", function(){ item.style.background = ""; });
      item.addEventListener("click", function(e) {
        e.stopPropagation();
        closeMenu();
        action();
      });
      return item;
    }

    function mkSep() {
      var s = el("div","mdt-src-ctx-sep"); return s;
    }

    function closeMenu() {
      if (srcCtxMenu) { srcCtxMenu.remove(); srcCtxMenu = null; }
    }

    /* ── Get selected text ── */
    var selText = "";
    try { selText = window.getSelection().toString().trim(); } catch(e){}
    var hasSel = selText.length > 0;

    /* ── Line info header ── */
    var hdr = el("div");
    hdr.style.cssText = "padding:5px 14px 5px;color:var(--dim);font-size:10px;font-family:var(--mono);border-bottom:1px solid var(--bdr);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
    hdr.textContent = "Line " + lineNum + " — " + (url.split("/").pop() || url);
    menu.appendChild(hdr);
    if (/^https?:/.test(url)) menu.append(mkItem("↪", "Show original source from map", "", () => void showOriginalSource(url, lineNum)));

    /* ── Breakpoint section ── */
    var hasBp = ST.srcBreakpoints.has(url) && ST.srcBreakpoints.get(url).has(lineNum);
    menu.appendChild(mkItem(
      hasBp ? "🔴" : "⚪",
      hasBp ? "Remove line bookmark" : "Add line bookmark",
      "Click line number",
      function() { toggleBreakpoint(url, lineNum, rowEl); }
    ));

    /* ── Copy section ── */
    menu.appendChild(mkSep());

    if (hasSel) {
      menu.appendChild(mkItem("⎘", "Copy selection", "", function() {
        void copyText(selText);
      }));
    }

    menu.appendChild(mkItem("📋", "Copy line", "", function() {
      void copyText(lineText);
    }));

    menu.appendChild(mkItem("📄", "Copy file URL", "", function() {
      void copyText(SET.maskCredentials ? maskURL(url) : url);
    }));

    /* ── Search section ── */
    menu.appendChild(mkSep());

    if (hasSel) {
      menu.appendChild(mkItem("🔍", "Search in Console", "", function() {
        switchTab("console");
        /* Pre-fill REPL with selection */
        setTimeout(function() {
          replEl.value = selText;
          replEl.focus();
          autoHRepl();
        }, 100);
      }));

      menu.appendChild(mkItem("🌐", "Search on MDN", "", function() {
        var q = encodeURIComponent(selText);
        /* Open in same tab — works in FF extension context */
        window.open("https://developer.mozilla.org/en-US/search?q=" + q, "_blank");
      }));
    }

    /* ── Navigation ── */
    menu.appendChild(mkSep());

    menu.appendChild(mkItem("⬆", "Go to top", "", function() {
      srcEditorEl.scrollTop = 0;
    }));

    menu.appendChild(mkItem("⬇", "Go to bottom", "", function() {
      srcEditorEl.scrollTop = srcEditorEl.scrollHeight;
    }));

    menu.appendChild(mkItem("🔢", "Go to line…", "", function() {
      var n = prompt("Go to line:", "");
      if (!n) return;
      const line = Number(n);
      if (!Number.isInteger(line) || line < 1 || line > (_srcView?.lines.length || 0)) toast("Enter a line number in this file");
      else gotoSrcLine(line - 1);
    }));

    /* ── Pretty print ── */
    menu.appendChild(mkSep());

    menu.appendChild(mkItem(
      ST.srcPrettyPrint ? "✓" : " ",
      "Pretty print { }",
      "",
      togglePretty
    ));

    menu.appendChild(mkItem("💾", "Download file", "", function() {
      if (!ST.srcActiveTab) return;
      var txt = ST.srcCache[ST.srcActiveTab.url] || "";
      dlText(ST.srcActiveTab.name || "source.js", txt);
    }));

    placeContextMenu(menu, x, y);

    /* Close on outside click or Escape */
    onOutsideClick(menu, closeMenu);
  }

  function renderBreakpoints() {
    bpBody.textContent = "";
    let total = 0;
    ST.srcBreakpoints.forEach((lines, url) => {
      const fname = url.split("/").pop() || url;
      lines.forEach(line => {
        total++;
        const item = el("div","mdt-dbg-bp-item");
        const cb = el("button","mdt-dbg-bp-cb checked"); item.appendChild(cb);
        cb.setAttribute("aria-label", "Remove bookmark from line " + line);
        const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = fname; lbl.title=url; item.appendChild(lbl);
        const loc = sp("mdt-dbg-bp-loc", ":"+line); item.appendChild(loc);
        cb.addEventListener("click", e => { e.stopPropagation(); toggleBreakpoint(url, line, _srcView?.url === url ? _srcView.rows.get(line - 1) : null); });
        item.addEventListener("click", () => openSourceAt(url, line));
        bpBody.appendChild(item);
      });
    });
    if (!total) {
      const e=el("div","mdt-dbg-empty"); e.textContent="No line bookmarks"; bpBody.appendChild(e);
    }
  }

  /* Beautify functions live in beautify.js (injected before this script).
     Aliased here for readability — the module is pure, with no shared state. */
  const _BTY = modules.MDT_BEAUTIFY || {};
  const highlightJS   = _BTY.highlightJS   || function () {};
  const highlightCSS  = _BTY.highlightCSS  || function () {};
  const highlightHTML = _BTY.highlightHTML || function () {};
  const prettifyJS    = _BTY.prettifyJS    || function (s) { return s; };
  const prettifyCSS   = _BTY.prettifyCSS   || function (s) { return s; };
  const prettifyHTML  = _BTY.prettifyHTML  || function (s) { return s; };

  /* ═══════════════════════════════════════════════════════════
     PERFORMANCE
  ═══════════════════════════════════════════════════════════ */
  let _fraf = null;
  function renderPerf() {
    if (_fraf != null) cancelAnimationFrame(_fraf);
    _fraf = null;
    perfScroll.replaceChildren();
    const card = title => {
      const box = el("div", "mdt-pcard"), head = el("h4");
      head.textContent = title;
      box.append(head);
      perfScroll.append(box);
      return box;
    };
    function row(box, title, text = "—") {
      const line = el("div", "mdt-pmrow"), value = sp("mdt-pmv", text);
      line.append(sp("mdt-pmk", title), value);
      box.append(line);
      return value;
    }
    function ms(value) { return value == null ? "—" : value.toFixed(1) + " ms"; }
    function delta(timing, start, end) {
      const from = start === "startTime" ? timing.startTime : timing[start];
      const to = timing[end];
      return to > 0 && Number.isFinite(from) && to >= from && (from > 0 || start === "startTime") ? to - from : null;
    }
    const timeline = card("Observed performance timeline");
    timeline.classList.add("glow-observed-timeline");
    const timelineKind = el("select");
    timelineKind.setAttribute("aria-label", "Timeline track");
    for (const [key, name] of [["all", "All observed tracks"], ["resource", "Resources"], ["longtask", "Long tasks"],
      ["layout-shift", "Layout shifts"], ["paint", "Paint and navigation"], ["event", "Interaction timing"]]) {
      timelineKind.append(new Option(name, key));
    }
    const timelineNote = sp("mdt-net-note");
    const timelineList = el("div", "glow-timeline-list");
    timeline.append(timelineKind, timelineNote, timelineList);
    let latestTimeline = "";
    const timing = (type, name, start, duration = 0) => ({ type, name, start, duration });
    function renderTimeline(data) {
      const observed = modules.vitals.timeline();
      const kind = timelineKind.value;
      const revision = [kind, observed.revision, networkRevision, data.domContentLoaded, data.load].join("/");
      if (revision === latestTimeline) return;
      latestTimeline = revision;
      const resources = ST.net.filter(item => !item.historical && Number.isFinite(item.t0) && item.dur != null).slice(-60);
      const retainedTimeline = [
        ...observed.entries,
        ...resources.map(item => timing("resource", new URL(networkDisplay(item).url).pathname.split("/").pop() || item.type,
          item.t0 - performance.timeOrigin, item.dur)),
        ...(data.domContentLoaded == null ? [] : [timing("paint", "DOMContentLoaded", data.domContentLoaded)]),
        ...(data.load == null ? [] : [timing("paint", "Window load", data.load)]),
      ].filter(item => item.start >= 0 && (kind === "all" || item.type === kind || kind === "paint" && item.type === "largest-contentful-paint"))
        .sort((a, b) => a.start - b.start).slice(-60);
      const capabilities = glowRuntime.configure();
      const unavailable = ["longtask", "layout-shift", "event"].includes(kind) && !capabilities.performanceEntries.includes(kind);
      timelineNote.textContent = unavailable ? "This browser does not expose this Performance Timeline track." :
        retainedTimeline.length ? "Page-observed entries · latest " + retainedTimeline.length + " · durations do not represent CPU stacks." :
          "No entries observed on this track.";
      const start = retainedTimeline[0]?.start || 0;
      const end = retainedTimeline.reduce((max, item) => Math.max(max, item.start + item.duration), start + 1);
      timelineList.replaceChildren(...retainedTimeline.map(item => {
        const entry = el("div", "glow-timeline-row");
        const label = sp("", item.name);
        label.title = item.type + " · " + item.name + " · " + ms(item.start) + " start · " + ms(item.duration);
        const track = sp("glow-timeline-track");
        const bar = el("i");
        bar.style.marginLeft = ((item.start - start) * 100 / (end - start)) + "%";
        bar.style.width = Math.max(.5, item.duration * 100 / (end - start)) + "%";
        track.append(bar);
        entry.append(label, track);
        if (item.node instanceof Element) entry.append(actionRefresh("Reveal element", () => {
          switchTab("elements"); renderDom(document.documentElement, item.node); selectDomNode(item.node);
        }));
        return entry;
      }));
    }
    timelineKind.addEventListener("change", () => renderTimeline(modules.vitals.read()));

    const frames = card("Frame Rate");
    const fps = sp("mdt-fps-big", "— FPS");
    const frameTime = sp("mdt-pmk", " ");
    frames.append(fps, frameTime);

    const navigation = card("Navigation Timing");
    const definitions = [
      ["DNS", "domainLookupStart", "domainLookupEnd"], ["TCP", "connectStart", "connectEnd"],
      ["TTFB", "requestStart", "responseStart"], ["Response", "responseStart", "responseEnd"],
      ["DOM processing", "domInteractive", "domComplete"], ["DOM interactive", "startTime", "domInteractive"],
      ["DOMContentLoaded", "startTime", "domContentLoadedEventEnd"], ["Load", "startTime", "loadEventEnd"],
    ];
    const measurements = definitions.map(([label, start, end]) => ({ start, end, value: row(navigation, label) }));
    const vitals = card("Core Web Vitals");
    const metrics = [
      ["fcp", "First Contentful Paint", 1800, 3000], ["lcp", "Largest Contentful Paint", 2500, 4000],
      ["inp", "Interaction to Next Paint (observed)", 200, 500], ["cls", "Cumulative Layout Shift", 0.1, 0.25],
    ].map(([key, label, low, high]) => ({ key, low, high, value: row(vitals, label) }));
    if (performance.memory) {
      const heap = card("JS Heap");
      for (const [name, value] of Object.entries({
        Used: performance.memory.usedJSHeapSize, Allocated: performance.memory.totalJSHeapSize, Limit: performance.memory.jsHeapSizeLimit,
      })) row(heap, name, fmtBytes(value));
    }
    const resources = card("Resources");
    const resourceRows = el("div");
    resources.append(resourceRows);
    perfScroll.append(timeline);
    let previousRevision = -1;
    function resourceSummary() {
      if (previousRevision === networkRevision) return;
      previousRevision = networkRevision;
      resourceRows.replaceChildren();
      const byType = new Map();
      const captured = ST.net.filter(entry => !entry.historical);
      for (const { type, size } of captured) {
        if (!byType.has(type)) byType.set(type, { total: 0, known: 0, bytes: 0 });
        const stats = byType.get(type);
        stats.total++;
        if (size != null) { stats.known++; stats.bytes += size; }
      }
      if (!captured.length) row(resourceRows, "No resources observed");
      for (const [type, stats] of [...byType].sort(([, a], [, b]) => b.bytes - a.bytes)) {
        row(resourceRows, type + " ×" + stats.total, fmtBytes(stats.known ? stats.bytes : null) +
          (stats.known && stats.known !== stats.total ? " (partial)" : ""));
      }
      const slow = captured.filter(entry => entry.dur != null).sort((a, b) => b.dur - a.dur).slice(0, 5);
      if (slow.length) resourceRows.append(sp("mdt-dsec", "Slowest requests"));
      for (const entry of slow) {
        const { url } = networkDisplay(entry);
        const target = new URL(url);
        const value = row(resourceRows, target.pathname.split("/").pop() || target.hostname, ms(entry.dur));
        value.title = url;
      }
    }
    function updateMeasurements() {
      const t = performance.getEntriesByType("navigation")[0];
      if (t) for (const item of measurements) item.value.textContent = ms(delta(t, item.start, item.end));
      const data = modules.vitals.read();
      renderTimeline(data);
      for (const { key, low, high, value } of metrics) {
        const number = data[key];
        value.textContent = key === "cls" && number != null ? number.toFixed(3) : ms(number);
        value.style.color = number == null ? "var(--dim)" :
          number <= low ? "var(--grn)" : number > high ? "var(--red)" : "var(--yel)";
      }
      resourceSummary();
    }
    updateMeasurements();
    if (!visible || document.hidden) return;
    let previous = 0, sampleAt = 0, measurementsAt = 0, count = 0, total = 0;
    function tick(at) {
      if (!visible || !panelShown("perf") || document.hidden) { _fraf = null; return; }
      if (previous && at - previous < 500) { count++; total += at - previous; }
      previous = at;
      if (at - sampleAt >= 250 && count) {
        fps.textContent = Math.round(count * 1000 / total) + " FPS";
        frameTime.textContent = "  " + (total / count).toFixed(1) + " ms/frame";
        count = total = 0;
        sampleAt = at;
      }
      if (at - measurementsAt >= 850) { updateMeasurements(); measurementsAt = at; }
      _fraf = requestAnimationFrame(tick);
    }
    _fraf = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && panelShown("perf")) renderPerf();
  });

  /* ═══════════════════════════════════════════════════════════
     APPLICATION PANEL
  ═══════════════════════════════════════════════════════════ */

  /* ── Nav tree definition ── */
  var APP_NAV = [
    { section:"Application", items:[
      { id:"manifest",  label:"Manifest",         icon:"📋" },
      { id:"sw",        label:"Service Workers",  icon:"⚙" },
    ]},
    { section:"Storage", items:[
      { id:"local",     label:"Local storage",    icon:"🗄", expandable:true },
      { id:"session",   label:"Session storage",  icon:"🗄", expandable:true },
      { id:"indexeddb", label:"IndexedDB",         icon:"🗃", expandable:true },
      { id:"cookies",   label:"Cookies",           icon:"🍪", expandable:true },
      { id:"cache",     label:"Cache storage",    icon:"📦", expandable:true },
      { id:"shared",    label:"Shared storage",   icon:"🔗" },
      { id:"quota",     label:"Storage quota",    icon:"▤" },
    ]},
    { section:"Background Services", items:[
      { id:"bgfetch",   label:"Background Fetch", icon:"📥" },
      { id:"bgsync",    label:"Background Sync",  icon:"🔄" },
    ]},
  ];

  function renderStorage() {
    /* Build left nav */
    if (!appCurrentSection) appCurrentSection = "local";
    appNav.textContent = "";
    APP_NAV.forEach(function(sec) {
      var hdr = el("div","mdt-app-section-hdr"); hdr.textContent = sec.section; appNav.appendChild(hdr);
      sec.items.forEach(function(item) {
        var navItem = el("div","mdt-app-nav-item"+(appCurrentSection===item.id?" sel":""));
        navItem.dataset.section = item.id; navItem.setAttribute("aria-label", item.label);
        var icon = el("span","nav-icon"); icon.textContent = item.icon; navItem.appendChild(icon);
        navItem.appendChild(tx(" "+item.label));
        navItem.addEventListener("click",function(){
          appCurrentSection = item.id;
          appNav.querySelectorAll(".mdt-app-nav-item").forEach(function(n){n.classList.remove("sel");});
          navItem.classList.add("sel");
          loadAppSection(item.id);
          /* Mobile: close nav after selection */
          if (IS_MOBILE) setStorageNavigator(false);
        });
        appNav.appendChild(navItem);
        /* Expandable: add sub-items */
        if (item.expandable) {
          var sub = el("div","mdt-app-nav-item sub"+(appCurrentSection===item.id+"-sub"?" sel":""));
          sub.style.paddingLeft="32px"; sub.style.fontSize="10px";
          sub.textContent = location.hostname || "localhost";
          sub.addEventListener("click",function(e){
            e.stopPropagation();
            appCurrentSection = item.id; navItem.click();
          });
          appNav.appendChild(sub);
        }
      });
    });

    loadAppSection(appCurrentSection);
  }

  let appRevision = 0;
  let appClearing = false;
  let appManifestRequest;
  let idbSelection = 0;
  function loadAppSection(id) {
    appManifestRequest?.abort();
    appManifestRequest = null;
    const revision = ++appRevision;
    idbSelection++;
    appTableWrap.replaceChildren();
    appPreview.replaceChildren();
    appPreview.classList.add("hidden");
    appFilter.value = "";
    appCurrentRows = [];
    appSelRow = null;
    const canClear = ["local", "session", "cookies"].includes(id) || id === "cache" && Boolean(window.caches);
    appClearBtn.disabled = !canClear || appClearing;
    appClearBtn.title = canClear ? "Clear this storage section" : "This section has no page-accessible clear operation";
    try {
      switch (id) {
        case "local": loadKeyValueStore("localStorage", localStorage); break;
        case "session": loadKeyValueStore("sessionStorage", sessionStorage); break;
        case "cookies": loadCookiesTable(); break;
        case "indexeddb": void loadIndexedDB(revision); break;
        case "cache": void loadCacheStorage(revision); break;
        case "manifest": void loadManifest(revision); break;
        case "quota": void loadStorageQuota(revision); break;
        case "sw": void loadServiceWorkers(revision); break;
        case "bgfetch": case "bgsync": void loadBackgroundServices(id, revision); break;
        case "shared":
          showEmptyState("Shared Storage|Safari does not expose a page API to enumerate keys and values.", "🔒");
          break;
      }
    } catch (error) { showEmptyState("Storage unavailable|" + error.message, "⚠"); }
  }
  async function loadStorageQuota(revision) {
    if (!glowRuntime.configure().storageEstimate) {
      showEmptyState("Storage quota|The browser does not expose Navigator Storage estimates here.", "▤");
      return;
    }
    try {
      const estimate = await navigator.storage.estimate();
      let persisted;
      try { persisted = await navigator.storage.persisted?.(); } catch { /* Optional indicator. */ }
      if (appRevision !== revision) return;
      const facts = [
        ["Origin", location.origin], ["Estimated usage", fmtBytes(estimate.usage)],
        ["Estimated quota", fmtBytes(estimate.quota)], ["Persistent storage", typeof persisted === "boolean" ? (persisted ? "Granted" : "Not granted") : "Unavailable"],
      ];
      for (const [name, bytes] of Object.entries(estimate.usageDetails || {})) facts.push([name, fmtBytes(bytes)]);
      for (const [name, value] of facts) {
        const row = el("div", "mdt-drow");
        row.append(sp("mdt-dk", name), sp("mdt-dv", value));
        appTableWrap.append(row);
      }
    } catch (error) { appProblem(revision, "Storage quota unavailable", error); }
  }
  function appProblem(revision, label, error) {
    if (revision === appRevision) showEmptyState(label + "|" + error.message, "⚠");
  }
  function saveStorage(action) {
    try { action(); loadAppSection(appCurrentSection); }
    catch (error) {
      toast("Could not change storage: " + error.message);
      loadAppSection(appCurrentSection);
    }
  }

  /* ── Editable key/value table (localStorage / sessionStorage) ── */
  function showPreview(text) {
    appPreview.classList.remove("hidden");
    appPreview.textContent = "";
    let parsed, ok = false;
    try { parsed = JSON.parse(text); ok = typeof parsed === "object" && parsed !== null; } catch (e) {}
    if (ok && INS) appPreview.appendChild(INS.render(parsed, { expanded: true }));
    else appPreview.textContent = text == null ? "(null)" : String(text);
  }
  function inlineEdit(td, value, onCommit) {
    if (td.querySelector("input,textarea")) return;
    const multi = String(value).length > 60 || String(value).indexOf("\n") >= 0;
    const inp = el(multi ? "textarea" : "input", "mdt-app-edit");
    inp.value = value == null ? "" : String(value);
    td.textContent = ""; td.appendChild(inp); inp.focus(); inp.select();
    let done = false;
    const finish = function (save) {
      if (done) return; done = true;
      if (save && inp.value !== String(value)) onCommit(inp.value); else loadAppSection(appCurrentSection);
    };
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (!multi || e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(true); }
      if (e.key === "Escape") { e.preventDefault(); finish(false); }
    });
    inp.addEventListener("blur", function () { finish(true); });
  }
  function isGlowStorageKey(store, key) {
    return key.startsWith("glow:");
  }
  function loadKeyValueStore(name, store) {
    const rows = [];
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key == null || isGlowStorageKey(store, key)) continue;
      rows.push({ key, val: store.getItem(key) });
    }
    rows.sort(function (a, b) { return a.key.localeCompare(b.key); });
    appCurrentRows = rows.map(function (r) { return [r.key, r.val]; });
    const table = el("table", "mdt-app-table");
    const hr = el("tr"); ["Key", "Value", ""].forEach(function (h) { const th = el("th"); th.textContent = h; hr.appendChild(th); });
    const thead = el("thead"); thead.appendChild(hr); table.appendChild(thead);
    const tbody = el("tbody");
    rows.forEach(function (r) {
      const tr = el("tr");
      const tk = el("td"); tk.textContent = r.key; tk.title = "Double-click to rename";
      const tv = el("td"); tv.textContent = SET.maskCredentials ? credentialField(r.key) ? maskedValue : maskText(r.val) : r.val; tv.title = "Double-click or hold to edit";
      const td = el("td"); const del = el("button", "mdt-app-tbtn danger"); del.textContent = "✕"; del.title = "Delete";
      del.addEventListener("click", e => { e.stopPropagation(); saveStorage(() => store.removeItem(r.key)); });
      td.appendChild(del);
      tr.appendChild(tk); tr.appendChild(tv); tr.appendChild(td);
      tr.addEventListener("click", function () { tbody.querySelectorAll("tr").forEach(function (x) { x.classList.remove("sel"); }); tr.classList.add("sel"); showPreview(tv.textContent); });
      const rename = () => inlineEdit(tk, r.key, key => saveStorage(() => {
        if (isGlowStorageKey(store, key)) throw new Error("This name is reserved for Glow.");
        if (key === r.key) return;
        if (store.getItem(key) != null && !confirm("Replace the existing value for “" + key + "”?")) return;
        store.setItem(key, r.val ?? "");
        store.removeItem(r.key);
      }));
      const edit = () => inlineEdit(tv, r.val, value => saveStorage(() => store.setItem(r.key, value)));
      for (const [cell, action] of [[tk, rename], [tv, edit]]) {
        cell.tabIndex = 0;
        cell.addEventListener("dblclick", action);
        cell.addEventListener("keydown", event => {
          if (event.currentTarget === event.target && event.key === "Enter") { event.preventDefault(); action(); }
        });
        longPressEdit(cell, action);
      }
      tbody.appendChild(tr);
    });
    // add row
    const add = el("tr", "mdt-app-addrow");
    const ak = el("td"), av = el("td"), ab = el("td");
    const ki = el("input", "mdt-app-edit"); ki.placeholder = "new key";
    const vi = el("input", "mdt-app-edit"); vi.placeholder = "value"; vi.setAttribute("aria-label", "Storage value");
    const ok = el("button", "mdt-app-tbtn"); ok.textContent = "+"; ok.title = "Add";
    const doAdd = () => saveStorage(() => {
      if (isGlowStorageKey(store, ki.value)) throw new Error("This name is reserved for Glow.");
      if (store.getItem(ki.value) != null && !confirm("Replace the existing value for “" + ki.value + "”?")) return;
      store.setItem(ki.value, vi.value);
    });
    ok.addEventListener("click", doAdd);
    vi.addEventListener("keydown", function (e) { if (e.key === "Enter") doAdd(); });
    ki.addEventListener("keydown", function (e) { if (e.key === "Enter") vi.focus(); });
    ak.appendChild(ki); av.appendChild(vi); ab.appendChild(ok);
    add.appendChild(ak); add.appendChild(av); add.appendChild(ab);
    tbody.appendChild(add);
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
    const hint = el("div", "mdt-app-hint"); hint.textContent = rows.length + " item(s) · double-click (long-press on mobile) a cell to edit · values are written to the page's " + name;
    appTableWrap.appendChild(hint);
  }
  function longPressEdit(node, fn) {
    onLongPress(node, event => event.target.closest("input,textarea") ? null : node, fn);
  }

  function visibleCookies() {
    return document.cookie.split(";").map(entry => entry.trim()).filter(Boolean).map(entry => {
      const eq = entry.indexOf("=");
      return { name: eq < 0 ? entry : entry.slice(0, eq), val: eq < 0 ? "" : entry.slice(eq + 1) };
    });
  }
  function deleteVisibleCookie(name) {
    const dirs = location.pathname.split("/").filter(Boolean);
    const paths = new Set(["/"]);
    let path = "";
    for (const dir of dirs) { path += "/" + dir; paths.add(path); paths.add(path + "/"); }
    const labels = location.hostname.split(".");
    const domains = ["", ...labels.slice(0, -1).map((_, index) => "; domain=" + labels.slice(index).join("."))];
    const secure = location.protocol === "https:" ? "; Secure" : "";
    for (const domain of domains) for (const path of paths) {
      document.cookie = name + "=; Max-Age=0; path=" + path + domain + secure;
    }
  }

  /* ── Cookies exposed through document.cookie ── */
  function loadCookiesTable() {
    const rows = visibleCookies();
    appCurrentRows = rows.map(function (r) { return [r.name, r.val]; });
    const table = el("table", "mdt-app-table");
    const hr = el("tr"); ["Name", "Value", "Size", ""].forEach(function (h) { const th = el("th"); th.textContent = h; hr.appendChild(th); });
    const thead = el("thead"); thead.appendChild(hr); table.appendChild(thead);
    const tbody = el("tbody");
    const setCookie = function (n, v) {
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(n) || /[;\r\n\x00-\x1f]/.test(v)) {
        throw new Error("Cookie names must be valid tokens and values cannot contain semicolons or control characters.");
      }
      document.cookie = n + "=" + v + "; path=/";
      if (!document.cookie.split(";").some(value => value.trim() === n + "=" + v)) {
        throw new Error("Safari did not make the new cookie visible on this page.");
      }
    };
    rows.forEach(function (r) {
      const tr = el("tr");
      const tn = el("td"); tn.textContent = r.name;
      const tv = el("td"); tv.textContent = SET.maskCredentials ? maskedValue : r.val; tv.title = "Double-click to edit";
      const ts2 = el("td"); ts2.textContent = (r.name.length + r.val.length) + " B";
      const td = el("td"); const del = el("button", "mdt-app-tbtn danger"); del.textContent = "✕";
      del.title = "Delete visible cookie " + r.name;
      del.addEventListener("click", function (e) { e.stopPropagation(); saveStorage(() => {
        deleteVisibleCookie(r.name);
        if (visibleCookies().some(cookie => cookie.name === r.name)) throw new Error("Safari still exposes this cookie after deletion.");
      }); });
      td.appendChild(del);
      tr.appendChild(tn); tr.appendChild(tv); tr.appendChild(ts2); tr.appendChild(td);
      tr.addEventListener("click", function () { tbody.querySelectorAll("tr").forEach(function (x) { x.classList.remove("sel"); }); tr.classList.add("sel"); let dec = r.val; try { dec = decodeURIComponent(r.val); } catch (e) {} showPreview(SET.maskCredentials ? maskedValue : dec); });
      const edit = () => inlineEdit(tv, r.val, value => saveStorage(() => setCookie(r.name, value)));
      tv.addEventListener("dblclick", edit); longPressEdit(tv, edit);
      tbody.appendChild(tr);
    });
    const add = el("tr", "mdt-app-addrow");
    const ki = el("input", "mdt-app-edit"); ki.placeholder = "name";
    const vi = el("input", "mdt-app-edit"); vi.placeholder = "value";
    const ok = el("button", "mdt-app-tbtn"); ok.textContent = "+";
    const doAdd = () => { if (ki.value) saveStorage(() => setCookie(ki.value, vi.value)); };
    ok.addEventListener("click", doAdd); vi.addEventListener("keydown", function (e) { if (e.key === "Enter") doAdd(); });
    [ki, vi].forEach(function (i) { const c = el("td"); c.appendChild(i); add.appendChild(c); });
    add.appendChild(el("td")); const c3 = el("td"); c3.appendChild(ok); add.appendChild(c3);
    tbody.appendChild(add);
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
    const hint = el("div", "mdt-app-hint"); hint.textContent = rows.length + " cookie(s) visible to the page. Safari keeps HttpOnly cookies and wire Cookie/Set-Cookie headers private from page scripts.";
    appTableWrap.appendChild(hint);
  }

  /* ── IndexedDB: databases → object stores → records ── */
  function openExistingDB(name) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name);
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => reject(request.error || new Error("Could not open the database."));
      let blocked = false;
      request.onblocked = () => { blocked = true; reject(new Error("Another tab is blocking this database.")); };
      request.onsuccess = () => {
        if (blocked) request.result.close();
        else resolve(request.result);
      };
    });
  }
  async function loadIndexedDB(revision) {
    try {
      if (typeof window.indexedDB?.databases !== "function") {
        if (revision === appRevision) showEmptyState("IndexedDB names unavailable|Safari does not expose database enumeration in this context.", "🗃");
        return;
      }
      const databases = await indexedDB.databases();
      if (revision !== appRevision) return;
      if (!databases.length) { showEmptyState("No IndexedDB databases", "🗃"); return; }
      for (const { name, version } of databases) {
        if (revision !== appRevision || typeof name !== "string") continue;
        const box = el("div", "mdt-idb-db");
        const stores = el("div");
        box.append(sp("mdt-dsec", name + (version == null ? "" : " · v" + version)), stores);
        appTableWrap.append(box);
        stores.textContent = "Opening…";
        try {
          const database = await openExistingDB(name);
          const names = Array.from(database.objectStoreNames);
          database.close();
          if (revision !== appRevision) return;
          stores.replaceChildren();
          for (const storeName of names) {
            const button = el("button", "mdt-chip");
            button.textContent = storeName;
            button.addEventListener("click", () => void showIdbStore(name, storeName, revision));
            stores.append(button);
          }
          if (!names.length) stores.textContent = "No object stores";
        } catch (error) { if (revision === appRevision) stores.textContent = error.message; }
      }
    } catch (error) { appProblem(revision, "IndexedDB unavailable", error); }
  }

  async function showIdbStore(name, storeName, revision) {
    const selection = ++idbSelection;
    const active = () => revision === appRevision && selection === idbSelection;
    appPreview.classList.remove("hidden");
    appPreview.textContent = "Loading " + storeName + "…";
    let database;
    try {
      database = await openExistingDB(name);
      if (!active()) return;
      const tx = database.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const records = [];
      const limit = 200;
      const rows = await new Promise((resolve, reject) => {
        const request = store.openCursor();
        tx.onabort = () => reject(tx.error || new Error("Read cancelled."));
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const cursor = request.result;
          if (!active() || !cursor || records.length >= limit) {
            resolve({ records, more: Boolean(cursor) });
            return;
          }
          records.push({ key: cursor.key, value: cursor.value });
          cursor.continue();
        };
      });
      if (!active()) return;
      const frag = document.createDocumentFragment();
      frag.append(sp("mdt-dsec", storeName + " · " + (rows.more ? "first " : "") + rows.records.length + " records"));
      for (const rec of rows.records) {
        const element = el("div", "mdt-idb-rec");
        element.append(sp("mdt-i-key", (INS ? INS.summary(rec.key, 1) : String(rec.key)) + ": "));
        element.append(INS ? INS.render(rec.value, {}) : document.createTextNode(String(rec.value)));
        frag.append(element);
      }
      appPreview.replaceChildren(frag);
    } catch (error) { if (active()) appPreview.textContent = error.message; }
    finally { database?.close(); }
  }

  async function loadCacheStorage(revision) {
    try {
      if (!window.caches) { showEmptyState("Cache Storage unavailable", "📦"); return; }
      const names = await caches.keys();
      if (revision !== appRevision) return;
      if (!names.length) { showEmptyState("No caches found", "📦"); return; }
      const tasks = names.map(async name => {
        const requests = await (await caches.open(name)).keys();
        return [name, String(requests.length), "—", { name, requests }];
      });
      const results = await Promise.allSettled(tasks);
      if (revision !== appRevision) return;
      const rows = results.map((result, index) => result.status === "fulfilled" ? result.value :
        [names[index], "Unavailable", "—", { name: names[index], error: result.reason.message }]);
      buildTable(["Cache Name", "Entries", "Size"], rows, (_, meta) => {
        appPreview.classList.remove("hidden");
        const list = meta.requests || [];
        appPreview.textContent = meta.error || "Cache: " + meta.name + "\nEntries: " + list.length + "\n" +
          list.slice(0, 60).map(request => SET.maskCredentials ? maskURL(request.url) : request.url).join("\n") +
          (list.length > 60 ? "\nShowing the first 60 URLs." : "");
      });
    } catch (error) { appProblem(revision, "Cache Storage unavailable", error); }
  }

  async function loadManifest(revision) {
    const link = document.querySelector('link[rel~="manifest"][href]');
    if (!link) { showEmptyState("No manifest linked from this page", "📋"); return; }
    const request = new AbortController();
    appManifestRequest = request;
    try {
      const response = await modules.network.fetch(link.href, {
        credentials: link.crossOrigin === "use-credentials" && new URL(link.href).origin === location.origin ? "include" : "omit",
        signal: request.signal,
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const manifest = await response.json();
      if (revision !== appRevision) return;
      if (manifest == null || typeof manifest !== "object") throw new Error("Manifest JSON must be an object.");
      const rows = Object.entries(manifest).map(([name, value]) => [
        name, JSON.stringify(value), { name, value },
      ]);
      buildTable(["Property", "Value"], rows, (_, item) => showPreview(JSON.stringify(item.value, null, 2)));
    } catch (error) { if (!request.signal.aborted) appProblem(revision, "Could not load manifest", error); }
  }

  async function loadServiceWorkers(revision) {
    try {
      if (!navigator.serviceWorker) { showEmptyState("Service Workers unavailable", "⚙"); return; }
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (revision !== appRevision) return;
      if (!registrations.length) { showEmptyState("No Service Workers registered", "⚙"); return; }
      const showURL = url => SET.maskCredentials ? maskURL(url) : url;
      const rows = registrations.flatMap(registration => {
        const workers = ["installing", "waiting", "active"].map(role => ({ role, worker: registration[role] })).filter(item => item.worker);
        if (!workers.length) workers.push({ role: "registration", worker: null });
        return workers.map(({ role, worker }) => [
          showURL(registration.scope), worker?.state || "—", showURL(worker?.scriptURL) || "—", { role, registration, worker },
        ]);
      });
      buildTable(["Scope", "State", "Script URL"], rows, (_, { role, registration, worker }) => {
        appPreview.classList.remove("hidden");
        appPreview.textContent = "Scope: " + showURL(registration.scope) + "\nRole: " + role +
          "\nState: " + (worker?.state || "—") + "\nScript: " + (showURL(worker?.scriptURL) || "—");
      });
    } catch (error) { appProblem(revision, "Service Workers unavailable", error); }
  }

  async function loadBackgroundServices(id, revision) {
    const label = id === "bgfetch" ? "Background Fetch" : "Background Sync";
    try {
      if (!navigator.serviceWorker || typeof window.ServiceWorkerRegistration !== "function") {
        showEmptyState(label + " unavailable|Service Worker registrations are not exposed in this context.", "🔒");
        return;
      }
      const proto = ServiceWorkerRegistration.prototype;
      const property = id === "bgfetch" ? "backgroundFetch" : "sync";
      if (!(property in proto) && !(id === "bgsync" && "periodicSync" in proto)) {
        showEmptyState(label + " unavailable|Safari does not expose this registration API.", "🔒");
        return;
      }
      const registrations = await navigator.serviceWorker.getRegistrations();
      const values = await Promise.all(registrations.map(async registration => {
        const groups = id === "bgfetch" ? [["Fetch", await registration.backgroundFetch?.getIds?.()]] :
          [["One-off", await registration.sync?.getTags?.()], ["Periodic", await registration.periodicSync?.getTags?.()]];
        return groups.flatMap(([name, entries]) => (entries || []).map(value =>
          [value, name, registration.scope, { value, name, scope: registration.scope }]));
      }));
      if (revision !== appRevision) return;
      const rows = values.flat();
      if (!rows.length) { showEmptyState("No " + label + " registrations", "📭"); return; }
      buildTable(["Registration", "Kind", "Scope"], rows, (_, item) => showPreview(JSON.stringify(item, null, 2)));
    } catch (error) { appProblem(revision, label + " unavailable", error); }
  }

  /* ── Generic table builder ── */
  function buildTable(cols, rows, onSelect, onDelete) {
    var table = el("table","mdt-app-table");
    /* Header */
    var thead = el("thead"); var hrow = el("tr");
    cols.forEach(function(c){ var th=el("th"); th.textContent=c; hrow.appendChild(th); });
    /* Delete col header */
    var delTh = el("th"); delTh.textContent=""; delTh.style.width="24px"; hrow.appendChild(delTh);
    thead.appendChild(hrow); table.appendChild(thead);
    /* Body */
    var tbody = el("tbody");
    rows.forEach(function(row) {
      var meta = row[row.length-1]; // last element is metadata object
      var tr = el("tr");
      row.slice(0,-1).forEach(function(cell) {
        var td = el("td"); td.textContent = cell; td.title = String(cell); tr.appendChild(td);
      });
      /* Delete button cell */
      var delTd = el("td");
      var delBtn = el("button","mdt-app-tbtn danger");
      delBtn.textContent="✕"; delBtn.style.cssText="padding:1px 4px;font-size:10px;";
      delBtn.title = "Delete";
      /* 3.x called onSelect() here while building, which opened the preview
         of the last row by itself. Deletion is now an explicit callback. */
      if (typeof onDelete === "function") {
        delBtn.addEventListener("click",function(e){ e.stopPropagation(); onDelete(meta); });
      } else {
        delBtn.style.display="none";
      }
      delTd.appendChild(delBtn); tr.appendChild(delTd);
      /* Row click */
      tr.addEventListener("click", function() {
        tbody.querySelectorAll("tr").forEach(function(r){r.classList.remove("sel");});
        tr.classList.add("sel"); appSelRow=row;
        onSelect(tr, meta);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
  }

  /* ── Empty state ── */
  function showEmptyState(msg, icon) {
    appTableWrap.textContent = "";
    var wrap = el("div","mdt-app-empty");
    var ic = el("div","mdt-app-empty-icon"); ic.textContent = icon||"📭"; wrap.appendChild(ic);
    var msgs = msg.split("|");
    var title = el("div","mdt-app-empty-title"); title.textContent = msgs[0]; wrap.appendChild(title);
    if (msgs[1]) { var sub=el("div","mdt-app-empty-sub"); sub.textContent=msgs[1]; wrap.appendChild(sub); }
    appTableWrap.appendChild(wrap);
  }

  /* ── Filter table rows ── */
  function appFilterTable(q) {
    if (!appTableWrap) return;
    var trs = appTableWrap.querySelectorAll("tbody tr");
    q = q.toLowerCase();
    trs.forEach(function(tr) {
      tr.style.display = tr.classList.contains("mdt-app-addrow") || !q || tr.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  }

  /* ── Clear current section ── */
  async function appClearCurrent() {
    const id = appCurrentSection;
    const label = { local: "page localStorage", session: "page sessionStorage", cookies: "cookies visible to this page", cache: "Cache Storage" }[id];
    if (!label || appClearBtn.disabled || !confirm("Clear " + label + "?")) return;
    appClearing = appClearBtn.disabled = true;
    try {
      if (id === "local" || id === "session") {
        const store = id === "local" ? localStorage : sessionStorage;
        const keys = Array.from({ length: store.length }, (_, index) => store.key(index));
        for (const key of keys) if (key != null && !isGlowStorageKey(store, key)) store.removeItem(key);
      } else if (id === "cookies") {
        for (const name of new Set(visibleCookies().map(cookie => cookie.name))) deleteVisibleCookie(name);
        if (visibleCookies().length) throw new Error("Some cookies could not be removed.");
      } else {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      }
      toast("Cleared " + label);
    } catch (error) {
      toast("Could not completely clear " + label + ": " + error.message);
    } finally {
      appClearing = false;
      loadAppSection(appCurrentSection);
    }
  }

  /* Legacy stubs */
  function mkStoreSec(){} function mkCookies(){} async function mkIDB(){} async function mkCacheAPI(){}

  /* ═══════════════════════════════════════════════════════════
     GUIDE PANEL — Cinematic interactive tutorial
  ═══════════════════════════════════════════════════════════ */
  var guideStep = 0;
  var guidePlaying = false;
  var guideTimer = null;

  var GUIDE_STEPS = [
    { icon:"🛠", title:"Welcome to Glow", subtitle:"Developer tools for Safari on iPhone",
      body:"Glow gives you a full developer toolbox right inside your mobile browser. This guide will walk you through every feature step by step.",
      action:null, tab:null },
    { icon:"📏", title:"Resize the Panel", subtitle:"Drag to make it bigger or smaller",
      body:"Drag the top handle to resize. Tap the square beside minimize to fill the visible page. Tap it again to restore the previous height.",
      highlight:"#mdt-handle", action:null, tab:null },
    { icon:"🏠", title:"Elements — Inspect the DOM", subtitle:"See the full HTML structure",
      body:"The Elements tab shows every HTML element on the page in a collapsible tree. Click ▶ to expand a node. Click any row to select it and see its styles on the right.",
      highlight:null, action:function(){switchTab("elements");renderDom(document.documentElement);}, tab:"elements" },
    { icon:"🎯", title:"Pick Any Element", subtitle:"Click on the page to inspect it",
      body:"Click the cursor icon (←) in the Elements toolbar to activate the inspector. Then tap any element on the page — it highlights blue and jumps to it in the tree. Press Esc to cancel.",
      highlight:null, action:function(){switchTab("elements");startInspect();}, tab:"elements" },
    { icon:"🎨", title:"Edit CSS Live", subtitle:"Click any value in the Styles panel to edit",
      body:"Select an element, then look at the Styles sidebar on the right. Tap any CSS value to edit it. Press Enter to apply — the change happens instantly on the page. Use ↑/↓ to nudge numbers.",
      action:function(){switchTab("elements");}, tab:"elements" },
    { icon:"✏️", title:"Edit HTML", subtitle:"Long-press any row to open the editor",
      body:"Long-press (hold 0.6s on mobile, right-click on desktop) any row in the DOM tree. A menu appears with options: Edit as HTML opens a full editor, or you can add/remove elements directly.",
      action:function(){switchTab("elements");}, tab:"elements" },
    { icon:"⌨️", title:"Console & REPL", subtitle:"Run JavaScript right in the page",
      body:"The Console tab shows all page logs, errors and warnings. The REPL at the bottom lets you type JavaScript and run it in the page context. Try: document.title and press Enter.",
      action:function(){switchTab("console");replEl.focus();}, tab:"console" },
    { icon:"📡", title:"Network Monitor", subtitle:"Inspect requests Safari exposes to the page",
      body:"Tap a request for the available headers, payload, response, preview and timings. Filter with status:404, method:post, domain:… or -text. Copy captured HTTP requests as cURL or fetch(), or export the log as HAR.",
      action:function(){switchTab("network");}, tab:"network" },
    { icon:"📄", title:"Sources — Browse Scripts", subtitle:"View files, bookmark lines and add logpoints",
      body:"Select a file to view the available source with syntax highlighting. Tap a line number to bookmark it. Use { } to pretty-print. The Debugger sidebar offers watch expressions and logpoints.",
      action:function(){switchTab("sources");showSourceNavigator("page");collectSources();}, tab:"sources" },
    { icon:"🗄", title:"Application — Storage & Cookies", subtitle:"Inspect and delete stored data",
      body:"The Application tab shows localStorage, sessionStorage, Cookies, IndexedDB, Cache Storage and Service Workers. Click any row to preview its value.",
      action:function(){switchTab("storage");}, tab:"storage" },
    { icon:"⚡", title:"Performance & Web Vitals", subtitle:"Measure FPS and core metrics",
      body:"The Performance tab shows live FPS, the Core Web Vitals (FCP, LCP, INP, CLS) and Navigation Timing, plus a summary of the resources the page loaded and the slowest requests. Green = good, yellow = needs improvement, red = poor.",
      action:function(){switchTab("perf");}, tab:"perf" },
    { icon:"\ud83d\uddfc", title:"Pharos — page audits", subtitle:"Performance, accessibility, best practices, SEO",
      body:"The Pharos tab audits the page like Lighthouse does: Core Web Vitals scored with Lighthouse's curves, about 50 checks on accessibility (contrast, labels, names, touch targets…), best practices and SEO, each category scored from 0 to 100. Tap a failing element to see it in Elements. Use \u201cReload & analyze\u201d for clean performance numbers, and export the report as HTML or JSON.",
      action:function(){ switchTab(pluginState.pharos ? "pharos" : "console"); }, tab:"pharos" },
    { icon:"\u269b", title:"React, Preact, Vue & Angular", subtitle:"Component trees, props, state, hooks, signals",
      body:"Framework tabs appear by themselves when the page uses React (16\u201319), Preact 10, Vue (2 and 3) or Angular (9+), production builds included. Select a component to see its props, state, hooks, setup/data/computed or inputs/outputs/signals, edit state live with \u270e, and send it to the console as $r / $vm / $ng. Use \u2316 Pick to select a component by tapping the page.",
      action:function(){ switchTab(pluginState.react ? "react" : "console"); }, tab:"react" },
    { icon:"\ud83e\udde0", title:"State — Redux, Zustand, NgRx\u2026", subtitle:"Actions, state, diff, time travel",
      body:"The State tab works with every library that supports Redux DevTools: Redux, Redux Toolkit, Zustand (devtools middleware), NgRx, Jotai and more. See each action, the state after it and what changed, jump back to any earlier state, or dispatch an action by hand. Reload the page once after opening Glow, so the stores can connect.",
      action:function(){ switchTab("state"); }, tab:"state" },
    { icon:"\ud83d\udc1e", title:"Debugging without pausing", subtitle:"Watch, logpoints, CSP",
      body:"Sources › Debugger shows watch expressions, logpoints, listeners, and CSP violations. For breakpoints and stepping on iPhone, use Safari Web Inspector on a Mac.",
      action:function(){ switchTab("sources"); if (ST.srcDbgCollapsed) srcDbgToggle.click(); }, tab:"sources" },
    { icon:"\ud83e\udde9", title:"Plugins", subtitle:"Add your own tabs",
      body:"Every extra tab is a plugin — React and Vue included. Your own web app can add a tab too: window.MobiDevTools.registerPanel({ id, title, render(container, api) {\u2026} }). See PLUGINS.md in the source package for the full API.",
      action:null, tab:null },
    { icon:"📱", title:"Safari on iPhone", subtitle:"Touch-optimized controls",
      body:"Long-press = right-click\nTap handle to resize\nFiles/Debugger buttons toggle sidebars in Sources\nAll inputs have autocorrect off\nFloating shield button reopens panel\nEsc cancels inspect mode",
      action:null, tab:null },
    { icon:"🎉", title:"You're Ready!", subtitle:"Start debugging like a pro",
      body:"You now know everything MobiDevTools can do. Close this guide and start exploring. Open any website, tap your extension icon, and inspect away. Happy debugging!",
      action:null, tab:null }
  ];

  function renderGuide() {
    guideScroll.textContent = "";

    var total = GUIDE_STEPS.length;
    var step = GUIDE_STEPS[guideStep] || GUIDE_STEPS[0];

    /* ── Outer wrapper ── */
    var wrap = el("div", "mdt-guide-stage");
    wrap.style.cssText = "display:flex;flex-direction:column;height:100%;background:var(--bg);";

    /* ── Progress bar ── */
    var progBar = el("div", "mdt-guide-meter");
    progBar.style.cssText = "height:3px;background:var(--bg3);flex-shrink:0;";
    var progFill = el("div", "mdt-guide-meter-fill");
    progFill.style.cssText = "height:100%;background:var(--acc);transition:width .4s ease;width:"+(Math.round((guideStep+1)/total*100))+"%";
    progBar.appendChild(progFill); wrap.appendChild(progBar);

    /* ── Step counter ── */
    var counter = el("div");
    counter.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:8px 14px 0;flex-shrink:0;";
    var stLabel = el("span"); stLabel.style.cssText="font-size:10px;color:var(--dim);font-family:var(--ui);";
    stLabel.textContent = "STEP "+(guideStep+1)+" OF "+total;
    var dots = el("div"); dots.style.cssText="display:flex;gap:4px;";
    for (var di=0;di<total;di++){
      var dot=el("div", "mdt-guide-dot"+(di===guideStep?" on":di<guideStep?" done":""));
      dot.style.cssText="width:"+(di===guideStep?"16":"5")+"px;height:5px;border-radius:3px;background:"+(di===guideStep?"var(--acc)":di<guideStep?"var(--grn)":"var(--bg3)")+";transition:all .3s;cursor:pointer;";
      (function(idx){ dot.addEventListener("click",function(){ guideStep=idx; renderGuide(); }); })(di);
      dots.appendChild(dot);
    }
    /* Passive support link: MobiDevTools is free and maintained by one developer */
    var support = el("a");
    support.href = "https://mobidevtools.sourceforge.io/support.html"; support.target = "_blank"; support.rel = "noopener";
    support.textContent = "♥ Support this project";
    support.title = "MobiDevTools is free and open source — help keep it maintained";
    support.style.cssText = "font-size:11px;font-weight:600;color:var(--pur, #f48fb1);font-family:var(--ui);text-decoration:none;white-space:nowrap;padding:4px 8px;";
    counter.appendChild(stLabel); counter.appendChild(dots); wrap.appendChild(counter);
    var supportRow = el("div");
    supportRow.style.cssText = "text-align:center;padding:4px 14px 0;flex-shrink:0;";
    const heritage = sp("glow-heritage");
    const laurel = el("img");
    laurel.alt = "";
    laurel.addEventListener("error", () => laurel.remove(), { once: true });
    laurel.src = glowBrand.laurel;
    heritage.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding-inline:4px;vertical-align:middle;" +
      "font:600 12px var(--ui);letter-spacing:.04em;";
    laurel.style.cssText = "width:17px;height:17px;object-fit:contain;margin-inline:2px;";
    heritage.append(laurel, tx(glowBrand.signature));
    supportRow.append(support, heritage); wrap.appendChild(supportRow);

    /* ── Main card ── */
    var card = el("div", "mdt-guide-card");
    card.style.cssText = "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 20px;text-align:center;min-height:0;";

    /* Icon with animated circle */
    var iconWrap = el("div", "mdt-guide-mark");
    iconWrap.style.cssText = "width:72px;height:72px;border-radius:50%;background:rgba(var(--glow-accent-rgb, 86,156,214),.1);border:2px solid rgba(var(--glow-accent-rgb, 86,156,214),.3);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;animation:mdt-icon-in .4s ease;";
    var iconEl = el("div"); iconEl.style.cssText="font-size:32px;line-height:1;"; iconEl.textContent=step.icon;
    iconWrap.appendChild(iconEl); card.appendChild(iconWrap);

    /* Title */
    var titleEl = el("div", "mdt-guide-name"); titleEl.style.cssText="font-size:16px;font-weight:700;color:var(--wht);font-family:var(--ui);margin-bottom:4px;";
    titleEl.textContent = step.title; card.appendChild(titleEl);

    /* Subtitle */
    var subEl = el("div"); subEl.style.cssText="font-size:11px;color:var(--acc);font-family:var(--ui);margin-bottom:14px;";
    subEl.textContent = step.subtitle; card.appendChild(subEl);

    /* Body text — support
 as line breaks */
    var bodyWrap = el("div"); bodyWrap.style.cssText="max-width:420px;margin:0 auto;";
    step.body.split("\n").forEach(function(line, li) {
      var p = el("div"); p.style.cssText="font-size:12px;color:"+(line.startsWith("•")||line.match(/^[A-Za-z].*=/)?"var(--dim)":"var(--wht)")+";font-family:var(--ui);line-height:1.7;text-align:left;";
      if (!line.trim()) { p.style.height="6px"; } else { p.textContent = line; }
      bodyWrap.appendChild(p);
    });
    card.appendChild(bodyWrap);

    wrap.appendChild(card);

    /* ── Bottom nav ── */
    var nav = el("div", "mdt-guide-nav");
    nav.style.cssText = "display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--bdr);background:var(--bg1);flex-shrink:0;";

    /* Prev */
    var prevBtn = el("button", "mdt-guide-back");
    prevBtn.style.cssText = "background:var(--bg3);border:1px solid var(--bdr);color:var(--wht);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .15s;"+(guideStep===0?"opacity:.3;pointer-events:none;":"");
    prevBtn.textContent = "← Back";
    prevBtn.addEventListener("click",function(){ if(guideStep>0){guideStep--;renderGuide();} });
    nav.appendChild(prevBtn);

    /* Try it / action button */
    if (step.action) {
      var tryBtn = el("button", "mdt-guide-try");
      tryBtn.style.cssText = "background:rgba(var(--glow-accent-rgb, 86,156,214),.12);border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.3);color:var(--acc);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:all .15s;flex:1;";
      tryBtn.textContent = "▶ Try it";
      tryBtn.addEventListener("mouseenter",function(){ tryBtn.style.background="rgba(var(--glow-accent-rgb, 86,156,214),.2)"; });
      tryBtn.addEventListener("mouseleave",function(){ tryBtn.style.background="rgba(var(--glow-accent-rgb, 86,156,214),.12)"; });
      tryBtn.addEventListener("click",function(){
        step.action();
        /* Flash the button */
        tryBtn.textContent="✓ Done!"; tryBtn.style.color="var(--grn)"; tryBtn.style.borderColor="var(--grn)";
        setTimeout(function(){ tryBtn.textContent="▶ Try it"; tryBtn.style.color="var(--acc)"; tryBtn.style.borderColor="rgba(var(--glow-accent-rgb, 86,156,214),.3)"; },2000);
      });
      nav.appendChild(tryBtn);
    } else {
      var spacer = el("div"); spacer.style.flex="1"; nav.appendChild(spacer);
    }

    /* Next / Finish */
    var nextBtn = el("button", "mdt-guide-next");
    var isLast = guideStep === total-1;
    nextBtn.style.cssText = "background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:4px;padding:7px 18px;font-size:12px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .15s;";
    nextBtn.textContent = isLast ? "🎉 Finish" : "Next →";
    nextBtn.addEventListener("click",function(){
      if (isLast) { switchTab("console"); } else { guideStep++; renderGuide(); }
    });
    nav.appendChild(nextBtn);

    wrap.appendChild(nav);
    guideScroll.appendChild(wrap);

  }

  /* ═══════════════════════════════════════════════════════════
     UA PANEL
  ═══════════════════════════════════════════════════════════ */
  function renderUA() {
    uaScroll.textContent="";
    const ua=navigator.userAgent||"Unknown";
    [
      {ic:"🌐",lb:"Browser",v:IS_FIREFOX?"Firefox":/Chrome/.test(ua)?"Chromium-based":/Safari/.test(ua)&&!/Chrome/.test(ua)?"Safari":"Unknown"},
      {ic:"📱",lb:"Device type",v:IS_MOBILE?"Mobile":"Desktop"},
      {ic:"🦊",lb:"iOS / iPadOS",v:IS_IOS?"Yes":"No"},
      {ic:"🕵️",lb:"User Agent",v:ua},
      {ic:"💻",lb:"Platform",v:navigator.platform||"Unknown"},
      {ic:"🌍",lb:"Language",v:navigator.language+(navigator.languages?", ["+navigator.languages.slice(0,3).join(", ")+"]":"")},
      {ic:"📐",lb:"Layout viewport",v:window.innerWidth+"×"+window.innerHeight+" px"},
      {ic:"📐",lb:"Visual viewport",v:window.visualViewport ?
        Math.round(window.visualViewport.width)+"×"+Math.round(window.visualViewport.height)+" px" : "Unavailable"},
      {ic:"🖥",lb:"Screen",v:window.screen?window.screen.width+"×"+window.screen.height+"px":"Unknown"},
      {ic:"🔍",lb:"Device Pixel Ratio",v:String(window.devicePixelRatio||1)},
      {ic:"🧵",lb:"CPU cores",v:String(navigator.hardwareConcurrency||"?")},
      {ic:"💾",lb:"Device RAM",v:navigator.deviceMemory?navigator.deviceMemory+" GB":"—"},
      {ic:"🎮",lb:"Max touch points",v:String(navigator.maxTouchPoints||0)},
      {ic:"🔋",lb:"Online",v:navigator.onLine?"Yes":"No"},
      {ic:"📡",lb:"Connection",v:(navigator.connection&&(navigator.connection.effectiveType||navigator.connection.type))||"Unknown"},
      {ic:"🍪",lb:"Cookies enabled",v:navigator.cookieEnabled?"Yes":"No"},
    ].forEach(({ic,lb,v})=>{
      const row=el("div","mdt-uarow");
      const icon=el("div","mdt-uaicon");icon.textContent=ic;
      const ct=el("div");ct.style.flex="1";ct.style.minWidth="0";
      const lbl=el("div","mdt-ualbl");lbl.textContent=lb;
      const val=el("div","mdt-uaval");val.textContent=v;
      ct.appendChild(lbl);ct.appendChild(val);row.appendChild(icon);row.appendChild(ct);uaScroll.appendChild(row);
    });
  }

  /* ═══════════════════════════════════════════════════════════
     PLUGIN API — the object every plugin receives in mount(container, api)
     Documented in PLUGINS.md. Keep it backwards compatible.
  ═══════════════════════════════════════════════════════════ */
  const _pluginListeners = new Set();
  function makePluginApi(def) {
    const subs = {};
    const ns = "plugin:" + def.id + ":";
    const api = {
      version: MDT_VERSION,
      apiVersion: (modules.MDT_PLUGINS && modules.MDT_PLUGINS.API_VERSION) || 1,
      panelOpenedAt: PANEL_T0,
      get maskCredentials() { return SET.maskCredentials; },
      id: def.id,
      isMobile: IS_MOBILE,
      ui: {
        el: function (tag, cls, text) { const e = el(tag, cls || ""); if (text !== undefined) e.textContent = String(text); return e; },
        button: function (label, onClick, cls) { const b = el("button", "mdt-chip" + (cls ? " " + cls : "")); b.textContent = label; if (onClick) b.addEventListener("click", onClick); return b; },
        toolbar: function () { return el("div", "mdt-toolbar mdt-plugin-toolbar"); },
        input: function (placeholder, onInput) { const i = el("input", "mdt-tbinput"); i.placeholder = placeholder || ""; i.spellcheck = false; i.setAttribute("autocapitalize", "off"); if (onInput) i.addEventListener("input", function () { onInput(i.value); }); return i; },
        split: function () {
          const rootEl = el("div", "mdt-plugin-split"), left = el("div", "mdt-plugin-left"), right = el("div", "mdt-plugin-right");
          rootEl.appendChild(left); rootEl.appendChild(right); return { root: rootEl, left: left, right: right };
        },
        section: function (title) { const s = el("div", "mdt-plugin-section"); const h = el("div", "mdt-dsec"); h.textContent = title; s.appendChild(h); return s; },
        empty: function (msg) { const e = el("div", "mdt-plugin-empty"); e.textContent = msg; return e; },
        badge: function (text, color) { const b = sp("mdt-plugin-badge", text); if (color) b.style.background = color; return b; },
        icon: function (paths) { return svg(paths); },
        inspect: function (value, opts) { return INS ? INS.render(waive(value), opts || {}) : el("span", "", String(value)); },
        table: function (data, columns) { return INS ? INS.table(waive(data), columns) : el("div"); },
        onTap: onTap,
        copy: copyText,
        download: function (name, text, mime) {
          const b = new Blob([String(text)], { type: mime || "text/plain" });
          const u = URL.createObjectURL(b); const a = document.createElement("a");
          a.href = u; a.download = String(name || "download.txt");
          document.documentElement.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
        },
        addStyle: function (css) { installStyle(SHADOW, String(css)); }
      },
      page: {
        get window() { return W; },
        document: document,
        evaluate: function (code) { return evaluate(String(code)).then(function (r) { if (r.ok) return r.value; throw r.error; }); },
        highlight: function (node) { highlightNode(node); },
        unhighlight: function () { highlightNode(null); },
        reveal: function (node) { const x = (node); if (x && x.nodeType === 1) { switchTab("elements"); renderDom(document.documentElement, x); selectDomNode(x); } },
        get selectedElement() { return ST.domSel || null; },
        pick: function () { return pickElement(); },
        get listenerTracking() { return !!(HOOKS && HOOKS.listenerTracking); },
        get earlyCapture() { return !!(HOOKS && HOOKS.early); },
        listeners: function (target) {
          if (!HOOKS || !HOOKS.listenersFor) return null;
          let x; try { x = (target); } catch (e) { x = target; }
          return (HOOKS.listenersFor(x) || []).map(function (r) { return { type: r.type, capture: r.capture, passive: r.passive, once: r.once, where: r.where }; });
        },
        reload: function () { location.reload(); },
        unwrap: waive
      },
      console: {
        log: function () { addLog({ type: "log", args: Array.prototype.map.call(arguments, waive) }); },
        info: function () { addLog({ type: "info", args: Array.prototype.map.call(arguments, waive) }); },
        warn: function () { addLog({ type: "warn", args: Array.prototype.map.call(arguments, waive) }); },
        error: function () { addLog({ type: "error", args: Array.prototype.map.call(arguments, waive) }); },
        list: function () {
          return ST.logs.filter(function (e) { return e.type !== "nav"; }).map(function (e) {
            return { type: e.type, text: e.text || "", source: e.src ? e.src.label : "", url: e.src ? e.src.url : "", restored: !!e.restored, count: e.count || 1, time: e.ts };
          });
        }
      },
      network: {
        list: function () {
          return ST.net.map(function (n) { const o = {}; for (const k in n) if (k[0] !== "_") o[k] = n[k]; return o; });
        }
      },
      sources: {
        open: function (url, line) { openSourceAt(String(url), line || 1); }
      },
      storage: {
        get: function (key, dflt) { return glowRuntime.settings.get(ns + key).then(function (o) { return (ns + key) in o ? o[ns + key] : dflt; }, function () { return dflt; }); },
        set: function (key, val) { const o = {}; o[ns + key] = val; return glowRuntime.settings.set(o); }
      },
      on: function (name, fn) {
        (subs[name] = subs[name] || []).push(fn); _pluginListeners.add(name);
        return function () { const a = subs[name] || []; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); };
      },
      toast: toast,
      _emit: function (name, arg) { (subs[name] || []).slice().forEach(function (f) { try { f(arg); } catch (e) { logMsg("error", "[plugin " + def.id + "] " + name + " handler: " + e.message, e.stack || ""); } }); }
    };
    return api;
  }

  /* Small transient notification inside the panel */
  let _toastEl = null, _toastT = null;
  function toast(msg) {
    if (!_toastEl) { _toastEl = el("div", "mdt-toast"); root.appendChild(_toastEl); }
    _toastEl.textContent = String(msg);
    _toastEl.classList.add("on");
    clearTimeout(_toastT); _toastT = setTimeout(function () { _toastEl.classList.remove("on"); }, 1800);
  }

  /* Tap that ignores scroll gestures (fixes "scroll is treated as a tap") */
  function onTap(node, fn) { node.addEventListener("click", fn); }

  /* ═══════════════════════════════════════════════════════════
     PAGE-LEVEL PLUGINS
     A page (typically your own app in development) can add a tab:
       window.MobiDevTools.registerPanel({ id, title, render(container, api) })
     or, before the panel is open:
       (window.__MOBIDEVTOOLS_PLUGINS__ = window.__MOBIDEVTOOLS_PLUGINS__ || []).push({...})
     The page plugin renders into a light-DOM container positioned over the
     panel. It never receives a node of MobiDevTools' own (closed) UI, so a
     page cannot use a plugin to read the network headers shown here.
  ═══════════════════════════════════════════════════════════ */
  const pagePlugins = {};
  const pageLayers = new Map();
  function applyPageLayerTheme(layer) {
    const colors = glowThemes[glowTheme].colors;
    layer.style.setProperty("background", colors?.bg ?? "#1e1e1e", "important");
    layer.style.setProperty("color", colors?.wht ?? "#d4d4d4", "important");
    layer.style.setProperty("color-scheme", colors?.["glow-scheme"] ?? "normal", "important");
  }
  function createPageLayer(id, box) {
    const layer = document.createElement("mobidevtools-plugin-layer");
    layer.dataset.glowPanel = id;
    layer.setAttribute("style", "all: initial !important; position: fixed !important; z-index: 2147483646 !important; display: none !important; overflow: auto !important; font: 12px system-ui, sans-serif !important; box-sizing: border-box !important;");
    applyPageLayerTheme(layer);
    layer.appendChild(box);
    layer.addEventListener("focusin", syncPanelViewport);
    layer.addEventListener("focusout", syncPanelViewport);
    return layer;
  }
  function placePageLayer(panel, layer) {
    if (!layer.isConnected) document.documentElement.appendChild(layer);
    const r = panel.getBoundingClientRect();
    for (const [key, value] of [["left", r.left + "px"], ["top", r.top + "px"], ["width", r.width + "px"],
      ["height", r.height + "px"], ["display", "block"]]) {
      if (layer.style.getPropertyValue(key) !== value) layer.style.setProperty(key, value, "important");
    }
  }
  function syncPageLayers() {
    for (const [id, layer] of pageLayers) {
      if (panelShown(id)) placePageLayer(PANEL_MAP[id], layer);
    }
  }
  function focusedPlugin() {
    const documentFocus = document.activeElement;
    if (!pageLayers.size || !documentFocus?.closest("mobidevtools-plugin-layer")) return null;
    for (const [id, layer] of pageLayers) {
      if (!layer.contains(documentFocus)) continue;
      let active = documentFocus;
      while (active.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      return { id, active };
    }
    return null;
  }
  // Position changes from a transform don't generate a ResizeObserver record.
  for (const type of ["transitionend", "transitioncancel"]) {
    root.addEventListener(type, event => {
      if (event.target === root && event.propertyName === "transform") syncPageLayers();
    });
  }
  function registerPagePlugin(raw) {
    const d = waive(raw);
    let id, title, icon, render;
    try { id = String(d.id); title = String(d.title); render = d.render; icon = Array.isArray(d.icon) ? Array.from(d.icon).map(String) : null; } catch (e) { throw new Error("invalid plugin definition"); }
    if (typeof render !== "function") throw new Error("render(container, api) is required");
    title = title.replace(/[\x00-\x1f]/g, "").slice(0, 40) || "Page plugin";
    const pid = "page-" + id.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
    if (pagePlugins[pid]) throw new Error("a page plugin with this id is already registered");
    if (Object.keys(pagePlugins).length >= 8) throw new Error("too many page plugins (max 8)");
    pagePlugins[pid] = { box: null };
    modules.MDT_PLUGINS.register({
      id: pid, title: title, icon: icon || ["R4,4,16,16,2", "M9 9h6v6H9z"], order: 200, source: "page",
      description: "Page plugin registered by " + location.hostname,
      mount: function (container, api) {
        const box = document.createElement("div");
        box.setAttribute("style", "width:100%;height:100%;overflow:auto;");
        let started = false;
        const pageApi = { version: MDT_VERSION, host: location.hostname };
        ["log", "info", "warn", "error"].forEach(function (lvl) {
          publish(function () { addLog({ type: lvl, args: Array.prototype.map.call(arguments, waive), msgPrefix: "[" + title + "]" }); }, pageApi, { defineAs: lvl });
        });
        container.appendChild(api.ui.empty("Page plugin “" + title + "” from " + location.hostname));
        const layer = createPageLayer(pid, box);
        pageLayers.set(pid, layer);
        const resize = new ResizeObserver(() => { if (panelShown(pid)) placePageLayer(container, layer); });
        resize.observe(container);
        return {
          onShow: function () {
            placePageLayer(container, layer);
            if (!started) {
              started = true;
              try { render.call(d, box, pageApi); }
              catch (e) { logMsg("error", "[page plugin " + title + "] render() failed: " + e.message); }
            }
          },
          onHide: function () { layer.style.setProperty("display", "none", "important"); },
          dispose: function () { resize.disconnect(); pageLayers.delete(pid); layer.remove(); }
        };
      }
    });
  }
  function exposePagePluginApi() {
    if (!W || !modules.MDT_PLUGINS) return;
    try {
      const api = { version: MDT_VERSION };
      publish(function (def) { registerPagePlugin(def); return true; }, api, { defineAs: "registerPanel" });
      W.MobiDevTools = api;
      const queued = W.__MOBIDEVTOOLS_PLUGINS__;
      if (queued && typeof queued.length === "number") {
        for (let i = 0; i < queued.length; i++) { try { registerPagePlugin(queued[i]); } catch (e) { logMsg("error", "[page plugin] " + e.message); } }
      }
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════
     EXTENSION MESSAGES
  ═══════════════════════════════════════════════════════════ */
  function applyMenuIntent({ tab, snippets, inspect, target }) {
    if (!visible) showPanel();
    if (inspect) {
      if (target?.isConnected && target.ownerDocument === document) finishPick(target);
      else { switchTab("elements"); startInspect(); }
    } else if (tab) {
      switchTab(tab);
      if (snippets) showSnippetsNav();
    }
  }
  glowRuntime.listen(function (msg) {
    if (!msg) return;
    switch (msg.action) {
      case "toggle":
        togglePanel();
        return Promise.resolve({ ok: true, visible: visible });
      case "setVisibility":
        if (msg.visible) showPanel(); else hidePanel();
        return Promise.resolve({ ok: true });
      case "openFromMenu":
        applyMenuIntent(msg.intent);
        return;
      case "closeDevTools":
        closeDevTools(true);
        return Promise.resolve({ ok: true });
      case "navigate":
        setTimeout(runDetectors, 800);
        pluginsEmit("navigate", msg.url);
        if (panelShown("elements")) renderDom(document.documentElement, ST.domSel?.isConnected ? ST.domSel : null);
        if (panelShown("sources")) collectSources();
        if (panelShown("ua")) renderUA();
        return;
      case "netBatch":
        onNetBatch(msg.entries || [], msg.removed || []);
        if (_pluginListeners.has("network")) pluginsEmit("network", msg.entries || []);
        return;
    }
  });

  /* ═══════════════════════════════════════════════════════════
     AI ASSISTANCE (4.3) — see ai.js. On-device only: the model runs inside
     Firefox on the user's computer, nothing is sent anywhere.
  ═══════════════════════════════════════════════════════════ */
  function initAI() {
    if (!modules.MDT_AI) return;
    try {
      modules.MDT_AI.init({
        styleTarget: SHADOW, mobile: IS_MOBILE,
        send: function (m) { return glowRuntime.send(m); },
        toast: toast, copy: copyText
      });
    } catch (e) { internalError("initAI", e); }
  }
  /* A few lines of the file around the failing line (">>" marks it). Uses the
     Sources cache, or re-reads the file like the Sources viewer does. */
  function aiCodeAround(src) {
    if (!src || !src.url || !/^(https?|file):/.test(src.url)) return Promise.resolve("");
    const cached = ST.srcCache[src.url];
    const load = cached ? Promise.resolve(cached) : Promise.race([
      modules.network.fetch(src.url, { credentials: mdtCred(src.url), cache: "force-cache" }).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }),
      new Promise(function (res) { setTimeout(function () { res(""); }, 2500); })
    ]);
    return load.then(function (txt) {
      if (!txt || txt.length > 6000000) return "";
      const lines = txt.split("\n"), n = src.line | 0;
      if (n < 1 || n > lines.length) return "";
      const out = [];
      for (let i = Math.max(1, n - 6); i <= Math.min(lines.length, n + 4); i++) {
        let l = lines[i - 1];
        if (l.length > 400) {
          const c = i === n && src.col ? src.col : 0;
          const a = Math.max(0, c - 200);
          l = (a ? "…" : "") + l.slice(a, a + 400) + "…";
        }
        out.push((i === n ? ">> " : "   ") + i + "  " + l);
      }
      return out.join("\n");
    });
  }
  /* The sparkles open the explanation right under the error; a second tap closes it. */
  function aiExplainClose(e) {
    const p = e._aiPanel; if (!p) return;
    const r = p.closest(".mdt-logentry");
    p.remove(); e._aiPanel = null;
    if (r) { r.classList.remove("mdt-ai-open"); const a = r.querySelector(".mdt-ai-ask"); if (a) a.setAttribute("aria-expanded", "false"); }
  }
  function aiExplainEntry(e, row, body, ask) {
    if (!modules.MDT_AI) return;
    if (e._aiPanel) { aiExplainClose(e); return; }
    const src = e.src || null;
    const p = modules.MDT_AI.explainPanel(
      { type: e.type, text: e.text || e.msg || "", stack: e.stk ? cleanStack(e.stk) : "", src: src },
      aiCodeAround(src),
      function () { aiExplainClose(e); });
    e._aiPanel = p;
    body.appendChild(p); row.classList.add("mdt-ai-open"); ask.setAttribute("aria-expanded", "true");
    ask.classList.add("mdt-ai-spark"); setTimeout(function () { ask.classList.remove("mdt-ai-spark"); }, 700);
    const a = p.getBoundingClientRect(), w = logWrap.getBoundingClientRect();
    if (a.bottom > w.bottom) logWrap.scrollTop += Math.min(a.bottom - w.bottom + 8, a.top - w.top);
  }

  /* ═══════════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════════ */
  function boot() {
    try { bootInner(); } catch (e) { internalError("boot", e); }
  }
  function bootInner() {
    initAI();
    if (INS) INS.configure({
      onNodeClick: function (n) { switchTab("elements"); renderDom(document.documentElement, n); selectDomNode(n); },
      onNodeHover: function (n) { highlightNode(n); },
      onStoreGlobal: function (v) {
        if (!W) return;
        let i = 1; while (("temp" + i) in W) i++;
        W["temp" + i] = v;
        logMsg("info", "Stored as global variable: temp" + i);
      },
      onCopy: copyText,
      menuHost: SHADOW
    });
    const settingsP = glowRuntime.settings.get([SETTINGS_KEY, "mdtHistory"]).catch(function () { return {}; });
    const helloP = glowRuntime.send({ action: "hello" }).catch(function () { return null; });
    Promise.all([settingsP, helloP]).then(function (res) { try { bootDone(res); } catch (e) { internalError("bootDone", e); } });
    function bootDone(res) {
      const stored = res[0] || {}, hello = res[1];
      applyLoadedSettings(stored[SETTINGS_KEY]);
      const diskHistory = SET.keepHistory && SET.historyAcrossReload ? readSession(historySessionKey, []) : [];
      const history = stored.mdtHistory || diskHistory;
      if (Array.isArray(history)) ST.history = history.filter(value => typeof value === "string").slice(-300);
      ST.snippets = loadSavedSnippets();
      if (Array.isArray(SET.watches)) { ST.watches = SET.watches.map(function (x) { return { expr: x }; }); renderWatches(); }
      let restored = 0;
      if (hello) {
        if (SET.preserveLog && hello.logs) {
          hello.logs.forEach(function (l) {
            if (!l || typeof l.text !== "string" || typeof l.type !== "string") return;
            if (l.type === "nav") addLog({ type: "nav", msg: SET.maskCredentials ? maskText(l.text) : l.text, restored: true });
            else { addLog({ type: l.type, msg: SET.maskCredentials ? maskText(l.text) : l.text, restored: true, srcLabel: l.src, ts: l.ts, src: l.srcUrl ? { url: l.srcUrl, line: l.srcLine || 1, label: l.src } : null }); restored++; }
          });
        }
        if (hello.net && hello.net.length) onNetBatch(hello.net);
        try { glowRuntime.send({ action: "setPreserve", preserveLog: SET.preserveLog, preserveNet: SET.preserveNet }).catch(function () {}); } catch (e) {}
      }
      logMsg("info", "Glow · MobiDevTools " + MDT_VERSION + " — " + (document.title || location.hostname));
      if (HOOKS && HOOKS.supported) {
        HOOKS.subscribe(onHookRecord);
        if (!HOOKS.early && !restored) logMsg("info", "↻ Reload the page to capture console output, errors and event listeners from the very first line.");
      } else {
        logMsg("warn", "Page console capture is unavailable.");
      }
      exposePagePluginApi();
      runDetectors();
      const pending = readSession("glow:plugin:pharos:pending", null);
      const last = pending?.url === location.origin + location.pathname && Date.now() - pending.at < 120000 ? "pharos" : SET.lastTab || "console";
      if (pendingMenuAction) {
        const intent = pendingMenuAction;
        pendingMenuAction = null;
        applyMenuIntent(intent);
      } else {
        const preferred = tabEls[last] && tabEls[last].dataset.detecting === "1" ? "console" : last;
        portraitTab = preferred;
        switchTab(workspace.main && visibleTabIds().includes(workspace.main) ? workspace.main : preferred, true);
      }
    }
  }
  boot();
  panelReady = true;
  if (launchVisibility === "collapsed") hidePanel(); else showPanel();
})();

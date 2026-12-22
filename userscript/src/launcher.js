const glowSurfaceSelector = "mobidevtools-host,mobidevtools-plugin-layer,glow-page-spacer,glow-context-menu";

function holdCalloutOff(target) {
  const originalStyle = target.getAttribute("style");
  const styles = ["-webkit-touch-callout", "user-select"].map(property => [
    property, target.style.getPropertyValue(property), target.style.getPropertyPriority(property),
  ]);
  for (const [property] of styles) target.style.setProperty(property, "none", "important");
  const temporaryStyle = target.getAttribute("style");
  return () => {
    if (target.getAttribute("style") === temporaryStyle) {
      if (originalStyle === null) target.removeAttribute("style");
      else target.setAttribute("style", originalStyle);
      return;
    }
    // Keep unrelated inline changes made by the page during the hold.
    for (const [property, value, priority] of styles) {
      if (target.style.getPropertyValue(property) !== "none" || target.style.getPropertyPriority(property) !== "important") continue;
      if (value) target.style.setProperty(property, value, priority);
      else target.style.removeProperty(property);
    }
    if (originalStyle === null && !target.style.length) target.removeAttribute("style");
  };
}

function installPageHold() {
  const holdMs = 1500;
  const options = { capture: true, passive: true };
  let hold;
  let swallowClickUntil = 0;
  let swallowTouchEnd = false;

  function stop() {
    if (!hold) return;
    clearTimeout(hold.timer);
    hold.restore?.();
    if (hold.opened) swallowClickUntil = performance.now() + 850;
    hold = null;
  }

  window.addEventListener("pointerdown", event => {
    if (!event.isTrusted) return;
    if (!event.isPrimary) { stop(); return; }
    stop();
    swallowClickUntil = 0;
    swallowTouchEnd = false;
    if (event.button !== 0 || pageMenu) return;
    const path = event.composedPath();
    if (path.some(node => node.matches?.(glowSurfaceSelector + ",input,textarea,select") || node.isContentEditable)) return;
    if (window.getSelection()?.isCollapsed === false) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const current = hold = {
      id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === "touch",
    };
    if (current.touch && target.style) {
      // Link previews can use the anchor's style even when a child was hit.
      const link = target.closest("a[href]");
      const targets = link?.style && link !== target ? [target, link] : [target];
      const restore = targets.map(holdCalloutOff);
      current.restore = () => restore.forEach(reset => reset());
    }
    current.timer = setTimeout(() => {
      if (hold !== current || !target.isConnected || document.hidden) { stop(); return; }
      showPageMenu(target, current.x, current.y);
      current.opened = Boolean(pageMenu);
      swallowTouchEnd = current.touch && current.opened;
    }, holdMs);
  }, options);
  window.addEventListener("pointermove", event => {
    if (hold?.id === event.pointerId && !hold.opened &&
        Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) stop();
  }, options);
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    window.addEventListener(name, event => { if (event.pointerId === hold?.id) stop(); }, options);
  }
  window.addEventListener("touchend", event => {
    if (!event.isTrusted || !swallowTouchEnd) return;
    swallowTouchEnd = false;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true, passive: false });
  window.addEventListener("touchcancel", () => { swallowTouchEnd = false; }, options);
  window.addEventListener("scroll", () => { if (!hold?.opened) stop(); }, options);
  window.visualViewport?.addEventListener("resize", stop, { passive: true });
  window.addEventListener("blur", stop);
  window.addEventListener("pagehide", () => { stop(); pageMenu?.(); });
  window.addEventListener("contextmenu", event => {
    if (!hold?.touch && !(event.pointerType === "touch" && performance.now() < swallowClickUntil)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  window.addEventListener("click", event => {
    if (!event.isTrusted || !event.detail || performance.now() >= swallowClickUntil) return;
    swallowClickUntil = 0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  window.addEventListener("keydown", event => {
    if (event.isTrusted && pageMenu && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      pageMenu();
      return;
    }
    if (!event.isTrusted || event.repeat || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey ||
        event.code !== "KeyG" || event.composedPath().some(node => node.matches?.("input,textarea,select") || node.isContentEditable)) return;
    event.preventDefault();
    event.stopPropagation();
    if (pageMenu) pageMenu();
    else showPageMenu(document.body || document.documentElement);
  }, true);
}

let pageMenu;

function showPageMenu(target, x, y) {
  if (!document.documentElement || pageMenu) return;
  const host = document.createElement("glow-context-menu");
  host.dataset.glowTheme = glowTheme;
  host.style.setProperty("all", "initial", "important");
  host.style.setProperty("display", "contents", "important");
  const shadow = host.attachShadow({ mode: "closed" });
  const scope = new AbortController();
  const signal = scope.signal;
  const previousFocus = document.activeElement;

  installStyle(shadow, `
    :host { --bg:#1e1e1e; --bg1:#252526; --bg2:#2d2d2d; --bg3:#333; --acc:#569cd6;
      --wht:#e1e1e1; --dim:#a1a1a1; --bdr:#ffffff21; }
    ${glowThemeCSS()}
    * { box-sizing:border-box; }
    .frame { position:fixed; z-index:2147483647; isolation:isolate;
      padding:max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right))
        max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); }
    .dismiss { position:absolute; inset:0; background:#0002; touch-action:none; }
    .card { position:absolute; display:flex; flex-direction:column; width:192px; margin:0;
      overflow:hidden; overscroll-behavior:contain; color:var(--wht); background:var(--bg);
      border:1px solid var(--bdr); border-top:2px solid var(--acc); border-radius:12px;
      box-shadow:0 12px 44px #0005, 0 2px 8px #0004; color-scheme:var(--glow-scheme, dark);
      font:500 14px/1.3 system-ui,sans-serif; -webkit-text-size-adjust:100%; }
    .head { display:flex; align-items:center; justify-content:space-between; gap:6px;
      padding:2px 4px 2px 12px; flex:none; background:var(--bg1); border-bottom:1px solid var(--bdr); }
    .context { min-width:0; overflow:hidden; }
    .title { display:block; font-weight:700; }
    .target { display:block; color:var(--dim); font:11px/1.3 ui-monospace,monospace;
      overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .quick { display:flex; }
    button, a { appearance:none; -webkit-appearance:none; color:inherit; background:transparent; border:0;
      font:inherit; text-decoration:none; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
    .quick button { min-height:44px; width:40px; padding:0; display:grid; place-items:center; border-radius:6px; }
    svg { width:17px; height:17px; flex:none; color:var(--acc); }
    button:focus-visible, a:focus-visible { outline:2px solid var(--acc); outline-offset:-2px; }
    @media (hover:hover) { button:hover, a:hover { background:var(--bg3); } }
    button:active, a:active { background:var(--bg3); }
    .list { min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:4px; }
    .row { display:flex; width:100%; min-height:44px; align-items:center; gap:11px; padding:5px 9px;
      border-radius:6px; text-align:left; }
    .sep { height:1px; margin:4px 5px; background:var(--bdr); }
    .footer { flex:none; padding:3px 4px; border-top:1px solid var(--bdr); background:var(--bg1); }
    .footer .row { color:var(--acc); font-weight:700; }
    .feedback { flex:none; margin:0; padding:5px 12px; color:var(--wht); font-size:11px; }
    .feedback:empty { display:none; }
  `);
  function part(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  function icon(paths) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    for (const data of paths) {
      const node = document.createElementNS(ns, data.startsWith("C") ? "circle" : data.startsWith("R") ? "rect" : "path");
      if (data.startsWith("C")) {
        const [cx, cy, r] = data.slice(1).split(",");
        node.setAttribute("cx", cx); node.setAttribute("cy", cy); node.setAttribute("r", r);
      } else if (data.startsWith("R")) {
        const [x, y, width, height, rx] = data.slice(1).split(",");
        node.setAttribute("x", x); node.setAttribute("y", y);
        node.setAttribute("width", width); node.setAttribute("height", height);
        if (rx) node.setAttribute("rx", rx);
      } else node.setAttribute("d", data);
      svg.append(node);
    }
    return svg;
  }
  const frame = part("div", "frame");
  const backdrop = part("div", "dismiss");
  const card = part("div", "card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "Glow page actions");
  frame.append(backdrop, card);
  const head = part("div", "head");
  const context = part("div", "context");
  const description = target?.localName + (target?.id ? "#" + target.id : "");
  context.append(part("span", "title", "Glow"), part("span", "target", description));
  const quick = part("div", "quick");
  head.append(context, quick);
  const feedback = part("p", "feedback");
  feedback.setAttribute("role", "status");
  const list = part("div", "list");
  const footer = part("div", "footer");
  card.append(head, feedback, list, footer);

  function close(restoreFocus = true) {
    scope.abort();
    host.remove();
    if (pageMenu === close) pageMenu = null;
    if (restoreFocus && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
  function addAction(parent, label, paths, action, id, iconOnly = false) {
    const button = part("button", iconOnly ? "" : "row");
    button.type = "button";
    button.dataset.action = id;
    button.append(icon(paths));
    if (iconOnly) {
      button.title = label;
      button.setAttribute("aria-label", label);
    } else button.append(document.createTextNode(label));
    button.addEventListener("click", event => { if (event.isTrusted) action(); });
    parent.append(button);
    return button;
  }

  if (typeof navigator.clipboard?.writeText === "function") {
    addAction(quick, "Copy page address", ["M8 8h12v12H8z", "M16 4H4v12"], async () => {
      try { await navigator.clipboard.writeText(location.href); feedback.textContent = "Page address copied"; }
      catch { feedback.textContent = "Safari blocked clipboard access"; }
      place();
    }, "copy", true);
  }
  addAction(quick, "Reload page", ["M20 7v5h-5", "M20 12a8 8 0 1 0-2 5"], () => {
    close(false);
    location.reload();
  }, "reload", true);
  addAction(quick, "Dismiss menu", ["M6 6l12 12M18 6L6 18"], close, "dismiss", true);
  addAction(list, "Open Glow", modules.MDT_ICONS.FAB, () => { close(false); openGlowFromMenu({}); }, "open");

  let address = new URL(location.href), linkLabel = "Open page in new tab";
  const anchor = target?.closest("a[href]");
  if (anchor && /^https?:$/.test(anchor.protocol)) { address = new URL(anchor.href); linkLabel = "Open link in new tab"; }
  const newTab = part("a", "row");
  newTab.dataset.action = "new-tab";
  newTab.href = address.href;
  newTab.target = "_blank";
  newTab.rel = "noopener noreferrer";
  newTab.append(icon(["M13 4h7v7m0-7-9 9", "M10 5H5v14h14v-5"]), document.createTextNode(linkLabel));
  newTab.addEventListener("click", event => {
    if (!event.isTrusted) { event.preventDefault(); return; }
    setTimeout(close, 0);
  });
  list.append(newTab, part("div", "sep"));

  for (const tab of modules.MDT_ICONS.TABS.filter(tab => !["elements", "guide"].includes(tab.id))) {
    addAction(list, tab.label, tab.icon, () => { close(false); openGlowFromMenu({ tab: tab.id }); }, tab.id);
  }
  addAction(list, "Snippets", ["M5 4h14v16H5z", "M8 9h8m-8 4h6m-6 4h4"], () => {
    close(false); openGlowFromMenu({ tab: "sources", snippets: true });
  }, "snippets");
  addAction(list, "Pharos", ["M4 19h16M7 16V8m5 8V4m5 12v-5"], () => {
    close(false); openGlowFromMenu({ tab: "pharos" });
  }, "pharos");
  addAction(footer, "Inspect", ["M5 4l6 16 2-7 7-2z", "M16 3h5v5"], () => {
    close(false); openGlowFromMenu({ inspect: true, target });
  }, "inspect");

  function place() {
    const view = window.visualViewport;
    const left = view?.offsetLeft || 0, top = view?.offsetTop || 0;
    const width = view?.width || innerWidth, height = view?.height || innerHeight;
    Object.assign(frame.style, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
    const padding = getComputedStyle(frame);
    const minX = parseFloat(padding.paddingLeft), minY = parseFloat(padding.paddingTop);
    const right = width - parseFloat(padding.paddingRight);
    const bottom = height - parseFloat(padding.paddingBottom);
    card.style.maxWidth = Math.max(0, right - minX) + "px";
    card.style.maxHeight = Math.max(0, Math.min(352, bottom - minY)) + "px";
    const rect = card.getBoundingClientRect();
    const menuX = x == null ? (width - rect.width) / 2 : x - left + 10;
    const menuY = y == null ? (height - rect.height) / 2 : y - top + 14;
    card.style.left = Math.max(minX, Math.min(menuX, right - rect.width)) + "px";
    card.style.top = Math.max(minY, Math.min(menuY, bottom - rect.height)) + "px";
  }
  backdrop.addEventListener("click", () => close());
  for (const type of ["click", "pointerdown", "pointerup", "contextmenu", "keydown", "keyup"]) {
    shadow.addEventListener(type, event => event.stopPropagation());
  }
  card.addEventListener("keydown", event => {
    if (!["Tab", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const choices = [...card.querySelectorAll("button, a[href]")];
    const current = choices.indexOf(shadow.activeElement);
    const direction = event.shiftKey || event.key === "ArrowUp" ? -1 : 1;
    const index = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1 :
      (current + direction + choices.length) % choices.length;
    event.preventDefault();
    choices[index].focus();
  });
  window.addEventListener("resize", place, { passive: true, signal });
  window.visualViewport?.addEventListener("resize", place, { passive: true, signal });
  window.visualViewport?.addEventListener("scroll", place, { passive: true, signal });
  pageMenu = close;
  shadow.append(frame);
  document.documentElement.append(host);
  place();
  // Touch users can take their finger off before choosing without triggering an action.
  if (x == null) list.querySelector("button").focus({ preventScroll: true });
}

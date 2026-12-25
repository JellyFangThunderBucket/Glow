/* Window layout only. Panel nodes and their inspection state have one owner. */
const workspaceStorageKey = "glow:landscape-workspace";
const workspacePresets = {
  "Page and styles": { main: "elements", dock: "right" },
  "Source debugging": { main: "sources", side: "network", bottom: "console", dock: "bottom" },
  "Request analysis": { main: "network", side: "sources", dock: "bottom" },
  "Performance analysis": { main: "perf", side: "network", dock: "bottom" },
  "Components and state": { main: "react", side: "state", dock: "bottom" },
};

function normalizeWorkspace(data = {}) {
  const id = value => typeof value === "string" && /^[a-z][\w-]{0,63}$/i.test(value) ? value : "";
  const ratio = (value, fallback) => Number.isFinite(value) ? Math.max(.25, Math.min(.75, value)) : fallback;
  const main = id(data?.main), side = id(data?.side), bottom = id(data?.bottom);
  return {
    main, side: side === main ? "" : side, bottom: bottom === side || bottom === main ? "" : bottom,
    sideCollapsed: data?.sideCollapsed === true, bottomCollapsed: data?.bottomCollapsed === true,
    dock: ["left", "right", "bottom"].includes(data?.dock) ? data.dock : "bottom",
    columns: ratio(data?.columns, .57), rows: ratio(data?.rows, .58),
    height: Number.isFinite(data?.height) ? Math.max(0, data.height) : 0,
  };
}

function workspaceLandscape(layoutWidth, layoutHeight, visualWidth = layoutWidth) {
  return layoutWidth > layoutHeight && layoutWidth >= 640 && visualWidth >= 560;
}

function createWorkspace({ root, grid, tools, panels, available, title, onLayout, placeMenu, outside }) {
  const saved = readSession(workspaceStorageKey, {});
  let state = normalizeWorkspace(saved?.layout);
  let presetHistory = [];
  try { presetHistory = JSON.parse(localStorage.getItem(workspaceStorageKey + ":presets")) || []; } catch {}
  const customLayouts = new Map();
  if (Array.isArray(presetHistory)) {
    for (const item of presetHistory.slice(0, 8)) {
      if (typeof item?.name === "string" && item.name.length <= 40) customLayouts.set(item.name, normalizeWorkspace(item.layout));
    }
  }
  function savePresets() {
    try {
      localStorage.setItem(workspaceStorageKey + ":presets",
        JSON.stringify([...customLayouts].map(([name, layout]) => ({ name, layout }))));
    } catch { /* Keep saved layouts in memory if web storage is unavailable. */ }
  }
  let enabled = false;
  let maximized = "";
  let visiblePanels = new Set();
  const headers = new Map();
  const button = document.createElement("button");
  button.id = "glow-workspace-button";
  button.type = "button";
  button.textContent = "◫";
  button.title = "Landscape workspace";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  tools.prepend(button);

  const menu = document.createElement("div");
  menu.id = "glow-workspace-menu";
  menu.setAttribute("role", "dialog");
  menu.setAttribute("aria-label", "Landscape workspace");
  let dismiss;
  let selectedMain = "";
  let selectors = [];
  const persist = () => writeSession(workspaceStorageKey, { layout: state });

  function action(label, run) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "mdt-tbtn";
    el.textContent = label;
    el.addEventListener("click", run);
    return el;
  }
  function field(label, name, run) {
    const row = document.createElement("label");
    const select = document.createElement("select");
    select.id = "glow-workspace-" + name;
    row.append(label, select);
    menu.append(row);
    select.addEventListener("change", () => run(select.value));
    selectors.push([name, select]);
    return select;
  }
  function options(select, choices, value) {
    select.replaceChildren(...choices.map(([key, description]) => new Option(description, key)));
    select.value = value;
  }
  function updateMenu() {
    if (!menu.isConnected) return;
    const ids = available();
    const panels = ids.map(id => [id, title(id)]);
    for (const [name, select] of selectors) {
      if (name === "dock") select.value = state.dock;
      if (name === "main") options(select, panels, selectedMain);
      if (name === "side" || name === "bottom") {
        const other = state[name === "side" ? "bottom" : "side"];
        options(select, [["", "Closed"], ...panels.filter(([id]) => id !== selectedMain && id !== other)], state[name]);
      }
    }
    for (const slot of ["side", "bottom"]) {
      const control = menu.querySelector('[data-toggle="' + slot + '"]');
      control.disabled = !state[slot] || !ids.includes(state[slot]);
      control.textContent = (state[slot + "Collapsed"] ? "Expand" : "Collapse") + (slot === "side" ? " side" : " bottom");
    }
    menu.querySelector('[data-control="restore"]').disabled = !maximized;
    const custom = menu.querySelector("#glow-workspace-custom");
    options(custom, [["", "Choose…"], ...[...customLayouts.keys()].map(name => [name, name])], custom.value);
    menu.querySelector('[data-control="delete"]').disabled = !custom.value;
  }
  function change(patch, main = selectedMain) {
    state = normalizeWorkspace({ ...state, ...patch, main });
    persist();
    onLayout(main);
    updateMenu();
  }
  function buildMenu() {
    menu.replaceChildren();
    selectors = [];
    const dock = field("Dock workspace", "dock", value => change({ dock: value }));
    options(dock, [["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]], state.dock);
    field("Main panel", "main", value => onLayout(value));
    field("Side panel", "side", value => { maximized = ""; change({ side: value, sideCollapsed: false }); });
    field("Bottom panel", "bottom", value => { maximized = ""; change({ bottom: value, bottomCollapsed: false }); });
    const preset = field("Preset", "preset", value => {
      if (!value) return;
      const layout = workspacePresets[value];
      maximized = "";
      const ids = available();
      change({ ...normalizeWorkspace(layout), height: state.height },
        ids.includes(layout.main) ? layout.main : ids.find(id => id === "elements") || selectedMain);
    });
    options(preset, [["", "Choose…"], ...Object.keys(workspacePresets)
      .filter(name => available().includes(workspacePresets[name].main)).map(name => [name, name])], "");
    const actions = document.createElement("div");
    actions.className = "glow-workspace-actions";
    for (const slot of ["side", "bottom"]) {
      const control = action("", () => {
        if (maximized === state[slot]) maximized = "";
        change({ [slot + "Collapsed"]: !state[slot + "Collapsed"] });
      });
      control.dataset.toggle = slot;
      actions.append(control);
    }
    const restore = action("Restore panes", () => { maximized = ""; onLayout(); updateMenu(); });
    restore.dataset.control = "restore";
    const custom = field("Saved layouts", "custom", value => {
      const layout = customLayouts.get(value);
      if (!layout) return;
      maximized = "";
      change(layout, available().includes(layout.main) ? layout.main : selectedMain);
    });
    const nameRow = document.createElement("label");
    const name = document.createElement("input");
    name.id = "glow-workspace-preset-name";
    name.placeholder = "Preset name";
    name.maxLength = 40;
    nameRow.append("Save current as", name);
    menu.append(nameRow);
    const save = action("Save layout", () => {
      const key = name.value.trim();
      if (!key || (!customLayouts.has(key) && customLayouts.size >= 8)) return;
      customLayouts.set(key, normalizeWorkspace({ ...state, main: selectedMain }));
      savePresets();
      updateMenu();
      custom.value = key;
      updateMenu();
    });
    save.disabled = true;
    name.addEventListener("input", () => {
      const key = name.value.trim();
      save.disabled = !key || (!customLayouts.has(key) && customLayouts.size >= 8);
      save.title = customLayouts.size >= 8 ? "Eight layouts saved. Use an existing name to replace one." : "";
    });
    const remove = action("Delete saved layout", () => {
      customLayouts.delete(custom.value);
      savePresets();
      custom.value = "";
      updateMenu();
      name.dispatchEvent(new Event("input"));
    });
    remove.dataset.control = "delete";
    actions.append(restore, save, remove);
    menu.append(actions);
  }
  function closeMenu() { dismiss?.(); }
  button.addEventListener("click", () => {
    if (menu.isConnected) { closeMenu(); return; }
    buildMenu();
    const rect = button.getBoundingClientRect();
    placeMenu(menu, rect.right - 310, rect.bottom);
    updateMenu();
    button.setAttribute("aria-expanded", "true");
    dismiss = outside(menu, () => {
      menu.remove();
      button.setAttribute("aria-expanded", "false");
      dismiss = null;
    }, button);
  });

  function headerFor(panel, id) {
    if (headers.has(id)) return headers.get(id);
    const bar = document.createElement("div");
    bar.className = "glow-pane-header";
    const label = document.createElement("span");
    label.textContent = title(id);
    const move = action("↔", () => {
      const area = panel.dataset.glowArea;
      if (area === "main") {
        const replacement = state.side || state.bottom;
        if (replacement && available().includes(replacement)) onLayout(replacement);
      } else {
        const to = area === "side" ? "bottom" : "side";
        change({ [area]: state[to], [to]: id, [area + "Collapsed"]: state[to + "Collapsed"], [to + "Collapsed"]: false });
      }
    });
    const collapse = action("−", () => {
      const slot = panel.dataset.glowArea;
      if (maximized === id) maximized = "";
      change({ [slot + "Collapsed"]: true });
    });
    collapse.title = collapse.ariaLabel = "Collapse pane";
    const expand = action("□", () => {
      maximized = maximized === id ? "" : id;
      onLayout();
      updateMenu();
    });
    const close = action("×", () => {
      const slot = panel.dataset.glowArea;
      if (maximized === id) maximized = "";
      change({ [slot]: "", [slot + "Collapsed"]: false });
    });
    close.title = close.ariaLabel = "Close pane";
    bar.append(label, move, collapse, expand, close);
    panel.prepend(bar);
    const controls = { bar, move, collapse, expand, close };
    headers.set(id, controls);
    return controls;
  }

  function applyRatios() {
    grid.style.setProperty("--glow-cols", state.columns + "fr");
    grid.style.setProperty("--glow-cols-rest", (1 - state.columns) + "fr");
    grid.style.setProperty("--glow-rows", state.rows + "fr");
    grid.style.setProperty("--glow-rows-rest", (1 - state.rows) + "fr");
  }

  function splitter(axis) {
    const handle = document.createElement("div");
    handle.id = "glow-split-" + axis;
    handle.className = "glow-splitter";
    handle.tabIndex = 0;
    handle.setAttribute("role", "separator");
    const horizontal = axis === "rows";
    handle.setAttribute("aria-orientation", horizontal ? "horizontal" : "vertical");
    handle.setAttribute("aria-label", horizontal ? "Resize bottom pane" : "Resize side pane");
    handle.setAttribute("aria-valuemin", "25");
    handle.setAttribute("aria-valuemax", "75");
    let drag, frame = 0;
    const coordinate = event => horizontal ? event.clientY : event.clientX;
    const paint = () => {
      frame = 0;
      applyRatios();
      handle.setAttribute("aria-valuenow", Math.round(state[axis] * 100));
    };
    handle.addEventListener("pointerdown", event => {
      if (drag || event.button !== 0 || !event.isPrimary) return;
      try { handle.setPointerCapture(event.pointerId); } catch { return; }
      const rect = grid.getBoundingClientRect();
      drag = { id: event.pointerId, start: coordinate(event), ratio: state[axis], size: horizontal ? rect.height : rect.width };
      event.preventDefault();
    });
    handle.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId || !drag.size) return;
      state[axis] = Math.max(.25, Math.min(.75, drag.ratio + (coordinate(event) - drag.start) / drag.size));
      if (!frame) frame = requestAnimationFrame(paint);
    });
    function finish(event) {
      if (!drag || event && event.pointerId !== drag.id) return;
      const id = drag.id;
      drag = null;
      if (frame) cancelAnimationFrame(frame);
      paint();
      persist();
      if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(type, finish);
    handle.addEventListener("keydown", event => {
      const previous = horizontal ? "ArrowUp" : "ArrowLeft";
      const next = horizontal ? "ArrowDown" : "ArrowRight";
      if (![previous, next, "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      state[axis] = event.key === "Home" ? .25 : event.key === "End" ? .75 :
        Math.max(.25, Math.min(.75, state[axis] + (event.key === previous ? -.04 : .04)));
      paint();
      persist();
    });
    grid.append(handle);
    return { handle, finish };
  }
  const columns = splitter("columns");
  const rows = splitter("rows");

  return {
    get enabled() { return enabled; },
    get height() { return state.height; },
    get main() { return enabled ? state.main : ""; },
    has(id) { return visiblePanels.has(id); },
    setHeight(height) { state.height = height; persist(); },
    orient(next) {
      if (enabled === next) return false;
      enabled = next;
      if (!next) { columns.finish(); rows.finish(); closeMenu(); }
      root.classList.toggle("glow-landscape", enabled);
      return true;
    },
    keepTab(id, previous) {
      if (!enabled || !id || state.main === id) return;
      if (state.side === id) { state.side = previous === id ? "" : previous; state.sideCollapsed = false; }
      if (state.bottom === id) { state.bottom = previous === id ? "" : previous; state.bottomCollapsed = false; }
      if (maximized && maximized !== id) maximized = "";
      state = normalizeWorkspace({ ...state, main: id });
      persist();
    },
    render(main, keyboardPanel) {
      selectedMain = main;
      if (enabled) root.dataset.glowDock = state.dock;
      const ids = available();
      const showMax = enabled && !keyboardPanel && (maximized === main || ids.includes(maximized));
      const side = enabled && !keyboardPanel && !state.sideCollapsed && ids.includes(state.side) && state.side !== main ? state.side : "";
      const bottom = enabled && !keyboardPanel && !state.bottomCollapsed && ids.includes(state.bottom) && state.bottom !== main ? state.bottom : "";
      const areas = enabled && keyboardPanel ? { [keyboardPanel]: "main" } : showMax ? { [maximized]: "main" } : { [main]: "main", ...(side && { [side]: "side" }), ...(bottom && { [bottom]: "bottom" }) };
      visiblePanels = new Set(Object.keys(areas));
      grid.classList.toggle("glow-with-side", Boolean(!showMax && side));
      grid.classList.toggle("glow-with-bottom", Boolean(!showMax && bottom));
      columns.handle.setAttribute("aria-valuenow", Math.round(state.columns * 100));
      rows.handle.setAttribute("aria-valuenow", Math.round(state.rows * 100));
      applyRatios();
      for (const [id, panel] of Object.entries(panels)) {
        const area = areas[id];
        panel.classList.toggle("on", Boolean(area));
        if (enabled && area) {
          const slot = id === main ? "main" : id === side ? "side" : "bottom";
          panel.dataset.glowArea = slot;
          panel.style.gridArea = area;
          const { move, collapse, expand, close } = headerFor(panel, id);
          move.hidden = slot === "main" && !side && !bottom;
          move.title = move.ariaLabel = slot === "main" ? "Swap main and secondary panels" : "Move pane to " + (slot === "side" ? "bottom" : "side");
          collapse.hidden = close.hidden = slot === "main";
          expand.textContent = showMax ? "❐" : "□";
          expand.title = expand.ariaLabel = showMax ? "Restore panes" : "Maximize pane";
        } else {
          delete panel.dataset.glowArea;
          panel.style.removeProperty("grid-area");
        }
      }
      updateMenu();
    },
    hide: closeMenu,
  };
}

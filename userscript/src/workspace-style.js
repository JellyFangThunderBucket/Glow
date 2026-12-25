const workspaceCSS = `
  #glow-workspace-button, .glow-pane-header, .glow-splitter { display:none; }
  #mdt-root.glow-landscape #glow-workspace-button {
    display:block; min-width:38px; border:0; color:var(--acc); background:transparent;
    font:18px var(--ui); cursor:pointer;
  }
  #glow-workspace-button:hover, #glow-workspace-button[aria-expanded="true"] { background:var(--bg3) !important; }
  #glow-workspace-menu {
    position:fixed; width:310px; z-index:2147483647; padding:12px; display:grid; gap:8px;
    color:var(--wht); background:var(--bg1); border:1px solid var(--bdr); border-radius:6px;
    box-shadow:0 8px 25px var(--glow-shadow, #0009); font:13px var(--ui);
  }
  #glow-workspace-menu label { display:grid; grid-template-columns:minmax(95px, 1fr) minmax(0, 1.4fr); align-items:center; gap:8px; }
  #glow-workspace-menu :is(input, select) {
    width:100%; min-height:34px; color:inherit; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:4px; font:inherit; padding-inline:5px;
  }
  .glow-workspace-actions { display:flex; flex-wrap:wrap; gap:6px; }
  .glow-workspace-actions button { min-height:32px; padding:4px 8px; }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"],
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] {
    top:var(--glow-view-top); bottom:auto; width:calc(var(--glow-view-width) * .76);
    height:var(--glow-view-full-height) !important; min-height:0; max-height:none;
    padding-top:min(env(safe-area-inset-top, 0px), calc(var(--glow-view-full-height) * .15));
  }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"] { padding-right:0; border-right:1px solid var(--bdr); }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] {
    left:calc(var(--glow-view-left) + var(--glow-view-width) * .24); padding-left:0; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"] #mdt-handle,
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] #mdt-handle { display:none; }
  #mdt-root.glow-landscape #mdt-panels {
    display:grid; min-width:0; grid-template: "main" minmax(0,1fr) / minmax(0,1fr);
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-side {
    grid-template: "main column side" minmax(0,1fr) / minmax(0,var(--glow-cols)) 14px minmax(0,var(--glow-cols-rest));
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-bottom {
    grid-template: "main" minmax(0,var(--glow-rows)) "row" 14px "bottom" minmax(0,var(--glow-rows-rest)) / minmax(0,1fr);
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-side.glow-with-bottom {
    grid-template: "main column side" minmax(0,var(--glow-rows)) "row row row" 14px "bottom bottom bottom" minmax(0,var(--glow-rows-rest))
      / minmax(0,var(--glow-cols)) 14px minmax(0,var(--glow-cols-rest));
  }
  #mdt-root.glow-landscape #mdt-panels > .mdt-panel { min-width:0; }
  #mdt-root.glow-landscape .glow-pane-header {
    display:flex; flex:none; min-height:30px; align-items:center; gap:2px; padding-inline:8px 3px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); font:12px var(--ui);
  }
  .glow-pane-header > span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .glow-pane-header > button { min-width:30px; height:29px; padding:0; font-size:15px; }
  .glow-pane-header > button[hidden] { display:none; }
  #mdt-root.glow-landscape .glow-with-side #glow-split-columns,
  #mdt-root.glow-landscape .glow-with-bottom #glow-split-rows { display:grid; place-items:center; background:var(--bg1); touch-action:none; user-select:none; }
  #glow-split-columns { grid-area:column; cursor:col-resize; }
  #glow-split-rows { grid-area:row; cursor:row-resize; }
  .glow-splitter::after { content:""; background:var(--bdr); pointer-events:none; }
  #glow-split-columns::after { width:2px; height:100%; }
  #glow-split-rows::after { height:2px; width:100%; }
  .glow-splitter:hover::after, .glow-splitter:focus-visible::after, .glow-splitter:active::after { background:var(--acc); }
  #mdt-root.glow-landscape #mdt-net-detail-tabs { overflow-x:auto; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel.on {
    display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); grid-template-rows:auto auto auto auto minmax(0,1fr) auto;
  }
  #mdt-root.glow-landscape #p-network.glow-wide-panel:not(:has(#mdt-net-detail.on)) { grid-template-columns:minmax(0,1fr) 0; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > :not(#mdt-net-detail) { grid-column:1; min-width:0; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > .glow-pane-header { grid-column:1 / -1; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > #mdt-net-detail.on {
    grid-column:2; grid-row:2 / -1; max-height:none; min-width:0; border-top:none; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-split { flex-direction:row; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-tree { min-width:0; min-height:0; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-side {
    height:auto; width:0; border:0; max-height:none; max-width:calc(100% - 146px);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-side.on {
    width:var(--glow-style-width, 48%); height:auto; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-gutter { width:14px; height:auto; margin:0; border:0; cursor:col-resize; justify-content:center; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-gutter .mdt-grip { width:2px; height:100%; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel .mdt-splitting * { cursor:col-resize !important; }
  #mdt-root.glow-landscape #p-storage.glow-wide-panel #mdt-app-nav { width:min(180px, 35%); }
  #mdt-root.glow-landscape #p-storage.glow-wide-panel #mdt-app-mob-toggle { display:none; }
  #mdt-root.glow-landscape #mdt-perf-scroll { grid-template-columns:repeat(auto-fit, minmax(min(100%, 235px), 1fr)); display:grid; align-content:start; }
  .glow-har-compare { position:fixed; z-index:2147483647; width:475px; padding:12px; border:1px solid var(--bdr);
    border-radius:6px; background:var(--bg1); color:var(--wht); font:13px var(--ui); }
  .glow-har-compare label { display:block; margin-bottom:8px; }
  .glow-har-compare input { display:block; color:inherit; max-width:100%; margin-top:6px; }
  .glow-dom-diagnostics { flex:1; overflow:auto; padding:8px; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel #mdt-src-split { flex-direction:row; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel :is(#mdt-src-nav,#mdt-src-dbg) {
    height:auto !important; max-height:none !important; width:min(185px, 26%) !important;
  }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel :is(#mdt-src-nav,#mdt-src-dbg).collapsed { width:0 !important; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel #mdt-src-editor-wrap { min-width:0; }
  .glow-observed-timeline { grid-column:1 / -1; }
  #mdt-root.glow-landscape .glow-observed-timeline { grid-row:1; }
  .glow-timeline-list { display:grid; gap:4px; max-height:230px; overflow:auto; }
  .glow-timeline-row { display:grid; grid-template-columns:minmax(118px,1fr) minmax(60px,2fr); gap:6px; align-items:center; }
  .glow-timeline-row > span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .glow-timeline-row i { display:block; height:8px; background:var(--acc); border-radius:2px; }
  .glow-timeline-track { background:var(--bg3); }
  .glow-observed-timeline select { background:var(--bg2); color:var(--wht); border:1px solid var(--bdr); margin-block:4px; }
`;

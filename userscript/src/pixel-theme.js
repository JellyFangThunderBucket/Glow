/* Pixel theme presentation. Color tokens live in themes.js; this sheet
   restyles Glow’s chrome, menus, and controls when Pixel is selected. */
function glowPixelCSS() {
  const font = glowPixelAssets.font;
  const art = glowPixelAssets.art;
  const corners = "polygon(0 6px,2px 6px,2px 2px,6px 2px,6px 0,calc(100% - 6px) 0,calc(100% - 6px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 6px,100% 6px,100% calc(100% - 6px),calc(100% - 2px) calc(100% - 6px),calc(100% - 2px) calc(100% - 2px),calc(100% - 6px) calc(100% - 2px),calc(100% - 6px) 100%,6px 100%,6px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 6px),0 calc(100% - 6px))";
  const badge = "polygon(0 3px,3px 3px,3px 0,calc(100% - 3px) 0,calc(100% - 3px) 3px,100% 3px,100% calc(100% - 3px),calc(100% - 3px) calc(100% - 3px),calc(100% - 3px) 100%,3px 100%,3px calc(100% - 3px),0 calc(100% - 3px))";
  return `
@font-face{font-family:GlowPixel;src:url("${font}") format("woff2");font-weight:400 700;font-style:normal;font-display:swap}
:host([data-glow-theme="pixel"]){
  --ui:system-ui,-apple-system,sans-serif;
  --glow-pixel-title:GlowPixel,ui-monospace,monospace;
  --glow-pixel-art:url("${art}");
  --glow-pixel-ink:#172a3a;
  --glow-pixel-paper:#f7f4ef;
  --glow-pixel-ice:#d7e4ee;
  --glow-pixel-mist:#e8eef3;
  --glow-pixel-butter:#f3e6c4;
  --glow-pixel-rose:#f0ddd8;
  --glow-pixel-shadow:#8aa0b3;
  --glow-pixel-rule:repeating-linear-gradient(90deg,var(--bdr) 0 3px,transparent 3px 6px);
  --glow-pixel-dither:repeating-conic-gradient(rgba(23,42,58,.07) 0 25%,transparent 0 50%) 0 0/6px 6px;
}
:host([data-glow-theme="pixel"]) :is(#mdt-root,#mdt-root *,.card,.card *,#glow-workspace-menu,#glow-workspace-menu *,.glow-har-compare,.glow-har-compare *){
  border-radius:0 !important;
}
:host([data-glow-theme="pixel"]) #mdt-root{
  background:var(--bg);
  color:var(--wht);
  border-top:2px solid var(--glow-pixel-ink);
  box-shadow:0 -3px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #mdt-root.open{
  box-shadow:0 -3px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #mdt-root.open::before{
  content:"";
  display:block;
  flex:none;
  height:36px;
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) #mdt-handle{
  height:22px;
  background:var(--bg1);
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) #mdt-handle::before{
  width:54px;height:6px;
  background:repeating-linear-gradient(90deg,var(--glow-pixel-ink) 0 6px,transparent 6px 8px);
  border-radius:0;
  transition:none;
}
:host([data-glow-theme="pixel"]) #mdt-handle:hover::before,
:host([data-glow-theme="pixel"]) #mdt-root.mdt-grabbing #mdt-handle::before{
  width:54px;
  background:repeating-linear-gradient(90deg,var(--acc) 0 6px,transparent 6px 8px);
}
:host([data-glow-theme="pixel"]) :is(#mdt-topbar,#mdt-tbactions,#mdt-tabstrip,.mdt-toolbar,#mdt-con-toolbar,#mdt-con-settings,#mdt-styles-tabs,#mdt-src-subtabs,#mdt-src-filetabs,#mdt-src-nav,#mdt-src-dbg,#mdt-app-nav,#mdt-app-toolbar,#mdt-keys,#mdt-src-mobile-bar,#mdt-net-detail-tabs,.glow-pane-header){
  background:var(--glow-pixel-ice);
  color:var(--wht);
  border-color:var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) :is(#mdt-topbar,.mdt-toolbar,#mdt-con-toolbar,#mdt-src-subtabs,#mdt-app-toolbar){
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tab,.mdt-tabm-head,.mdt-tabm-name,.mdt-tabm-reset,.mdt-tabm-theme,.mdt-ndt,.mdt-stab,.mdt-src-stab,.mdt-chip,.mdt-guide-hero-title,.mdt-guide-step-title,.ph-h,.ph-btn,.mdt-guide-try,#mdt-src-statusbar,.card,.title,.row,.footer,.head){
  font-family:var(--glow-pixel-title);
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-tab{
  font-family:var(--glow-pixel-title);
  font-weight:600;
  letter-spacing:0;
  color:var(--dim);
  border-bottom:0;
  box-shadow:inset 0 -3px 0 transparent;
}
:host([data-glow-theme="pixel"]) .mdt-tab.on{
  color:var(--glow-pixel-paper);
  background:var(--acc);
  box-shadow:inset 0 -3px 0 var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) .mdt-tab svg{image-rendering:pixelated}
:host([data-glow-theme="pixel"]) :is(#mdt-minbtn,#mdt-maxbtn,#mdt-closebtn,#mdt-menubtn,#glow-workspace-button){
  color:var(--acc);
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) #mdt-closebtn{
  position:relative;
  color:transparent;
  font-size:0;
}
:host([data-glow-theme="pixel"]) #mdt-closebtn::before{
  content:"";
  position:absolute;
  left:50%;top:50%;
  width:3px;height:3px;
  margin:-7px 0 0 -7px;
  background:var(--acc);
  box-shadow:3px 3px 0 var(--acc),6px 6px 0 var(--acc),9px 9px 0 var(--acc),9px 0 0 var(--acc),6px 3px 0 var(--acc),3px 6px 0 var(--acc),0 9px 0 var(--acc);
}
:host([data-glow-theme="pixel"]) #mdt-closebtn:hover::before{
  background:var(--red);
  box-shadow:3px 3px 0 var(--red),6px 6px 0 var(--red),9px 9px 0 var(--red),9px 0 0 var(--red),6px 3px 0 var(--red),3px 6px 0 var(--red),0 9px 0 var(--red);
}
:host([data-glow-theme="pixel"]) #mdt-tmback{background:radial-gradient(#172a3a33 1px,transparent 1px) 0 0/5px 5px,#172a3a66}
:host([data-glow-theme="pixel"]) #mdt-tabmenu{
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) #mdt-tabmenu::before{
  width:54px;height:6px;border-radius:0;
  background:repeating-linear-gradient(90deg,var(--glow-pixel-ink) 0 6px,transparent 6px 8px);
  margin:6px auto 8px;
}
:host([data-glow-theme="pixel"]) .mdt-tabm-head{
  font-family:var(--ui);
  letter-spacing:0;
  color:var(--wht);
  background:var(--glow-pixel-butter);
  border-bottom:2px dotted var(--bdr);
}
:host([data-glow-theme="pixel"]) .mdt-tabm-theme{border-bottom:2px dotted var(--bdr);background:var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) .mdt-tabm-row{
  border-bottom:1px solid transparent;
  background:var(--glow-pixel-rule) bottom/100% 2px no-repeat;
}
:host([data-glow-theme="pixel"]) .mdt-tabm-row.cur{background:var(--glow-selected)}
:host([data-glow-theme="pixel"]) .mdt-tabm-row:hover,
:host([data-glow-theme="pixel"]) .mdt-tabm-row.drag{background-color:var(--glow-pixel-mist);background-image:var(--glow-pixel-dither)}
:host([data-glow-theme="pixel"]) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,select){
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:1px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(input,textarea)::placeholder{color:var(--dim);opacity:1}
:host([data-glow-theme="pixel"]) :is(select,option,optgroup){color:var(--wht);background:var(--glow-pixel-paper)}
:host([data-glow-theme="pixel"]) :is(input[type=checkbox],input[type=radio]){
  appearance:none;-webkit-appearance:none;
  width:20px;height:20px;
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  display:inline-grid;place-items:center;
  accent-color:var(--acc);
}
:host([data-glow-theme="pixel"]) input[type=radio]{clip-path:${badge}}
:host([data-glow-theme="pixel"]) input[type=checkbox]:checked,
:host([data-glow-theme="pixel"]) input[type=radio]:checked{
  background:var(--acc);
  border-color:var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) input[type=checkbox]:checked::before{
  content:"";
  width:10px;height:8px;
  background:var(--glow-pixel-paper);
  clip-path:polygon(0 40%,20% 40%,20% 60%,40% 60%,40% 40%,60% 40%,60% 20%,80% 20%,80% 0,100% 0,100% 40%,80% 40%,80% 60%,60% 60%,60% 80%,40% 80%,40% 100%,20% 100%,20% 80%,0 80%);
}
:host([data-glow-theme="pixel"]) input[type=radio]:checked::before{
  content:"";width:6px;height:6px;background:var(--glow-pixel-paper);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn,.mdt-con-tbtn,.mdt-app-tbtn,.mdt-sf-btn,.mdt-src-mob-btn,.mdt-chip,.mdt-ndt,.mdt-stab,.mdt-src-stab,.mdt-key,.ph-btn,.mdt-guide-try,.mdt-snip-run-btn,#mdt-pickbar-cancel){
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  color:var(--acc);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn.on,.mdt-con-tbtn.on,.mdt-chip.on,.mdt-sf-btn.on,.mdt-src-mob-btn.on,.mdt-ndt.on,.mdt-stab.on,.mdt-src-stab.on,.ph-btn){
  background:var(--acc);
  color:var(--glow-on-fill);
  box-shadow:inset 0 0 0 1px var(--glow-pixel-ink),1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn,.mdt-con-tbtn,.mdt-app-tbtn,.mdt-chip,.ph-btn,.mdt-guide-try,.mdt-key,.mdt-tabm-reset):active:not(:disabled){
  transform:translate(1px,1px);
  box-shadow:1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) .mdt-badge,
:host([data-glow-theme="pixel"]) .mdt-cnt,
:host([data-glow-theme="pixel"]) .mdt-plugin-badge,
:host([data-glow-theme="pixel"]) .mdt-tabm-hint{
  clip-path:${badge};
  border:1px solid var(--glow-pixel-ink);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) :is(.mdt-logentry,.mdt-net-row,.mdt-drow2,.mdt-tree-node,.mdt-app-nav-item,.mdt-snippet-item,.mdt-ac-item,.ph-audit,.ph-item){
  background-image:var(--glow-pixel-rule);
  background-size:100% 2px;
  background-position:bottom;
  background-repeat:no-repeat;
}
:host([data-glow-theme="pixel"]) :is(.mdt-logentry:hover,.mdt-net-row:hover,.mdt-drow2:hover,.mdt-tree-node:hover,.mdt-app-nav-item:hover,.mdt-ac-item:hover){
  background-color:var(--glow-pixel-mist);
  background-image:var(--glow-pixel-dither),var(--glow-pixel-rule);
  background-size:6px 6px,100% 2px;
  background-position:0 0,bottom;
}
:host([data-glow-theme="pixel"]) :is(.mdt-net-row.sel,.mdt-drow2.sel,.mdt-tree-node.selected,.mdt-app-nav-item.sel,.mdt-snippet-item.active,.mdt-ac-item.sel,.mdt-app-table tr.sel td){
  background-color:var(--glow-selected);
  color:var(--glow-strong);
  box-shadow:inset 3px 0 0 var(--acc);
}
:host([data-glow-theme="pixel"]) .mdt-logentry:nth-child(even),
:host([data-glow-theme="pixel"]) .mdt-net-row:nth-child(even){background-color:rgba(215,228,238,.45)}
:host([data-glow-theme="pixel"]) :is(#mdt-ac,.mdt-i-menu,.mdt-ctx-menu,#glow-workspace-menu,.glow-har-compare,#mdt-itip,#mdt-closetoast,.mdt-toast){
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) :is(#mdt-logwrap,.mdt-le-msg,#mdt-dom-tree,.mdt-drow2,#mdt-src-code,#mdt-src-editor,.mdt-src-line,#mdt-net-list,.mdt-net-row,.mdt-app-table,#mdt-repl,#mdt-repl-hl){
  font-family:var(--mono);
}
:host([data-glow-theme="pixel"]) :is(.nc-ico,.mdt-tree-icon,.mdt-guide-mark){
  font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
}
:host([data-glow-theme="pixel"]) .mdt-net-hdr{
  background:var(--glow-pixel-ice);
  color:var(--wht);
  border-bottom:2px solid var(--glow-pixel-ink);
  font-family:var(--glow-pixel-title);
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-guide-meter{
  height:8px !important;
  background:var(--bg3) !important;
  border-bottom:2px solid var(--glow-pixel-ink);
  mask:repeating-linear-gradient(90deg,#000 0 7px,transparent 7px 9px);
}
:host([data-glow-theme="pixel"]) .mdt-guide-meter-fill{
  background:var(--acc) !important;
  transition:width .24s steps(6) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-dot{
  border-radius:0 !important;
  height:6px !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-mark{
  width:76px !important;height:76px !important;
  background:var(--glow-pixel-butter) !important;
  border:2px solid var(--glow-pixel-ink) !important;
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  animation-timing-function:steps(4,end) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-name{
  font-family:var(--glow-pixel-title) !important;
  font-size:18px !important;
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-guide-nav{
  background:var(--glow-pixel-ice) !important;
  border-top:2px solid var(--glow-pixel-ink) !important;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-back,.mdt-guide-next,.mdt-guide-nav .mdt-guide-try){
  border:2px solid var(--glow-pixel-ink) !important;
  border-radius:0 !important;
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--glow-pixel-title) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-back{
  background:var(--glow-pixel-paper) !important;
  color:var(--acc) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-next,
:host([data-glow-theme="pixel"]) .mdt-guide-nav .mdt-guide-try{
  background:var(--acc) !important;
  color:var(--glow-on-fill) !important;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-back,.mdt-guide-next,.mdt-guide-nav .mdt-guide-try):active{
  transform:translate(1px,1px);
  box-shadow:1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(#mdt-isel,#mdt-ihl){border-width:2px;border-style:solid;box-shadow:2px 2px 0 var(--glow-pixel-shadow)}
:host([data-glow-theme="pixel"]) #mdt-isel-lbl{
  background:var(--acc);color:var(--glow-on-fill);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) .mdt-pick-ring{border-radius:0 !important;animation-timing-function:steps(4,end)}
:host([data-glow-theme="pixel"]) .mdt-pick-dot{border-radius:0 !important}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-hero,.mdt-pcard,.mdt-uarow,.mdt-guide-step,.ph-metric,.mdt-ai-x,.mdt-ai-code,.mdt-net-body){
  background:var(--glow-pixel-paper);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) .mdt-guide-hero{
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  min-height:92px;
  color:var(--glow-pixel-paper);
  border:0;
  border-bottom:2px solid var(--glow-pixel-ink);
  box-shadow:none;
}
:host([data-glow-theme="pixel"]) .mdt-guide-hero-title,
:host([data-glow-theme="pixel"]) .mdt-guide-hero-sub{color:var(--glow-pixel-paper);text-shadow:1px 1px 0 #172a3a}
:host([data-glow-theme="pixel"]) .mdt-guide-step-num{
  background:var(--acc);color:var(--glow-on-fill);
  border:1px solid var(--glow-pixel-ink);
  clip-path:${badge};
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-prog-bar,.ph-bar,.mdt-bar-track,.mdt-net-waterfall,.mdt-tm-track){
  background:var(--bg3);
  border:1px solid var(--glow-pixel-ink);
  mask:repeating-linear-gradient(90deg,#000 0 7px,transparent 7px 9px);
  overflow:hidden;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-prog-fill,.ph-bar>div,.mdt-bar-fill,.mdt-net-bar,.mdt-tm-bar){
  background:var(--acc);
  box-shadow:inset 0 -3px #0002;
  transition:width .24s steps(6);
}
:host([data-glow-theme="pixel"]) .ph-progress::before,
:host([data-glow-theme="pixel"]) [aria-busy="true"]::after{
  content:"";
  display:inline-block;
  width:7px;height:7px;
  margin:0 8px 2px 0;
  background:transparent;
  box-shadow:0 -10px var(--acc),10px 0 var(--glow-pixel-ink),0 10px var(--bdr),-10px 0 var(--glow-pixel-ice);
  animation:glow-pixel-orbit .85s steps(8) infinite;
  vertical-align:middle;
}
:host([data-glow-theme="pixel"]) .mdt-src-code-empty,
:host([data-glow-theme="pixel"]) .mdt-app-empty,
:host([data-glow-theme="pixel"]) .mdt-plugin-empty{
  background:
    var(--glow-pixel-dither),
    linear-gradient(110deg,var(--bg3) 36%,var(--glow-pixel-ice) 50%,var(--bg3) 64%) 100% 0/300% 100%;
  animation:glow-pixel-shimmer 1.8s steps(18) infinite;
  border:2px dashed var(--bdr);
  margin:12px;
}
:host([data-glow-theme="pixel"]) #mdt-src-statusbar{
  background:var(--glow-status);
  color:var(--glow-on-fill);
  border-top:2px solid var(--glow-pixel-ink);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) #mdt-dom-breadcrumb{background:var(--glow-inset);border-top:2px solid var(--glow-pixel-ink)}
:host([data-glow-theme="pixel"]) :is(#mdt-dom-gutter,.glow-splitter){
  background:repeating-linear-gradient(var(--bdr) 0 4px,transparent 4px 7px) center/4px 100% no-repeat,var(--bg1);
}
:host([data-glow-theme="pixel"]) #mdt-dom-gutter .mdt-grip,
:host([data-glow-theme="pixel"]) .glow-splitter::after{
  background:var(--glow-pixel-ink);
  box-shadow:0 7px 0 var(--glow-pixel-ink),0 -7px 0 var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar{width:8px;height:8px}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar-thumb{background:var(--acc);border:1px solid var(--glow-pixel-ink)}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar-track{background:var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) *{scrollbar-color:var(--acc) var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) :focus-visible{
  outline:2px dashed var(--acc);
  outline-offset:-2px;
}
:host([data-glow-theme="pixel"]) .mdt-ai-x{
  border-left:6px solid var(--acc);
  background:linear-gradient(90deg,rgba(45,76,104,.12) 0 9px,var(--glow-pixel-paper) 9px);
}
:host([data-glow-theme="pixel"]) .mdt-ai-x.anim::after{animation-timing-function:steps(7)}
:host([data-glow-theme="pixel"]) .glow-heritage{color:var(--acc);font-family:var(--ui)}
:host([data-glow-theme="pixel"]) .card{
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  border-top:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) .card::before{
  content:"";
  display:block;
  height:52px;
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) .head{background:var(--glow-pixel-ice);border-bottom:2px dotted var(--bdr)}
:host([data-glow-theme="pixel"]) .title{font-family:var(--ui);font-weight:700}
:host([data-glow-theme="pixel"]) .dismiss{background:radial-gradient(#172a3a33 1px,transparent 1px) 0 0/5px 5px,#172a3a55}
:host([data-glow-theme="pixel"]) .row{
  background:var(--glow-pixel-rule) bottom/100% 2px no-repeat;
}
:host([data-glow-theme="pixel"]) .row:hover,
:host([data-glow-theme="pixel"]) .row:focus-visible{
  background-color:var(--glow-pixel-mist);
  background-image:var(--glow-pixel-dither);
}
:host([data-glow-theme="pixel"]) .footer{background:var(--glow-pixel-butter);border-top:2px dotted var(--bdr)}
:host([data-glow-theme="pixel"]) .footer .row{color:var(--acc);font-family:var(--ui)}
:host([data-glow-theme="pixel"]) .quick button{
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #glow-workspace-menu{
  background:var(--glow-pixel-paper);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
}
:host([data-glow-theme="pixel"]) .ph-btn.sec{background:var(--glow-pixel-butter);color:var(--wht)}
:host([data-glow-theme="pixel"]) .mdt-src-line.hl{background:rgba(243,230,196,.85) !important}
@keyframes glow-pixel-orbit{to{transform:rotate(360deg)}}
@keyframes glow-pixel-shimmer{to{background-position:0 0,0 0}}
@media (max-height:520px){
  :host([data-glow-theme="pixel"]) #mdt-root.open::before{height:28px}
  :host([data-glow-theme="pixel"]) .mdt-guide-mark{
    width:42px !important;height:42px !important;
    margin-bottom:6px !important;
    box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  }
  :host([data-glow-theme="pixel"]) .mdt-guide-mark > div{font-size:22px !important}
  :host([data-glow-theme="pixel"]) .mdt-guide-name{font-size:15px !important}
  :host([data-glow-theme="pixel"]) .mdt-guide-card{
    justify-content:flex-start !important;
    overflow:auto;
    padding-top:6px !important;
  }
}
@media (prefers-reduced-motion:reduce){
  :host([data-glow-theme="pixel"]) .ph-progress::before,
  :host([data-glow-theme="pixel"]) [aria-busy="true"]::after,
  :host([data-glow-theme="pixel"]) :is(.mdt-src-code-empty,.mdt-app-empty,.mdt-plugin-empty){animation:none}
}
`;
}

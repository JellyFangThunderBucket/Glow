/**
 * MobiDevTools v4 — Styles module
 * Split out of contentScript.js to keep it smaller.
 * Esporta modules.MDT_STYLES(IS_MOBILE, IS_IOS): string
 */
"use strict";

(function () {
  if (modules.MDT_STYLES) return;
  modules.MDT_STYLES = function (IS_MOBILE, IS_IOS) {
    return `
  :root {
    --bg:    #1e1e1e; --bg1: #252526; --bg2: #2d2d2d; --bg3: #333;
    --bdr:   rgba(255,255,255,.08);
    --acc:   #569cd6; --grn: #4ec9b0; --yel: #ce9178; --red: #f44747;
    --pur:   #c586c0; --org: #d7ba7d; --wht: #d4d4d4; --dim: #6a6a6a;
    --info:  #9cdcfe; --warn-bg: rgba(255,193,7,.06); --err-bg: rgba(244,71,71,.07);
    --mono:  'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace;
    --ui:    system-ui,-apple-system,sans-serif;
    --tab-h: 30px; --tb-h: 28px;
    /* Mobile touch targets */
    --touch: ${IS_MOBILE ? "40px" : "28px"};
    --touch-sm: ${IS_MOBILE ? "36px" : "22px"};
  }
  ${glowThemeCSS()}
  #mdt-root,#mdt-root * { box-sizing:border-box; }
  #mdt-root {
    position:fixed; bottom:var(--glow-view-bottom, 0px); left:var(--glow-view-left, 0px); width:var(--glow-view-width, 100%);
    padding-inline:env(safe-area-inset-left, 0px) env(safe-area-inset-right, 0px);
    height:${IS_IOS ? "60dvh" : "55dvh"}; min-height:min(80dvh, var(--glow-view-min, 200px)); max-height:min(94dvh, var(--glow-view-height, 94dvh));
    background:var(--bg); border-top:1px solid var(--bdr);
    box-shadow:0 -2px 0 var(--glow-edge, #569cd640), 0 -20px 60px var(--glow-shadow, rgba(0,0,0,.9));
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "12px"}; color:var(--wht);
    display:flex; flex-direction:column; z-index:2147483646;
    overflow:hidden; transform:translateY(100%);
    transition:transform .13s cubic-bezier(.2,.7,.3,1);
    /* iPhone Safari: avoid toolbar overlap */
    padding-bottom:${IS_IOS ? "var(--glow-safe-bottom, env(safe-area-inset-bottom, 0px))" : "0"};
  }
  #mdt-root.open { transform:translateY(0); }
  #mdt-root:not(.open) { box-shadow:none; visibility:hidden; }
  #mdt-root:is(.mdt-maximized, .glow-source-editing):not(.mdt-picking) {
    top:var(--glow-view-top, 0px); bottom:auto;
    height:var(--glow-view-full-height, 100dvh) !important; min-height:0; max-height:none;
    padding-top:min(env(safe-area-inset-top, 0px), calc(var(--glow-view-full-height, 100dvh) * .15));
  }
  #mdt-root:is(.mdt-maximized, .glow-source-editing) #mdt-handle { display:none; }



  /* ── resize handle ── */
  #mdt-handle {
    height:${IS_MOBILE ? "28px" : "10px"}; background:var(--bg1); cursor:ns-resize; flex-shrink:0;
    touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent;
    border-bottom:1px solid var(--bdr); display:flex; align-items:center; justify-content:center;
  }
  #mdt-handle::before {
    content:''; display:block; width:${IS_MOBILE ? "64px" : "36px"}; height:${IS_MOBILE ? "5px" : "3px"};
    background:var(--dim); border-radius:3px; transition:background .15s, width .15s;
  }
  #mdt-handle:hover::before, #mdt-root.mdt-grabbing #mdt-handle::before { background:var(--acc); width:${IS_MOBILE ? "80px" : "48px"}; }
  /* while dragging only the compositor works: no hit-testing, no hover, no smooth scroll */
  #mdt-root.mdt-height-transition { transition:height .16s ease-out; }
  #mdt-root.mdt-resizing { will-change:transform; transition:none; }
  #mdt-root.mdt-resizing #mdt-panels { pointer-events:none; }

  /* ── top tabs ── */
  #mdt-topbar {
    display:flex; align-items:stretch; flex-shrink:0;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    overflow-x:auto; scrollbar-width:none; height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    -webkit-overflow-scrolling:touch;
  }
  #mdt-topbar::-webkit-scrollbar { display:none; }
  .mdt-tab {
    display:flex; align-items:center; gap:5px; padding:0 ${IS_MOBILE ? "16px" : "14px"};
    cursor:pointer; border:none; background:transparent;
    color:var(--dim); font-family:var(--ui); font-size:${IS_MOBILE ? "13px" : "12px"};
    white-space:nowrap; border-bottom:2px solid transparent;
    transition:color .15s,border-color .15s; flex-shrink:0;
    height:${IS_MOBILE ? "38px" : "var(--tab-h)"}; -webkit-tap-highlight-color:transparent;
  }
  .mdt-tab:hover { color:var(--wht); }
  .mdt-tab.on { color:var(--acc); border-bottom-color:var(--acc); }
  .mdt-tab svg { width:13px; height:13px; flex-shrink:0; }
  .mdt-badge {
    background:var(--red); color:var(--glow-on-fill, #fff); border-radius:8px; padding:0 5px;
    font-size:10px; font-weight:700; line-height:1.6; font-family:var(--ui);
    min-width:15px; text-align:center;
  }
  #mdt-minbtn {
    margin-left:auto; padding:0 ${IS_MOBILE ? "14px" : "10px"}; background:transparent; border:none;
    cursor:pointer; color:var(--dim); font-size:16px; font-weight:700; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent;
  }
  #mdt-minbtn:hover { color:var(--acc); }
  #mdt-maxbtn {
    display:grid; place-items:center; flex-shrink:0; width:${IS_MOBILE ? "40px" : "30px"};
    padding:0; border:0; background:none; color:var(--dim); cursor:pointer; -webkit-tap-highlight-color:transparent;
  }
  #mdt-maxbtn svg { width:16px; height:16px; }
  #mdt-maxbtn:hover, #mdt-root.mdt-maximized #mdt-maxbtn { color:var(--acc); }
  #mdt-closebtn { padding:0 ${IS_MOBILE ? "16px" : "12px"}; background:transparent; border:none;
    cursor:pointer; color:var(--dim); font-size:16px; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent;
  }
  #mdt-closebtn:hover { color:var(--red); }
  /* 4.3: tab strip scrolls, actions pinned (✕ never scrolls away on phones) */
  #mdt-topbar { overflow:visible; }
  #mdt-tabstrip { display:flex; align-items:stretch; flex:1 1 auto; min-width:0; overflow-x:auto; overflow-y:hidden;
    scrollbar-width:none; -webkit-overflow-scrolling:touch; overscroll-behavior-x:contain; }
  #mdt-tabstrip::-webkit-scrollbar { display:none; }
  #mdt-tabstrip.ovf-r { -webkit-mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent); }
  #mdt-tabstrip.ovf-l { -webkit-mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent); }
  #mdt-tabstrip.ovf-l.ovf-r { -webkit-mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent); }
  #mdt-tbactions { display:flex; align-items:stretch; flex-shrink:0; background:var(--bg1); border-left:1px solid var(--bdr); }
  #mdt-tbactions #mdt-minbtn { margin-left:0; }
  #mdt-menubtn { padding:0 ${IS_MOBILE ? "14px" : "9px"}; background:transparent; border:none; cursor:pointer;
    color:var(--dim); font-size:17px; font-weight:700; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent; }
  #mdt-menubtn:hover, #mdt-menubtn.on { color:var(--acc); }
  .mdt-tab.mdt-tab-hidden { display:none !important; }
  .mdt-tab.mdt-dragging { opacity:.6; background:var(--bg3); cursor:grabbing; }
  #mdt-tmback { position:absolute; inset:0; z-index:2147483647; display:none; background:${IS_MOBILE ? "rgba(0,0,0,.45)" : "transparent"}; }
  #mdt-tmback.on { display:block; }
  #mdt-tabmenu { position:absolute; z-index:2147483647; display:none; flex-direction:column; background:var(--bg1); color:var(--wht);
    border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.14); font-family:var(--ui); font-size:${IS_MOBILE ? "14px" : "12px"};
    box-shadow:0 10px 32px rgba(0,0,0,.5); overflow:auto; overscroll-behavior:contain;
    ${IS_MOBILE ? "left:0; right:0; bottom:0; max-height:78%; border-radius:14px 14px 0 0; padding:6px 8px calc(10px + env(safe-area-inset-bottom));"
               : "right:6px; width:300px; max-height:72%; border-radius:8px; padding:4px;"} }
  #mdt-tabmenu.on { display:flex; }
  ${IS_MOBILE ? "#mdt-tabmenu::before { content:''; display:block; width:40px; height:4px; border-radius:2px; background:rgba(var(--glow-ink-rgb, 255,255,255),.25); margin:4px auto 8px; flex-shrink:0; }" : ""}
  .mdt-tabm-head { display:flex; align-items:center; justify-content:space-between; padding:6px 8px 6px 10px; color:var(--dim);
    font-size:11px; text-transform:uppercase; letter-spacing:.07em; flex-shrink:0; }
  .mdt-tabm-reset { background:none; border:none; color:var(--acc); cursor:pointer; font:inherit; font-size:12px; text-transform:none; letter-spacing:0; padding:4px 6px; border-radius:4px; }
  .mdt-tabm-reset:hover { background:var(--bg2); }
  .mdt-tabm-theme {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    flex-shrink:0; padding:3px 8px 7px 10px; border-bottom:1px solid var(--bdr);
  }
  .mdt-tabm-theme select {
    min-width:0; max-width:100%; min-height:${IS_MOBILE ? "44px" : "30px"}; padding:4px 7px;
    border:1px solid var(--bdr); border-radius:5px; background:var(--bg2); color:var(--wht);
    font:inherit; font-size:${IS_MOBILE ? "16px" : "12px"}; cursor:pointer;
  }
  .mdt-tabm-list { display:flex; flex-direction:column; }
  .mdt-tabm-row { display:flex; align-items:center; gap:${IS_MOBILE ? "6px" : "4px"}; min-height:${IS_MOBILE ? "48px" : "30px"}; padding:0 4px; border-radius:6px; }
  .mdt-tabm-row:hover { background:var(--bg2); }
  .mdt-tabm-row.cur .mdt-tabm-name { color:var(--acc); }
  .mdt-tabm-row.off .mdt-tabm-name { color:var(--dim); }
  .mdt-tabm-row.drag { background:var(--bg3); box-shadow:0 4px 14px rgba(0,0,0,.45); position:relative; z-index:1; }
  .mdt-tabm-grip { color:var(--dim); cursor:grab; touch-action:none; padding:${IS_MOBILE ? "12px 6px" : "4px 3px"}; font-size:${IS_MOBILE ? "15px" : "12px"}; letter-spacing:-3px; user-select:none; -webkit-user-select:none; }
  .mdt-tabm-ck { accent-color:var(--acc); width:${IS_MOBILE ? "20px" : "14px"}; height:${IS_MOBILE ? "20px" : "14px"}; margin:0 4px; cursor:pointer; flex-shrink:0; }
  .mdt-tabm-name { flex:1; min-width:0; display:flex; align-items:center; gap:6px; align-self:stretch; background:none; border:none; color:var(--wht);
    font:inherit; text-align:left; cursor:pointer; padding:0 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; -webkit-tap-highlight-color:transparent; }
  .mdt-tabm-name svg { width:${IS_MOBILE ? "16px" : "13px"}; height:${IS_MOBILE ? "16px" : "13px"}; flex-shrink:0; }
  .mdt-tabm-hint { margin-left:6px; font-size:10px; color:var(--dim); border:1px solid var(--bdr); border-radius:8px; padding:0 6px; }
  .mdt-tabm-arr { background:none; border:none; color:var(--dim); cursor:pointer; font-size:${IS_MOBILE ? "12px" : "9px"};
    width:${IS_MOBILE ? "40px" : "22px"}; height:${IS_MOBILE ? "40px" : "22px"}; border-radius:4px; flex-shrink:0; -webkit-tap-highlight-color:transparent; }
  .mdt-tabm-arr:hover:not(:disabled) { color:var(--wht); background:var(--bg3); }
  .mdt-tabm-arr:disabled { opacity:.25; cursor:default; }
  .mdt-tabm-foot { padding:8px 10px 6px; color:var(--dim); font-size:11px; border-top:1px solid var(--bdr); margin-top:4px; flex-shrink:0; }

  /* ── panels container ── */
  #mdt-panels { flex:1; overflow:hidden; display:flex; flex-direction:column; min-height:0; }
  .mdt-panel { display:none; flex:1; flex-direction:column; overflow:hidden; min-height:0; }
  .mdt-panel.on { display:flex; }

  /* ── toolbar row ── */
  .mdt-toolbar {
    display:flex; align-items:center; gap:4px; padding:3px 8px;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    flex-shrink:0; flex-wrap:wrap; min-height:var(--tb-h);
  }
  .mdt-tbinput {
    flex:1; min-width:80px; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:3px; color:var(--wht); padding:2px 8px; font-size:12px;
    font-family:var(--mono); outline:none; height:${IS_MOBILE ? "28px" : "22px"};
    -webkit-appearance:none;
  }
  .mdt-tbinput:focus { border-color:var(--acc); }
  .mdt-tbinput::placeholder { color:var(--dim); }
  .mdt-tbtn {
    background:transparent; border:1px solid transparent; border-radius:3px;
    color:var(--dim); cursor:pointer; padding:2px 6px; display:flex;
    align-items:center; justify-content:center;
    height:${IS_MOBILE ? "28px" : "22px"}; min-width:${IS_MOBILE ? "28px" : "22px"};
    transition:color .15s,border-color .15s,background .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-tbtn:hover { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-tbtn.on { color:var(--acc); border-color:var(--acc); }
  .mdt-tbtn svg { width:13px; height:13px; }
  .mdt-sep { width:1px; height:16px; background:var(--bdr); flex-shrink:0; margin:0 2px; }

  /* ── filter chips ── */
  .mdt-chip {
    padding:1px 8px; border-radius:2px; cursor:pointer; border:1px solid transparent;
    background:transparent; color:var(--dim); font-size:11px; font-family:var(--ui);
    transition:all .15s; height:${IS_MOBILE ? "26px" : "20px"}; display:flex; align-items:center;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-chip:hover { color:var(--wht); }
  .mdt-chip.on { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-chip.error { color:var(--red) !important; }
  .mdt-chip.warn  { color:var(--yel) !important; }
  .mdt-chip.info  { color:var(--info) !important; }

  /* ══════ CONSOLE PANEL ══════ */
  #mdt-con-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }

  /* Settings bar (collapsible, hidden by default) */
  #mdt-con-settings {
    display:none; flex-wrap:wrap; gap:0; padding:6px 12px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
  }
  #mdt-con-settings.open { display:flex; }
  .mdt-con-ck {
    display:flex; align-items:center; gap:5px; padding:3px 10px 3px 0;
    font-size:11px; font-family:var(--ui); color:var(--wht); cursor:pointer;
    white-space:nowrap; min-width:${IS_MOBILE ? "100%" : "200px"};
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-con-ck input[type=checkbox] { accent-color:var(--acc); width:12px; height:12px; flex-shrink:0; cursor:pointer; }

  /* Main toolbar */
  #mdt-con-toolbar {
    display:flex; align-items:center; gap:4px; padding:2px 6px;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    flex-shrink:0; flex-wrap:nowrap; height:28px; overflow:hidden;
  }
  .mdt-con-tbtn {
    background:transparent; border:none; cursor:pointer; padding:2px 4px;
    color:var(--dim); border-radius:3px; display:flex; align-items:center;
    justify-content:center; height:22px; min-width:22px; flex-shrink:0;
    transition:color .12s,background .12s; -webkit-tap-highlight-color:transparent;
  }
  .mdt-con-tbtn:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  .mdt-con-tbtn.on  { color:var(--acc); }
  .mdt-con-tbtn svg { width:13px; height:13px; }
  .mdt-con-sep { width:1px; height:16px; background:var(--bdr); flex-shrink:0; margin:0 2px; }
  @keyframes mdt-icon-in { from { transform:scale(.6); opacity:0; } to { transform:scale(1); opacity:1; } }
  /* Filter input */
  .mdt-con-filter-field { position:relative; display:flex; flex:1; min-width:60px; }
  .mdt-con-filter-field svg { position:absolute; width:12px; height:12px; left:6px; top:50%; transform:translateY(-50%); color:var(--dim); pointer-events:none; }
  #mdt-con-filter {
    flex:1; min-width:60px; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:3px; color:var(--wht); padding:1px 8px 1px 24px;
    font-size:11px; font-family:var(--ui); outline:none; height:20px;
    -webkit-appearance:none;
  }
  #mdt-con-filter:focus { border-color:var(--acc); }
  #mdt-con-filter::placeholder { color:var(--dim); }
  /* Level dropdown */
  #mdt-con-levels {
    background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); font-size:11px; font-family:var(--ui); padding:1px 4px;
    height:20px; outline:none; cursor:pointer; flex-shrink:0; -webkit-appearance:none;
  }

  /* Log area */
  #mdt-logwrap {
    flex:${IS_MOBILE ? "1" : "0 1 auto"}; min-height:0; overflow-y:auto; overflow-x:hidden; scroll-behavior:smooth;
    -webkit-overflow-scrolling:touch; background:var(--bg);
  }
  #mdt-logwrap::-webkit-scrollbar { width:6px; }
  #mdt-logwrap::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }

  /* Log entry — icon | message | source */
  .mdt-logentry {
    display:flex; align-items:baseline; gap:6px;
    padding:${IS_MOBILE ? "4px 8px" : "2px 8px"};
    border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    line-height:1.6; word-break:break-word; cursor:default;
    position:relative; min-height:${IS_MOBILE ? "28px" : "18px"};
  }
  .mdt-logentry:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-logentry.warn  { background:var(--warn-bg); border-left:2px solid var(--yel); }
  .mdt-logentry.error { background:var(--err-bg);  border-left:2px solid var(--red); }
  .mdt-logentry.result { border-left:2px solid transparent; }
  .mdt-logentry.info  { border-left:2px solid var(--info); }
  /* Icon column */
  .mdt-le-ic {
    font-size:12px; flex-shrink:0; width:14px; text-align:center;
    user-select:none; align-self:flex-start; padding-top:2px;
  }
  /* Message column */
  .mdt-le-msg {
    flex:1; white-space:pre-wrap; font-size:${IS_MOBILE ? "12px" : "11px"};
    font-family:var(--mono); min-width:0; word-break:break-word;
  }
  .mdt-logentry.log    .mdt-le-msg { color:var(--wht); }
  .mdt-logentry.info   .mdt-le-msg { color:var(--info); }
  .mdt-logentry.warn   .mdt-le-msg { color:var(--yel); }
  .mdt-logentry.error  .mdt-le-msg { color:var(--red); }
  .mdt-logentry.result .mdt-le-msg { color:var(--wht); }
  /* Source link (right side) */
  .mdt-le-src {
    font-size:10px; color:var(--acc); font-family:var(--ui);
    white-space:nowrap; flex-shrink:0; align-self:flex-start;
    padding-top:3px; cursor:pointer; opacity:.8;
    text-decoration:underline; text-underline-offset:2px;
    max-width:${IS_MOBILE ? "80px" : "160px"}; overflow:hidden; text-overflow:ellipsis;
  }
  .mdt-le-src:hover { opacity:1; }
  /* Stack trace */
  .mdt-le-stk {
    font-size:10px; color:var(--dim); white-space:pre-wrap;
    border-left:2px solid rgba(var(--glow-ink-rgb, 255,255,255),.1); padding-left:8px;
    margin-top:2px; font-family:var(--mono); width:100%;
  }
  /* Count badge */
  .mdt-cnt {
    background:var(--bg3); color:var(--wht); border-radius:8px;
    padding:0 5px; font-size:10px; font-family:var(--ui);
    margin-left:4px; flex-shrink:0; align-self:center; min-width:18px; text-align:center;
  }
  .mdt-logentry.error .mdt-cnt { background:var(--red); color:var(--glow-on-fill, var(--wht)); }
  .mdt-logentry.warn  .mdt-cnt { background:var(--yel); color:var(--glow-on-fill, #1e1e1e); }

  /* Prompt, like Chrome's console: it follows the last message on a computer and stays at the bottom on a phone */
  #mdt-replwrap {
    display:flex; flex-wrap:wrap; align-items:flex-start; flex-shrink:0;
    border-top:1px solid var(--bdr); background:var(--bg); position:relative;
  }
  #mdt-replpfx {
    padding:0 4px 0 8px; color:var(--acc); font-weight:700;
    font-size:${IS_MOBILE ? "15px" : "13px"}; flex-shrink:0; user-select:none; font-family:var(--mono);
    line-height:${IS_MOBILE ? "39px" : "20px"}; height:${IS_MOBILE ? "39px" : "20px"};
  }
  #mdt-repl-ed {
    flex:1 1 0; min-width:0; display:grid; grid-template-columns:minmax(0,1fr); position:relative;
    max-height:${IS_MOBILE ? "132px" : "200px"}; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin;
    cursor:text;
  }
  #mdt-repl-hl, #mdt-repl {
    grid-area:1/1; display:block; width:100%; margin:0; border:0; box-sizing:border-box;
    font-family:var(--mono); font-size:${IS_MOBILE ? "12px" : "11px"}; font-weight:400; font-style:normal; letter-spacing:0; tab-size:2;
    white-space:pre-wrap; overflow-wrap:anywhere; word-break:normal; text-align:left;
    padding:${IS_MOBILE ? "9px 8px 9px 3px" : "2px 8px 2px 3px"}; line-height:${IS_MOBILE ? "21px" : "16px"};
  }
  #mdt-repl-hl { color:var(--wht); pointer-events:none; user-select:none; background:transparent; min-height:100%; }
  #mdt-repl {
    background:transparent; color:transparent; -webkit-text-fill-color:transparent;
    caret-color:var(--wht); resize:none; outline:none; overflow:hidden; height:100%; min-height:0;
    -webkit-appearance:none; appearance:none; border-radius:0;
  }
  #mdt-repl::selection { background:rgba(var(--glow-accent-rgb, 86,156,214),.38); color:transparent; -webkit-text-fill-color:transparent; }
  .mdt-repl-ghost { color:var(--glow-muted, #7a7a7a); }
  #mdt-repl-prev {
    flex:0 0 100%; min-width:0; padding:${IS_MOBILE ? "0 10px 7px 22px" : "0 8px 3px 21px"};
    color:var(--glow-muted, #8f8f8f); font-family:var(--mono); font-size:${IS_MOBILE ? "12px" : "11px"}; line-height:${IS_MOBILE ? "17px" : "15px"};
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; user-select:text;
  }
  /* Run: a tap target on phones, Enter on a computer */
  #mdt-replrun {
    display:${IS_MOBILE ? "flex" : "none"}; align-items:center; justify-content:center;
    width:44px; height:39px; padding:0; background:transparent; border:none; color:var(--acc);
    cursor:pointer; flex-shrink:0; -webkit-tap-highlight-color:transparent;
  }
  #mdt-replrun svg { width:18px; height:18px; fill:currentColor; stroke-width:1.5; }
  #mdt-replrun:active { background:rgba(var(--glow-accent-rgb, 86,156,214),.16); }
  /* Key row above the on-screen keyboard */
  #mdt-keys {
    flex:0 0 100%; display:none; overflow-x:auto; overflow-y:hidden; gap:4px; padding:4px 6px 5px;
    background:var(--bg1); border-top:1px solid var(--bdr); scrollbar-width:none; touch-action:pan-x;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-keys::-webkit-scrollbar { display:none; }
  ${IS_MOBILE ? "#mdt-replwrap.kb #mdt-keys { display:flex; }" : ""}
  .mdt-key {
    flex:0 0 auto; min-width:36px; height:34px; padding:0 8px; border:0; border-radius:5px;
    background:var(--bg3); color:var(--wht); font:500 14px var(--mono); cursor:pointer;
    -webkit-tap-highlight-color:transparent; user-select:none;
  }
  .mdt-key.nav { background:var(--bg2); color:var(--acc); font-family:var(--ui); }
  .mdt-key:active { background:var(--acc); color:var(--glow-on-fill, #1e1e1e); }

  /* Completions, at the caret like Chrome */
  #mdt-ac {
    position:absolute; bottom:100%; left:0; min-width:${IS_MOBILE ? "0" : "220px"};
    background:var(--glow-popover, #2a2a2b); border:1px solid var(--glow-popover-border, #454545); border-radius:4px; display:none; flex-direction:column;
    max-height:${IS_MOBILE ? "200px" : "216px"}; overflow-y:auto; z-index:2147483647;
    scrollbar-width:thin; box-shadow:0 4px 16px rgba(0,0,0,.55); -webkit-overflow-scrolling:touch;
  }
  .mdt-ac-group { padding:2px 8px; font-size:10px; color:var(--dim); font-family:var(--ui); border-top:1px solid var(--bdr); margin-top:2px; user-select:none; }
  .mdt-ac-item {
    padding:${IS_MOBILE ? "0 12px" : "0 8px"}; min-height:${IS_MOBILE ? "38px" : "20px"}; cursor:pointer;
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "11px"}; color:var(--wht);
    display:flex; align-items:center; gap:14px; white-space:nowrap; flex-shrink:0; -webkit-tap-highlight-color:transparent;
  }
  .mdt-ac-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.07); }
  .mdt-ac-item.sel { background:var(--glow-selected, #04395e); color:var(--glow-strong, #fff); }
  .mdt-ac-hit { font-weight:700; color:var(--glow-strong, #fff); }
  .mdt-ac-name { flex:1; overflow:hidden; text-overflow:ellipsis; }
  .mdt-ac-type { color:var(--glow-muted, #8a8a8a); font-size:10px; font-family:var(--ui); flex-shrink:0; }
  .mdt-ac-item.sel .mdt-ac-type { color:var(--glow-strong, #c8c8c8); }

  /* ══════ NETWORK PANEL ══════ */
  #mdt-net-list { flex:1; overflow-y:auto; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  #mdt-net-list::-webkit-scrollbar { width:6px; }
  #mdt-net-list::-webkit-scrollbar-thumb { background:var(--bg3); }
  .mdt-net-hdr {
    display:grid; grid-template-columns:24px 52px 60px 1fr 52px 54px 60px;
    gap:0; padding:2px 8px; background:var(--bg2);
    border-bottom:1px solid var(--bdr); font-size:10px;
    color:var(--dim); font-family:var(--ui); flex-shrink:0;
    text-transform:uppercase; letter-spacing:.04em; position:sticky; top:0; z-index:1;
  }
  .mdt-net-row {
    display:grid; grid-template-columns:24px 52px 60px 1fr 52px 54px 60px;
    gap:0; padding:${IS_MOBILE ? "5px 8px" : "3px 8px"}; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    cursor:pointer; align-items:center; font-size:12px; transition:background .1s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-net-row:hover { background:var(--bg2); }
  .mdt-net-row.sel { background:var(--glow-selected, #1a3a5c); }
  .mdt-net-row.pend { opacity:.5; }
  .mdt-net-row.err { background:rgba(244,71,71,.07); }
  .mdt-net-row > span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-net-row .nc-ico { font-size:12px; }
  .mdt-method { font-weight:700; font-size:11px; }
  .mdt-m-GET { color:var(--grn); } .mdt-m-POST { color:var(--acc); }
  .mdt-m-PUT { color:var(--org); } .mdt-m-DELETE { color:var(--red); }
  .mdt-m-PATCH { color:var(--pur); } .mdt-m-X { color:var(--dim); }
  .mdt-st-2 { color:var(--grn); } .mdt-st-3 { color:var(--acc); }
  .mdt-st-4 { color:var(--yel); } .mdt-st-5 { color:var(--red); }
  .mdt-st-x { color:var(--dim); }
  .mdt-net-waterfall { background:var(--bg2); border-radius:2px; height:10px; position:relative; }
  .mdt-net-bar { height:100%; border-radius:2px; background:var(--acc); position:absolute; opacity:.7; }
  #mdt-net-detail {
    display:none; flex-direction:column; border-top:2px solid var(--acc);
    background:var(--bg); max-height:45%; overflow:hidden; flex-shrink:0;
  }
  #mdt-net-detail.on { display:flex; }
  #mdt-net-detail-tabs {
    display:flex; background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
  }
  .mdt-ndt {
    padding:4px 12px; cursor:pointer; border:none; background:transparent;
    color:var(--dim); font-size:11px; font-family:var(--ui);
    border-bottom:2px solid transparent; transition:all .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-ndt:hover { color:var(--wht); }
  .mdt-ndt.on { color:var(--acc); border-bottom-color:var(--acc); }
  #mdt-net-detail-body { flex:1; overflow-y:auto; padding:8px 12px; font-size:12px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-drow { display:flex; gap:8px; padding:2px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-dk { color:var(--dim); min-width:130px; flex-shrink:0; font-size:11px; font-family:var(--ui); }
  .mdt-dv { color:var(--wht); word-break:break-all; }
  .mdt-dsec { color:var(--acc); font-weight:700; padding:6px 0 3px; font-size:11px; font-family:var(--ui); text-transform:uppercase; letter-spacing:.06em; }
  .mdt-hdr-name { color:var(--org); } .mdt-hdr-val { color:var(--wht); }

  /* ══════ ELEMENTS / DOM PANEL ══════ */
  #mdt-dom-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }
  /* Desktop: tree | sidebar side by side. Mobile: tree on top, sidebar below */
  #mdt-dom-split {
    flex:1; display:flex; overflow:hidden; min-height:0;
    flex-direction:${IS_MOBILE ? "column" : "row"};
  }

  /* ── DOM Tree ── */
  #mdt-dom-tree {
    flex:1; overflow:auto; padding:2px 0; font-size:11px;
    scrollbar-width:thin; -webkit-overflow-scrolling:touch;
    background:var(--bg); line-height:1;
    min-height:120px; /* ensure tree always visible on mobile */
  }
  #mdt-dom-tree::-webkit-scrollbar { width:6px; }
  #mdt-dom-tree::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }

  /* Each DOM row — one line, compact */
  .mdt-drow2 {
    display:flex; align-items:center; height:16px;
    padding-right:8px; cursor:pointer; white-space:pre;
    font-size:11px; position:relative; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-drow2:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.06); }
  .mdt-drow2.sel  { background:var(--glow-selected, #1a3a5c); }
  /* Mini action button ⋮ shown on hover / always on touch */
  .mdt-drow2 .mdt-dom-menubtn {
    display:none; align-items:center; justify-content:center;
    margin-left:auto; flex-shrink:0;
    width:18px; height:16px; border-radius:3px;
    background:transparent; border:none; cursor:pointer;
    color:var(--dim); font-size:14px; line-height:1;
    padding:0; transition:color .1s, background .1s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-drow2:hover .mdt-dom-menubtn { display:flex; }
  .mdt-drow2.sel  .mdt-dom-menubtn { display:flex; color:rgba(var(--glow-ink-rgb, 255,255,255),.5); }
  .mdt-dom-menubtn:hover { color:var(--wht) !important; background:rgba(var(--glow-ink-rgb, 255,255,255),.12); }
  /* Always visible on touch screens */
  @media (pointer:coarse) { .mdt-drow2 .mdt-dom-menubtn { display:flex; } }
  /* Blue left bar on selected */
  .mdt-drow2.sel::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:2px; background:var(--acc); pointer-events:none;
  }
  /* Closing tag row — same height */
  .mdt-dclose {
    display:flex; align-items:center; height:16px;
    padding-right:8px; white-space:pre; font-size:11px;
  }
  /* Inline text rows */
  .mdt-dtextrow {
    display:flex; align-items:center; height:16px;
    padding-right:8px; white-space:nowrap; font-size:11px;
    cursor:pointer; -webkit-tap-highlight-color:transparent;
  }
  .mdt-dtextrow:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }

  /* Toggle ▶/▼ — MUST have fixed width so tag starts at same x */
  .mdt-dtog {
    display:inline-flex; align-items:center; justify-content:center;
    width:10px; height:16px; flex-shrink:0; cursor:pointer;
    color:var(--dim); font-size:8px; user-select:none;
    margin-right:2px;
  }
  .mdt-dtog:hover { color:var(--wht); }
  /* Placeholder for nodes without children — same width */
  .mdt-dnotog { display:inline-block; width:10px; flex-shrink:0; margin-right:2px; }

  /* Colors — DevTools palette */
  .mdt-tag  { color:var(--glow-tag, #569cd6); }            /* <tag> blue */
  .mdt-an   { color:var(--glow-property, #9cdcfe); }            /* attr-name light-blue */
  .mdt-av   { color:var(--glow-string, #ce9178); }            /* attr-value orange */
  .mdt-txt  { color:var(--dim); font-style:italic; }  /* text node */
  .mdt-cmt  { color:var(--glow-comment, #6a9955); font-style:italic; }     /* comment */
  .mdt-eq   { color:var(--wht); }                     /* = sign */

  /* ── Styles Sidebar: RIGHT on desktop, BOTTOM on mobile ── */
  #mdt-dom-side {
    overflow:hidden; flex-shrink:0;
    display:flex; flex-direction:column; background:var(--bg1);
    transition:all .18s ease;
    ${IS_MOBILE
      ? "height:0;border-top:1px solid var(--bdr);width:100%;"
      : "width:0;border-left:1px solid var(--bdr);"
    }
  }
  ${IS_MOBILE
    ? "#mdt-dom-side.on { height:var(--mdt-side,48%); max-height:calc(100% - 64px); overflow:hidden; }"
    : "#mdt-dom-side.on { width:var(--mdt-side,280px); max-width:calc(100% - 140px); overflow:hidden; }"
  }
  /* Splitter between the DOM tree and the Styles sidebar (drag / double-tap / arrow keys) */
  #mdt-dom-gutter {
    display:none; flex-shrink:0; position:relative; z-index:2;
    touch-action:none; -webkit-tap-highlight-color:transparent; outline:none;
    background:var(--bg1);
    ${IS_MOBILE
      ? "height:16px; width:100%; cursor:row-resize; border-top:1px solid var(--bdr); align-items:center; justify-content:center;"
      : "width:6px; margin:0 -3px; cursor:col-resize; background:transparent;"
    }
  }
  #mdt-dom-split.mdt-side-on > #mdt-dom-gutter { display:flex; }
  #mdt-dom-split.mdt-side-on > #mdt-dom-side { ${IS_MOBILE ? "border-top:none;" : ""} }
  #mdt-dom-gutter .mdt-grip {
    pointer-events:none; border-radius:3px; background:var(--dim); opacity:.55; transition:opacity .12s, background .12s;
    ${IS_MOBILE ? "width:36px; height:4px;" : "position:absolute; left:2px; top:0; bottom:0; width:2px; opacity:0;"}
  }
  #mdt-dom-gutter:hover .mdt-grip, #mdt-dom-gutter:focus-visible .mdt-grip, #mdt-dom-gutter.drag .mdt-grip { opacity:1; background:var(--acc); }
  #mdt-dom-split.mdt-splitting, #mdt-dom-split.mdt-splitting * { user-select:none !important; cursor:${IS_MOBILE ? "row-resize" : "col-resize"} !important; }
  #mdt-dom-split.mdt-splitting > #mdt-dom-side { transition:none !important; }

  /* Sidebar tab bar — Styles / Computed / Layout / Event Listeners */
  #mdt-styles-tabs {
    display:flex; flex-shrink:0; background:var(--bg1);
    border-bottom:1px solid var(--bdr); overflow-x:auto; scrollbar-width:none;
    height:28px;
  }
  #mdt-styles-tabs::-webkit-scrollbar { display:none; }
  .mdt-stab {
    padding:0 10px; font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; border:none; background:transparent;
    border-bottom:2px solid transparent; height:28px;
    display:flex; align-items:center; white-space:nowrap;
    transition:color .12s; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-stab:hover { color:var(--wht); }
  .mdt-stab.on { color:var(--wht); border-bottom-color:var(--acc); }

  /* Filter row */
  #mdt-styles-filter {
    display:flex; align-items:center; gap:4px; padding:3px 6px;
    border-bottom:1px solid var(--bdr); flex-shrink:0; background:var(--bg1);
  }
  #mdt-styles-filter input {
    flex:1; background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); padding:1px 6px; font-size:11px; font-family:var(--ui);
    outline:none; height:20px; -webkit-appearance:none;
  }
  #mdt-styles-filter input:focus { border-color:var(--acc); }
  .mdt-sf-btn {
    background:transparent; border:1px solid var(--bdr); border-radius:2px;
    color:var(--dim); font-size:10px; padding:1px 5px; cursor:pointer;
    font-family:var(--ui); transition:all .12s; height:20px;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-sf-btn:hover { color:var(--wht); }
  .mdt-sf-btn.on { color:var(--acc); border-color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); }

  /* Styles scroll body */
  #mdt-styles-body {
    flex:1; overflow-y:auto; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; display:block;
  }
  #mdt-styles-body::-webkit-scrollbar { width:4px; }
  #mdt-styles-body::-webkit-scrollbar-thumb { background:var(--bg3); }
  #mdt-computed-body {
    flex:1; overflow-y:auto; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; display:none; padding:4px 0;
  }
  #mdt-computed-body::-webkit-scrollbar { width:4px; }
  #mdt-computed-body::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Style block: "element.style { ... }" */
  .mdt-style-block { border-bottom:1px solid var(--bdr); padding-bottom:4px; }
  .mdt-style-selector {
    padding:4px 8px 2px; font-size:11px; font-family:var(--mono);
    color:var(--wht); cursor:default; user-select:text;
  }
  .mdt-style-selector-name { color:var(--glow-function, #dcdcaa); } /* selector in yellow */
  .mdt-style-brace { color:var(--wht); }
  .mdt-style-source {
    float:right; color:var(--dim); font-size:10px; font-family:var(--ui);
    font-style:normal; cursor:pointer;
  }
  .mdt-style-source:hover { color:var(--acc); text-decoration:underline; }
  .mdt-style-closebrace { padding:2px 8px 4px 8px; font-size:11px; color:var(--wht); }

  /* Individual rule line */
  .mdt-style-rule {
    display:flex; align-items:center; padding:0 4px 0 20px;
    font-size:11px; min-height:15px; line-height:1.5;
    font-family:var(--mono); gap:0;
  }
  .mdt-style-rule:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-style-prop { color:var(--glow-property, #9cdcfe); flex-shrink:0; }  /* light blue for prop */
  .mdt-style-colon { color:var(--wht); padding:0 1px 0 0; flex-shrink:0; }
  .mdt-style-val { color:var(--wht); flex:1; word-break:break-word; }
  .mdt-style-val.color-val { color:var(--glow-string, #ce9178); }
  .mdt-style-semi { color:var(--wht); flex-shrink:0; }
  .mdt-style-disabled { opacity:.4; text-decoration:line-through; }
  /* Color swatch */
  .mdt-cb {
    display:inline-block; width:9px; height:9px;
    border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.25); border-radius:1px;
    margin-right:3px; vertical-align:middle; flex-shrink:0;
  }

  /* Computed panel rows */
  .mdt-comp-row {
    display:flex; align-items:baseline; gap:0; padding:1px 8px;
    font-size:11px; min-height:15px; font-family:var(--mono);
  }
  .mdt-comp-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-comp-prop { color:var(--glow-property, #9cdcfe); width:150px; flex-shrink:0; overflow:hidden; text-overflow:ellipsis; }
  .mdt-comp-val { color:var(--wht); flex:1; word-break:break-word; }

  /* ── BOTTOM: Breadcrumb ── */
  #mdt-dom-breadcrumb {
    display:flex; align-items:center; flex-shrink:0;
    overflow-x:auto; scrollbar-width:none;
    background:var(--glow-inset, #111); border-top:1px solid var(--bdr);
    padding:0 8px; height:20px; gap:0;
    font-family:var(--mono); font-size:11px;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-dom-breadcrumb::-webkit-scrollbar { display:none; }
  .mdt-bc-item {
    display:inline-flex; align-items:center; gap:0;
    white-space:nowrap; cursor:pointer; padding:0 3px;
    height:20px; border-radius:2px; color:var(--dim);
    transition:background .1s; -webkit-tap-highlight-color:transparent;
  }
  .mdt-bc-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.08); color:var(--wht); }
  .mdt-bc-item.active .mdt-bc-tag { color:var(--wht); }
  .mdt-bc-tag { color:var(--glow-tag, #569cd6); }
  .mdt-bc-id  { color:var(--wht); }
  .mdt-bc-cls { color:var(--glow-property, #9cdcfe); font-size:10px; }
  .mdt-bc-sep { color:var(--dim); padding:0 1px; user-select:none; font-size:10px; }

  /* ── Guide panel ── */
  #mdt-guide-scroll {
    flex:1; overflow-y:auto; padding:0; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; background:var(--bg);
  }
  #mdt-guide-scroll::-webkit-scrollbar { width:6px; }
  #mdt-guide-scroll::-webkit-scrollbar-thumb { background:var(--bg3); }
  /* Guide hero */
  .mdt-guide-hero {
    background:linear-gradient(135deg,var(--glow-hero-start, #1a2744),var(--glow-hero-end, #0d1117));
    padding:20px 20px 16px; border-bottom:1px solid var(--bdr);
  }
  .mdt-guide-hero-title {
    font-size:18px; font-weight:700; color:var(--wht);
    font-family:var(--ui); margin-bottom:4px;
    display:flex; align-items:center; gap:8px;
  }
  .mdt-guide-hero-sub { font-size:12px; color:var(--dim); font-family:var(--ui); }
  /* Step cards */
  .mdt-guide-steps { padding:12px 14px; display:flex; flex-direction:column; gap:8px; }
  .mdt-guide-step {
    background:var(--bg1); border:1px solid var(--bdr); border-radius:6px;
    overflow:hidden; cursor:pointer; transition:border-color .15s;
  }
  .mdt-guide-step:hover { border-color:rgba(var(--glow-accent-rgb, 86,156,214),.4); }
  .mdt-guide-step.open { border-color:var(--acc); }
  .mdt-guide-step-hdr {
    display:flex; align-items:center; gap:10px; padding:10px 14px;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-guide-step-num {
    width:24px; height:24px; border-radius:50%; background:var(--acc);
    color:var(--glow-on-fill, #1e1e1e); font-size:11px; font-weight:700; font-family:var(--ui);
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .mdt-guide-step.done .mdt-guide-step-num { background:var(--grn); }
  .mdt-guide-step-title { font-size:12px; font-weight:600; color:var(--wht); font-family:var(--ui); flex:1; }
  .mdt-guide-step-tag {
    font-size:10px; color:var(--dim); font-family:var(--ui); flex-shrink:0;
    background:var(--bg3); border-radius:3px; padding:1px 6px;
  }
  .mdt-guide-step-tag.mobile { color:var(--org); background:rgba(215,186,125,.1); }
  .mdt-guide-step-arrow { color:var(--dim); font-size:11px; flex-shrink:0; transition:transform .15s; }
  .mdt-guide-step.open .mdt-guide-step-arrow { transform:rotate(90deg); }
  /* Step body */
  .mdt-guide-step-body {
    display:none; padding:0 14px 12px; border-top:1px solid var(--bdr);
    background:var(--bg);
  }
  .mdt-guide-step.open .mdt-guide-step-body { display:block; }
  .mdt-guide-desc { font-size:11px; color:var(--dim); font-family:var(--ui); line-height:1.7; padding:10px 0 6px; }
  /* Step visual demo */
  .mdt-guide-demo {
    background:var(--bg2); border-radius:4px; padding:10px 12px; margin:6px 0;
    font-size:11px; font-family:var(--mono); color:var(--wht);
    border-left:3px solid var(--acc); line-height:1.8;
  }
  .mdt-guide-demo.warn { border-color:var(--org); }
  .mdt-guide-demo.green { border-color:var(--grn); }
  /* Try it button */
  .mdt-guide-try {
    background:var(--acc); color:var(--glow-on-fill, #1e1e1e); border:none; border-radius:4px;
    padding:6px 14px; font-size:11px; font-weight:700; font-family:var(--ui);
    cursor:pointer; margin-top:8px; -webkit-tap-highlight-color:transparent;
    transition:opacity .15s; display:inline-flex; align-items:center; gap:6px;
  }
  .mdt-guide-try:hover { opacity:.85; }
  .mdt-guide-tip {
    display:flex; align-items:flex-start; gap:8px; padding:8px 12px;
    background:rgba(var(--glow-accent-rgb, 86,156,214),.06); border-radius:4px; margin:6px 0;
    font-size:11px; font-family:var(--ui); color:var(--wht); line-height:1.6;
  }
  .mdt-guide-tip-icon { font-size:14px; flex-shrink:0; }
  /* Mobile tip banner */
  .mdt-guide-mobile-banner {
    background:rgba(215,186,125,.08); border:1px solid rgba(215,186,125,.2);
    border-radius:4px; padding:10px 12px; margin:6px 0;
    display:flex; align-items:flex-start; gap:8px;
    font-size:11px; font-family:var(--ui); color:var(--org); line-height:1.6;
  }
  /* Progress bar */
  .mdt-guide-progress { padding:0 14px 14px; }
  .mdt-guide-prog-label { font-size:11px; color:var(--dim); font-family:var(--ui); margin-bottom:4px; }
  .mdt-guide-prog-bar { height:4px; background:var(--bg3); border-radius:2px; overflow:hidden; }
  .mdt-guide-prog-fill { height:100%; background:var(--acc); border-radius:2px; transition:width .4s ease; }
  /* Pick button glow when active */
  .mdt-pick-btn.on { color:var(--acc) !important; box-shadow:0 0 0 2px rgba(var(--glow-accent-rgb, 86,156,214),.3); }

  /* ── Inspect cursor overlay ── */
  #mdt-iov.on { cursor:crosshair; }
  #mdt-pick-cursor {
    position:fixed; pointer-events:none; z-index:2147483646; display:none;
    width:24px; height:24px; transform:translate(-50%,-50%);
  }
  #mdt-pick-cursor.on { display:block; }
  .mdt-pick-ring {
    position:absolute; inset:0; border:2px solid var(--acc);
    border-radius:50%; animation:mdt-pulse 1.2s ease-in-out infinite;
  }
  .mdt-pick-dot {
    position:absolute; top:50%; left:50%;
    width:4px; height:4px; background:var(--acc); border-radius:50%;
    transform:translate(-50%,-50%);
  }
  @keyframes mdt-pulse {
    0%,100% { transform:scale(1); opacity:1; }
    50% { transform:scale(1.4); opacity:.5; }
  }

  /* ── Styles action buttons (copy/delete) — appear on hover ── */
  .mdt-style-actions {
    display:none; align-items:center; gap:2px;
    margin-left:auto; flex-shrink:0; padding-left:6px;
  }
  .mdt-style-rule:hover .mdt-style-actions { display:flex; }
  /* Always visible on touch devices */
  @media (pointer:coarse) { .mdt-style-actions { display:flex; } }
  .mdt-style-action-btn {
    background:transparent; border:none; cursor:pointer; padding:1px 3px;
    font-size:11px; color:var(--dim); border-radius:2px; line-height:1;
    transition:color .1s,background .1s; -webkit-tap-highlight-color:transparent;
    height:16px; display:flex; align-items:center;
  }
  .mdt-style-action-btn:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  /* Copy button in selector header */
  .mdt-style-copy-btn {
    background:transparent; border:none; cursor:pointer; padding:1px 4px;
    font-size:11px; color:var(--dim); border-radius:2px;
    transition:color .1s; -webkit-tap-highlight-color:transparent;
    opacity:0; transition:opacity .15s;
  }
  .mdt-style-block:hover .mdt-style-copy-btn,
  .mdt-style-selector:hover .mdt-style-copy-btn { opacity:1; }
  @media (pointer:coarse) { .mdt-style-copy-btn { opacity:1; } }
  .mdt-style-copy-btn:hover { color:var(--acc); }
  /* Strike-through for disabled rules */
  .mdt-style-rule.disabled .mdt-style-prop,
  .mdt-style-rule.disabled .mdt-style-val { text-decoration:line-through; opacity:.45; }
  /* Active add-property row */
  .mdt-style-addrow-active { background:rgba(var(--glow-accent-rgb, 86,156,214),.04); border-left:2px solid var(--acc); }
  /* ── Inline edit input (inside style rules) ── */
  .mdt-style-editinput {
    background:var(--bg); border:1px solid var(--acc); border-radius:2px;
    color:var(--wht); font-size:11px; font-family:var(--mono);
    padding:0 4px; outline:none; min-width:40px; height:16px;
    vertical-align:baseline; line-height:1; -webkit-appearance:none;
  }
  .mdt-style-editinput:focus { box-shadow:0 0 0 1px var(--acc); }
  /* Add property row */
  .mdt-style-addprop {
    padding:0 8px 2px 20px; font-size:11px; color:var(--dim);
    font-family:var(--mono); cursor:pointer; font-style:italic;
  }
  .mdt-style-addprop:hover { color:var(--acc); }
  /* Checkbox to disable rule */
  .mdt-style-cb {
    width:12px; height:12px; margin:0 2px 0 0; flex-shrink:0;
    cursor:pointer; accent-color:var(--acc); vertical-align:middle;
  }
  /* Space span — keeps tag-attr separation */
  .mdt-sp { white-space:pre; } /* preserves the space */
  /* Context menu — shared by DOM tree and Source editor */
  .mdt-ctx-menu { -webkit-user-select:none; user-select:none; }
  .mdt-ctx-item { -webkit-tap-highlight-color:transparent; }
  /* Source editor context menu specifics */
  .mdt-src-ctx-sep { height:1px; background:var(--bdr); margin:3px 0; }
  /* Legacy compat */
  .mdt-propsec,.mdt-proprow,.mdt-propkey,.mdt-propval { display:none; }

  /* ══════════════════════════════════════════════════════════════
     SOURCES PANEL
     LEFT: file navigator | CENTER: editor | RIGHT: debugger sidebar
  ══════════════════════════════════════════════════════════════ */
  #mdt-src-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }

  /* Sub-tabs row: Page / Workspace / … */
  #mdt-src-subtabs {
    display:flex; align-items:center; background:var(--bg1);
    border-bottom:1px solid var(--bdr); flex-shrink:0; padding:0 4px;
    height:26px; gap:0;
  }
  #mdt-src-tools { display:flex; flex:1; min-width:0; overflow-x:auto; scrollbar-width:none; overscroll-behavior-inline:contain; }
  #mdt-src-tools::-webkit-scrollbar { display:none; }
  .mdt-src-stab {
    padding:0 10px; font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; border:none; background:transparent;
    border-bottom:2px solid transparent; height:26px;
    display:flex; align-items:center; flex-shrink:0; white-space:nowrap; transition:color .15s,border-color .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-src-stab:hover { color:var(--wht); }
  .mdt-src-stab.on { color:var(--wht); border-bottom-color:var(--acc); }
  #mdt-src-stab-more {
    margin-left:auto; padding:0 6px; color:var(--dim); cursor:pointer;
    border:none; background:transparent; height:26px; display:flex; align-items:center;
    font-size:14px; min-width:${IS_MOBILE ? "36px" : "24px"}; justify-content:center; -webkit-tap-highlight-color:transparent;
  }
  #mdt-src-stab-more[hidden] { display:none; }
  /* Snippets panel */
  #mdt-snippets-nav { display:flex; flex-direction:column; height:100%; }
  #mdt-snippets-nav-hdr { display:flex; align-items:center; justify-content:space-between; padding:4px 8px; border-bottom:1px solid var(--bdr); flex-shrink:0; background:var(--bg2); min-height:26px; }
  #mdt-snippets-nav-hdr span { font-size:10px; font-weight:600; color:var(--dim); font-family:var(--ui); text-transform:uppercase; letter-spacing:.06em; }
  #mdt-snippets-new-btn { background:transparent; border:none; color:var(--acc); cursor:pointer; font-size:18px; line-height:1; padding:0 2px; -webkit-tap-highlight-color:transparent; }
  #mdt-snippets-new-btn:hover { color:var(--wht); }
  #mdt-snippet-save-status { padding:4px 8px; font:11px/1.35 var(--ui); color:var(--dim); flex-shrink:0; }
  #mdt-snippet-save-status.warn { color:var(--org); }
  #mdt-snippets-list { flex:1; overflow-y:auto; scrollbar-width:thin; }
  .mdt-snippet-item {
    display:flex; align-items:center; gap:5px; padding:3px 8px;
    cursor:pointer; font-size:12px; font-family:var(--ui); color:var(--wht);
    min-height:${IS_MOBILE?"30px":"22px"}; -webkit-tap-highlight-color:transparent;
    position:relative; border-radius:2px;
  }
  .mdt-snippet-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.06); }
  .mdt-snippet-item.active { background:var(--glow-selected, #094771); }
  .mdt-snippet-item .snip-icon { font-size:11px; flex-shrink:0; }
  /* Name — click to rename inline */
  .mdt-snippet-item .snip-name {
    flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    cursor:text;
  }
  /* Inline rename input */
  .mdt-snippet-item .snip-rename-inp {
    flex:1; background:var(--bg); border:1px solid var(--acc); border-radius:2px;
    color:var(--wht); font-size:12px; font-family:var(--ui); padding:1px 5px;
    outline:none; min-width:0; -webkit-appearance:none;
  }
  /* Action buttons group — hidden until hover, always on touch */
  .mdt-snip-actions {
    display:none; align-items:center; gap:2px; flex-shrink:0;
  }
  .mdt-snippet-item:hover .mdt-snip-actions { display:flex; }
  .mdt-snippet-item.active .mdt-snip-actions { display:flex; }
  @media (pointer:coarse) { .mdt-snip-actions { display:flex; } }
  /* Each action button */
  .mdt-snip-act {
    background:transparent; border:none; cursor:pointer; padding:2px 4px;
    font-size:11px; border-radius:3px; color:var(--dim); line-height:1;
    transition:color .1s, background .1s; -webkit-tap-highlight-color:transparent;
    height:18px; display:flex; align-items:center; justify-content:center;
  }
  .mdt-snip-act:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.12); }
  .mdt-snip-act.run  { color:var(--acc); }
  .mdt-snip-act.del  { color:var(--red); }
  .mdt-snip-act.rename { color:var(--org); }
  .mdt-snip-run-btn { background:var(--grn); border:none; color:var(--glow-on-fill, #1e1e1e); border-radius:3px; padding:2px 10px; font-size:11px; font-weight:700; font-family:var(--ui); cursor:pointer; display:flex; align-items:center; gap:4px; -webkit-tap-highlight-color:transparent; transition:opacity .12s; }
  .mdt-snip-run-btn:hover { opacity:.85; }

  /* Snippet editor */
  .mdt-snip-editor-wrap {
    display:flex; flex:1; overflow:hidden; background:var(--bg);
    min-height:0; position:relative;
    --source-line-height:${IS_MOBILE ? "27px" : "20px"};
    --source-padding:${IS_MOBILE ? "10px" : "8px"};
  }
  /* Line numbers gutter */
  .mdt-snip-gutter {
    width:${IS_MOBILE ? "44px" : "40px"}; flex-shrink:0; background:var(--bg1);
    border-right:1px solid var(--bdr);
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "11px"};
    line-height:var(--source-line-height);
    color:var(--dim); text-align:right;
    padding:var(--source-padding) 6px var(--source-padding) 0;
    overflow:hidden; box-sizing:border-box; user-select:none;
    white-space:pre; pointer-events:none;
  }
  .mdt-snip-ta {
    flex:1; margin:0; background:var(--bg); border:none; outline:none; resize:none;
    font-family:var(--mono); font-size:${IS_MOBILE ? "16px" : "12px"};
    line-height:var(--source-line-height);
    color:var(--wht); caret-color:var(--wht);
    padding:var(--source-padding);
    tab-size:2; box-sizing:border-box;
    -webkit-appearance:none; scrollbar-width:thin; overflow:auto;
    white-space:pre; min-width:0; min-height:0; width:100%;
    user-select:text; -webkit-user-select:text;
  }
  .mdt-snip-ta::-webkit-scrollbar { width:6px; height:6px; }
  .mdt-snip-ta::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Three-column split */
  #mdt-src-split {
    flex:1; display:flex; overflow:hidden; min-height:0;
    flex-direction:${IS_MOBILE ? "column" : "row"};
  }

  /* File Navigator */
  #mdt-src-nav {
    overflow:auto; font-size:12px; scrollbar-width:thin;
    background:var(--bg1); transition:all .18s ease;
    -webkit-overflow-scrolling:touch;
    ${IS_MOBILE
      ? "width:100%;flex-shrink:0;border-bottom:1px solid var(--bdr);height:180px;"
      : "width:200px;flex-shrink:0;border-right:1px solid var(--bdr);"
    }
  }
  ${IS_MOBILE
    ? "#mdt-src-nav.collapsed { height:0; overflow:hidden; border-bottom:none; }"
    : "#mdt-src-nav.collapsed { width:0; overflow:hidden; border-right:none; }"
  }
  #mdt-src-nav::-webkit-scrollbar { width:4px; }
  #mdt-src-nav::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Tree nodes */
  .mdt-tree-node {
    display:flex; align-items:center; gap:4px;
    padding:2px 0; cursor:pointer; white-space:nowrap;
    font-family:var(--ui); font-size:12px; color:var(--wht);
    user-select:none; border-radius:2px; transition:background .1s;
    min-height:${IS_MOBILE ? "28px" : "20px"};
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-tree-node:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
  .mdt-tree-node.selected { background:var(--glow-selected, #094771); color:var(--glow-strong, #fff); }
  .mdt-tree-indent { flex-shrink:0; }
  .mdt-tree-arrow {
    width:14px; flex-shrink:0; color:var(--dim); font-size:10px;
    display:flex; align-items:center; justify-content:center;
    transition:transform .15s;
  }
  .mdt-tree-arrow.open { transform:rotate(90deg); }
  .mdt-tree-icon { font-size:12px; flex-shrink:0; }
  .mdt-tree-label { overflow:hidden; text-overflow:ellipsis; flex:1; }
  .mdt-tree-children { display:none; }
  .mdt-tree-children.open { display:block; }

  /* CENTER — Editor */
  #mdt-src-editor-wrap {
    flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0;
    background:var(--bg);
  }

  /* File tabs bar — open files as tabs */
  #mdt-src-filetabs {
    display:flex; align-items:stretch; flex-shrink:0; overflow-x:auto;
    background:var(--bg1); border-bottom:1px solid var(--bdr); min-height:26px;
    scrollbar-width:none; -webkit-overflow-scrolling:touch;
  }
  #mdt-src-filetabs::-webkit-scrollbar { display:none; }
  .mdt-filetab {
    display:flex; align-items:center; gap:6px; padding:0 12px;
    border-right:1px solid var(--bdr); cursor:pointer; font-size:12px;
    font-family:var(--ui); color:var(--dim); white-space:nowrap;
    background:transparent; border-bottom:1px solid transparent;
    transition:color .15s,background .15s; min-height:26px; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-filetab:hover { background:var(--bg2); color:var(--wht); }
  .mdt-filetab.active { background:var(--bg); color:var(--wht); border-bottom-color:transparent; }
  .mdt-filetab-icon { font-size:11px; }
  .mdt-filetab-name { font-size:12px; }
  .mdt-filetab-close {
    width:14px; height:14px; border-radius:2px; display:flex; align-items:center;
    justify-content:center; color:var(--dim); font-size:10px;
    transition:color .15s,background .15s; cursor:pointer;
  }
  .mdt-filetab-close:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.1); }

  /* Editor view with line numbers */
  #mdt-src-editor { flex:1; overflow:auto; position:relative; -webkit-overflow-scrolling:touch; }
  #mdt-src-code {
    font-size:${IS_MOBILE ? "12px" : "12px"}; line-height:1.6; white-space:pre;
    overflow-x:auto; tab-size:2; min-height:100%;
    display:flex; flex-direction:column;
  }
  #mdt-src-editor:has(.mdt-snip-ta), #mdt-src-code:has(.mdt-snip-ta) {
    display:flex; flex:1; flex-direction:column; min-height:0; overflow:hidden;
  }
  #mdt-src-code-empty {
    display:flex; align-items:center; justify-content:center;
    height:100%; color:var(--dim); font-size:13px; font-family:var(--ui);
    text-align:center; padding:20px; line-height:1.7;
  }
  .mdt-src-line {
    display:flex; align-items:flex-start; min-height:${IS_MOBILE ? "22px" : "19px"};
    cursor:pointer; transition:background .1s;
  }
  .mdt-src-line:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.03); }
  .mdt-src-line.bp { background:rgba(244,71,71,.12); }
  .mdt-src-line.bp .mdt-src-ln { color:var(--red); }
  .mdt-src-ln {
    width:40px; color:var(--dim); text-align:right; padding:0 8px 0 0;
    flex-shrink:0; user-select:none; font-size:11px; line-height:${IS_MOBILE ? "22px" : "19px"};
    border-right:1px solid var(--bdr); position:relative;
  }
  .mdt-src-ln .bp-dot {
    position:absolute; left:4px; top:50%; transform:translateY(-50%);
    width:8px; height:8px; border-radius:50%; background:var(--red); display:none;
  }
  .mdt-src-line.bp .bp-dot { display:block; }
  .mdt-src-code-txt { flex:1; padding:0 12px; color:var(--wht); line-height:${IS_MOBILE ? "22px" : "19px"}; }

  /* Editor bottom bar */
  #mdt-src-statusbar {
    display:flex; align-items:center; justify-content:space-between;
    background:var(--glow-status, #007acc); padding:0 12px; font-size:11px; font-family:var(--ui);
    color:#fff; flex-shrink:0; height:20px; gap:12px;
  }
  #mdt-src-statusbar .sb-left { display:flex; align-items:center; gap:12px; }
  #mdt-src-statusbar .sb-right { display:flex; align-items:center; gap:12px; color:rgba(255,255,255,.8); }
  #mdt-src-prettybtn {
    background:transparent; border:none; color:#fff; cursor:pointer;
    font-family:var(--mono); font-size:12px; padding:0; display:flex; align-items:center; gap:4px;
    -webkit-tap-highlight-color:transparent;
  }
  #mdt-src-prettybtn:hover { text-decoration:underline; }

  /* RIGHT — Debugger Sidebar */
  #mdt-src-dbg {
    width:${IS_IOS ? "0" : "220px"}; flex-shrink:0; overflow-y:auto; overflow-x:hidden;
    border-left:1px solid var(--bdr); font-size:12px; scrollbar-width:thin;
    background:var(--bg1); transition:width .2s;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-src-dbg.collapsed { width:0; border-left:none; }
  #mdt-src-dbg::-webkit-scrollbar { width:4px; }
  #mdt-src-dbg::-webkit-scrollbar-thumb { background:var(--bg3); }


  /* ═══ FIX iPhone Safari: layout Sources ═══ */
  ${IS_MOBILE ? `
  /* On mobile srcSplit is a column: the debugger becomes a vertical pane */
  #mdt-src-dbg {
    width: 100% !important;
    height: 0;
    border-left: none !important;
    border-top: 1px solid var(--bdr);
    transition: height .2s ease;
    flex-shrink: 0;
  }
  #mdt-src-dbg.collapsed {
    height: 0 !important;
    border-top: none;
  }
  #mdt-src-dbg:not(.collapsed) {
    height: 40vh;
  }
  /* The editor must never collapse to zero height */
  #mdt-src-editor-wrap {
    min-height: 200px;
    flex: 1 1 auto;
  }
  /* File nav: same logic as the debugger */
  #mdt-src-nav.collapsed {
    height: 0 !important;
    border-bottom: none !important;
    overflow: hidden !important;
  }
  #mdt-src-nav:not(.collapsed) {
    height: 35vh;
    flex-shrink: 0;
  }
  /* srcSplit must be able to compute its children's heights */
  #mdt-src-split {
    min-height: 0;
  }
  ` : ""}

  /* Leave room for the editor below the mobile Sources panes. */
  ${IS_MOBILE ? `
  #mdt-src-editor-wrap { min-height:0; }
  #mdt-src-split:has(.mdt-snip-ta) #mdt-src-nav { max-height:38%; }
  #mdt-src-split:has(.mdt-snip-ta) #mdt-src-dbg { max-height:24%; }
  #mdt-root.glow-source-editing :is(#mdt-src-subtabs, #mdt-src-mobile-bar,
    #mdt-src-nav, #mdt-src-dbg, #mdt-src-filetabs) {
    display:none;
  }
  #mdt-snippets-list {
    flex: 1 1 auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  /* Bigger, tap-friendly + button */
  #mdt-snippets-new-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    -webkit-tap-highlight-color: rgba(var(--glow-accent-rgb, 86,156,214),.2);
  }
  ` : ""}

  /* Debugger section */
  .mdt-dbg-sec {
    border-bottom:1px solid var(--bdr);
  }
  .mdt-dbg-sec-hdr {
    display:flex; align-items:center; gap:6px; padding:5px 10px;
    cursor:pointer; font-size:11px; font-family:var(--ui); color:var(--wht);
    user-select:none; background:var(--bg1); -webkit-tap-highlight-color:transparent;
    min-height:${IS_MOBILE ? "32px" : "24px"};
  }
  .mdt-dbg-sec-hdr:hover { background:var(--bg2); }
  .mdt-dbg-arrow {
    color:var(--dim); font-size:9px; width:12px; flex-shrink:0;
    transition:transform .15s; display:flex; align-items:center;
  }
  .mdt-dbg-arrow.open { transform:rotate(90deg); }
  .mdt-dbg-sec-title { font-weight:600; font-size:11px; color:var(--wht); flex:1; }
  .mdt-dbg-sec-body { padding:4px 0; display:none; }
  .mdt-dbg-sec-body.open { display:block; }

  /* Pause controls */
  #mdt-dbg-controls {
    display:flex; align-items:center; gap:2px; padding:6px 8px;
    border-bottom:1px solid var(--bdr); background:var(--bg2); flex-shrink:0;
  }
  .mdt-dbg-ctrl {
    background:transparent; border:none; color:var(--dim); cursor:pointer;
    padding:4px; border-radius:3px; display:flex; align-items:center; justify-content:center;
    transition:color .15s,background .15s; -webkit-tap-highlight-color:transparent;
    width:${IS_MOBILE ? "36px" : "28px"}; height:${IS_MOBILE ? "36px" : "28px"};
  }
  .mdt-dbg-ctrl:hover { color:var(--wht); background:var(--bg3); }
  .mdt-dbg-ctrl.active { color:var(--acc); }
  .mdt-dbg-ctrl svg { width:14px; height:14px; }
  #mdt-dbg-status { font-size:11px; font-family:var(--ui); color:var(--dim); padding:4px 10px; font-style:italic; }

  /* Breakpoint item */
  .mdt-dbg-bp-item {
    display:flex; align-items:center; gap:6px; padding:3px 10px;
    font-size:11px; font-family:var(--ui); cursor:pointer;
    -webkit-tap-highlight-color:transparent;
    min-height:${IS_MOBILE ? "28px" : "22px"};
  }
  .mdt-dbg-bp-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-dbg-bp-cb {
    width:12px; height:12px; border:1px solid var(--dim); border-radius:2px;
    flex-shrink:0; display:flex; align-items:center; justify-content:center;
    cursor:pointer;
  }
  .mdt-dbg-bp-cb.checked { background:var(--acc); border-color:var(--acc); }
  .mdt-dbg-bp-cb.checked::after { content:"✓"; color:var(--glow-on-fill, #fff); font-size:8px; }
  .mdt-dbg-bp-label { color:var(--wht); flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-dbg-bp-loc { color:var(--dim); font-size:10px; margin-left:auto; flex-shrink:0; }

  /* Empty state for debugger sections */
  .mdt-dbg-empty { padding:4px 16px 8px; color:var(--dim); font-size:11px; font-style:italic; font-family:var(--ui); }

  /* Watch expression */
  .mdt-dbg-watch-add {
    display:flex; align-items:center; gap:4px; padding:3px 10px;
    cursor:pointer; color:var(--dim); font-size:11px; font-family:var(--ui);
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-dbg-watch-add:hover { color:var(--acc); }

  /* Scope variables */
  .mdt-dbg-scope-var {
    display:flex; align-items:baseline; gap:6px; padding:2px 16px;
    font-size:11px; min-height:${IS_MOBILE ? "24px" : "18px"};
  }
  .mdt-dbg-scope-key { color:var(--org); min-width:70px; flex-shrink:0; }
  .mdt-dbg-scope-val { color:var(--wht); word-break:break-all; }

  /* Mobile: toggle buttons for nav/dbg panels */
  #mdt-src-mobile-bar {
    display:${IS_MOBILE ? "flex" : "none"};
    align-items:center; gap:6px; padding:5px 10px;
    background:var(--bg2); border-bottom:1px solid var(--bdr); flex-shrink:0;
    overflow-x:auto; scrollbar-width:none;
  }
  #mdt-src-mobile-bar::-webkit-scrollbar { display:none; }
  .mdt-src-mob-btn {
    background:var(--bg3); border:1px solid var(--bdr); color:var(--dim);
    border-radius:5px; padding:6px 12px; font-size:12px; font-family:var(--ui);
    cursor:pointer; transition:all .15s; -webkit-tap-highlight-color:transparent;
    white-space:nowrap; flex-shrink:0; display:flex; align-items:center; gap:4px;
    min-height:32px;
  }
  .mdt-src-mob-btn.on { color:var(--acc); border-color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.12); }

  /* Horizontal scrollbar for src editor */
  #mdt-src-editor::-webkit-scrollbar { width:6px; height:6px; }
  #mdt-src-editor::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }
  #mdt-src-editor::-webkit-scrollbar-corner { background:var(--bg); }

  /* syntax */
  .tok-kw { color:var(--glow-keyword, #569cd6); } .tok-str { color:var(--glow-string, #ce9178); } .tok-num { color:var(--glow-number, #b5cea8); }
  .tok-cmt { color:var(--glow-comment, #6a9955); font-style:italic; } .tok-fn { color:var(--glow-function, #dcdcaa); }
  .tok-cls { color:var(--grn); } .tok-rx { color:var(--glow-regexp, #d16969); } .tok-op { color:var(--wht); }
  .tok-prop { color:var(--glow-property, #9cdcfe); }

  /* ══════ PERFORMANCE PANEL ══════ */
  #mdt-perf-scroll { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:12px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-pcard { background:var(--bg1); border:1px solid var(--bdr); border-radius:4px; padding:10px 14px; }
  .mdt-pcard h4 { margin:0 0 8px; font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:var(--dim); font-family:var(--ui); }
  .mdt-pmrow { display:flex; justify-content:space-between; align-items:baseline; padding:3px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-pmrow:last-child { border-bottom:none; }
  .mdt-pmk { color:var(--dim); font-size:11px; font-family:var(--ui); }
  .mdt-pmv { font-size:12px; font-weight:600; }
  .mdt-bar-track { height:6px; background:var(--bg2); border-radius:3px; overflow:hidden; margin-top:5px; }
  .mdt-bar-fill { height:100%; border-radius:3px; background:var(--acc); transition:width .4s ease; }
  .mdt-bar-fill.y { background:var(--yel); } .mdt-bar-fill.r { background:var(--red); }
  .mdt-fps-big { font-size:42px; font-weight:900; color:var(--grn); line-height:1; letter-spacing:-2px; font-family:var(--mono); }
  .mdt-vital { display:flex; align-items:center; gap:8px; padding:4px 0; }
  .mdt-vital-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
  .mdt-vital-g { background:var(--grn); } .mdt-vital-y { background:var(--yel); } .mdt-vital-r { background:var(--red); }

  /* ══════ APPLICATION PANEL ══════ */
  #mdt-app-outer { flex:1; display:flex; flex-direction:row; overflow:hidden; min-height:0; }

  /* LEFT — Tree navigator */
  #mdt-app-nav {
    width:${IS_MOBILE ? "0" : "180px"}; flex-shrink:0; overflow-y:auto; overflow-x:hidden;
    border-right:1px solid var(--bdr); background:var(--bg1);
    scrollbar-width:thin; -webkit-overflow-scrolling:touch;
    transition:width .2s;
  }
  #mdt-app-nav.mobile-open { width:180px; }
  #mdt-app-nav::-webkit-scrollbar { width:4px; }
  #mdt-app-nav::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Nav section header (Storage, Background services…) */
  .mdt-app-section-hdr {
    padding:6px 10px 2px; font-size:10px; font-weight:600;
    color:var(--dim); font-family:var(--ui); text-transform:uppercase;
    letter-spacing:.06em; user-select:none; margin-top:4px;
  }
  /* Nav tree item */
  .mdt-app-nav-item {
    display:flex; align-items:center; gap:6px; padding:3px 8px 3px 16px;
    cursor:pointer; font-size:11px; font-family:var(--ui); color:var(--wht);
    border-radius:0; transition:background .1s; min-height:${IS_MOBILE?"28px":"22px"};
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-app-nav-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
  .mdt-app-nav-item.sel { background:var(--glow-selected, #094771); color:var(--glow-strong, #fff); }
  .mdt-app-nav-item .nav-icon { font-size:12px; flex-shrink:0; }
  /* Sub-items (like cookie domains) */
  .mdt-app-nav-item.sub { padding-left:28px; color:var(--dim); }
  .mdt-app-nav-item.sub.sel { color:var(--glow-strong, #fff); }

  /* RIGHT — Detail panel */
  #mdt-app-detail {
    flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0;
  }
  /* Detail toolbar */
  #mdt-app-toolbar {
    display:flex; align-items:center; gap:4px; padding:3px 8px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
    min-height:28px;
  }
  #mdt-app-filter {
    flex:1; background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); padding:1px 8px; font-size:11px; font-family:var(--ui);
    outline:none; height:20px; -webkit-appearance:none;
  }
  #mdt-app-filter:focus { border-color:var(--acc); }
  #mdt-app-filter::placeholder { color:var(--dim); }
  .mdt-app-tbtn {
    background:transparent; border:1px solid transparent; border-radius:3px;
    color:var(--dim); cursor:pointer; padding:2px 6px; height:22px;
    display:flex; align-items:center; transition:all .12s;
    font-size:11px; font-family:var(--ui);
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-app-tbtn:hover { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-app-tbtn.danger { color:var(--red); }
  .mdt-app-tbtn svg { width:13px; height:13px; }

  /* Table area */
  #mdt-app-table-wrap {
    flex:1; overflow:auto; scrollbar-width:thin; -webkit-overflow-scrolling:touch;
  }
  #mdt-app-table-wrap::-webkit-scrollbar { width:6px; height:6px; }
  #mdt-app-table-wrap::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }
  .mdt-app-table {
    width:100%; border-collapse:collapse; font-size:11px;
    font-family:var(--mono); table-layout:auto;
  }
  .mdt-app-table th {
    position:sticky; top:0; background:var(--bg2); text-align:left;
    padding:3px 10px; color:var(--dim); font-size:10px; font-weight:600;
    font-family:var(--ui); border-bottom:1px solid var(--bdr);
    white-space:nowrap; user-select:none; z-index:1;
  }
  .mdt-app-table td {
    padding:3px 10px; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    cursor:default; color:var(--wht);
  }
  .mdt-app-table tr:hover td { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-app-table tr.sel td { background:var(--glow-selected, #094771); }
  /* Detail/preview pane at bottom */
  #mdt-app-preview {
    flex-shrink:0; border-top:1px solid var(--bdr); background:var(--bg1);
    min-height:60px; max-height:30%; overflow:auto; padding:8px 12px;
    font-size:11px; font-family:var(--mono); color:var(--wht);
    scrollbar-width:thin;
  }
  #mdt-app-preview.hidden { display:none; }
  .mdt-app-empty {
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    height:100%; color:var(--dim); font-family:var(--ui); text-align:center; gap:6px;
  }
  .mdt-app-empty-icon { font-size:28px; opacity:.4; }
  .mdt-app-empty-title { font-size:12px; font-weight:600; color:var(--wht); opacity:.7; }
  .mdt-app-empty-sub { font-size:11px; }

  /* Mobile toggle for nav */
  #mdt-app-mob-toggle {
    display:${IS_MOBILE ? "flex" : "none"};
    align-items:center; gap:6px; padding:4px 10px;
    background:var(--bg2); border:0; border-bottom:1px solid var(--bdr);
    font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; -webkit-tap-highlight-color:transparent; flex-shrink:0;
  }
  #mdt-app-mob-toggle:hover { color:var(--wht); }

  /* Legacy compat */
  .mdt-scard,.mdt-scard-hdr,.mdt-sdel,.mdt-stable,.mdt-empty { display:none!important; }
  #mdt-stor-scroll { display:none!important; }

  /* ══════ UA PANEL ══════ */
  #mdt-ua-scroll { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-uarow { display:flex; align-items:flex-start; gap:10px; background:var(--bg1); border:1px solid var(--bdr); border-radius:4px; padding:8px 12px; }
  .mdt-uaicon { font-size:16px; flex-shrink:0; width:22px; text-align:center; }
  .mdt-ualbl { font-size:10px; text-transform:uppercase; letter-spacing:.06em; color:var(--dim); font-family:var(--ui); }
  .mdt-uaval { font-size:12px; color:var(--wht); word-break:break-word; margin-top:1px; }

  /* ══════ FLOAT BUTTON ══════ */
  #mdt-fab {
    position:fixed; z-index:2147483647; bottom:${IS_IOS ? "calc(14px + env(safe-area-inset-bottom, 0px))" : "14px"}; right:calc(14px + env(safe-area-inset-right, 0px));
    width:${IS_MOBILE ? "46px" : "38px"}; height:${IS_MOBILE ? "46px" : "38px"}; border-radius:50%; border:none; cursor:pointer;
    background:var(--bg); border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.4);
    color:var(--acc); display:none; align-items:center; justify-content:center;
    box-shadow:0 2px 12px rgba(0,0,0,.7); touch-action:manipulation;
    transition:background .2s, transform .15s; -webkit-tap-highlight-color:transparent;
  }
  #mdt-fab:hover { background:var(--bg1); transform:scale(1.08); }
  #mdt-fab svg { width:${IS_MOBILE ? "22px" : "18px"}; height:${IS_MOBILE ? "22px" : "18px"}; }

  /* ══════ INSPECT ══════ */
  #mdt-iov { position:fixed; inset:0; z-index:2147483643; display:none; cursor:crosshair; }
  #mdt-iov.on { display:block; }
  #mdt-isel { position:fixed; pointer-events:none; z-index:2147483642; border:2px solid #4daafc; background:rgba(77,170,252,.10); display:none; box-sizing:border-box; border-radius:1px; box-shadow:0 0 0 1px rgba(0,0,0,.35); }
  #mdt-isel-lbl { position:fixed; pointer-events:none; z-index:2147483642; display:none; background:#4daafc; color:#0b1a2b; font:600 11px/20px var(--mono); padding:0 6px; border-radius:3px; white-space:nowrap; max-width:90vw; overflow:hidden; text-overflow:ellipsis; }
  #mdt-isel-lbl .mdt-tag, #mdt-isel-lbl .mdt-bc-cls, #mdt-isel-lbl .mdt-isel-sz { color:#0b1a2b; }
  #mdt-isel-lbl .mdt-isel-sz { font-weight:400; opacity:.75; }
  /* while picking the panel shrinks to a thin bar */
  #mdt-pickbar { display:none; align-items:center; gap:10px; padding:0 ${IS_MOBILE ? "14px" : "12px"}; height:${IS_MOBILE ? "44px" : "34px"}; background:var(--bg1); color:var(--acc); font-family:var(--ui); font-size:${IS_MOBILE ? "14px" : "12px"}; flex-shrink:0; }
  #mdt-pickbar-txt { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  #mdt-pickbar-cancel { border:1px solid var(--bdr); background:transparent; color:var(--wht); border-radius:4px; padding:${IS_MOBILE ? "6px 14px" : "3px 10px"}; font:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; }
  #mdt-root.mdt-picking { height:auto !important; min-height:0 !important; }
  #mdt-root.mdt-picking #mdt-panels, #mdt-root.mdt-picking #mdt-topbar, #mdt-root.mdt-picking #mdt-handle { display:none !important; }
  #mdt-root.mdt-picking #mdt-pickbar { display:flex; }
  #mdt-closetoast { position:fixed; left:50%; bottom:${IS_IOS ? "calc(18px + env(safe-area-inset-bottom, 0px))" : "18px"}; transform:translate(-50%, 20px); opacity:0; pointer-events:none; z-index:2147483647; background:var(--bg); color:var(--wht); border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.5); border-radius:8px; padding:10px 14px; font:${IS_MOBILE ? "14px" : "12px"}/1.4 var(--ui); max-width:min(92vw,420px); text-align:center; box-shadow:0 4px 18px rgba(0,0,0,.6); transition:opacity .2s, transform .2s; }
  #mdt-closetoast.on { opacity:1; transform:translate(-50%, 0); }
  #mdt-ihl { position:fixed; pointer-events:none; z-index:2147483644; border:1px dashed var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); display:none; }
  #mdt-itip { position:fixed; pointer-events:none; z-index:2147483645; background:var(--bg); border:1px solid var(--glow-outline, #569cd680); border-radius:4px; padding:4px 8px; font-size:11px; color:var(--wht); display:none; font-family:var(--mono); max-width:280px; }

  /* iPhone Safari: ensure keyboard doesn't overlap */
  /* ═══ PERF: containment & reduced motion ═══
     Limits the blast radius of reflow/repaint in the main panels.
     On slow devices this greatly reduces the cost of scrolling the
     console and the network list. */
  #mdt-root { contain: layout style; }
  .mdt-panel { contain: layout style; }
  #mdt-logwrap, #mdt-net-list {
    contain: strict; content-visibility: auto;
  }
  .mdt-log, .mdt-net-row, .mdt-src-line {
    contain: layout style;
    content-visibility: auto;
    contain-intrinsic-size: auto 22px;
  }

  /* Honour prefers-reduced-motion: no animations when the user
     has "reduce motion" enabled in the system. */
  @media (prefers-reduced-motion: reduce) {
    #mdt-root, #mdt-root *, #mdt-fab, #mdt-closetoast {
      animation-duration:0.01ms !important;
      transition-duration:0s !important;
      scroll-behavior:auto !important;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     v4 — additions
  ═══════════════════════════════════════════════════════════ */
  /* 4.5.1: the log takes its height from its content on a computer (the prompt follows the last message),
     so it must not use size containment: contain:strict would collapse it to zero height. */
  #mdt-logwrap { scroll-behavior:auto; contain:layout paint style; content-visibility:visible; }
  #mdt-src-code { contain:none !important; content-visibility:visible !important; }

  /* Console entries */
  .mdt-le-body { flex:1; min-width:0; display:flex; flex-direction:column; }
  .mdt-le-body .mdt-le-msg { flex:none; }
  .mdt-le-meta { display:flex; flex-direction:column; align-items:flex-end; flex-shrink:0; gap:1px; }
  .mdt-le-ts { font-size:10px; color:var(--dim); font-family:var(--mono); white-space:nowrap; padding-top:3px; }
  .mdt-logentry.debug .mdt-le-msg { color:var(--glow-muted, #9e9e9e); }
  .mdt-logentry.restored { opacity:.6; }
  .mdt-logentry.input { border-left:2px solid transparent; cursor:pointer; }
  .mdt-in-pfx { color:var(--acc) !important; font-weight:700; }
  .mdt-in-code { color:var(--wht) !important; }
  .mdt-logentry.grp { cursor:pointer; }
  .mdt-grp-arrow { color:var(--dim); font-size:9px; margin-right:5px; display:inline-block; width:10px; }
  .mdt-lognav { padding:3px 10px; font-size:10px; font-family:var(--ui); color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); border-top:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.25); border-bottom:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.25); }
  .mdt-stk-line { white-space:pre; overflow:hidden; text-overflow:ellipsis; }
  .mdt-stk-line.link { cursor:pointer; }
  .mdt-stk-line.link:hover { color:var(--acc); text-decoration:underline; }
  .mdt-stk-more { color:var(--dim); font-style:italic; }
  .mdt-flash { background:rgba(var(--glow-accent-rgb, 86,156,214),.25) !important; transition:background .3s; }

  /* Object inspector */
  .mdt-i-tree { display:block; font-family:var(--mono); font-size:inherit; line-height:1.55; }
  .mdt-le-msg > .mdt-i-tree { display:inline-block; vertical-align:top; max-width:100%; }
  .mdt-i-head { display:inline-flex; align-items:baseline; cursor:pointer; white-space:pre-wrap; word-break:break-word; -webkit-tap-highlight-color:transparent; }
  .mdt-i-arrow { display:inline-block; width:12px; flex-shrink:0; font-size:8px; color:var(--dim); transition:transform .1s; }
  .mdt-i-arrow.leaf { visibility:hidden; }
  .mdt-i-tree.open > .mdt-i-head > .mdt-i-arrow { transform:rotate(90deg); }
  .mdt-i-kids { display:none; padding-left:14px; border-left:1px dotted rgba(var(--glow-ink-rgb, 255,255,255),.08); margin-left:4px; }
  .mdt-i-tree.open > .mdt-i-kids { display:block; }
  .mdt-i-key { color:var(--glow-property, #9cdcfe); } .mdt-i-key.dim { color:var(--glow-muted, #7a9fb8); opacity:.75; }
  .mdt-i-str { color:var(--glow-string, #ce9178); } .mdt-i-strtop { color:inherit; white-space:pre-wrap; }
  .mdt-i-num { color:var(--glow-number, #b5cea8); } .mdt-i-bool { color:var(--glow-keyword, #569cd6); } .mdt-i-null, .mdt-i-undef { color:var(--glow-muted, #8a8a8a); }
  .mdt-i-sym { color:var(--pur); } .mdt-i-fn { color:var(--glow-function, #dcdcaa); font-style:italic; } .mdt-i-fnkw { color:var(--glow-keyword, #569cd6); font-style:italic; }
  .mdt-i-cls { color:var(--grn); } .mdt-i-punc { color:var(--glow-muted, #a0a0a0); } .mdt-i-dim { color:var(--dim); }
  .mdt-i-err { color:var(--red); } .mdt-i-date { color:var(--org); } .mdt-i-re { color:var(--glow-regexp, #d16969); }
  .mdt-i-getter { color:var(--acc); cursor:pointer; text-decoration:underline dotted; }
  .mdt-i-more { color:var(--acc); cursor:pointer; padding:2px 0 2px 14px; font-family:var(--ui); font-size:11px; }
  .mdt-i-stack { margin:2px 0 4px 12px; font-size:10px; color:var(--dim); white-space:pre-wrap; }
  .mdt-i-node { cursor:pointer; border-radius:2px; padding:0 2px; }
  .mdt-i-node:hover { background:rgba(var(--glow-accent-rgb, 86,156,214),.18); }
  .mdt-i-tag { color:var(--glow-tag, #569cd6); } .mdt-i-attr { color:var(--glow-property, #9cdcfe); } .mdt-i-aval { color:var(--glow-string, #ce9178); }
  .mdt-i-menu { position:fixed; z-index:2147483647; background:var(--bg1); border:1px solid var(--glow-popover-border, #454545); border-radius:4px; box-shadow:0 4px 18px rgba(0,0,0,.6); padding:3px 0; min-width:200px; font-family:var(--ui); font-size:12px; }
  .mdt-i-menuitem { padding:${IS_MOBILE ? "10px 14px" : "5px 14px"}; color:var(--wht); cursor:pointer; }
  .mdt-i-menuitem:hover { background:var(--glow-selected, #094771); }
  .mdt-i-tablewrap { overflow-x:auto; max-width:100%; margin:2px 0; }
  .mdt-i-table { border-collapse:collapse; font-size:11px; font-family:var(--mono); }
  .mdt-i-table th, .mdt-i-table td { border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.12); padding:2px 8px; text-align:left; white-space:nowrap; max-width:260px; overflow:hidden; text-overflow:ellipsis; }
  .mdt-i-table th { background:var(--bg2); color:var(--wht); font-weight:600; }

  /* Autocomplete */

  /* Network */
  .mdt-net-chips { overflow-x:auto; flex-wrap:nowrap; scrollbar-width:none; }
  .mdt-net-chips::-webkit-scrollbar { display:none; }
  .mdt-net-preserve { display:flex; align-items:center; gap:4px; font-size:11px; color:var(--wht); font-family:var(--ui); white-space:nowrap; padding:0 6px; cursor:pointer; }
  .mdt-net-summary { flex-shrink:0; padding:3px 10px; font-size:10px; font-family:var(--ui); color:var(--dim); border-top:1px solid var(--bdr); background:var(--bg1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mdt-net-row .nc-dim { color:var(--dim); font-size:11px; }
  .mdt-net-row .nc-time { font-size:11px; text-align:right; padding-right:4px; }
  .mdt-net-actions { display:flex; flex-wrap:wrap; gap:4px; padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
  .mdt-net-close { margin-left:auto; }
  .mdt-net-note { color:var(--dim); font-size:11px; font-family:var(--ui); padding:6px 0; font-style:italic; }
  .mdt-net-body { border:1px solid var(--bdr); border-radius:3px; margin-top:6px; overflow:auto; max-height:none; }
  .mdt-net-pre { margin:0; padding:6px 8px; font-family:var(--mono); font-size:11px; line-height:1.55; white-space:pre; }
  .mdt-net-line { min-height:1em; }
  .mdt-net-img { max-width:100%; max-height:300px; background:repeating-conic-gradient(var(--bg3, #3a3a3a) 0 25%, var(--bg2, #2a2a2a) 0 50%) 0 0/16px 16px; margin-top:6px; border:1px solid var(--bdr); }
  .mdt-net-preview { padding:4px 0; font-size:11px; }
  .mdt-dv.red { color:var(--red); } .mdt-dv.grn { color:var(--grn); } .mdt-dv.yel { color:var(--yel); }
  .mdt-tm-row { display:grid; grid-template-columns:${IS_MOBILE ? "120px" : "170px"} 1fr 70px; align-items:center; gap:8px; padding:4px 0; font-size:11px; font-family:var(--ui); }
  .mdt-tm-k { color:var(--wht); }
  .mdt-tm-track { position:relative; height:10px; background:var(--bg2); border-radius:2px; }
  .mdt-tm-bar { position:absolute; top:0; bottom:0; background:var(--acc); border-radius:2px; }
  .mdt-tm-v { text-align:right; color:var(--dim); font-family:var(--mono); }

  /* Styles pane */
  .mdt-style-src { float:right; font-size:10px; color:var(--dim); font-family:var(--ui); padding:2px 8px 0 4px; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-style-src.link { color:var(--acc); cursor:pointer; text-decoration:underline; text-underline-offset:2px; }
  .mdt-style-rule.overridden .mdt-style-prop, .mdt-style-rule.overridden .mdt-style-val { text-decoration:line-through; opacity:.55; }
  .mdt-style-imp { color:var(--pur); font-family:var(--mono); font-size:11px; }
  .mdt-style-inh { padding:6px 10px 2px; font-size:11px; font-family:var(--ui); color:var(--dim); border-top:1px solid var(--bdr); margin-top:4px; }
  .mdt-style-inh-sel { color:var(--acc); cursor:pointer; font-family:var(--mono); }
  .mdt-style-block.inherited { opacity:.85; }
  .mdt-style-note { padding:6px 10px; font-size:10px; color:var(--dim); font-family:var(--ui); font-style:italic; }

  /* Layout pane + overlays */
  .mdt-layout-sec { padding:4px 10px 8px; border-bottom:1px solid var(--bdr); }
  .mdt-layout-sub { font-size:10px; color:var(--dim); font-family:var(--ui); text-transform:uppercase; letter-spacing:.05em; margin:8px 0 2px; }
  .mdt-layout-item { padding:2px 0; }
  .mdt-layout-sel { font-family:var(--mono); color:var(--acc); cursor:pointer; font-size:11px; }
  #mdt-grid-ov { position:fixed; inset:0; pointer-events:none; z-index:2147483642; display:none; }
  .mdt-ov-box { position:fixed; border:1px dashed var(--pur); box-sizing:border-box; }
  .mdt-ov-box.flex { border-color:var(--grn); }
  .mdt-ov-tag { position:fixed; font:10px/14px system-ui,sans-serif; background:var(--pur); color:var(--glow-on-fill, #111); padding:0 5px; border-radius:2px; white-space:nowrap; }
  .mdt-ov-line { position:fixed; background:transparent; }
  .mdt-ov-line.v { width:0; border-left:1px dashed var(--pur); }
  .mdt-ov-line.h { height:0; border-top:1px dashed var(--pur); }
  .mdt-ov-num { position:fixed; font:9px/12px system-ui,sans-serif; background:var(--bg1); color:var(--pur); border:1px solid var(--pur); padding:0 3px; border-radius:2px; }
  .mdt-ov-gap { position:fixed; background:repeating-linear-gradient(45deg, rgba(197,134,192,.25) 0 3px, transparent 3px 7px); }
  .mdt-ov-item { position:fixed; border:1px dashed rgba(78,201,176,.8); background:rgba(78,201,176,.08); box-sizing:border-box; }

  /* Sources (virtualised) */
  .mdt-src-virtual { position:relative; min-width:100%; }
  .mdt-src-virtual .mdt-src-line { position:absolute; left:0; min-width:100%; height:${IS_MOBILE ? "22px" : "19px"}; white-space:pre; content-visibility:visible; contain:none; }
  .mdt-src-virtual .mdt-src-ln { width:var(--ln-w, 40px); }
  .mdt-src-line.hl { background:rgba(255,213,0,.16) !important; }
  /* 4.4 Sources: the virtual view never shrinks, the editor is the only scroller */
  #mdt-src-code.mdt-virt { display:block !important; flex:0 0 auto !important; min-height:100% !important; height:auto !important; overflow:visible !important; }
  #mdt-src-code.mdt-virt > .mdt-src-virtual { flex:none; }
  /* 4.5 Explain on errors can be hidden (Console settings) */
  #mdt-root.mdt-ai-nobub .mdt-ai-ask { display:none !important; }
  .mdt-con-hd { width:100%; font:600 10px var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); padding:8px 0 3px; margin-top:4px; border-top:1px solid var(--bdr); }
    .mdt-src-trunc { color:var(--org); font-family:var(--ui); font-size:10px; }
  .mdt-src-banner { position:sticky; top:0; z-index:2; display:flex; align-items:center; gap:8px; padding:5px 10px; font-size:11px; font-family:var(--ui); color:var(--wht); background:var(--bg3, #3a3d41); border-bottom:1px solid var(--bdr); }
  .mdt-src-findbar { display:none; align-items:center; gap:4px; padding:3px 6px; background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0; }
  .mdt-src-findbar.on { display:flex; }
  .mdt-src-findbar .mdt-tbinput { flex:1; min-width:60px; }
  .mdt-src-findinfo { font-size:10px; color:var(--dim); font-family:var(--ui); min-width:44px; text-align:center; }
  .mdt-src-tool { margin-left:2px; }

  /* Debugger */
  .mdt-watch-val { flex:1; min-width:0; overflow:hidden; font-family:var(--mono); font-size:11px; }
  #mdt-dbg-status { line-height:1.45; white-space:normal; }

  /* Application */
  .mdt-app-edit { width:100%; box-sizing:border-box; background:var(--bg2); color:var(--wht); border:1px solid var(--acc); border-radius:2px; font-family:var(--mono); font-size:${IS_MOBILE ? "16px" : "11px"}; padding:2px 4px; outline:none; }
  textarea.mdt-app-edit { min-height:70px; resize:vertical; }
  .mdt-app-addrow td { background:var(--bg1); }
  .mdt-app-addrow .mdt-app-edit { border-color:var(--bdr); }
  .mdt-app-hint { padding:6px 10px; font-size:10px; color:var(--dim); font-family:var(--ui); }
  .mdt-idb-db { padding:4px 10px 8px; border-bottom:1px solid var(--bdr); }
  .mdt-idb-db .mdt-chip { margin:2px 4px 2px 0; }
  .mdt-idb-rec { padding:2px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03); font-size:11px; }

  /* Plugins */
  .mdt-tab-plugin svg { color:var(--pur); }
  .mdt-plugin-panel { overflow:hidden; }
  .mdt-plugin-toolbar { flex-wrap:wrap; }
  .mdt-plugin-split { display:flex; flex:1; min-height:0; flex-direction:${IS_MOBILE ? "column" : "row"}; }
  .mdt-plugin-left { flex:${IS_MOBILE ? "1 1 50%" : "1 1 55%"}; overflow:auto; min-height:0; min-width:0; border-${IS_MOBILE ? "bottom" : "right"}:1px solid var(--bdr); -webkit-overflow-scrolling:touch; }
  .mdt-plugin-right { flex:1 1 45%; overflow:auto; min-height:0; min-width:0; -webkit-overflow-scrolling:touch; }
  .mdt-plugin-section { padding:0 10px 8px; }
  .mdt-plugin-empty { padding:24px 16px; text-align:center; color:var(--dim); font-family:var(--ui); font-size:12px; line-height:1.6; }
  .mdt-plugin-badge { display:inline-block; font:10px/15px var(--ui); color:var(--glow-on-fill, #111); background:var(--grn); border-radius:8px; padding:0 6px; margin-left:6px; }
  .mdt-plugin-error { padding:16px; color:var(--red); font-family:var(--ui); font-size:12px; }

  /* Toast */
  .mdt-toast { position:absolute; left:50%; bottom:58px; transform:translateX(-50%) translateY(10px); opacity:0; pointer-events:none; background:var(--bg3, #3a3d41); color:var(--wht); border:1px solid var(--glow-popover-border, #555); border-radius:14px; padding:5px 14px; font:12px var(--ui); transition:opacity .2s, transform .2s; z-index:20; white-space:nowrap; }
  .mdt-toast.on { opacity:1; transform:translateX(-50%) translateY(0); }
  .mdt-log-more { padding:5px 10px; font-size:11px; font-family:var(--ui); color:var(--acc); cursor:pointer; text-align:center; border-bottom:1px solid var(--bdr); background:var(--bg1); }
  /* Compact controls keep their visual grouping while using the full row for taps. */
  #mdt-root { color-scheme:var(--glow-scheme, dark); -webkit-text-size-adjust:100%; text-size-adjust:100%; }
  #mdt-root button { touch-action:manipulation; }
  #mdt-root :is(button, input, textarea, select, [tabindex]):focus-visible {
    outline:2px solid var(--acc, #84bced); outline-offset:-2px;
  }
  #mdt-root button:not(:disabled):active { background-color:rgba(var(--glow-accent-rgb, 86,156,214),.21); color:var(--glow-strong, #f1f7ff); }
  .mdt-filetab-close { border:0; background:transparent; font:inherit; }
  #mdt-root button:disabled { cursor:default; opacity:.55; }
  #mdt-root .mdt-chip { white-space:nowrap; }
  #mdt-root :is(#mdt-logwrap, #mdt-net-list, #mdt-net-detail-body, #mdt-tabmenu,
    #mdt-src-code, #mdt-app-table-wrap, #mdt-con-settings, .mdt-plugin-panel) {
    overscroll-behavior:contain;
  }
  #mdt-tabstrip, #mdt-keys, #mdt-net-detail-tabs { overscroll-behavior-inline:contain; }
  .mdt-net-row { contain-intrinsic-size:auto 28px; }
  .mdt-logentry { content-visibility:auto; contain-intrinsic-size:auto 30px; }
  .mdt-dom-more { margin:4px 10px; }
  .mdt-net-note { overflow-wrap:anywhere; }
  .mdt-net-actions { overflow-x:auto; overscroll-behavior-inline:contain; }
  .mdt-con-ck { white-space:normal; min-height:29px; }
  #mdt-con-settings { max-height:min(42%, 270px); overflow:auto; align-content:flex-start; }
  #mdt-root.glow-keyboard { --glow-safe-bottom:0px; }
  @media (pointer:coarse) {
    #mdt-topbar button { min-height:35px; }
    #mdt-tabstrip .mdt-tab { min-width:44px; }
    #mdt-tbactions > button { min-width:36px; }
    #mdt-con-toolbar { height:auto; min-height:38px; overflow:auto hidden; }
    #mdt-con-toolbar .mdt-con-tbtn { min-width:32px; height:34px; }
    #mdt-con-toolbar .mdt-con-sep { margin:0; }
    #mdt-con-filter-field, #mdt-con-filter { min-width:55px; }
    #mdt-con-levels { max-width:108px; text-overflow:ellipsis; }
    .mdt-tabm-arr, .mdt-tabm-grip { min-width:35px; min-height:36px; display:inline-flex; align-items:center; justify-content:center; }
    .mdt-con-ck input[type=checkbox] { width:17px; height:17px; }
    .mdt-tbtn, .mdt-app-tbtn, .mdt-ndt, .mdt-snip-act { min-height:30px; }
    .mdt-dom-menubtn { min-width:32px; }
    .mdt-drow2 { min-height:29px; -webkit-touch-callout:none; user-select:none; -webkit-user-select:none; }
    .mdt-drow2 .mdt-dtog { min-height:26px; min-width:24px; }
    button.mdt-dtog { border:0; background:transparent; color:inherit; padding:0; touch-action:manipulation; }
  }
  ${IS_IOS ? `
    #mdt-root :is(input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea, [contenteditable=true]) {
      font-size:16px;
    }
    #mdt-repl-hl, #mdt-root #mdt-repl { font-size:16px; line-height:21px; }
    #mdt-con-filter, #mdt-con-levels { height:30px; }
    #mdt-root select { font-size:16px; }
    #mdt-root.glow-keyboard #mdt-repl-ed { max-height:min(80px, 30dvh); }
    @media (orientation:landscape) and (max-height:560px) {
      #mdt-handle { height:26px; }
      #mdt-root:not(.mdt-picking) { height:68dvh; }
      #mdt-con-settings { max-height:48%; }
      .mdt-tabm-row { min-height:40px; }
    }
  ` : ""}
  `;
  };
})();

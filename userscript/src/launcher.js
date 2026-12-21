function showUserscriptLauncher() {
  if (document.querySelector("glow-userscript-launcher")) return;
  const host = document.createElement("glow-userscript-launcher");
  host.dataset.glowTheme = glowTheme;
  host.style.setProperty("all", "initial", "important");
  host.style.setProperty("display", "contents", "important");
  const shadow = host.attachShadow({ mode: "closed" });
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "</>";
  button.setAttribute("aria-label", "Open Glow developer tools");
  installStyle(shadow, `
    ${glowThemeCSS()}
    button {
      position:fixed; z-index:2147483647;
      right:calc(14px + env(safe-area-inset-right, 0px));
      bottom:calc(14px + env(safe-area-inset-bottom, 0px));
      width:46px; height:46px; border-radius:50%; border:1px solid var(--acc, #569cd6);
      background:var(--bg, #1e1e1e); color:var(--info, #9cdcfe); font:600 13px ui-monospace, monospace;
      box-shadow:0 3px 12px #0006; cursor:pointer; touch-action:manipulation;
      -webkit-tap-highlight-color:transparent;
    }
    button:active { background:var(--glow-selected, #263a4c); color:var(--glow-strong, #fff); }
    button:focus-visible { outline:2px solid var(--info, #9cdcfe); outline-offset:3px; }
  `);
  button.addEventListener("click", event => {
    event.stopPropagation();
    if (!event.isTrusted || button.disabled) return;
    button.disabled = true;
    if (window[activationKey]() !== false) host.remove();
    else button.disabled = false;
  });
  shadow.append(button);
  document.documentElement.append(host);
}

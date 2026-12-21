const activationKey = Symbol.for("glow.safari.activate");
if (typeof window[activationKey] === "function") return;
let navigationObserved = false;

// Same-world adaptation for callbacks the upstream Gecko port exported across realms.
function publish(callback, target, options) {
  if (options) target[options.defineAs] = callback;
  return callback;
}

function startCapture() {
  hooksEnabled = true;
  if (!modules.__MDT_HOOKS__) installPageHooks();
  if (!modules.network) startNetworkCapture();
  modules.network?.setEnabled(true);
  if (!navigationObserved) observeNavigation();
}

function activate(visibility) {
  launchVisibility = visibility;
  startCapture();
  if (activating) return;
  activating = true;
  function mount() {
    try { mountPanel(); }
    finally { activating = false; }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
}

window[activationKey] = () => {
  if (panelReady) {
    startCapture();
    notify({ action: closed ? "setVisibility" : "toggle", visible: true });
  } else activate("open");
};

const savedVisibility = readSession(sessionKey, null);
if (savedVisibility === "open" || savedVisibility === "collapsed") activate(savedVisibility);

function observeNavigation() {
  navigationObserved = true;
  let lastURL = location.href;
  function reportNavigation() {
    if (!panelReady || !hooksEnabled || lastURL === location.href) return;
    lastURL = location.href;
    notify({ action: "navigate", url: lastURL });
  }
  addEventListener("popstate", reportNavigation);
  addEventListener("hashchange", reportNavigation);
  for (const method of ["pushState", "replaceState"]) {
    if (typeof history[method] !== "function") continue;
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      reportNavigation();
      return result;
    };
  }
}

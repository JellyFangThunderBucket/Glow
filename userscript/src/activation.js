const activationKey = Symbol.for("glow.safari.activate");
const navigationHooks = createMethodHooks();
let stopNavigation;
let pendingMenuAction;

function publish(callback, target, options) {
  if (options) target[options.defineAs] = callback;
  return callback;
}

function startCapture() {
  if (hooksEnabled) return;
  hooksEnabled = true;
  if (!modules.__MDT_HOOKS__) installPageHooks();
  modules.__MDT_HOOKS__?.start();
  if (!modules.network) startNetworkCapture();
  modules.network?.setEnabled(true);
  modules.vitals ||= createVitals();
  modules.vitals.start();
  stopNavigation = observeNavigation();
}

function stopCapture() {
  hooksEnabled = false;
  stopNavigation?.();
  stopNavigation = null;
  modules.vitals?.stop();
  modules.__MDT_HOOKS__?.stop();
}

function activate(visibility) {
  launchVisibility = visibility;
  startCapture();
  if (activating) return true;
  activating = true;
  function mount() {
    mountingPanel = true;
    try { mountPanel(); return true; }
    catch (error) {
      stopCapture();
      writeSession(sessionKey, null);
      pendingMenuAction = null;
      console.error("Glow could not open", error);
      return false;
    } finally { activating = false; mountingPanel = false; }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
    return true;
  }
  return mount();
}

window[activationKey] = () => {
  if (!panelReady) return activate("open");
  startCapture();
  notify({ action: closed ? "setVisibility" : "toggle", visible: true });
  return true;
};

function openGlowFromMenu(intent) {
  if (!panelReady) {
    pendingMenuAction = intent;
    return activate("open");
  }
  startCapture();
  notify({ action: "openFromMenu", intent });
}

startNetworkCapture();
modules.network.setEnabled(true);
installPageMenuShortcut();
const savedVisibility = readSession(sessionKey, null);
if (savedVisibility === "open" || savedVisibility === "collapsed") activate(savedVisibility);

function observeNavigation() {
  let lastURL = location.href;
  function reportNavigation() {
    if (!panelReady || !hooksEnabled || lastURL === location.href) return;
    lastURL = location.href;
    notify({ action: "navigate", url: lastURL });
  }
  const scope = new AbortController();
  addEventListener("popstate", reportNavigation, { signal: scope.signal });
  addEventListener("hashchange", reportNavigation, { signal: scope.signal });
  for (const method of ["pushState", "replaceState"]) {
    navigationHooks.wrap(history, method, original => function (...args) {
      const result = Reflect.apply(original, this, args);
      reportNavigation();
      return result;
    });
  }
  return () => { scope.abort(); navigationHooks.restore(); };
}

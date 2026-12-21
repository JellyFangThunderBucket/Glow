const api = globalThis.browser ?? globalThis.chrome;
const toggle = document.querySelector("#toggle");
const status = document.querySelector("#status");

toggle.addEventListener("click", async () => {
  toggle.disabled = true;
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (tab?.id == null) throw new Error("Open a website in Safari first.");
    if (tab.url && !/^https?:\/\//.test(tab.url)) throw new Error("Open an HTTP or HTTPS page in Safari first.");
    const target = { tabId: tab.id };
    const world = "MAIN";
    // The bundle is idempotent. Re-injecting is needed when access was granted
    // after document_start, and does not duplicate hooks or the panel.
    await api.scripting.executeScript({ target, world, files: ["glow.js"] });
    const [result] = await api.scripting.executeScript({
      target, world,
      func: () => {
        const activate = window[Symbol.for("glow.safari.activate")];
        if (typeof activate !== "function") return false;
        activate();
        return true;
      },
    });
    if (result?.result !== true) throw new Error("Glow could not start in this page.");
    window.close();
  } catch (error) {
    status.textContent = error.message + " Check Glow’s site access in Safari’s Extensions menu.";
    toggle.disabled = false;
  }
});

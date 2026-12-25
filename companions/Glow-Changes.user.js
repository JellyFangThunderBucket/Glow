// ==UserScript==
// @name         Glow Changes
// @namespace    Glow
// @version      1.0.0
// @description  A companion for Glow. Track DOM styling changes and preview or save local CSS overrides.
// @match        http://*/*
// @match        https://*/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const installed = Symbol.for("glow.companion.changes");
  if (window.top !== window || window[installed]) return;
  Object.defineProperty(window, installed, { value: true });

  const storageKey = "glow:companion:changes:v1";
  const maxCss = 48 * 1024;
  const maxRoutes = 12;
  const maxChanges = 100;
  const maxValue = 1200;
  const toolElements = "mobidevtools-host,mobidevtools-plugin-layer,glow-launch-button,glow-context-menu,glow-page-spacer";
  const drafts = new Map();
  let route = location.pathname;
  let applied = null;
  let restoreIssue = "";
  let interval = 0;
  let updateRouteView = null;
  let panelVisible = () => false;
  let suspendView = null;

  function readSaved() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (!Array.isArray(data)) return [];
      return data.slice(0, maxRoutes).filter(item => typeof item?.path === "string" &&
        typeof item.css === "string" && item.css.length <= maxCss && typeof item.auto === "boolean");
    } catch { return []; }
  }

  function persist(path, value) {
    const other = readSaved().filter(item => item.path !== path);
    const next = value ? [{ path, ...value }, ...other].slice(0, maxRoutes) : other;
    if (next.length) localStorage.setItem(storageKey, JSON.stringify(next));
    else localStorage.removeItem(storageKey);
  }

  function savedFor(path) {
    return readSaved().find(item => item.path === path);
  }

  function draftFor(path) {
    const saved = savedFor(path);
    return drafts.get(path) || { css: saved?.css || "", auto: saved?.auto || false };
  }

  function rememberDraft(path, draft) {
    drafts.delete(path);
    drafts.set(path, draft);
    if (drafts.size > maxRoutes) drafts.delete(drafts.keys().next().value);
  }

  function compile(css) {
    if (!css.trim()) throw new Error("Enter some CSS first.");
    if (css.length > maxCss) throw new Error("This editor supports up to 49,152 characters of CSS.");
    if (typeof CSSStyleSheet !== "function" || !("adoptedStyleSheets" in document) ||
        typeof CSSStyleSheet.prototype.replaceSync !== "function") {
      throw new Error("This browser does not expose constructable stylesheets.");
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    if (!sheet.cssRules.length) throw new Error("The browser found no supported CSS rules.");
    return sheet;
  }

  function removePreview() {
    if (!applied) return;
    const sheet = applied.sheet;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== sheet);
    applied = null;
  }

  function useSheet(sheet, css, path, mode) {
    const previous = applied?.sheet;
    const sheets = [...document.adoptedStyleSheets];
    const index = previous ? sheets.indexOf(previous) : -1;
    if (index >= 0) sheets[index] = sheet;
    else sheets.push(sheet);
    document.adoptedStyleSheets = sheets;
    applied = { sheet, css, path, mode };
  }

  function restoreSaved(path) {
    restoreIssue = "";
    const saved = savedFor(path);
    if (!saved?.auto) return;
    try { useSheet(compile(saved.css), saved.css, path, "saved"); }
    catch (error) { restoreIssue = "Saved override unavailable. " + error.message; }
  }

  function scheduleRoutes() {
    const needed = Boolean(applied || panelVisible() || readSaved().some(item => item.auto));
    if (needed && !interval) interval = setInterval(syncRoute, 400);
    if (!needed && interval) { clearInterval(interval); interval = 0; }
  }

  function syncRoute() {
    const next = location.pathname;
    if (route === next) return;
    removePreview();
    route = next;
    restoreSaved(route);
    updateRouteView?.();
    scheduleRoutes();
  }

  restoreSaved(route);
  scheduleRoutes();
  window.navigation?.addEventListener("currententrychange", syncRoute);
  window.addEventListener("popstate", syncRoute);
  window.addEventListener("pagehide", () => {
    clearInterval(interval);
    interval = 0;
    suspendView?.();
  });
  window.addEventListener("pageshow", () => { syncRoute(); scheduleRoutes(); });
  window.addEventListener("focus", syncRoute);

  function selectorFor(node) {
    if (!(node instanceof Element) || !node.isConnected || node.getRootNode() !== document) return "";
    const parts = [];
    for (let current = node; current && parts.length < 16; current = current.parentElement) {
      if (current.id && current.id.length < 160) {
        const candidate = "#" + CSS.escape(current.id);
        if (document.querySelectorAll(candidate).length === 1) {
          parts.unshift(candidate);
          return parts.join(" > ");
        }
      }
      const tag = CSS.escape(current.localName);
      if (!current.parentElement) {
        parts.unshift(tag);
        return parts.join(" > ");
      }
      let index = 1, scanned = 0;
      for (let sibling = current.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (++scanned > 2000) return "";
        if (sibling.localName === current.localName) index++;
      }
      parts.unshift(tag + ":nth-of-type(" + index + ")");
    }
    return "";
  }

  function trimValue(value) {
    if (value == null || value.length <= maxValue) return { value, cut: false };
    return { value: value.slice(0, maxValue), cut: true };
  }

  function createJournal(update) {
    let observer = null;
    let changes = [];
    let skipped = 0;
    const ignored = node => node.closest(toolElements) != null;

    function add(records) {
      const last = new WeakMap();
      const batch = [];
      const selectors = new WeakMap();
      const first = Math.max(0, records.length - maxChanges);
      skipped += first;
      const at = Date.now();
      // A MutationRecord only exposes the old value. Walking backward recovers
      // each intermediate new value from the following record for that field.
      for (let i = records.length - 1; i >= first; i--) {
        const { target, attributeName: attribute, oldValue } = records[i];
        if (ignored(target)) continue;
        if (!last.has(target)) last.set(target, new Map());
        const next = last.get(target);
        const after = next.has(attribute) ? next.get(attribute) : target.getAttribute(attribute);
        next.set(attribute, oldValue);
        if (oldValue === after) continue;
        if (!selectors.has(target)) {
          const selector = selectorFor(target);
          selectors.set(target, selector && document.querySelector(selector) === target ? selector : "");
        }
        const selector = selectors.get(target);
        batch.push({ attribute, selector, tag: target.localName, at, before: trimValue(oldValue), after: trimValue(after) });
      }
      if (!batch.length && first === 0) return;
      changes.push(...batch.reverse());
      if (changes.length > maxChanges) {
        skipped += changes.length - maxChanges;
        changes = changes.slice(-maxChanges);
      }
      update();
    }

    return {
      get recording() { return observer != null; },
      get changes() { return changes; },
      get skipped() { return skipped; },
      start() {
        if (observer || !document.documentElement) return;
        observer = new MutationObserver(add);
        observer.observe(document.documentElement, {
          subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class", "style"],
        });
        update();
      },
      stop() {
        if (!observer) return;
        add(observer.takeRecords());
        observer.disconnect();
        observer = null;
        update();
      },
      clear() { observer?.takeRecords(); changes = []; skipped = 0; update(); },
    };
  }

  function node(tag, text) {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    return element;
  }

  function button(text, fn) {
    const element = node("button", text);
    element.type = "button";
    element.addEventListener("click", fn);
    return element;
  }

  const uiCss = `
    :host{display:block;height:100%;color:inherit;color-scheme:inherit;font:13px system-ui,sans-serif}
    *{box-sizing:border-box}
    main{height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden}
    nav,.actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    nav{padding:6px 9px;border-bottom:1px solid color-mix(in srgb,currentColor 22%,transparent)}
    button{font:inherit;color:inherit;background:color-mix(in srgb,currentColor 6%,transparent);
      border:1px solid color-mix(in srgb,currentColor 26%,transparent);border-radius:4px;min-height:34px;padding:4px 9px;cursor:pointer}
    button[aria-pressed="true"]{border-color:#569cd6;box-shadow:inset 0 -2px #569cd6}
    button:disabled{opacity:.47;cursor:default}
    :focus-visible{outline:2px solid #569cd6;outline-offset:1px}
    section{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:9px}
    [hidden]{display:none!important}
    p{margin:0 0 8px;line-height:1.4}
    code,textarea,pre{font-family:ui-monospace,monospace}
    textarea{display:block;width:100%;height:clamp(72px,27vh,300px);resize:vertical;margin:6px 0;color:inherit;
      background:color-mix(in srgb,currentColor 4%,transparent);border:1px solid color-mix(in srgb,currentColor 24%,transparent);
      border-radius:4px;padding:8px;font-size:16px;line-height:1.45;tab-size:2}
    label{display:block;margin:8px 0}
    .status{min-height:1.4em;margin-top:7px;overflow-wrap:anywhere}
    .entry{padding:7px 0;border-bottom:1px solid color-mix(in srgb,currentColor 20%,transparent)}
    summary{cursor:pointer;padding:4px;overflow-wrap:anywhere}
    pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 8px}
    dl{margin:7px 0}
    dd{margin:0 0 5px}
  `;

  function render(container) {
    if (container.shadowRoot) return;
    const root = container.attachShadow({ mode: "open" });
    // Glow itself uses adopted sheets, so the companion can share the same CSP behavior.
    const uiSheet = new CSSStyleSheet();
    uiSheet.replaceSync(uiCss);
    root.adoptedStyleSheets = [uiSheet];
    const layer = container.parentElement;
    panelVisible = () => container.isConnected && layer.style.display !== "none";
    new MutationObserver(() => {
      scheduleRoutes();
      if (panelVisible()) queueJournal();
    }).observe(layer, { attributes: true, attributeFilter: ["style"], childList: true });
    for (const type of ["click", "input", "change", "keydown", "keyup", "pointerdown", "pointerup", "submit"]) {
      container.addEventListener(type, event => event.stopPropagation());
    }

    const main = node("main");
    const nav = node("nav");
    nav.setAttribute("aria-label", "Glow Changes");
    const styles = node("section");
    styles.setAttribute("aria-label", "Local CSS overrides");
    const activity = node("section");
    activity.setAttribute("aria-label", "Style and class changes");
    let recordsVisible = false;
    let journalRender = 0;
    const stylesTab = button("CSS Overrides", () => select(false));
    const changesTab = button("Change Log", () => select(true));
    nav.append(stylesTab, changesTab);
    main.append(nav, styles, activity);
    root.append(main);

    const pathLabel = node("code");
    const locationLine = node("p", "Current path ");
    locationLine.append(pathLabel);
    const editor = node("textarea");
    editor.setAttribute("aria-label", "CSS override editor");
    editor.placeholder = "Write CSS overrides here";
    editor.spellcheck = false;
    editor.autocapitalize = "off";
    editor.maxLength = maxCss;
    const keep = node("input");
    keep.type = "checkbox";
    const keepLabel = node("label");
    keepLabel.append(keep, " Apply saved CSS on future visits to this path");
    const status = node("p");
    status.className = "status";
    status.setAttribute("role", "status");
    const controls = node("div");
    controls.className = "actions";

    function say(message) { status.textContent = message; }
    function currentDraft() { return { css: editor.value, auto: keep.checked }; }
    let hasSaved = false;
    function edited() { rememberDraft(route, currentDraft()); refreshControls(); }
    function refreshControls() {
      const nonempty = Boolean(editor.value.trim());
      apply.disabled = !nonempty;
      copy.disabled = !nonempty;
      download.disabled = !nonempty;
      undo.disabled = !applied;
      save.disabled = !nonempty;
      erase.disabled = !hasSaved;
    }

    const apply = button("Apply preview", () => {
      syncRoute();
      try {
        const { css } = currentDraft();
        useSheet(compile(css), css, route, "preview");
        say("Preview applied. The browser may ignore unsupported CSS.");
        scheduleRoutes();
      } catch (error) { say(error.message); }
      refreshControls();
    });
    const undo = button("Remove applied CSS", () => {
      syncRoute();
      try {
        removePreview();
        say("Applied CSS removed for this visit. Saved preferences still apply on reload.");
      } catch (error) { say(error.message); }
      refreshControls();
    });
    const save = button("Save CSS", () => {
      syncRoute();
      const draft = currentDraft();
      try {
        if (draft.auto) compile(draft.css);
        persist(route, draft);
        hasSaved = true;
        rememberDraft(route, draft);
        say(draft.auto ? "Saved. This CSS will apply on future visits to this path." : "Draft saved. Apply preview to use it.");
        scheduleRoutes();
      } catch (error) { say("Could not save. " + error.message); }
      refreshControls();
    });
    const erase = button("Delete saved CSS", () => {
      syncRoute();
      try {
        persist(route, null);
        hasSaved = false;
        if (applied?.mode === "saved") removePreview();
        keep.checked = false;
        rememberDraft(route, currentDraft());
        say("Saved copy deleted. The editor still holds your draft.");
        scheduleRoutes();
      } catch (error) { say("Could not delete the saved copy. " + error.message); }
      refreshControls();
    });
    async function copyText(value, button, destination) {
      try {
        await navigator.clipboard.writeText(value);
        destination.textContent = "Copied.";
      } catch {
        const target = node("textarea");
        target.readOnly = true;
        target.value = value;
        button.after(target);
        target.select();
        destination.textContent = "Clipboard unavailable. Copy the selected text.";
        target.addEventListener("blur", () => target.remove(), { once: true });
      }
    }
    const copy = button("Copy CSS", () => void copyText(editor.value, copy, status));
    const download = button("Download CSS", () => {
      const link = node("a");
      const url = URL.createObjectURL(new Blob([editor.value], { type: "text/css" }));
      link.href = url;
      link.download = "glow-overrides.css";
      root.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });

    controls.append(apply, undo, save, erase, copy, download);
    styles.append(locationLine, editor, keepLabel, controls, status);
    editor.addEventListener("input", edited);
    keep.addEventListener("change", edited);

    const recordingStatus = node("p");
    recordingStatus.className = "status";
    recordingStatus.setAttribute("role", "status");
    const copyStatus = node("p");
    const items = node("div");
    const logControls = node("div");
    logControls.className = "actions";
    const pause = button("Start recording", () => {
      if (journal.recording) journal.stop();
      else journal.start();
    });
    const clear = button("Clear changes", () => journal.clear());
    const refresh = button("Show latest", () => paintJournal(true));
    logControls.append(pause, clear, refresh);
    activity.append(node("p", "Record page changes to inline styles and classes. Edits can come from Glow or from the site."),
      logControls, recordingStatus, copyStatus, items);
    const journal = createJournal(queueJournal);

    function queueJournal() {
      if (!recordsVisible || !panelVisible() || journalRender) return;
      journalRender = setTimeout(() => {
        journalRender = 0;
        if (recordsVisible && panelVisible()) paintJournal(false);
      }, 120);
    }

    function paintJournal(force) {
      pause.textContent = journal.recording ? "Pause recording" : "Start recording";
      pause.setAttribute("aria-pressed", String(journal.recording));
      clear.disabled = !journal.changes.length;
      recordingStatus.textContent = (journal.recording ? "Recording this document. " : "Recording paused. ") +
        journal.changes.length + " retained" + (journal.skipped ? " · " + journal.skipped + " older records omitted" : "");
      if (items.querySelector("details[open]") && !force && journal.changes.length) {
        recordingStatus.textContent += " · Show latest to refresh the list.";
        return;
      }
      const fragment = document.createDocumentFragment();
      for (const change of journal.changes.slice().reverse()) {
        const entry = node("details");
        entry.className = "entry";
        const time = new Date(change.at).toLocaleTimeString();
        entry.append(node("summary", time + " · " + change.attribute + " · " + (change.selector || change.tag)));
        const values = node("dl");
        for (const [label, field] of [["Before", change.before], ["After", change.after]]) {
          const value = (field.value ?? "(attribute absent)") + (field.cut ? " … (truncated)" : "");
          const detail = node("dd");
          detail.append(node("pre", value === "" ? "(empty attribute)" : value));
          values.append(node("dt", label), detail);
        }
        entry.append(values);
        if (change.selector) {
          const selector = button("Copy selector", () => void copyText(change.selector, selector, copyStatus));
          entry.append(selector);
          if (change.attribute === "style" && change.after.value && !change.after.cut) {
            // Reserialize declarations to normalize the browser's parsed style.
            const sample = node("div");
            sample.style.cssText = change.after.value;
            if (sample.style.length) {
              const rule = change.selector + " { " + sample.style.cssText + " }";
              const add = button("Add to CSS editor", () => {
                const css = [editor.value.trimEnd(), rule].filter(Boolean).join("\n\n");
                if (css.length > maxCss) { copyStatus.textContent = "The CSS editor is full."; return; }
                editor.value = css;
                edited();
                select(false);
                say("Rule added to the editor. Apply or save it when ready.");
              });
              entry.append(add);
            }
          }
        }
        fragment.append(entry);
      }
      items.replaceChildren(fragment);
    }

    function select(log) {
      recordsVisible = log;
      styles.hidden = log;
      activity.hidden = !log;
      stylesTab.setAttribute("aria-pressed", String(!log));
      changesTab.setAttribute("aria-pressed", String(log));
      if (log) paintJournal(true);
    }

    updateRouteView = () => {
      hasSaved = Boolean(savedFor(route));
      const draft = draftFor(route);
      pathLabel.textContent = route;
      editor.value = draft.css;
      keep.checked = draft.auto;
      say(restoreIssue || (applied?.path === route ? "Saved CSS applied for this visit." : ""));
      refreshControls();
    };
    suspendView = () => journal.stop();

    // Keep recording across Glow tabs so edits made in Elements are visible.
    // Stop when Safari hides or navigates away from the document.
    document.addEventListener("visibilitychange", () => { if (document.hidden) journal.stop(); });
    updateRouteView();
    select(false);
    scheduleRoutes();
  }

  const definition = { id: "glow-changes", title: "Changes", render };
  if (typeof window.MobiDevTools?.registerPanel === "function") {
    try { window.MobiDevTools.registerPanel(definition); }
    catch (error) { console.warn("Glow Changes could not register its panel.", error.message); }
  } else {
    const queue = Array.isArray(window.__MOBIDEVTOOLS_PLUGINS__) ? window.__MOBIDEVTOOLS_PLUGINS__ : [];
    queue.push(definition);
    window.__MOBIDEVTOOLS_PLUGINS__ = queue;
  }
})();

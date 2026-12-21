/**
 * MobiDevTools v4 — Object inspector
 *
 * Chrome-style rendering of JavaScript values coming from the inspected page:
 * inline previews (`{a: 1, b: {…}}`, `(3) [1, 2, 3]`, `Map(2) {…}`), lazily
 * expandable property trees, getters evaluated on demand `(...)`, DOM nodes that
 * highlight on hover and open in the Elements panel on click, console format
 * specifiers (%s %d %i %f %o %O %c) and console.table rendering.
 *
 * Values are usually "waived" page objects (XPCNativeWrapper.unwrap), so page-
 * defined properties are visible. Every access is wrapped in try/catch: page
 * objects can be proxies, revoked, or have throwing getters.
 *
 * Public API — modules.MDT_INSPECTOR:
 *   configure({ onNodeClick(node), onNodeHover(node|null), onStoreGlobal(value), onCopy(text) })
 *   render(value, opts)      → HTMLElement   opts: { top, expanded, name }
 *   summary(value, depth)    → string        plain-text preview (search, export, dedupe)
 *   formatArgs(args)         → HTMLElement[] honours %s %d %i %f %o %O %c
 *   table(data, columns)     → HTMLElement   console.table()
 *   typeOf(value)            → string        "array" | "node" | "error" | …
 *
 * DOM is built with createElement/textContent only — never innerHTML.
 */
"use strict";

(function () {
  if (modules.MDT_INSPECTOR) return;

  const CFG = { onNodeClick: null, onNodeHover: null, onStoreGlobal: null, onCopy: null };
  const MAX_PROPS = 200;          // per expansion page
  const ARRAY_CHUNK = 100;        // Chrome groups big arrays in [0 … 99]
  const PREVIEW_PROPS = 5;
  const PREVIEW_STR = 100;

  /* ── tiny DOM helpers ─────────────────────────────────────────── */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = String(text);
    return e;
  }
  const S = (cls, text) => el("span", cls, text);

  /* ── safe reflection ──────────────────────────────────────────── */
  function safe(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function xray(v) { try { return (v); } catch (e) { return v; } }
  function waive(v) { try { return (v); } catch (e) { return v; } }
  function tagOf(v) { return safe(() => Object.prototype.toString.call(v).slice(8, -1), "Object"); }
  function ctorName(v) {
    return safe(() => {
      const p = Object.getPrototypeOf(v);
      if (!p) return "";
      const c = Object.getOwnPropertyDescriptor(p, "constructor");
      const n = c && c.value && c.value.name;
      return typeof n === "string" ? n : "";
    }, "");
  }
  function isNode(v) { return safe(() => typeof v.nodeType === "number" && typeof v.nodeName === "string" && "ownerDocument" in v, false); }
  function isWindow(v) { return safe(() => v != null && v.window === v && "document" in v, false); }

  function typeOf(v) {
    if (v === null) return "null";
    const t = typeof v;
    if (t !== "object" && t !== "function") return t;
    if (t === "function") return safe(() => /^class[\s{]/.test(Function.prototype.toString.call(v)), false) ? "class" : "function";
    if (isWindow(v)) return "window";
    if (isNode(v)) return "node";
    const tag = tagOf(v);
    switch (tag) {
      case "Array": return "array";
      case "Error": return "error";
      case "Date": return "date";
      case "RegExp": return "regexp";
      case "Map": return "map";
      case "Set": return "set";
      case "WeakMap": return "weakmap";
      case "WeakSet": return "weakset";
      case "Promise": return "promise";
      case "ArrayBuffer": return "arraybuffer";
      case "NodeList": case "HTMLCollection": return "nodelist";
    }
    if (/^(Int|Uint|Float|BigInt|BigUint)\d+(Clamped)?Array$/.test(tag)) return "typedarray";
    if (safe(() => v instanceof Error, false) || /Error$/.test(ctorName(v)) && safe(() => typeof v.stack === "string", false)) return "error";
    return "object";
  }

  function fnSignature(f) {
    const src = safe(() => Function.prototype.toString.call(f), "function ()");
    const name = safe(() => f.name, "") || "anonymous";
    if (/\[native code\]/.test(src)) return { kw: "ƒ ", text: name + "()" };
    if (/^class[\s{]/.test(src)) return { kw: "class ", text: name };
    const m = /^(?:async\s+)?(?:function\s*\*?\s*[\w$]*\s*)?\(([^)]*)\)/.exec(src) || /^(?:async\s+)?([\w$]+)\s*=>/.exec(src);
    const isAsync = /^async\b/.test(src);
    return { kw: (isAsync ? "async ƒ " : "ƒ "), text: name + "(" + (m ? m[1].replace(/\s+/g, " ").trim() : "") + ")" };
  }

  function nodeLabel(n) {
    return safe(() => {
      const x = xray(n);
      if (x.nodeType === 1) {
        let s = x.localName || x.nodeName.toLowerCase();
        if (x.id) s += "#" + x.id;
        const c = typeof x.className === "string" ? x.className.trim() : (x.getAttribute && x.getAttribute("class")) || "";
        if (c) s += "." + c.split(/\s+/).slice(0, 3).join(".");
        return s;
      }
      if (x.nodeType === 3) return "#text \"" + trunc(x.data.trim(), 40) + "\"";
      if (x.nodeType === 8) return "<!--" + trunc(x.data, 40) + "-->";
      if (x.nodeType === 9) return "#document";
      if (x.nodeType === 11) return "#document-fragment";
      return x.nodeName;
    }, "Node");
  }

  function trunc(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function quote(s) { return "\"" + String(s).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\n") + "\""; }
  function isIndex(k) { return /^(0|[1-9]\d*)$/.test(k); }
  function keyLabel(k) { return typeof k === "symbol" ? safe(() => k.toString(), "Symbol()") : (/^[A-Za-z_$][\w$]*$/.test(k) || isIndex(k) ? k : quote(k)); }

  /* ── plain-text summary (search / dedupe / export) ─────────────── */
  function summary(v, depth) {
    depth = depth || 0;
    const t = typeOf(v);
    switch (t) {
      case "undefined": return "undefined";
      case "null": return "null";
      case "string": return depth ? quote(trunc(v, PREVIEW_STR)) : v;
      case "number": case "boolean": return String(v);
      case "bigint": return String(v) + "n";
      case "symbol": return safe(() => v.toString(), "Symbol()");
      case "function": case "class": { const s = fnSignature(v); return s.kw + s.text; }
      case "node": return "<" + nodeLabel(v) + ">";
      case "window": return "Window";
      case "error": return safe(() => v.stack ? (String(v.name || "Error") + ": " + v.message + "\n" + v.stack) : String(v), "Error");
      case "date": return safe(() => Date.prototype.toISOString.call(v), "Invalid Date");
      case "regexp": return safe(() => RegExp.prototype.toString.call(v), "/(?:)/");
      case "array": case "typedarray": case "nodelist": {
        const len = safe(() => v.length, 0);
        if (depth > 1) return (t === "array" ? "" : ctorName(v)) + "Array(" + len + ")";
        const items = [];
        for (let i = 0; i < Math.min(len, 10); i++) items.push(summary(safe(() => v[i]), depth + 1));
        return (len > 1 || t !== "array" ? "(" + len + ") " : "") + "[" + items.join(", ") + (len > 10 ? ", …" : "") + "]";
      }
      case "map": case "set": return ctorName(v) + "(" + safe(() => v.size, 0) + ")";
      default: {
        if (depth > 1) return "{…}";
        const keys = safe(() => Object.keys(v), []).slice(0, PREVIEW_PROPS);
        const name = ctorName(v);
        const body = keys.map((k) => keyLabel(k) + ": " + summary(safe(() => v[k]), depth + 1)).join(", ");
        return (name && name !== "Object" ? name + " " : "") + "{" + body + (safe(() => Object.keys(v).length, 0) > PREVIEW_PROPS ? ", …" : "") + "}";
      }
    }
  }

  /* ── inline (collapsed) preview, coloured ──────────────────────── */
  function primitive(v, top) {
    const t = typeOf(v);
    switch (t) {
      case "undefined": return S("mdt-i-undef", "undefined");
      case "null": return S("mdt-i-null", "null");
      case "string": return top ? S("mdt-i-strtop", v) : S("mdt-i-str", quote(trunc(v, 2000)));
      case "number": return S("mdt-i-num", String(v));
      case "bigint": return S("mdt-i-num", String(v) + "n");
      case "boolean": return S("mdt-i-bool", String(v));
      case "symbol": return S("mdt-i-sym", safe(() => v.toString(), "Symbol()"));
    }
    return null;
  }

  function previewInto(box, v, depth) {
    const p = primitive(v, false);
    if (p) { if (depth > 0 && typeof v === "string") p.textContent = quote(trunc(v, PREVIEW_STR)); box.appendChild(p); return; }
    const t = typeOf(v);
    if (t === "function" || t === "class") {
      const s = fnSignature(v);
      if (depth > 0) { box.appendChild(S("mdt-i-fn", "ƒ")); return; }
      box.appendChild(S("mdt-i-fnkw", s.kw)); box.appendChild(S("mdt-i-fn", s.text)); return;
    }
    if (t === "node") { box.appendChild(nodeChip(v)); return; }
    if (t === "window") { box.appendChild(S("mdt-i-cls", "Window")); return; }
    if (t === "error") {
      const name = safe(() => String(v.name || "Error"), "Error"), m = safe(() => String(v.message), "");
      box.appendChild(S("mdt-i-err", depth ? name : name + (m ? ": " + m : ""))); return;
    }
    if (t === "date") { box.appendChild(S("mdt-i-date", safe(() => Date.prototype.toString.call(v), "Invalid Date"))); return; }
    if (t === "regexp") { box.appendChild(S("mdt-i-re", safe(() => RegExp.prototype.toString.call(v), "/(?:)/"))); return; }
    if (t === "promise") { box.appendChild(S("mdt-i-cls", "Promise")); if (!depth) box.appendChild(S("mdt-i-dim", " {…}")); return; }
    if (t === "array" || t === "typedarray" || t === "nodelist") {
      const len = safe(() => v.length, 0);
      const name = t === "array" ? "Array" : ctorName(v) || tagOf(v);
      if (depth > 0) { box.appendChild(S("mdt-i-cls", name + "(" + len + ")")); return; }
      if (t !== "array") box.appendChild(S("mdt-i-cls", name + " "));
      if (len > 1 || t !== "array") box.appendChild(S("mdt-i-dim", "(" + len + ") "));
      box.appendChild(S("mdt-i-punc", "["));
      const n = Math.min(len, 20);
      for (let i = 0; i < n; i++) {
        if (i) box.appendChild(S("mdt-i-punc", ", "));
        previewInto(box, safe(() => v[i]), depth + 1);
      }
      if (len > n) box.appendChild(S("mdt-i-punc", ", …"));
      box.appendChild(S("mdt-i-punc", "]"));
      return;
    }
    if (t === "map" || t === "set") {
      const name = ctorName(v) || tagOf(v), size = safe(() => v.size, 0);
      box.appendChild(S("mdt-i-cls", name + "(" + size + ")"));
      if (depth > 0) return;
      box.appendChild(S("mdt-i-punc", " {"));
      let i = 0;
      iterate(v, t === "map" ? "entries" : "values", (item) => {
        if (i >= PREVIEW_PROPS) return false;
        if (i) box.appendChild(S("mdt-i-punc", ", "));
        if (t === "map") { previewInto(box, item[0], 1); box.appendChild(S("mdt-i-punc", " => ")); previewInto(box, item[1], 1); }
        else previewInto(box, item, 1);
        i++; return true;
      });
      if (size > PREVIEW_PROPS) box.appendChild(S("mdt-i-punc", ", …"));
      box.appendChild(S("mdt-i-punc", "}"));
      return;
    }
    // generic object
    const name = ctorName(v);
    if (depth > 0) { box.appendChild(S("mdt-i-cls", name && name !== "Object" ? name : "{…}")); return; }
    if (name && name !== "Object") box.appendChild(S("mdt-i-cls", name + " "));
    box.appendChild(S("mdt-i-punc", "{"));
    const keys = safe(() => Object.keys(v), []);
    keys.slice(0, PREVIEW_PROPS).forEach((k, i) => {
      if (i) box.appendChild(S("mdt-i-punc", ", "));
      box.appendChild(S("mdt-i-key", keyLabel(k)));
      box.appendChild(S("mdt-i-punc", ": "));
      const d = safe(() => Object.getOwnPropertyDescriptor(v, k));
      if (d && d.get && !("value" in d)) box.appendChild(S("mdt-i-dim", "(...)"));
      else previewInto(box, safe(() => v[k]), depth + 1);
    });
    if (keys.length > PREVIEW_PROPS) box.appendChild(S("mdt-i-punc", ", …"));
    box.appendChild(S("mdt-i-punc", "}"));
  }

  function iterate(v, method, fn) {
    try {
      const it = v[method]();
      for (let n = 0; n < 5000; n++) {
        const r = it.next();
        if (r.done) break;
        if (fn(r.value) === false) break;
      }
    } catch (e) {}
  }

  /* ── DOM node chip ─────────────────────────────────────────────── */
  function nodeChip(n) {
    const chip = S("mdt-i-node");
    const x = xray(n);
    const nt = safe(() => x.nodeType, 0);
    if (nt === 1) {
      chip.appendChild(S("mdt-i-tag", "<" + safe(() => x.localName, "el")));
      const id = safe(() => x.id, "");
      if (id) { chip.appendChild(S("mdt-i-attr", " id")); chip.appendChild(S("mdt-i-punc", "=")); chip.appendChild(S("mdt-i-aval", quote(id))); }
      const cls = safe(() => x.getAttribute("class"), "");
      if (cls) { chip.appendChild(S("mdt-i-attr", " class")); chip.appendChild(S("mdt-i-punc", "=")); chip.appendChild(S("mdt-i-aval", quote(trunc(cls, 60)))); }
      chip.appendChild(S("mdt-i-tag", ">"));
    } else chip.appendChild(S("mdt-i-tag", nodeLabel(n)));
    chip.title = "Click: reveal in Elements";
    chip.addEventListener("mouseenter", () => CFG.onNodeHover && CFG.onNodeHover(x));
    chip.addEventListener("mouseleave", () => CFG.onNodeHover && CFG.onNodeHover(null));
    chip.addEventListener("click", (e) => { e.stopPropagation(); if (CFG.onNodeHover) CFG.onNodeHover(null); if (CFG.onNodeClick) CFG.onNodeClick(x); });
    return chip;
  }

  /* ── expandable tree ───────────────────────────────────────────── */
  function isExpandable(v) {
    const t = typeOf(v);
    return t !== "undefined" && t !== "null" && t !== "string" && t !== "number" && t !== "boolean" && t !== "bigint" && t !== "symbol";
  }

  /**
   * render(value, opts) → element
   *   opts.top      top-level console argument (strings unquoted)
   *   opts.expanded start expanded (console.dir)
   *   opts.name     property name (used for nested rows)
   */
  function render(v, opts) {
    opts = opts || {};
    const p = primitive(v, !!opts.top);
    if (p && opts.name === undefined) return p;
    const t = typeOf(v);
    if (t === "node" && opts.name === undefined && !opts.expanded) return nodeChip(v);

    const wrap = el("div", "mdt-i-tree");
    const head = el("div", "mdt-i-head");
    const arrow = S("mdt-i-arrow", isExpandable(v) ? "▶" : "");
    head.appendChild(arrow);
    if (opts.name !== undefined) {
      head.appendChild(S(opts.dimName ? "mdt-i-key dim" : "mdt-i-key", opts.name));
      head.appendChild(S("mdt-i-punc", ": "));
    }
    const prev = S("mdt-i-prev");
    if (p) prev.appendChild(primitive(v, false)); else previewInto(prev, v, 0);
    head.appendChild(prev);
    wrap.appendChild(head);
    if (!isExpandable(v)) { arrow.classList.add("leaf"); return wrap; }

    const kids = el("div", "mdt-i-kids");
    let built = false;
    function toggle(force) {
      const open = force !== undefined ? force : !wrap.classList.contains("open");
      wrap.classList.toggle("open", open);
      if (open && !built) { built = true; buildChildren(kids, v); }
    }
    head.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    head.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); valueMenu(v, e.clientX, e.clientY); });
    longPress(head, (x, y) => valueMenu(v, x, y));
    wrap.appendChild(kids);
    if (opts.expanded) toggle(true);
    return wrap;
  }

  function propRow(container, name, getValue, dim) {
    let v, threw = null;
    try { v = getValue(); } catch (e) { threw = e; }
    if (threw) {
      const r = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head");
      h.appendChild(S("mdt-i-arrow leaf", ""));
      h.appendChild(S("mdt-i-key" + (dim ? " dim" : ""), name)); h.appendChild(S("mdt-i-punc", ": "));
      h.appendChild(S("mdt-i-err", "[Exception: " + safe(() => String(threw.message || threw), "error") + "]"));
      r.appendChild(h); container.appendChild(r); return;
    }
    container.appendChild(render(v, { name, dimName: dim }));
  }

  function getterRow(container, name, obj, getter, dim) {
    const r = el("div", "mdt-i-tree");
    const h = el("div", "mdt-i-head");
    h.appendChild(S("mdt-i-arrow leaf", ""));
    h.appendChild(S("mdt-i-key" + (dim ? " dim" : ""), name)); h.appendChild(S("mdt-i-punc", ": "));
    const btn = S("mdt-i-getter", "(...)");
    btn.title = "Invoke property getter";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const holder = el("div");
      propRow(holder, name, () => getter.call(obj), dim);
      r.replaceWith(holder.firstChild);
    });
    h.appendChild(btn);
    r.appendChild(h); container.appendChild(r);
  }

  function moreButton(container, label, onClick) {
    const b = el("div", "mdt-i-more", label);
    b.addEventListener("click", (e) => { e.stopPropagation(); b.remove(); onClick(); });
    container.appendChild(b);
  }

  function ownKeys(v) {
    let names = safe(() => Object.getOwnPropertyNames(v), []);
    const syms = safe(() => Object.getOwnPropertySymbols(v), []);
    return names.concat(syms);
  }

  function buildChildren(container, v) {
    const t = typeOf(v);
    if (t === "error") {
      const stack = safe(() => String(v.stack || ""), "");
      if (stack) container.appendChild(el("pre", "mdt-i-stack", stack));
    }
    if (t === "node" && safe(() => xray(v).nodeType === 1, false)) {
      // Elements: show children nodes first (like Chrome's console.log(el) tree)
      const x = xray(v);
      const ch = safe(() => Array.from(x.childNodes).filter((c) => c.nodeType === 1 || (c.nodeType === 3 && c.data.trim())), []);
      ch.slice(0, MAX_PROPS).forEach((c) => container.appendChild(render(waive(c), { expanded: false, name: undefined })));
    }
    if (t === "map" || t === "set") {
      const entries = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head"); h.appendChild(S("mdt-i-arrow", "▶")); h.appendChild(S("mdt-i-key dim", "[[Entries]]"));
      entries.appendChild(h);
      const k = el("div", "mdt-i-kids"); entries.appendChild(k);
      let built = false;
      h.addEventListener("click", (e) => {
        e.stopPropagation(); entries.classList.toggle("open");
        if (built) return; built = true;
        let i = 0;
        iterate(v, t === "map" ? "entries" : "values", (item) => {
          if (i >= MAX_PROPS) { k.appendChild(el("div", "mdt-i-more", "…")); return false; }
          if (t === "map") {
            const row = el("div", "mdt-i-tree");
            const rh = el("div", "mdt-i-head"); rh.appendChild(S("mdt-i-arrow leaf", ""));
            rh.appendChild(S("mdt-i-key", String(i))); rh.appendChild(S("mdt-i-punc", ": "));
            previewInto(rh, item[0], 1); rh.appendChild(S("mdt-i-punc", " → ")); rh.appendChild(render(item[1], {}));
            row.appendChild(rh); k.appendChild(row);
          } else k.appendChild(render(item, { name: String(i) }));
          i++; return true;
        });
      });
      container.appendChild(entries);
    }

    const keys = ownKeys(v);
    if (t === "array" || t === "typedarray" || t === "nodelist") {
      const len = safe(() => v.length, 0);
      const idx = keys.filter((k) => typeof k === "string" && isIndex(k));
      const rest = keys.filter((k) => !(typeof k === "string" && isIndex(k)));
      if (len > ARRAY_CHUNK) {
        for (let s = 0; s < len; s += ARRAY_CHUNK) {
          const e = Math.min(len, s + ARRAY_CHUNK) - 1;
          const grp = el("div", "mdt-i-tree");
          const gh = el("div", "mdt-i-head"); gh.appendChild(S("mdt-i-arrow", "▶")); gh.appendChild(S("mdt-i-key dim", "[" + s + " … " + e + "]"));
          grp.appendChild(gh);
          const gk = el("div", "mdt-i-kids"); grp.appendChild(gk);
          let b = false;
          gh.addEventListener("click", (ev) => {
            ev.stopPropagation(); grp.classList.toggle("open");
            if (b) return; b = true;
            for (let i = s; i <= e; i++) propRow(gk, String(i), () => v[i]);
          });
          container.appendChild(grp);
        }
      } else idx.forEach((k) => propRow(container, k, () => v[k]));
      rest.forEach((k) => addKey(container, v, k));
    } else {
      let shown = 0;
      const page = (from) => {
        for (let i = from; i < keys.length; i++) {
          if (shown >= from + MAX_PROPS) { moreButton(container, "… " + (keys.length - i) + " more", () => page(i)); return; }
          addKey(container, v, keys[i]); shown++;
        }
      };
      page(0);
    }

    // [[Prototype]]
    const proto = safe(() => Object.getPrototypeOf(v), null);
    if (proto) {
      const row = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head"); h.appendChild(S("mdt-i-arrow", "▶"));
      h.appendChild(S("mdt-i-key dim", "[[Prototype]]")); h.appendChild(S("mdt-i-punc", ": "));
      h.appendChild(S("mdt-i-cls", ctorName(proto) ? ctorName(proto) : "Object"));
      row.appendChild(h);
      const k = el("div", "mdt-i-kids"); row.appendChild(k);
      let b = false;
      h.addEventListener("click", (e) => {
        e.stopPropagation(); row.classList.toggle("open");
        if (b) return; b = true;
        // On a prototype, show accessors evaluated against the original object
        ownKeys(proto).forEach((key) => {
          if (key === "constructor") { propRow(k, "constructor", () => proto.constructor, true); return; }
          addKey(k, proto, key, v);
        });
        const pp = safe(() => Object.getPrototypeOf(proto), null);
        if (pp) k.appendChild(render(pp, { name: "[[Prototype]]", dimName: true }));
      });
      container.appendChild(row);
    }
  }

  function addKey(container, obj, key, receiver) {
    const name = keyLabel(key);
    const d = safe(() => Object.getOwnPropertyDescriptor(obj, key), null);
    const dim = d ? !d.enumerable : false;
    if (d && (d.get || d.set) && !("value" in d)) {
      if (d.get) getterRow(container, name, receiver || obj, d.get, dim);
      else propRow(container, name, () => undefined, dim);
      return;
    }
    propRow(container, name, () => (d ? d.value : obj[key]), dim);
  }

  /* ── context menu on values ────────────────────────────────────── */
  let menuEl = null;
  function closeMenu(e) {
    if (e && menuEl && e.composedPath && e.composedPath().indexOf(menuEl) >= 0) return;   // click on a menu item
    if (menuEl) { if (menuEl._off) menuEl._off(); menuEl.remove(); menuEl = null; }
  }
  function valueMenu(v, x, y) {
    closeMenu();
    const host = CFG.menuHost || document.documentElement;
    menuEl = el("div", "mdt-i-menu");
    const item = (label, fn) => { const i = el("div", "mdt-i-menuitem", label); i.addEventListener("click", (e) => { e.stopPropagation(); closeMenu(); fn(); }); menuEl.appendChild(i); };
    if (CFG.onStoreGlobal) item("Store as global variable", () => CFG.onStoreGlobal(v));
    item("Copy as JSON", () => copyText(toJSON(v)));
    item("Copy preview", () => copyText(summary(v, 0)));
    if (typeOf(v) === "node" && CFG.onNodeClick) item("Reveal in Elements panel", () => CFG.onNodeClick(xray(v)));
    menuEl.style.left = Math.min(x, (window.innerWidth || 400) - 220) + "px";
    menuEl.style.top = Math.min(y, (window.innerHeight || 400) - 140) + "px";
    host.appendChild(menuEl);
    // Clicks inside a shadow root bubble to it before the page: listen on both
    const off = () => { (CFG.menuHost || document).removeEventListener("click", closeMenu, true); document.removeEventListener("click", closeMenu, true); };
    setTimeout(() => {
      (CFG.menuHost || document).addEventListener("click", closeMenu, true);
      document.addEventListener("click", closeMenu, true);
    }, 0);
    menuEl._off = off;
  }
  function longPress(node, fn) {
    let t = null, sx = 0, sy = 0;
    node.addEventListener("touchstart", (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; t = setTimeout(() => { t = null; fn(sx, sy); }, 550); }, { passive: true });
    const cancel = () => { if (t) { clearTimeout(t); t = null; } };
    node.addEventListener("touchmove", (e) => { const p = e.touches[0]; if (Math.abs(p.clientX - sx) > 8 || Math.abs(p.clientY - sy) > 8) cancel(); }, { passive: true });
    node.addEventListener("touchend", cancel, { passive: true });
  }
  function copyText(s) { if (CFG.onCopy) CFG.onCopy(s); else safe(() => navigator.clipboard.writeText(s)); }
  function toJSON(v) {
    const seen = new WeakSet();
    try {
      return JSON.stringify(v, function (k, x) {
        if (typeof x === "function") return "[Function " + (x.name || "anonymous") + "]";
        if (typeof x === "bigint") return x.toString() + "n";
        if (x && typeof x === "object") {
          if (isNode(x)) return "<" + nodeLabel(x) + ">";
          if (seen.has(x)) return "[Circular]";
          seen.add(x);
        }
        return x;
      }, 2);
    } catch (e) { return summary(v, 0); }
  }

  /* ── console format specifiers ─────────────────────────────────── */
  function formatArgs(args) {
    const out = [];
    let rest = args;
    if (typeof args[0] === "string" && /%[sdifoOc%]/.test(args[0])) {
      const fmt = args[0]; let ai = 1; let style = "";
      let span = S("mdt-i-strtop"); let buf = "";
      const flush = () => { if (buf) { span.appendChild(document.createTextNode(buf)); buf = ""; } };
      const pushSpan = () => { flush(); if (span.childNodes.length) out.push(span); span = S("mdt-i-strtop"); if (style) applyStyle(span, style); };
      for (let i = 0; i < fmt.length; i++) {
        const c = fmt[i];
        if (c === "%" && i + 1 < fmt.length) {
          const f = fmt[i + 1];
          if (f === "%") { buf += "%"; i++; continue; }
          if ("sdifoOc".includes(f)) {
            i++;
            if (f === "c") { pushSpan(); style = String(args[ai++] || ""); applyStyle(span, style); continue; }
            if (ai >= args.length) { buf += "%" + f; continue; }
            const a = args[ai++];
            if (f === "s") buf += typeof a === "string" ? a : summary(a, 1);
            else if (f === "d" || f === "i") buf += safe(() => String(parseInt(a, 10)), "NaN");
            else if (f === "f") buf += safe(() => String(parseFloat(a)), "NaN");
            else { pushSpan(); out.push(render(a, { top: false, expanded: f === "O" && false })); }
            continue;
          }
        }
        buf += c;
      }
      pushSpan();
      rest = args.slice(ai);
    } else rest = args;
    rest.forEach((a) => out.push(render(a, { top: true })));
    return out;
  }
  const ALLOWED_CSS = /^(color|background|background-color|font-weight|font-style|font-size|font-family|text-decoration|padding|padding-[a-z]+|margin|margin-[a-z]+|border|border-radius|line-height|text-shadow|letter-spacing)$/;
  function applyStyle(span, css) {
    String(css).split(";").forEach((decl) => {
      const i = decl.indexOf(":"); if (i < 0) return;
      const k = decl.slice(0, i).trim().toLowerCase(), v = decl.slice(i + 1).trim();
      if (ALLOWED_CSS.test(k) && !/url\s*\(/i.test(v)) safe(() => span.style.setProperty(k, v));
    });
    span.style.display = "inline-block";
  }

  /* ── console.table ─────────────────────────────────────────────── */
  function table(data, columns) {
    const t = typeOf(data);
    if (t !== "array" && t !== "object" && t !== "map" && t !== "set") return render(data, { top: true });
    const rows = [];
    if (t === "map") iterate(data, "entries", (e) => { rows.push([e[0], e[1]]); return rows.length < 500; });
    else if (t === "set") { let i = 0; iterate(data, "values", (v) => { rows.push([i++, v]); return rows.length < 500; }); }
    else safe(() => Object.keys(data), []).slice(0, 500).forEach((k) => rows.push([k, safe(() => data[k])]));
    const cols = [];
    const add = (c) => { if (cols.indexOf(c) < 0 && cols.length < 25) cols.push(c); };
    let hasValue = false;
    rows.forEach(([, v]) => {
      if (v && typeof v === "object" && typeOf(v) !== "node") safe(() => Object.keys(v), []).forEach(add);
      else hasValue = true;
    });
    let useCols = Array.isArray(columns) && columns.length ? columns.map(String) : cols;
    const tbl = el("table", "mdt-i-table");
    const thead = el("tr");
    thead.appendChild(el("th", null, "(index)"));
    useCols.forEach((c) => thead.appendChild(el("th", null, c)));
    if (hasValue) thead.appendChild(el("th", null, "Value"));
    tbl.appendChild(thead);
    rows.forEach(([k, v]) => {
      const tr = el("tr");
      tr.appendChild(el("td", null, String(k)));
      const obj = v && typeof v === "object" && typeOf(v) !== "node";
      useCols.forEach((c) => {
        const td = el("td");
        if (obj && safe(() => Object.prototype.hasOwnProperty.call(v, c), false)) previewInto(td, safe(() => v[c]), 1);
        tr.appendChild(td);
      });
      if (hasValue) { const td = el("td"); if (!obj) previewInto(td, v, 1); tr.appendChild(td); }
      tbl.appendChild(tr);
    });
    const box = el("div", "mdt-i-tablewrap");
    box.appendChild(tbl);
    return box;
  }

  modules.MDT_INSPECTOR = {
    configure(o) { Object.assign(CFG, o || {}); },
    render, summary, formatArgs, table, typeOf, toJSON,
    nodeLabel, closeMenu
  };
})();

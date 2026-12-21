/**
 * MobiDevTools v3 — Beautify module
 *
 * Syntax highlighters and pretty-printers for the three languages displayed
 * in the Sources panel: JavaScript, CSS, and HTML.
 *
 * Public API (assigned to modules.MDT_BEAUTIFY):
 *
 *   highlightJS  (container, line)  — append coloured spans (.tok-*) to `container`
 *   highlightCSS (container, line)
 *   highlightHTML(container, line)
 *
 *   prettifyJS  (src) → string   — token-based reformat (meaning never changes)
 *   prettifyCSS (src) → string
 *   prettifyHTML(src) → string   — tolerant of malformed input, preserves <pre>/<script>/<style>/<textarea> bodies
 *
 * Token classes (.tok-cmt / .tok-str / .tok-num / .tok-kw / .tok-cls /
 *  .tok-fn / .tok-prop / .tok-op / .tok-rx) are styled by styles.js.
 *
 * No DOM tree assumptions, no extension-wide state, no network calls.
 */
"use strict";

(function () {
  if (modules.MDT_BEAUTIFY) return;

  /* DOM micro-helpers — self-contained so the module has no external deps */
  function sp(cls, text) {
    var s = document.createElement("span");
    if (cls) s.className = cls;
    if (text !== undefined) s.textContent = text;
    return s;
  }
  function tx(text) {
    return document.createTextNode(String(text));
  }

  /* ── JavaScript ──────────────────────────────────────────────── */

  function tokenizeJS(line) {
    /* Single-pass tokenizer. Tracks whether the previous "op" ended with "."
       so that bare identifiers after a dot are classified as "prop". */
    var tokens = [], pos = 0, lastWasDot = false;
    var patterns = [
      ["cmt",   /^\/\/.*/],
      ["str",   /^(['"`])(?:\\.|(?!\1)[^\\])*\1/],
      ["rx",    /^\/(?:[^\/\\\n]|\\.)+\/[gimsuy]*/],
      ["num",   /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/],
      ["kw",    /^\b(const|let|var|function|class|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|typeof|instanceof|null|undefined|true|false|this|super|async|await|import|export|from|default|extends|static|of|in|yield|delete|void)\b/],
      ["cls",   /^\b([A-Z][A-Za-z0-9_]*)\b/],
      ["ident", /^\b([a-z_$][a-zA-Z0-9_$]*)\b/],
      ["op",    /^[=!<>+\-*/%&|^~?:,;.[\]{}()]+/],
    ];
    while (pos < line.length) {
      var matched = false;
      for (var p = 0; p < patterns.length; p++) {
        var cls = patterns[p][0], rx = patterns[p][1];
        var m = line.slice(pos).match(rx);
        if (!m) continue;
        var realCls = cls;
        if (cls === "ident") {
          if (lastWasDot) realCls = "prop";
          else if (/\s*\(/.test(line.slice(pos + m[0].length))) realCls = "fn";
          else realCls = "";
        }
        if (cls === "op") lastWasDot = m[0].endsWith(".");
        else if (cls !== "") lastWasDot = false;
        tokens.push([realCls, m[0]]);
        pos += m[0].length;
        matched = true;
        break;
      }
      if (!matched) {
        lastWasDot = false;
        tokens.push(["", line[pos]]);
        pos++;
      }
    }
    return tokens;
  }

  function highlightJS(container, line) {
    var tokens = tokenizeJS(line);
    for (var i = 0; i < tokens.length; i++) {
      var cls = tokens[i][0], text = tokens[i][1];
      container.appendChild(cls ? sp("tok-" + cls, text) : tx(text));
    }
  }

  /* 4.4: token-based pretty-printer. It never changes the meaning of the code
     (tested by comparing the syntax tree before and after on real libraries):
     strings, template literals (with nested ${}), regular expressions and
     comments are copied verbatim; only whitespace between tokens changes.
     Lines already formatted by the author are kept (no doubled lines). */
  var JS_PUNCT = [">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=",
    "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=",
    "&=", "|=", "^=", "**", "<<", ">>"];
  var JS_SPACED = new Set(["=", "+=", "-=", "*=", "/=", "%=", "**=", "<<=", ">>=", ">>>=", "&=", "|=", "^=",
    "&&=", "||=", "??=", "==", "===", "!=", "!==", "<", ">", "<=", ">=", "&&", "||", "??", "=>",
    "+", "-", "*", "/", "%", "**", "&", "|", "^", "<<", ">>", ">>>"]);
  var JS_BEFORE_REGEX = new Set(["return", "typeof", "case", "do", "else", "in", "of", "new", "delete",
    "void", "throw", "instanceof", "yield", "await"]);
  var JS_KW_PAREN = new Set(["if", "for", "while", "switch", "catch", "with", "return", "typeof", "await", "yield"]);
  var RX_NUM = /(?:0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?)/y;
  var RX_ID = /[A-Za-z_$#\\\u0080-￿][\w$\\\u0080-￿]*/y;

  /* scan helpers: return the index just after the construct */
  function skipString(s, i) {
    var q = s[i]; i++;
    while (i < s.length) { var c = s[i]; if (c === "\\") { i += 2; continue; } i++; if (c === q || c === "\n") break; }
    return i;
  }
  function skipTemplate(s, i) {
    i++;
    while (i < s.length) {
      var c = s[i];
      if (c === "\\") { i += 2; continue; }
      if (c === "`") return i + 1;
      if (c === "$" && s[i + 1] === "{") { i = skipCodeBlock(s, i + 2); continue; }
      i++;
    }
    return i;
  }
  function skipCodeBlock(s, i) {
    /* inside ${ ... }: until the matching } (strings, templates, comments aware) */
    var depth = 1, pc = "(", pw = "";   /* previous significant char / word: decides "/" = regex or division */
    while (i < s.length) {
      var c = s[i];
      if (c === " " || c === "\t" || c === "\n" || c === "\r") { i++; continue; }
      if (c === "'" || c === '"') { i = skipString(s, i); pc = "a"; pw = ""; continue; }
      if (c === "`") { i = skipTemplate(s, i); pc = "a"; pw = ""; continue; }
      if (c === "/" && s[i + 1] === "*") { var e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 2; continue; }
      if (c === "/" && s[i + 1] === "/") { var n = s.indexOf("\n", i); i = n < 0 ? s.length : n; continue; }
      if (c === "/" && ((!/[\w$)\]}]/.test(pc) && pc !== "+" && pc !== "-") || JS_BEFORE_REGEX.has(pw) || pc === "(")) { i = skipRegex(s, i); pc = "a"; pw = ""; continue; }
      if (/[\w$]/.test(c)) { var j = i; while (j < s.length && /[\w$]/.test(s[j])) j++; pw = s.slice(i, j); pc = "a"; i = j; continue; }
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (!depth) return i + 1; }
      pc = c; pw = ""; i++;
    }
    return i;
  }
  function skipRegex(s, i) {
    var cls = false; i++;
    while (i < s.length) {
      var c = s[i];
      if (c === "\\") { i += 2; continue; }
      if (c === "\n") return i;
      i++;
      if (cls) { if (c === "]") cls = false; }
      else if (c === "[") cls = true;
      else if (c === "/") break;
    }
    while (i < s.length && /[\w$]/.test(s[i])) i++;
    return i;
  }
  function lexJS(src) {
    /* tokens: {t:type, v:text, nl:newlines before, ws:space before}
       types: w (word), n (number), s (string/template/regex), p (punct), c (comment), lc (line comment) */
    var toks = [], i = 0, n = src.length, nl = 0, ws = false, prev = null;
    while (i < n) {
      var c = src[i];
      if (c === "\n") { nl++; ws = true; i++; continue; }
      if (c === " " || c === "\t" || c === "\r" || c === "\f" || c === "\v" || c === " " || c === "﻿" || c === " " || c === " ") { ws = true; i++; continue; }
      var start = i, t = "", v = "";
      if ((c === "/" && src[i + 1] === "/") || (i === 0 && c === "#" && src[1] === "!")) { var e1 = src.indexOf("\n", i); i = e1 < 0 ? n : e1; t = "lc"; }
      else if (c === "/" && src[i + 1] === "*") { var e2 = src.indexOf("*/", i + 2); i = e2 < 0 ? n : e2 + 2; t = "c"; }
      else if (c === "'" || c === '"') { i = skipString(src, i); t = "s"; }
      else if (c === "`") { i = skipTemplate(src, i); t = "s"; }
      else if (c === "/" && (!prev || (prev.t === "p" && prev.v !== ")" && prev.v !== "]" && prev.v !== "}" && prev.v !== "++" && prev.v !== "--") || (prev.t === "w" && JS_BEFORE_REGEX.has(prev.v)))) { i = skipRegex(src, i); t = "s"; }
      else {
        RX_NUM.lastIndex = i; RX_ID.lastIndex = i;
        var m;
        if (((c >= "0" && c <= "9") || (c === "." && src[i + 1] >= "0" && src[i + 1] <= "9")) && (m = RX_NUM.exec(src))) { i += m[0].length; t = "n"; }
        else if ((m = RX_ID.exec(src))) { i += m[0].length; t = "w"; }
        else {
          t = "p"; v = c;
          for (var k = 0; k < JS_PUNCT.length; k++) {
            var P = JS_PUNCT[k];
            if (src.startsWith(P, i) && !(P === "?." && src[i + 2] >= "0" && src[i + 2] <= "9")) { v = P; break; }
          }
          i += v.length;
        }
      }
      var tok = { t: t, v: v || src.slice(start, i), nl: nl, ws: ws };
      toks.push(tok);
      if (t !== "c" && t !== "lc") prev = tok;
      nl = 0; ws = false;
    }
    return toks;
  }
  function prettifyJS(src) {
    var toks = lexJS(String(src));
    var out = [], line = "", indent = 0, pend = 0;  /* pend: 0 none, 1 newline, 2 blank line */
    var stack = [];          /* open brackets: {c:"{"|"("|"[", obj:bool, q:ternaries} */
    var prev = null;         /* previous significant token */
    var top = function () { return stack.length ? stack[stack.length - 1] : null; };
    var parenDepth = function () { var d = 0; for (var j = stack.length - 1; j >= 0 && stack[j].c !== "{"; j--) d++; return d; };
    function flush() { out.push(line.replace(/[ \t]+$/, "")); line = ""; }
    function emit(text, space) {
      if (pend) {
        if (line.trim() || out.length) { flush(); if (pend === 2 && out[out.length - 1] !== "") out.push(""); }
        else line = "";
        line = "  ".repeat(Math.max(0, indent)); pend = 0;
      } else if (space && line && !/\s$/.test(line)) line += " ";
      line += text;
    }
    var nextSig = function (j) { for (j++; j < toks.length; j++) if (toks[j].t !== "c" && toks[j].t !== "lc") return toks[j]; return null; };
    function unaryCtx(p) { return !p || (p.t === "p" && p.v !== ")" && p.v !== "]" && p.v !== "}" && p.v !== "++" && p.v !== "--") || (p.t === "w" && JS_BEFORE_REGEX.has(p.v)); }
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i], v = tk.v, t = tk.t;
      /* keep the author's own line breaks (one blank line at most), outside ( ) [ ] */
      if (tk.nl && out.length + line.length > 0 && parenDepth() === 0 && v !== "}" ) {
        var tp = top();
        if (!(tp && tp.c === "{" && tp.obj && v === ",")) pend = Math.max(pend, tk.nl > 1 ? 2 : 1);
      }
      if (t === "lc" || t === "c") {
        emit(v, !!line.trim());
        if (t === "lc" || /\n/.test(v) || (toks[i + 1] && toks[i + 1].nl)) pend = Math.max(pend, 1);
        continue;
      }
      var space = false;
      if (prev) {
        var pv = prev.v, pt = prev.t;
        if ((pt === "w" || pt === "n" || pt === "s") && (t === "w" || t === "n" || t === "s")) space = true;
        else if (t === "w" && (pv === ")" || pv === "]" || pv === "}")) space = true;
        else if (pv === "," || pv === ";") space = true;
        else if (v === "{" && (pv === ")" || pt === "w" || pv === "=>")) space = true;
        else if (v === "(" && pt === "w" && JS_KW_PAREN.has(pv)) space = true;
        else if (JS_SPACED.has(pv) && prev.bin) space = true;
        else if (pv === "?" && prev.tern) space = true;
        else if (pv === ":" && prev.colon) space = true;
        else if (tk.ws && !(t === "p" && /^[.,;)\]]$|^\?\.$/.test(v)) && !(pt === "p" && /^[(\[.!~]$|^\.\.\.$|^\?\.$/.test(pv))) space = true;
      }
      if (t === "p") {
        if (v === "{") {
          var obj = !prev || (prev.t === "p" && prev.v !== ")" && prev.v !== "=>" && prev.v !== ";" && prev.v !== "}" ) || (prev.t === "w" && (prev.v === "return" || prev.v === "case"));
          if (toks[i + 1] && toks[i + 1].t === "p" && toks[i + 1].v === "}") { emit("{}", space); i++; prev = toks[i]; continue; }
          emit("{", space); stack.push({ c: "{", obj: obj, q: 0 }); indent++; pend = Math.max(pend, 1);
        } else if (v === "}") {
          while (stack.length && stack[stack.length - 1].c !== "{") stack.pop();
          stack.pop(); indent = Math.max(0, indent - 1);
          pend = Math.max(pend, 1); emit("}", false);
          var nx2 = nextSig(i);
          if (nx2 && (nx2.v === "else" || nx2.v === "catch" || nx2.v === "finally" || nx2.v === "while")) { /* same line: "} else {" */ }
          else if (nx2 && nx2.t === "p" && /^[)\],;.:?([]$|^\?\.$/.test(nx2.v)) { /* same line */ }
          else if (nx2 && JS_SPACED.has(nx2.v)) { /* expression continues */ }
          else pend = 1;
        } else if (v === "(" || v === "[") {
          emit(v, space); stack.push({ c: v, obj: false, q: 0 });
        } else if (v === ")" || v === "]") {
          while (stack.length && stack[stack.length - 1].c === "{") { stack.pop(); indent = Math.max(0, indent - 1); }
          stack.pop(); emit(v, false);
        } else if (v === ";") {
          emit(";", false);
          if (parenDepth() === 0) pend = Math.max(pend, 1);
        } else if (v === ",") {
          emit(",", false);
          var tp2 = top(); if (tp2 && tp2.c === "{" && tp2.obj) pend = Math.max(pend, 1);
        } else if (v === "?") {
          var tq = top(); if (tq) tq.q++; else stack.q = (stack.q || 0) + 1;
          tk.tern = true; emit("?", true);
        } else if (v === ":") {
          var tc = top(), isT = tc ? tc.q > 0 : (stack.q > 0);
          if (isT) { if (tc) tc.q--; else stack.q--; emit(":", true); }
          else emit(":", false);
          tk.colon = true;
        } else if (JS_SPACED.has(v) && !((v === "+" || v === "-") && unaryCtx(prev))) {
          tk.bin = true; emit(v, true);
        } else emit(v, (v === "." && prev && prev.t === "n" && /^\d+$/.test(prev.v)) ? true : (space && v !== "." && v !== "?."));
      } else emit(v, space);
      prev = tk;
    }
    if (line.trim()) flush();
    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* ── CSS ─────────────────────────────────────────────────────── */

  function highlightCSS(container, line) {
    var propRx = /^(\s*)([\w-]+)\s*:\s*(.*?)(;?)$/;
    if (/\/\*.*/.test(line.trim())) {
      container.appendChild(sp("tok-cmt", line));
      return;
    }
    var m = line.match(propRx);
    if (m) {
      container.appendChild(tx(m[1]));
      container.appendChild(sp("tok-prop", m[2]));
      container.appendChild(tx(": "));
      container.appendChild(sp("tok-str", m[3]));
      container.appendChild(tx(m[4]));
      return;
    }
    container.appendChild(sp("tok-fn", line));
  }

  function prettifyCSS(src) {
    /* 4.4: strings, comments and (...) — e.g. url(data:…;base64,…) — are copied
       verbatim; one declaration per line, blank line between rules. */
    src = String(src);
    var out = [], line = "", indent = 0, paren = 0, i = 0, n = src.length, ws = false;
    var ind = function () { return "  ".repeat(Math.max(0, indent)); };
    function nl() { var l = line.replace(/\s+$/, ""); if (l.trim()) out.push(l); line = ""; }
    function put(text) { if (!line) line = ind(); else if (ws && !/[\s(]$/.test(line)) line += " "; line += text; ws = false; }
    while (i < n) {
      var c = src[i];
      if (c === "/" && src[i + 1] === "*") {
        var e = src.indexOf("*/", i + 2); e = e < 0 ? n : e + 2;
        if (paren) put(src.slice(i, e)); else { nl(); put(src.slice(i, e)); nl(); }
        i = e; continue;
      }
      if (c === '"' || c === "'") {
        var j = i + 1;
        while (j < n && src[j] !== c && src[j] !== "\n") { if (src[j] === "\\") j++; j++; }
        put(src.slice(i, j + 1)); i = j + 1; continue;
      }
      if (/\s/.test(c)) { ws = true; i++; continue; }
      if (c === "(") { paren++; put("("); i++; continue; }
      if (c === ")") { paren = Math.max(0, paren - 1); ws = false; line += ")"; i++; continue; }
      if (!paren && c === "{") {
        ws = true; put("{"); nl(); indent++; i++; continue;
      }
      if (!paren && c === ";") { line += ";"; nl(); ws = false; i++; continue; }
      if (!paren && c === "}") {
        nl(); indent = Math.max(0, indent - 1); put("}"); nl();
        if (indent === 0) out.push("");
        i++; continue;
      }
      put(c); i++;
      /* the rest of a plain word in one go (fast path for big files) */
      while (i < n && /[^\s{};()"'\/]/.test(src[i])) line += src[i++];
    }
    nl();
    while (out.length && out[out.length - 1] === "") out.pop();
    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* ── HTML ────────────────────────────────────────────────────── */

  function highlightHTML(container, line) {
    /* Per-line tokenization. Matches in order:
         1) <!-- comment -->
         2) <tag attr="v">  or  </tag>
         3) plain text between tags */
    var tagRx = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?>)|([^<]+)/g;
    var m;
    while ((m = tagRx.exec(line)) !== null) {
      if (m[1]) {
        container.appendChild(sp("tok-cmt", m[1]));
      } else if (m[2]) {
        container.appendChild(sp("tok-op", m[2]));
        container.appendChild(sp("tok-fn", m[3]));
        if (m[4]) {
          var attrRx = /(\s+)([\w:-]+)(?:(=)("[^"]*"|'[^']*'|[^\s>]+))?/g;
          var am;
          while ((am = attrRx.exec(m[4])) !== null) {
            container.appendChild(tx(am[1]));
            container.appendChild(sp("tok-prop", am[2]));
            if (am[3]) {
              container.appendChild(sp("tok-op", am[3]));
              container.appendChild(sp("tok-str", am[4]));
            }
          }
        }
        container.appendChild(sp("tok-op", m[5]));
      } else if (m[6]) {
        container.appendChild(tx(m[6]));
      }
    }
  }

  var VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  var PRESERVE_TAGS = new Set(["pre", "script", "style", "textarea"]);

  /* end of a tag, ignoring ">" inside quoted attribute values */
  function tagEnd(src, i) {
    var q = "";
    for (var j = i + 1; j < src.length; j++) {
      var c = src[j];
      if (q) { if (c === q) q = ""; }
      else if (c === '"' || c === "'") q = c;
      else if (c === ">") return j;
      else if (c === "<" && j > i + 1 && /^<[a-zA-Z\/!]/.test(src.substr(j, 2))) return j - 1; /* broken tag */
    }
    return -1;
  }
  function prettifyHTML(src) {
    /* Tag-level pretty printer. Tolerant of malformed input — never throws.
       Preserves verbatim the contents of <pre>/<script>/<style>/<textarea>. */
    var out = "", indent = 0, i = 0, n = src.length;
    var ind = function () { return "  ".repeat(indent); };

    while (i < n) {
      if (src[i] !== "<") {
        var next = src.indexOf("<", i);
        var text = (next === -1 ? src.slice(i) : src.slice(i, next)).trim();
        if (text) out += "\n" + ind() + text;
        i = next === -1 ? n : next;
        continue;
      }

      /* Comment */
      if (src.substr(i, 4) === "<!--") {
        var endC = src.indexOf("-->", i);
        if (endC === -1) { out += src.slice(i); break; }
        out += "\n" + ind() + src.slice(i, endC + 3);
        i = endC + 3;
        continue;
      }

      /* DOCTYPE / processing instruction — emit verbatim */
      if (src[i + 1] === "!" || src[i + 1] === "?") {
        var endP = src.indexOf(">", i);
        if (endP === -1) { out += src.slice(i); break; }
        out += (out ? "\n" : "") + ind() + src.slice(i, endP + 1);
        i = endP + 1;
        continue;
      }

      /* Tag */
      var endT = tagEnd(src, i);
      if (endT === -1) { out += src.slice(i); break; }
      var tag = src.slice(i, endT + 1);
      var closing = tag[1] === "/";
      var nameMatch = tag.match(/^<\/?([a-zA-Z][\w-]*)/);
      var tagName = nameMatch ? nameMatch[1].toLowerCase() : "";
      var selfClose = tag.endsWith("/>") || VOID_TAGS.has(tagName);

      if (closing) {
        indent = Math.max(0, indent - 1);
        out += "\n" + ind() + tag;
      } else {
        out += (out ? "\n" : "") + ind() + tag;
        if (!selfClose) indent++;
      }
      i = endT + 1;

      /* Preserve raw content for special tags */
      if (!closing && !selfClose && PRESERVE_TAGS.has(tagName)) {
        var closeRx = new RegExp("</" + tagName + "\\s*>", "i");
        var rest = src.slice(i);
        var cm = rest.match(closeRx);
        if (cm) {
          var body = rest.slice(0, cm.index);
          /* 4.4: inline <script>/<style> bodies are formatted too (JS/CSS only) */
          var isJs = tagName === "script" && !/\ssrc\s*=/i.test(tag) && (!/\stype\s*=/i.test(tag) || /type\s*=\s*["']?(text\/javascript|module|application\/javascript)/i.test(tag));
          if ((isJs || tagName === "style") && body.trim()) {
            var f = "";
            try { f = isJs ? prettifyJS(body) : prettifyCSS(body); } catch (e) { f = ""; }
            if (f) body = "\n" + f.split("\n").map(function (l) { return l ? ind() + l : l; }).join("\n");
          }
          out += body;
          indent = Math.max(0, indent - 1);
          out += "\n" + ind() + cm[0];
          i += cm.index + cm[0].length;
        }
      }
    }
    return out.replace(/^\n/, "").replace(/\n{3,}/g, "\n\n");
  }

  /* ── Export ──────────────────────────────────────────────────── */

  modules.MDT_BEAUTIFY = {
    highlightJS: highlightJS,
    highlightCSS: highlightCSS,
    highlightHTML: highlightHTML,
    prettifyJS: prettifyJS,
    prettifyCSS: prettifyCSS,
    prettifyHTML: prettifyHTML
  };
})();

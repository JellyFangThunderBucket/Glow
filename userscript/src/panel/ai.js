/**
 * MobiDevTools 4.5 - AI that explains console errors (modules.MDT_AI)
 *
 * Like Chrome's "Understand this error": the explanation opens in the console,
 * right under the error. Nothing else: no side panel, no separate assistant.
 *
 *  1. Quick explanation (always available, works offline): a local library of
 *     rules recognises the most common browser errors and warnings and explains
 *     what happened, why, and how to fix it. Nothing leaves the browser.
 *  2. On-device AI (optional, OFF by default): a code model that runs inside
 *     Firefox's own machine-learning engine, on the user's computer. No account,
 *     no API key, no server: the question and the code never leave the browser.
 *     The background script runs the model; this file only shows the answer.
 *     URLs are stripped of query strings and token-like strings are masked anyway.
 *
 * No conversation is stored. Closing an explanation forgets it.
 *
 * Public API:
 *   init({ styleTarget, mobile, send(msg)->Promise, toast(s), copy(s) })
 *   explainPanel({ type, text, stack, src:{url,line,col} }, codePromise, onClose) -> element
 *   offline(entry)              - the local explanation (used by tests)
 *   redact(text)                - the masking applied before showing/sending
 */
"use strict";

(function () {
  if (modules.MDT_AI) return;

  /* ── Privacy: what we never show or send ───────────────────────── */
  function redactUrl(u) {
    return String(u).replace(/([?#])[^\s"'`)\]]*/g, function (m, c) { return c === "?" ? "?…" : ""; });
  }
  function redact(text) {
    var s = String(text == null ? "" : text);
    s = s.replace(/\b(?:https?|wss?):\/\/[^\s"'`<>()\]]+/g, redactUrl);
    s = s.replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}/g, "[jwt]");
    s = s.replace(/\b(Bearer|Basic|Token)\s+[A-Za-z0-9._~+\/=-]{12,}/gi, "$1 [secret]");
    s = s.replace(/\b(?:sk|pk|rk|ghp|gho|xox[abpr]|AIza)[-_A-Za-z0-9]{16,}/g, "[key]");
    s = s.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[email]");
    s = s.replace(/\b[a-f0-9]{32,}\b/gi, "[hex]");
    s = s.replace(/\b[A-Za-z0-9+\/_-]{40,}={0,2}/g, function (m) { return /[0-9]/.test(m) && /[A-Za-z]/.test(m) ? "[token]" : m; });
    return s;
  }
  function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n) + "\n… (" + (s.length - n) + " more characters not included)" : s; }

  /* ── Local explanations (offline) ─────────────────────────────── */
  /* Each rule: re (tested on "message\nstack", or only the message when
     textOnly), title, why, fix[], mdn. $1, $2 … are the regex groups. */
  var MDN = "https://developer.mozilla.org/en-US/docs/";
  var RULES = [
    { re: /(?:TypeError: )?(?:can't access property "([^"]+)",? )?([\w$.\[\]"']+) is (undefined|null)\b|Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/,
      title: "Reading a property of undefined / null",
      why: "The code reads a property from a value that is missing at that moment. Typical causes: data that has not arrived yet (fetch, async), a querySelector that found nothing, a typo in the property name, or an optional field.",
      fix: ["Check the value on the line in the stack trace: log it right before the failing line.",
            "Use optional chaining and a default: `obj?.prop ?? fallback`",
            "If it comes from the DOM, make sure the element exists (run the script after DOMContentLoaded, or check the selector).",
            "If it comes from the network, wait for the response (`await`) before using it."],
      mdn: "Web/JavaScript/Reference/Errors/Unexpected_type" },
    { re: /([\w$.\[\]"'()]+) is not a function/,
      title: "“$1” is not a function",
      why: "Something is called with () but its value is not a function: a misspelled method name, a library that did not load, a variable that was overwritten, or a method that exists only on another type (e.g. map on an object instead of an array).",
      fix: ["Log `typeof $1` right before the call.",
            "Check the spelling and the version of the library that provides it.",
            "If it should be an array, convert it: `Array.from(x)` or `Object.values(x)`.",
            "Make sure the script that defines it is loaded before this one."],
      mdn: "Web/JavaScript/Reference/Errors/Not_a_function" },
    { re: /([\w$]+) is not defined/,
      title: "“$1” is not defined",
      why: "The variable or function name does not exist in this scope: a typo, a missing import, a script loaded too late, or a global that only exists on some pages.",
      fix: ["Check the spelling (names are case-sensitive).",
            "If it comes from a library, check that its <script> tag loads before this code (Network panel).",
            "In modules, import it explicitly; module code does not see page globals by name unless they are on window.",
            "For optional globals use: `typeof $1 !== \"undefined\"`."],
      mdn: "Web/JavaScript/Reference/Errors/Not_defined" },
    { re: /can't access lexical declaration [`'"]?([\w$]+)|Cannot access '([\w$]+)' before initialization/,
      title: "Variable used before it is initialised",
      why: "A let/const/class is used above the line where it is declared (the “temporal dead zone”), often because of circular imports or code order.",
      fix: ["Move the declaration above the first use.", "Break the circular import between the two modules.", "Turn it into a function that is called later."],
      mdn: "Web/JavaScript/Reference/Errors/Cant_access_lexical_declaration_before_init" },
    { re: /JSON\.parse|in JSON at position|is not valid JSON|unexpected (?:character|end of data) at line \d+ column \d+ of the JSON/,
      title: "Invalid JSON",
      why: "JSON.parse (or response.json()) received something that is not JSON: very often an HTML error page (404/500, login page), an empty body, or a string with single quotes or a trailing comma.",
      fix: ["Open the request in the Network panel and look at the Response tab.",
            "Check the status code before parsing: `if (!res.ok) …`",
            "Log the raw text first: `const t = await res.text();` and parse it inside try/catch."],
      mdn: "Web/JavaScript/Reference/Errors/JSON_bad_parse" },
    { re: /Cross-Origin Request Blocked|CORS|Access-Control-Allow-Origin|blocked by CORS policy/i,
      title: "Request blocked by CORS",
      why: "The page asked another origin for data and that server did not allow it. CORS is enforced by the browser to protect users; it cannot be fixed from the page itself.",
      fix: ["Fix it on the server: send Access-Control-Allow-Origin with your origin (and Allow-Headers / Allow-Methods for preflight requests).",
            "With cookies you also need `Access-Control-Allow-Credentials: true` and an explicit origin (not *).",
            "Or call the API from your own backend / a same-origin proxy.",
            "Check the OPTIONS (preflight) request in the Network panel."],
      mdn: "Web/HTTP/CORS/Errors" },
    { re: /Content[- ]Security[- ]Policy|violates the following|CSP/i,
      title: "Blocked by the Content Security Policy",
      why: "The page's CSP header does not allow this script, style, image, frame or inline code. The policy is there on purpose to stop injected code.",
      fix: ["Move inline <script>/onclick code to a file served from an allowed origin.",
            "If the resource is legitimate, add its origin to the right directive (script-src, style-src, img-src, connect-src…).",
            "For inline code that must stay, use a nonce or a hash rather than 'unsafe-inline'.",
            "See Debugger ▸ CSP in MobiDevTools for the full list of violations."],
      mdn: "Web/HTTP/CSP" },
    { re: /NetworkError when attempting to fetch|Failed to fetch|NS_ERROR_NET|net::ERR_|Load failed/i,
      title: "The request did not get an answer",
      why: "The browser could not complete the request: server down or unreachable, no connection, wrong URL, blocked by CORS/CSP/an ad blocker, mixed content (http from an https page), or a certificate problem.",
      fix: ["Find the request in the Network panel: a status of 0 or (failed) confirms it never reached a response.",
            "Open the URL in a new tab to see if the server answers.",
            "Check the console for a CORS or CSP message right next to this one.",
            "Handle the failure in code: `try { await fetch(…) } catch (e) { … }`"],
      mdn: "Web/API/Window/fetch" },
    { re: /Mixed Content|mixed (?:active|display) content|Blocked loading mixed/i,
      title: "Mixed content (http on an https page)",
      why: "An https page tried to load something over plain http. Browsers block active content (scripts, iframes, fetch) because it could be modified on the way.",
      fix: ["Change the URL to https:// (or a same-origin path).", "Add `Content-Security-Policy: upgrade-insecure-requests` if every resource exists over https."],
      mdn: "Web/Security/Mixed_content" },
    { re: /too much recursion|Maximum call stack size exceeded/,
      title: "Infinite recursion",
      why: "A function keeps calling itself (directly or through others) without stopping, until the stack is full. Typical: a missing base case, a setter that sets itself, or an event handler that triggers the same event.",
      fix: ["Look at the repeating frames in the stack trace to find the loop.", "Add a stop condition or a guard flag.", "In getters/setters, store the value in a different (private) field."],
      mdn: "Web/JavaScript/Reference/Errors/Too_much_recursion" },
    { re: /Uncaught \(in promise\)|unhandled promise rejection|Unhandled Rejection/i,
      title: "A promise failed and nobody handled it",
      why: "An async operation was rejected and there is no .catch() or try/catch around the await. The real error is the value shown after the message.",
      fix: ["Add `try { await … } catch (e) { … }` around the await, or `.catch()` at the end of the chain.",
            "Read the rejected value: it is often a fetch/JSON error explained above.",
            "For a global safety net: `window.addEventListener(\"unhandledrejection\", …)`."],
      mdn: "Web/API/Window/unhandledrejection_event" },
    { re: /is not iterable/,
      title: "Value is not iterable",
      why: "for…of, spread [...x] or destructuring was used on something that is not an array/iterable (an object, undefined, null or a number).",
      fix: ["Check the value first: `Array.isArray(x)`.", "For objects use `Object.keys/values/entries(x)`.", "Provide a default: `for (const v of x ?? [])`"],
      mdn: "Web/JavaScript/Reference/Errors/is_not_iterable" },
    { re: /invalid assignment to const|Assignment to constant variable/,
      title: "Assignment to a const",
      why: "A variable declared with const was assigned again.", fix: ["Use `let` if the value must change.", "If it is an object, change its properties instead of the whole variable."],
      mdn: "Web/JavaScript/Reference/Errors/Invalid_const_assignment" },
    { re: /SyntaxError|Unexpected token|missing [)}\]] after|expected expression|unterminated string|illegal character/i,
      title: "Syntax error — the script could not be parsed",
      why: "The JavaScript engine could not read the code, so none of that file ran. Typical: a missing bracket/quote, code that needs a newer syntax, a module file loaded without type=\"module\", or an HTML page served instead of a .js file.",
      fix: ["Open the file at the line in the message (Sources panel, use { } to pretty-print).",
            "If the file starts with <!DOCTYPE or <html>, the server returned a page instead of the script (check the URL in Network).",
            "import/export need `<script type=\"module\">`."],
      mdn: "Web/JavaScript/Reference/Errors" },
    { re: /\b(?:404|Not Found)\b/, textOnly: true,
      title: "Resource not found (404)",
      why: "The server has nothing at that URL: a wrong path, a file that was not deployed, a case-sensitive file name, or a relative path resolved from the wrong folder.",
      fix: ["Copy the URL from the Network panel and check it in a new tab.", "Check relative paths (./ vs /) and upper/lower case.", "Make sure the build actually produced and deployed the file."],
      mdn: "Web/HTTP/Status/404" },
    { re: /\b5\d\d\b|Internal Server Error|Bad Gateway|Service Unavailable/, textOnly: true,
      title: "Server error (5xx)",
      why: "The server failed while handling the request. The problem is on the server side (code, database, proxy), not in the page.",
      fix: ["Look at the response body in the Network panel: it often contains the real error.", "Check the server logs at that time.", "Retry with a backoff for temporary errors (502/503/504)."],
      mdn: "Web/HTTP/Status#server_error_responses" },
    { re: /^Script error\.?$/m,
      title: "“Script error.” (details hidden)",
      why: "An error happened in a script from another origin, so the browser hides the details for privacy.",
      fix: ["Add `crossorigin=\"anonymous\"` to that <script> tag and serve it with Access-Control-Allow-Origin, then the full message appears."],
      mdn: "Web/API/Window/error_event" },
    { re: /NotAllowedError|play\(\) (?:failed|request)|user gesture|user activation/i,
      title: "Needs a user gesture",
      why: "The browser allows things like autoplay with sound, fullscreen, clipboard or popups only right after the user taps or clicks.",
      fix: ["Start it from a click/tap handler.", "For video autoplay, start muted: `video.muted = true`.", "Handle the rejected promise: `video.play().catch(…)`"],
      mdn: "Web/Media/Autoplay_guide" },
    { re: /QuotaExceededError|quota (?:has been )?exceeded/i,
      title: "Storage quota exceeded",
      why: "localStorage/IndexedDB/cache is full for this site (localStorage is about 5 MB).",
      fix: ["Remove old entries (Application panel).", "Store large data in IndexedDB instead of localStorage.", "Wrap setItem in try/catch."],
      mdn: "Web/API/Storage_API/Storage_quotas_and_eviction_criteria" },
    { re: /ResizeObserver loop/,
      title: "ResizeObserver loop",
      why: "A ResizeObserver callback changed the size it observes, so it would be called again in the same frame. Usually harmless.",
      fix: ["Defer the size change: `requestAnimationFrame(() => …)`", "Avoid setting the observed element's size inside its own callback."],
      mdn: "Web/API/ResizeObserver" },
    { re: /AbortError|The operation was aborted|aborted a request/i,
      title: "Request aborted",
      why: "The operation was cancelled on purpose (AbortController, navigation, a newer request replacing an older one). Often expected.",
      fix: ["Ignore it in catch when `e.name === \"AbortError\"`.", "If not expected, check who calls `controller.abort()`."],
      mdn: "Web/API/AbortController" },
    { re: /MIME type|nosniff|was blocked because of a disallowed MIME/i,
      title: "Wrong Content-Type (MIME type)",
      why: "The server sent the file with a type that does not match its use (e.g. text/html for a script or stylesheet). With X-Content-Type-Options: nosniff the browser refuses it.",
      fix: ["Serve .js as text/javascript and .css as text/css.", "Very often the URL is wrong and the server returned an HTML 404 page."],
      mdn: "Web/HTTP/Basics_of_HTTP/MIME_types" },
    { re: /SameSite|cookie .* (?:rejected|blocked)|Partitioned|third-party cookie/i,
      title: "Cookie rejected or limited",
      why: "The browser refused or partitioned a cookie because of its attributes (SameSite, Secure, domain) or third-party cookie rules.",
      fix: ["For cross-site use: `SameSite=None; Secure`.", "Check the Domain and Path attributes.", "Look at the cookie in the Application panel."],
      mdn: "Web/HTTP/Cookies" },
    { re: /[Ss]ource ?map/, textOnly: true,
      title: "Source map not loaded",
      why: "A .map file referenced by a script or stylesheet could not be loaded. It only affects debugging, not the page.",
      fix: ["Deploy the .map files, or remove the `//# sourceMappingURL` comment in production."],
      mdn: "Tools/Debugger/How_to/Use_a_source_map" },
    { re: /deprecated/i, textOnly: true,
      title: "Deprecated feature",
      why: "The page uses an API or attribute that still works but is being removed from browsers.",
      fix: ["Search the feature name on MDN for the modern replacement.", "Update the library that uses it."],
      mdn: "Web/API" }
  ];

  function offline(entry) {
    var text = String((entry && entry.text) || "");
    var all = text + "\n" + String((entry && entry.stack) || "");
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], m = r.re.exec(r.textOnly ? text : all);
      if (!m) continue;
      var sub = function (s) {
        return s.replace(/\$(\d)/g, function (x, d) { var v = m[+d]; if (!v) for (var k = 1; k < m.length; k++) if (m[k]) { v = m[k]; break; } return v || "it"; });
      };
      return { id: i, title: sub(r.title), why: sub(r.why), fix: r.fix.map(sub), mdn: MDN + r.mdn };
    }
    var warn = entry && entry.type === "warn";
    return {
      id: -1, generic: true,
      title: warn ? "How to read this warning" : "How to read this error",
      why: warn ? "A warning means the page still works, but something is wrong or will stop working in the future."
                : "The first line is the message; the lines below (the stack trace) show the chain of calls, with the line that failed on top.",
      fix: ["Tap the file:line link on the right to open the exact line in Sources.",
            "Put a breakpoint there (tap the line number) and reload to inspect the values.",
            "Search the exact message on MDN or the web."],
      mdn: MDN + "Web/JavaScript/Reference/Errors"
    };
  }


  /* ── Local analysis (offline, instant): pinpoint the culprit in the code ── */
  /* Code around an error comes as lines "   11  code" / ">> 12  code". */
  function parseCode(code) {
    var out = [];
    String(code || "").split("\n").forEach(function (l) {
      var m = /^(>>|  )\s*(\d+)  ?(.*)$/.exec(l);
      if (m) out.push({ n: +m[2], hit: m[1] === ">>", t: m[3] });
    });
    return out;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var KW = /^(if|for|while|switch|return|typeof|new|await|function|catch|this)$/;

  function pinpoint(e) {
    e = e || {};
    var text = String(e.text || ""), lines = parseCode(e.code);
    var hit = null; lines.forEach(function (l) { if (l.hit) hit = l; });
    var r = { lines: lines.length };
    var m;
    if ((m = /can't access property "([^"]+)",? ([\w$.\[\]"'?]+) is (undefined|null)/.exec(text)) ||
        (m = /Cannot read propert(?:y|ies) of (undefined|null) \(reading '([^']+)'\)/.exec(text))) {
      var prop = m[0][0] === "c" ? m[1] : m[2];
      var obj = m[0][0] === "c" ? m[2] : null;
      var val = m[0][0] === "c" ? m[3] : m[1];
      if (!obj && hit) {
        var re = new RegExp("([\\w$]+(?:(?:\\?\\.|\\.)[\\w$]+|\\[[^\\]]+\\])*)\\s*(?:\\?\\.|\\.)\\s*" + esc(prop) + "\\b");
        var mm = re.exec(hit.t); if (mm) obj = mm[1];
      }
      if (obj) {
        r.kind = "nullish"; r.name = obj; r.prop = prop; r.value = val; r.line = hit ? hit.n : null;
        var base = obj.split(/\?\.|\.|\[/)[0];
        if (!KW.test(base)) {
          var as = new RegExp("(?:\\b(?:const|let|var)\\s+" + esc(base) + "\\b\\s*=|(?:^|[^\\w$.])" + esc(base) + "\\s*=(?!=))");
          for (var i = lines.length - 1; i >= 0; i--) {
            if (hit && lines[i].n > hit.n) continue;
            if (as.test(lines[i].t)) { r.assign = { n: lines[i].n, t: lines[i].t.trim() }; break; }
          }
        }
        r.say = "`" + obj + "` is " + val + (r.line ? " on line " + r.line : "") + ", so `." + prop + "` cannot be read." +
          (r.assign ? " It gets its value on line " + r.assign.n + ": `" + r.assign.t.slice(0, 120) + "` — that value was " + val + " at run time." : "");
        r.fix = "`" + obj + "?." + prop + "`" + (/^(map|filter|forEach|reduce|find|some|every|length|join|slice)$/.test(prop) ? " or `(" + obj + " ?? [])." + prop + "`" : "") +
          ", or make sure `" + base + "` is set before this line runs.";
        return r;
      }
    }
    if ((m = /([\w$]+(?:\(\.\.\.\)|\.[\w$]+)*) is not a (?:function|constructor)/.exec(text))) {
      r.kind = "notfn"; r.name = m[1]; r.line = hit ? hit.n : null;
      var last = m[1].split(".").pop();
      var near = { forEach: "Is it an array? A NodeList/HTMLCollection needs `Array.from(...)` first.", map: "`map` exists only on arrays: convert with `Array.from(...)` or `Object.values(...)`.",
                   json: "Did you mean `.json()` on a fetch Response (and await it)?", then: "This is not a Promise: is a function call or `await` missing?" };
      r.say = "`" + m[1] + "` exists but is not a function" + (r.line ? " (line " + r.line + ")" : "") + ". " + (near[last] || "Check its type with `typeof " + m[1] + "` right before the call: it may be a value, undefined, or the wrong import.");
      r.fix = "Log `typeof " + m[1] + "` before the call, or check the spelling/import.";
      return r;
    }
    if ((m = /([\w$]+) is not defined/.exec(text))) {
      r.kind = "undef"; r.name = m[1]; r.line = hit ? hit.n : null;
      var guess = "";
      lines.forEach(function (l) { (l.t.match(/[A-Za-z_$][\w$]{2,}/g) || []).forEach(function (w) { if (!guess && w !== m[1] && w.toLowerCase() === m[1].toLowerCase()) guess = w; }); });
      r.say = "No variable or function called `" + m[1] + "` exists in this scope" + (r.line ? " (line " + r.line + ")" : "") + "." + (guess ? " Did you mean `" + guess + "`? (same name, different capitals)" : " It may be a typo, a missing import, or a script that loads too late.");
      r.fix = guess ? "Rename to `" + guess + "`." : "Declare/import it, or load the script that defines it first.";
      return r;
    }
    return null;
  }

  /* ── Tiny, safe markdown → DOM (no innerHTML anywhere) ────────── */
  function inline(parent, text) {
    var re = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\((https?:\/\/[^)\s]+)\))/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var t = m[0];
      if (t[0] === "`") { var c = document.createElement("code"); c.textContent = t.slice(1, -1); parent.appendChild(c); }
      else if (t[0] === "*") { var b = document.createElement("b"); b.textContent = t.slice(2, -2); parent.appendChild(b); }
      else { var a = document.createElement("a"); a.href = m[2]; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = t.slice(1, t.indexOf("]")); parent.appendChild(a); }
      last = m.index + t.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function renderMarkdown(md, host) {
    var out = document.createElement("div"); out.className = "mdt-ai-md";
    var lines = String(md || "").replace(/\r/g, "").split("\n"), i = 0, list = null, para = null;
    while (i < lines.length) {
      var l = lines[i];
      var fence = /^\s*```\s*([\w+-]*)\s*$/.exec(l);
      if (fence) {
        para = null; list = null;
        var code = []; i++;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
        i++;
        var box = document.createElement("div"); box.className = "mdt-ai-code";
        var pre = document.createElement("pre"); pre.textContent = code.join("\n");
        var cp = document.createElement("button"); cp.className = "mdt-ai-cp"; cp.textContent = "Copy";
        (function (txt, btn) { btn.addEventListener("click", function () { if (host && host.copy) host.copy(txt); btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1200); }); })(code.join("\n"), cp);
        if (fence[1]) { var lg = document.createElement("span"); lg.className = "mdt-ai-lang"; lg.textContent = fence[1]; box.appendChild(lg); }
        box.appendChild(cp); box.appendChild(pre); out.appendChild(box);
        continue;
      }
      if (!l.trim()) { para = null; list = null; i++; continue; }
      var h = /^\s*#{1,6}\s+(.*)$/.exec(l);
      if (h) { para = null; list = null; var hh = document.createElement("div"); hh.className = "mdt-ai-h"; inline(hh, h[1].replace(/\*\*/g, "")); out.appendChild(hh); i++; continue; }
      var li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l);
      if (li) {
        para = null;
        if (!list) { list = document.createElement(/^\s*\d/.test(l) ? "ol" : "ul"); out.appendChild(list); }
        var item = document.createElement("li"); inline(item, li[1]); list.appendChild(item); i++; continue;
      }
      list = null;
      if (!para) { para = document.createElement("p"); out.appendChild(para); }
      else para.appendChild(document.createElement("br"));
      inline(para, l.trim()); i++;
    }
    return out;
  }

  /* ── Styles ──────────────────────────────────────────────────── */
  function icon() {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", "M9.5 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C6.6 9.9 8.9 7.6 9.5 3zM18.5 13.5c.3 2.6 1.4 3.7 4 4-2.6.3-3.7 1.4-4 4-.3-2.6-1.4-3.7-4-4 2.6-.3 3.7-1.4 4-4z");
    svg.appendChild(path);
    return svg;
  }
  function css(mobile) {
    return `
  .mdt-ai-ask { display:inline-flex; align-items:center; justify-content:center; vertical-align:middle; background:transparent; border:0; padding:0; cursor:pointer; border-radius:999px;
    width:${mobile ? "32px" : "18px"}; height:${mobile ? "32px" : "18px"}; margin:${mobile ? "-9px -4px -9px 1px" : "-3px 0 -3px 5px"}; -webkit-tap-highlight-color:transparent; }
  .mdt-ai-ask svg { display:block; width:${mobile ? "17px" : "14px"}; height:${mobile ? "17px" : "14px"}; fill:var(--grn, #6fdcc2); transition:transform .15s, filter .15s; }
  .mdt-ai-ask:hover svg, .mdt-ai-open .mdt-ai-ask svg { transform:scale(1.18); filter:brightness(1.25) drop-shadow(0 0 3px rgba(111,220,194,.75)); }
  .mdt-ai-open .mdt-ai-ask { background:rgba(78,201,176,.13); }
  .mdt-ai-spark svg { animation:mdt-ai-spark .65s ease-out; }
  @keyframes mdt-ai-spark { 0% { transform:scale(1) rotate(0); } 45% { transform:scale(1.55) rotate(18deg); filter:brightness(1.7) drop-shadow(0 0 7px rgba(111,220,194,1)); } 100% { transform:scale(1.18) rotate(0); } }

  .mdt-ai-x { position:relative; overflow:hidden; margin:6px 0 4px; max-width:760px; box-sizing:border-box; white-space:normal; cursor:auto; user-select:text; -webkit-user-select:text;
    border-left:2px solid var(--grn); padding:${mobile ? "8px 8px 8px 11px" : "5px 8px 6px 10px"}; background:rgba(78,201,176,.055); border-radius:0 6px 6px 0;
    color:var(--wht); font:${mobile ? "13px" : "12px"}/1.5 var(--ui); }
  /* the little magic: a glint across the panel, the text appears line by line. Only on opening. */
  .mdt-ai-x.anim { animation:mdt-ai-x-in .18s ease-out; }
  .mdt-ai-x.anim::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(105deg,transparent 35%,rgba(159,236,216,.20) 50%,transparent 65%); transform:translateX(-100%); animation:mdt-ai-glint .75s ease-out .05s; }
  .mdt-ai-x.anim .bd > * { animation:mdt-ai-line .3s ease-out both; }
  .mdt-ai-x.anim .bd > *:nth-child(2) { animation-delay:.08s; } .mdt-ai-x.anim .bd > *:nth-child(3) { animation-delay:.16s; }
  .mdt-ai-x.anim .bd > *:nth-child(4) { animation-delay:.24s; } .mdt-ai-x.anim .bd > *:nth-child(5) { animation-delay:.32s; } .mdt-ai-x.anim .bd > *:nth-child(n+6) { animation-delay:.4s; }
  @keyframes mdt-ai-x-in { from { opacity:0; transform:translateY(-3px); } to { opacity:1; transform:none; } }
  @keyframes mdt-ai-glint { to { transform:translateX(100%); } }
  @keyframes mdt-ai-line { from { opacity:0; transform:translateY(3px); } to { opacity:1; transform:none; } }
  @media (prefers-reduced-motion: reduce) {
    .mdt-ai-spark svg, .mdt-ai-x.anim, .mdt-ai-x.anim .bd > * { animation:none !important; }
    .mdt-ai-x.anim::after { display:none; }
  }
  .mdt-ai-x .hd { display:flex; align-items:center; gap:7px; min-height:${mobile ? "30px" : "20px"}; }
  .mdt-ai-x .hd .sp { width:14px; height:14px; flex:0 0 auto; fill:var(--grn, #6fdcc2); }
  .mdt-ai-x .hd .t { font-weight:600; color:var(--grn, #6fdcc2); }
  .mdt-ai-x .hd .tag { flex:1 1 auto; min-width:0; font-size:10.5px; color:var(--dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mdt-ai-x .hd .x { flex:0 0 auto; background:transparent; border:0; color:var(--dim); cursor:pointer; border-radius:999px; font:${mobile ? "16px" : "13px"}/1 var(--ui); min-width:${mobile ? "36px" : "22px"}; height:${mobile ? "36px" : "20px"}; }
  .mdt-ai-x .hd .x:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  .mdt-ai-x .ttl { font-weight:600; margin:3px 0 2px; }
  .mdt-ai-x p { margin:3px 0; }
  .mdt-ai-x ul, .mdt-ai-x ol { margin:3px 0; padding-left:18px; } .mdt-ai-x li { margin:2px 0; }
  .mdt-ai-x a { color:var(--acc, #8fb6ff); text-decoration:none; } .mdt-ai-x a:hover { text-decoration:underline; }
  .mdt-ai-x code { font-family:var(--mono); font-size:.92em; background:rgba(var(--glow-accent-rgb, 86,156,214),.14); color:var(--info, #c9ecf3); border-radius:4px; padding:0 4px; word-break:break-word; }
  .mdt-ai-x .pin { margin:3px 0 5px; padding:4px 8px; background:rgba(var(--glow-ink-rgb, 255,255,255),.04); border-radius:5px; }
  .mdt-ai-x .muted { color:var(--dim); font-size:11px; }
  .mdt-ai-x .err { color:var(--red); }
  .mdt-ai-x .deep { margin-top:6px; padding-top:5px; border-top:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.07); }
  .mdt-ai-x .row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:4px; }
  .mdt-ai-x .lnk { background:transparent; border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.45); color:var(--info, #9fd2ec); border-radius:999px; padding:${mobile ? "7px 13px" : "2px 10px"}; font:inherit; font-size:11.5px; cursor:pointer; }
  .mdt-ai-x .lnk:hover { background:rgba(var(--glow-accent-rgb, 86,156,214),.12); } .mdt-ai-x .lnk[disabled] { opacity:.55; cursor:default; }
  .mdt-ai-x details { margin-top:3px; } .mdt-ai-x summary { cursor:pointer; color:var(--dim); font-size:11px; padding:${mobile ? "6px 0" : "1px 0"}; }
  .mdt-ai-x details pre { font-family:var(--mono); font-size:11px; white-space:pre-wrap; word-break:break-word; max-height:170px; overflow:auto; background:var(--bg); border-radius:5px; padding:6px 8px; margin:3px 0 0; color:var(--dim); }
  .mdt-ai-x .q { margin:6px 0 2px; color:var(--info, #9fd2ec); font-weight:600; white-space:pre-wrap; word-break:break-word; }
  .mdt-ai-x .mdt-ai-h { font-weight:700; margin:6px 0 2px; }
  .mdt-ai-x .mdt-ai-code { position:relative; background:var(--glow-inset, #121316); border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.08); border-radius:6px; margin:5px 0; }
  .mdt-ai-x .mdt-ai-code pre { margin:0; padding:${mobile ? "26px 10px 10px" : "20px 9px 7px"}; overflow:auto; font-family:var(--mono); font-size:11.5px; white-space:pre; }
  .mdt-ai-x .mdt-ai-lang { position:absolute; left:8px; top:3px; font-size:10px; color:var(--dim); }
  .mdt-ai-x .mdt-ai-cp { position:absolute; right:4px; top:2px; background:rgba(var(--glow-ink-rgb, 255,255,255),.08); border:0; color:var(--wht); border-radius:999px; font:11px var(--ui); padding:${mobile ? "5px 10px" : "1px 8px"}; cursor:pointer; }
  .mdt-ai-x .ask { display:flex; gap:6px; align-items:center; margin-top:5px; }
  .mdt-ai-x .ask input { flex:1; min-width:0; background:var(--bg); color:var(--wht); border:1px solid var(--bdr); border-radius:999px; padding:${mobile ? "8px 12px" : "3px 10px"}; font:inherit; font-size:${mobile ? "16px" : "12px"}; outline:none; }
  .mdt-ai-x .ask input:focus { border-color:var(--acc); }
  `;
  }

  /* ── The explanation, in the console ─────────────────────────── */
  var H = null;          // host hooks
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function init(opts) {
    H = opts || {};
    if (H.styleTarget) installStyle(H.styleTarget, css(!!H.mobile));
    return api;
  }
  function openSettings() { if (H.send) H.send({ action: "aiOpenSettings" }).catch(function () {}); }
  function aiStatus() {
    if (!H.send) return Promise.resolve({ configured: false });
    return H.send({ action: "aiStatus" }).then(function (s) { return s || { configured: false }; }, function () { return { configured: false }; });
  }

  function payload(e, code, pin) {
    var warn = e.type === "warn", text = redact(e.text || ""), stack = redact(e.stack || "");
    var where = e.src ? redactUrl(e.src.url) + ":" + e.src.line + (e.src.col ? ":" + e.src.col : "") : "";
    var parts = ["Explain this browser " + (warn ? "console warning" : "console error") + " and how to fix it.", "", "Message:", clip(text, 3000)];
    if (stack) parts.push("", "Stack trace:", clip(stack, 2500));
    if (where) parts.push("", "Location: " + where);
    if (code) parts.push("", "Code around that line (the line marked with >>):", "```", clip(redact(code), 3500), "```");
    if (pin) parts.push("", "MobiDevTools analysis (trust it): " + pin.say.replace(/`/g, ""), "Suggested fix: " + pin.fix.replace(/`/g, ""));
    parts.push("", "Page: " + redactUrl(location.origin + location.pathname), "Browser: " + navigator.userAgent);
    return parts.join("\n");
  }

  /* The on-device model, optional: only offered where it can run. */
  function deepSection(deep, ctx, st) {
    deep.textContent = "";
    if (!st || st.supported === false) return;
    if (!st.configured) {
      var r0 = el("div", "row");
      r0.appendChild(el("span", "muted", "Want an answer about your actual code? It runs on this computer, nothing is sent."));
      var on = el("button", "lnk", "Turn on on-device AI"); on.addEventListener("click", openSettings); r0.appendChild(on);
      deep.appendChild(r0);
      return;
    }
    var row = el("div", "row");
    var b = el("button", "lnk", "Ask on-device AI"); b.addEventListener("click", function () { ask(deep, ctx, null); });
    row.appendChild(b);
    row.appendChild(el("span", "muted", (st.model || "On-device AI") + " · on this computer"));
    deep.appendChild(row);
    var det = el("details"); det.appendChild(el("summary", "", "What the model reads"));
    var pre = el("pre"); det.appendChild(pre);
    det.addEventListener("toggle", function () { if (det.open) pre.textContent = ctx.text(); });
    deep.appendChild(det);
  }

  function ask(deep, ctx, question) {
    if (ctx.busy) return;
    if (!ctx.msgs.length) { deep.textContent = ""; ctx.msgs.push({ role: "user", content: ctx.text() }); }
    else { ctx.msgs.push({ role: "user", content: question }); deep.appendChild(el("div", "q", question)); }
    if (ctx.askBox) { ctx.askBox.remove(); }
    var wait = el("div", "muted", "Thinking on this computer…"); deep.appendChild(wait);
    var tick = setInterval(function () {
      if (!wait.isConnected) { clearInterval(tick); return; }
      aiStatus().then(function (st) {
        var pg = st && st.progress;
        wait.textContent = pg ? (pg.phase === "download" ? "Downloading the model, first time only… " : "Loading the model… ") + (pg.pct != null ? pg.pct + "%" : "")
                              : "Thinking on this computer…";
      });
    }, 1200);
    ctx.busy = true;
    function done() { clearInterval(tick); wait.remove(); ctx.busy = false; if (ctx.msgs.length) showAskBox(deep, ctx); }
    H.send({ action: "aiAsk", messages: ctx.msgs.slice(-12) }).then(function (r) {
      if (!r || !r.ok) {
        ctx.msgs.pop(); done();
        deep.insertBefore(el("p", "err", (r && r.error) || "No answer."), ctx.askBox && ctx.askBox.parentNode ? ctx.askBox : null);
        if (!ctx.msgs.length) { var again = el("button", "lnk", "Try again"); again.addEventListener("click", function () { ask(deep, ctx, null); }); deep.appendChild(again); }
        return;
      }
      ctx.msgs.push({ role: "assistant", content: r.text });
      deep.appendChild(renderMarkdown(r.text, H));
      var f = el("div", "row");
      var cp = el("button", "lnk", "Copy answer"); cp.addEventListener("click", function () { if (H.copy) H.copy(r.text); if (H.toast) H.toast("Copied"); });
      f.appendChild(cp);
      f.appendChild(el("span", "muted", (r.model || "") + " · AI can be wrong: check before you use it."));
      deep.appendChild(f);
      done();
    }, function (err) {
      ctx.msgs.pop(); done();
      deep.appendChild(el("p", "err", "Request failed: " + ((err && err.message) || err)));
    });
  }
  function showAskBox(deep, ctx) {
    if (!ctx.askBox) {
      var box = el("div", "ask"), inp = el("input"); inp.type = "text"; inp.placeholder = "Ask a follow-up question…";
      var go = el("button", "lnk", "Ask");
      var send = function () { var q = inp.value.trim(); if (!q) return; inp.value = ""; ask(deep, ctx, q); };
      go.addEventListener("click", send);
      inp.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); send(); } });
      box.appendChild(inp); box.appendChild(go); ctx.askBox = box;
    }
    deep.appendChild(ctx.askBox);
  }

  function explainPanel(e, codeP, onClose) {
    e = e || {};
    var p = el("div", "mdt-ai-x"); p.setAttribute("role", "region"); p.setAttribute("aria-label", "Error explanation");
    /* inside the panel, clicks and double-clicks belong to the panel, not to the console row */
    ["click", "dblclick"].forEach(function (t) { p.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    var hd = el("div", "hd");
    var symbol = icon(); symbol.setAttribute("class", "sp"); hd.appendChild(symbol);
    hd.appendChild(el("span", "t", "Explanation"));
    hd.appendChild(el("span", "tag", "works offline · nothing sent"));
    var x = el("button", "x", "✕"); x.title = "Close"; x.setAttribute("aria-label", "Close explanation");
    x.addEventListener("click", function () { if (onClose) onClose(); });
    hd.appendChild(x); p.appendChild(hd);
    var bd = el("div", "bd"); p.appendChild(bd);
    p.classList.add("anim"); setTimeout(function () { p.classList.remove("anim"); }, 1300);
    var loading = el("div", "muted", "Reading the code…"); bd.appendChild(loading);
    Promise.resolve(codeP).catch(function () { return ""; }).then(function (code) {
      loading.remove();
      var entry = { type: e.type, text: e.text, stack: e.stack, src: e.src, code: code };
      var pin = pinpoint(entry);
      if (pin) {
        var c = el("div", "pin");
        var p1 = el("p"); inline(p1, pin.say); c.appendChild(p1);
        var p2 = el("p"); inline(p2, "**Fix:** " + pin.fix); c.appendChild(p2);
        bd.appendChild(c);
      }
      var info = offline(entry);
      bd.appendChild(el("div", "ttl", info.title));
      bd.appendChild(el("p", "", info.why));
      var ul = el("ul"); info.fix.forEach(function (f) { var li = el("li"); inline(li, f); ul.appendChild(li); }); bd.appendChild(ul);
      if (info.mdn) { var a = el("a", "", "Read more on MDN ↗"); a.href = info.mdn; a.target = "_blank"; a.rel = "noopener noreferrer"; var pa = el("p"); pa.appendChild(a); bd.appendChild(pa); }
      var deep = el("div", "deep"); bd.appendChild(deep);
      var ctx = { msgs: [], busy: false, askBox: null, text: function () { return payload(e, code, pin); } };
      aiStatus().then(function (st) {
        deepSection(deep, ctx, st);
        if (!deep.childNodes.length) deep.remove();
      });
    });
    return p;
  }

  var api = {
    init: init, icon: icon, explainPanel: explainPanel,
    offline: offline, redact: redact, renderMarkdown: renderMarkdown, pinpoint: pinpoint, RULES_COUNT: RULES.length
  };
  modules.MDT_AI = api;
})();

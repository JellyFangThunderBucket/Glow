/**
 * MobiDevTools v4 — built-in plugin: Pharos (page audits)
 *
 * Lighthouse-style audits that run right inside the page, on the phone:
 * Performance, Accessibility, Best Practices and SEO, each scored 0–100,
 * with the failing elements listed (tap to highlight / reveal them).
 *
 * Differences from a lab tool, stated plainly in the UI:
 *  - Metrics are measured on THIS device during THIS page load (no CPU or
 *    network throttling). "Reload & analyze" gives a clean measurement.
 *  - Metric scores use Lighthouse's log-normal scoring curves with the
 *    published mobile/desktop thresholds; weights are Pharos' own (see
 *    METRIC_WEIGHTS) because Speed Index cannot be measured in a page and
 *    Total Blocking Time needs the Long Tasks API.
 *  - Opportunities and diagnostics are informative and do not change the
 *    Performance score (same rule as Lighthouse).
 *
 * Built only on the public plugin API (see PLUGINS.md).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2l3 5h-6z", "M9 7h6l2 15H7z", "M10.5 12h3", "M10 16h4", "M4 4l3 2", "M20 4l-3 2"];
  const CATS = [
    { id: "performance", title: "Performance" },
    { id: "accessibility", title: "Accessibility" },
    { id: "best-practices", title: "Best Practices" },
    { id: "seo", title: "SEO" }
  ];

  /* ── scoring ───────────────────────────────────────────────────── */
  // Abramowitz–Stegun approximation of erf (max error 1.5e-7)
  function erf(x) {
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  // Same curve as Lighthouse: score 0.9 at p10, 0.5 at the median
  function logNormalScore(value, p10, median) {
    if (value == null || !isFinite(value)) return null;
    if (value <= 0) return 1;
    const INVERSE_ERFC_ONE_FIFTH = 0.9061938024368232;
    const xLog = Math.log(Math.max(Number.MIN_VALUE, value / median));
    const p10Log = -Math.log(Math.max(Number.MIN_VALUE, p10 / median));
    const z = xLog * INVERSE_ERFC_ONE_FIFTH / p10Log;
    const s = (1 - erf(z)) / 2;
    return Math.min(1, Math.max(0, Math.round(s * 100) / 100));
  }
  const CURVES = {
    mobile:  { fcp: [1800, 3000], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25], ttfb: [800, 1800], inp: [200, 500] },
    desktop: { fcp: [934, 1600],  lcp: [1200, 2400], tbt: [150, 350], cls: [0.1, 0.25], ttfb: [800, 1800], inp: [200, 500] }
  };
  const METRIC_WEIGHTS = { fcp: 15, lcp: 30, tbt: 25, cls: 25, ttfb: 5 };

  function catScore(audits) {
    let w = 0, s = 0;
    audits.forEach((a) => { if (a.weight > 0 && a.score != null) { w += a.weight; s += a.weight * a.score; } });
    return w ? Math.round(s / w * 100) : null;
  }
  const rating = (score) => score == null ? "na" : score >= 0.9 ? "pass" : score >= 0.5 ? "average" : "fail";

  /* ── generic helpers ───────────────────────────────────────────── */
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function fmtMs(v) { return v == null ? "—" : v >= 1000 ? (v / 1000).toFixed(1) + " s" : Math.round(v) + " ms"; }
  function fmtKB(b) { return b == null || b < 0 ? "—" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.round(b / 1024) + " KB"; }
  function hdr(list, name) { const h = (list || []).find((x) => x.name.toLowerCase() === name); return h ? h.value : ""; }
  function host(u) { try { return new URL(u).hostname; } catch (e) { return ""; } }
  function shortUrl(u) { try { const x = new URL(u); return (x.pathname.split("/").pop() || x.hostname) + (x.search ? x.search.slice(0, 30) : ""); } catch (e) { return String(u).slice(0, 60); } }

  function parseColor(c) {
    const m = /rgba?\(([^)]+)\)/.exec(c || "");
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function blend(top, bottom) {
    const a = top.a + bottom.a * (1 - top.a);
    if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / a, g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / a, b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / a, a };
  }
  function luminance(c) {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(a, b) { const l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  /* ── collect page facts once ───────────────────────────────────── */
  async function collectMetrics(api) {
    const W = api.page.window;
    const opened = api.panelOpenedAt ? api.panelOpenedAt - performance.timeOrigin : null;
    const out = { fcp: null, lcp: null, lcpEl: null, cls: 0, clsSources: [], tbt: null, ttfb: null, inp: null, longtasks: false, loaded: document.readyState === "complete" };
    const supported = (() => { try { return Array.from(W.PerformanceObserver.supportedEntryTypes || []); } catch (e) { return []; } })();
    function entries(type) {
      return new Promise((resolve) => {
        if (supported.indexOf(type) < 0) return resolve([]);
        const got = [];
        let obs;
        try {
          obs = new W.PerformanceObserver(function (list) { got.push(...list.getEntries()); });
          obs.observe(type === "event" ? { type, buffered: true, durationThreshold: 16 } : { type, buffered: true });
        } catch (e) { return resolve([]); }
        setTimeout(() => { try { obs.disconnect(); } catch (e) {} resolve(got); }, 250);
      });
    }
    const [paint, lcp, shifts, longs, events] = await Promise.all([
      entries("paint"), entries("largest-contentful-paint"), entries("layout-shift"), entries("longtask"), entries("event")]);
    /* MobiDevTools' own UI lives in the page (closed shadow root): its paints,
       shifts and the taps on the panel must not be measured as the page's. */
    const ours = (n) => {
      if (!n) return true;                                   // not exposed = inside a closed shadow root
      try { const x = (n); const ln = x.localName; if (ln === "mobidevtools-host" || ln === "mobidevtools-plugin-layer") return true;
            return !!(x.closest && x.closest("mobidevtools-host, mobidevtools-plugin-layer")); } catch (e) { return false; }
    };
    const fcpE = paint.find((e) => e.name === "first-contentful-paint");
    if (fcpE) out.fcp = fcpE.startTime;
    const pageLcp = lcp.filter((e) => !ours(e.element) || (e.element == null && e.startTime < (opened || Infinity)));
    if (pageLcp.length) { const last = pageLcp[pageLcp.length - 1]; out.lcp = last.renderTime || last.loadTime || last.startTime; out.lcpEl = last.element || null; }
    // CLS: largest session window (gap < 1 s, window < 5 s), excluding shifts after input
    let best = 0, cur = 0, start = 0, prev = 0, bestSrc = [], curSrc = [];
    shifts.forEach((e) => {
      if (e.hadRecentInput) return;
      let srcs = []; try { srcs = Array.from(e.sources || []).map((s) => s.node); } catch (x) {}
      if (srcs.length && srcs.every(ours)) return;
      if (cur && (e.startTime - prev > 1000 || e.startTime - start > 5000)) { cur = 0; curSrc = []; }
      if (!cur) start = e.startTime;
      cur += e.value; prev = e.startTime;
      try { Array.from(e.sources || []).forEach((s) => { if (s.node) curSrc.push(s.node); }); } catch (x) {}
      if (cur > best) { best = cur; bestSrc = curSrc.slice(); }
    });
    out.cls = Math.round(best * 1000) / 1000; out.clsSources = bestSrc;
    out.longtasks = supported.indexOf("longtask") >= 0;
    if (out.longtasks) {
      const from = out.fcp || 0;
      out.tbt = Math.round(longs.filter((e) => e.startTime >= from).reduce((s, e) => s + Math.max(0, e.duration - 50), 0));
    }
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav) { out.ttfb = nav.responseStart - (nav.activationStart || 0); out.domContentLoaded = nav.domContentLoadedEventEnd; out.load = nav.loadEventEnd; out.redirectCount = nav.redirectCount; out.navType = nav.type; }
    let inp = null;
    events.forEach((e) => { if ((e.interactionId || 0) > 0 && !ours(e.target) && (inp == null || e.duration > inp)) inp = e.duration; });
    out.inp = inp;
    return out;
  }

  function elementsOf(api) {
    const list = [];
    const all = document.getElementsByTagName("*");
    for (let i = 0; i < all.length && i < 30000; i++) {
      const n = all[i];
      const ln = n.localName;
      if (ln === "mobidevtools-host" || ln === "mobidevtools-plugin-layer") continue;
      list.push(n);
    }
    return list;
  }
  function visible(el) {
    try {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      const cs = getComputedStyle(el);
      return cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.01;
    } catch (e) { return false; }
  }
  function hiddenFromAT(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (n.getAttribute("aria-hidden") === "true" || n.hidden) return true;
    }
    return false;
  }
  function textOf(el, depth) {
    depth = depth || 0;
    if (depth > 20) return "";
    let s = "";
    el.childNodes.forEach((c) => {
      if (c.nodeType === 3) s += c.data;
      else if (c.nodeType === 1) {
        if (c.getAttribute("aria-hidden") === "true") return;
        const ln = c.localName;
        if (ln === "img" || (ln === "input" && c.type === "image")) s += " " + (c.getAttribute("alt") || "");
        else if (ln === "svg") s += " " + ((c.querySelector("title") || {}).textContent || c.getAttribute("aria-label") || "");
        else if (c.getAttribute("aria-label")) s += " " + c.getAttribute("aria-label");
        else s += " " + textOf(c, depth + 1);
      }
    });
    return s.replace(/\s+/g, " ").trim();
  }
  function accName(el) {
    const lb = el.getAttribute("aria-labelledby");
    if (lb) { const t = lb.split(/\s+/).map((id) => { const r = document.getElementById(id); return r ? r.textContent : ""; }).join(" ").trim(); if (t) return t; }
    const al = (el.getAttribute("aria-label") || "").trim(); if (al) return al;
    const ln = el.localName;
    if (ln === "input" || ln === "select" || ln === "textarea") {
      try { const labels = Array.from(el.labels || []); const t = labels.map((l) => l.textContent).join(" ").trim(); if (t) return t; } catch (e) {}
      if (ln === "input" && /^(submit|reset|button)$/.test(el.type)) return el.value || (el.type === "submit" ? "Submit" : el.type === "reset" ? "Reset" : "");
      if (ln === "input" && el.type === "image") return el.getAttribute("alt") || "";
    }
    if (ln === "img") return el.getAttribute("alt") || "";
    const t = textOf(el); if (t) return t;
    return (el.getAttribute("title") || "").trim();
  }

  /* ── the audits ────────────────────────────────────────────────── */
  /* Every audit: { id, cat, weight, title, failTitle, desc, run(ctx) → result }
     result: { score: 0..1 | null (not applicable), display?, items?: [{ node?, url?, text, value? }] } */
  const A = [];
  const add = (a) => A.push(a);
  const items = (arr, max) => arr.slice(0, max || 30);

  /* Performance — metrics */
  function metricAudit(key, title, unit, desc) {
    add({ id: "metric-" + key, cat: "performance", metric: key, weight: METRIC_WEIGHTS[key] || 0, title, desc,
      run(ctx) {
        const v = ctx.m[key];
        if (key === "tbt" && !ctx.m.longtasks) return { score: null, display: "n/a", note: "Firefox does not expose the Long Tasks API; the weight is redistributed." };
        if (v == null) return { score: null, display: "n/a" };
        const c = CURVES[ctx.mode][key];
        const its = [];
        if (key === "lcp" && ctx.m.lcpEl) its.push({ node: ctx.m.lcpEl, text: "Largest Contentful Paint element" });
        if (key === "cls") ctx.m.clsSources.slice(0, 10).forEach((n) => its.push({ node: n, text: "Shifted element" }));
        return { score: logNormalScore(v, c[0], c[1]), display: unit === "ms" ? fmtMs(v) : v.toFixed(3), numeric: v, items: its };
      } });
  }
  metricAudit("fcp", "First Contentful Paint", "ms", "Time until the first text or image is painted.");
  metricAudit("lcp", "Largest Contentful Paint", "ms", "Time until the largest text block or image in the viewport is painted.");
  metricAudit("tbt", "Total Blocking Time", "ms", "Sum of the main-thread blocking time (tasks over 50 ms) after First Contentful Paint.");
  metricAudit("cls", "Cumulative Layout Shift", "", "How much visible content moves unexpectedly while the page loads (largest 5 s session window).");
  metricAudit("ttfb", "Time to First Byte", "ms", "Time until the first byte of the document arrives from the server.");
  add({ id: "metric-inp", cat: "performance", metric: "inp", weight: 0, title: "Interaction to Next Paint", desc: "Worst delay between a tap/click/key press and the next frame, measured on your interactions with this page. Interact with the page, then analyze again.",
    run(ctx) { const v = ctx.m.inp; if (v == null) return { score: null, display: "no interactions" }; const c = CURVES[ctx.mode].inp; return { score: logNormalScore(v, c[0], c[1]), display: fmtMs(v), numeric: v }; } });

  /* Performance — opportunities & diagnostics (weight 0) */
  add({ id: "render-blocking", cat: "performance", weight: 0, group: "opportunity", title: "No render-blocking resources", failTitle: "Eliminate render-blocking resources",
    desc: "Scripts in <head> without async/defer and stylesheets block the first paint. Inline critical CSS, defer the rest, and load scripts with defer or async.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("head script[src]").forEach((s) => { if (!s.async && !s.defer && s.type !== "module") out.push({ node: s, url: s.src, text: "script", value: ctx.sizeOf(s.src) }); });
      document.querySelectorAll('head link[rel~="stylesheet"]').forEach((l) => {
        const media = l.media || "all";
        let applies = true; try { applies = matchMedia(media).matches; } catch (e) {}
        if (!l.disabled && applies) out.push({ node: l, url: l.href, text: "stylesheet", value: ctx.sizeOf(l.href) });
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " resource" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "total-byte-weight", cat: "performance", weight: 0, group: "diagnostic", title: "Avoids enormous network payloads", failTitle: "Avoid enormous network payloads",
    desc: "Large pages cost users money on mobile data and load slowly. Total transferred size of all requests of this page.",
    run(ctx) {
      const total = ctx.pageNet.reduce((s, n) => s + Math.max(0, n.size || 0), 0);
      const biggest = ctx.pageNet.filter((n) => n.size > 0).sort((a, b) => b.size - a.size).slice(0, 10).map((n) => ({ url: n.url, text: n.type, value: n.size }));
      return { score: logNormalScore(total, 2667 * 1024, 4000 * 1024), display: fmtKB(total), items: biggest };
    } });
  add({ id: "text-compression", cat: "performance", weight: 0, group: "opportunity", title: "Text resources are compressed", failTitle: "Enable text compression",
    desc: "Text resources (HTML, JS, CSS, JSON, SVG) should be served with gzip, brotli or zstd compression.",
    run(ctx) {
      const out = ctx.pageNet.filter((n) => !n.fromCache && n.size > 1400 && n.status === 200 && /^(doc|script|css|xhr)$/.test(n.type) && /(html|javascript|css|json|xml|svg|text)/.test(n.mime || "") && !hdr(n.resHeaders, "content-encoding"))
        .map((n) => ({ url: n.url, text: n.mime, value: n.size }));
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value * 0.7, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "cache-ttl", cat: "performance", weight: 0, group: "diagnostic", title: "Static assets use an efficient cache policy", failTitle: "Serve static assets with an efficient cache policy",
    desc: "A long cache lifetime (Cache-Control max-age of at least 7 days for versioned assets) speeds up repeat visits.",
    run(ctx) {
      const out = [];
      ctx.pageNet.forEach((n) => {
        if (!/^(script|css|img|font|media)$/.test(n.type) || n.status !== 200) return;
        const cc = hdr(n.resHeaders, "cache-control").toLowerCase();
        const m = /max-age=(\d+)/.exec(cc);
        let ttl = m ? +m[1] : null;
        if (ttl == null) { const ex = Date.parse(hdr(n.resHeaders, "expires")); if (ex) ttl = Math.round((ex - Date.now()) / 1000); }
        if (/no-store|no-cache/.test(cc)) ttl = 0;
        if (ttl == null || ttl < 7 * 86400) out.push({ url: n.url, text: ttl == null ? "no cache policy" : ttl === 0 ? "not cacheable" : "cached " + (ttl < 3600 ? Math.round(ttl / 60) + " min" : ttl < 86400 ? Math.round(ttl / 3600) + " h" : Math.round(ttl / 86400) + " d"), value: n.size });
      });
      return { score: out.length ? (out.length < 3 ? 0.5 : 0) : 1, display: out.length ? out.length + " resource" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "modern-image-formats", cat: "performance", weight: 0, group: "opportunity", title: "Images use modern formats", failTitle: "Serve images in modern formats",
    desc: "WebP and AVIF usually compress 25–50% better than JPEG and PNG at the same quality.",
    run(ctx) {
      const out = ctx.pageNet.filter((n) => n.type === "img" && n.size > 50 * 1024 && /image\/(jpeg|png|gif|bmp)/.test(n.mime || "")).map((n) => ({ url: n.url, text: n.mime, value: n.size }));
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value * 0.35, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "properly-sized-images", cat: "performance", weight: 0, group: "opportunity", title: "Images are properly sized", failTitle: "Properly size images",
    desc: "Images much larger than their displayed size (× device pixel ratio) waste bandwidth. Use srcset/sizes or resize them.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.complete || !img.naturalWidth || !visible(img)) return;
        const r = img.getBoundingClientRect();
        const need = r.width * r.height * Math.min(ctx.dpr, 2) * Math.min(ctx.dpr, 2);
        const have = img.naturalWidth * img.naturalHeight;
        if (need > 0 && have > need * 2.25 && have > 120000) {
          const size = ctx.sizeOf(img.currentSrc || img.src);
          out.push({ node: img, url: img.currentSrc || img.src, text: img.naturalWidth + "×" + img.naturalHeight + " shown at " + Math.round(r.width) + "×" + Math.round(r.height), value: size > 0 ? Math.round(size * (1 - need / have)) : null });
        }
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " image" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "offscreen-images", cat: "performance", weight: 0, group: "opportunity", title: "Offscreen images are lazy-loaded", failTitle: "Defer offscreen images",
    desc: "Images far below the first screen should use loading=\"lazy\" so they do not compete with critical resources.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("img").forEach((img) => {
        if (img.loading === "lazy" || !img.src) return;
        const top = img.getBoundingClientRect().top + scrollY;
        if (top > ctx.vh * 2 && (ctx.sizeOf(img.currentSrc || img.src) > 10 * 1024)) out.push({ node: img, url: img.currentSrc || img.src, text: "at " + Math.round(top) + " px", value: ctx.sizeOf(img.currentSrc || img.src) });
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " image" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "lcp-lazy-loaded", cat: "performance", weight: 0, group: "diagnostic", title: "Largest Contentful Paint image is not lazy-loaded", failTitle: "Largest Contentful Paint image was lazy-loaded",
    desc: "The LCP image should load as early as possible: remove loading=\"lazy\" from it and consider fetchpriority=\"high\".",
    run(ctx) {
      const el = ctx.m.lcpEl;
      if (!el || el.localName !== "img") return { score: null };
      return { score: el.loading === "lazy" ? 0 : 1, items: [{ node: el, text: el.loading === "lazy" ? "loading=\"lazy\"" : "LCP image" }] };
    } });
  add({ id: "dom-size", cat: "performance", weight: 0, group: "diagnostic", title: "Avoids an excessive DOM size", failTitle: "Avoid an excessive DOM size",
    desc: "A large DOM increases memory use, style recalculation and layout cost. Lighthouse flags pages above ~1,400 elements.",
    run(ctx) {
      let maxDepth = 0, deepest = null, maxKids = 0, widest = null;
      ctx.all.forEach((el) => {
        if (el.childElementCount > maxKids) { maxKids = el.childElementCount; widest = el; }
      });
      ctx.all.slice(0, 5000).forEach((el) => { let d = 0; for (let n = el; n; n = n.parentElement) d++; if (d > maxDepth) { maxDepth = d; deepest = el; } });
      const n = ctx.all.length;
      return { score: logNormalScore(n, 818, 1400), display: n.toLocaleString("en") + " elements",
        items: [{ text: "Total elements", value: n, raw: true }, { node: deepest, text: "Maximum depth: " + maxDepth }, { node: widest, text: "Maximum children: " + maxKids }] };
    } });
  add({ id: "font-display", cat: "performance", weight: 0, group: "diagnostic", title: "Text stays visible while web fonts load", failTitle: "Ensure text remains visible during webfont load",
    desc: "Use font-display: swap (or optional) in @font-face so text is shown with a fallback font while the web font downloads.",
    run(ctx) {
      const out = []; let seen = 0;
      ctx.rules((r, sheet) => {
        if (r.type !== 5) return;
        seen++;
        const fd = (r.style.getPropertyValue("font-display") || "").trim();
        if (!fd || fd === "auto" || fd === "block") out.push({ url: sheet.href || location.href, text: (r.style.getPropertyValue("font-family") || "font") + (fd ? " (font-display: " + fd + ")" : " (no font-display)") });
      });
      if (!seen) return { score: null };
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " font" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "unused-css", cat: "performance", weight: 0, group: "opportunity", title: "No large amount of unused CSS", failTitle: "Reduce unused CSS",
    desc: "Rules whose selectors match nothing on this page (checked now, pseudo-classes ignored). Split CSS per page or remove dead rules. Content that appears later (menus, modals) can make rules look unused.",
    async run(ctx) {
      const per = new Map(); let n = 0;
      const DYN = /::?(hover|focus|focus-within|focus-visible|active|visited|link|any-link|target|checked|disabled|enabled|placeholder-shown|before|after|first-letter|first-line|selection|placeholder|marker|backdrop|-moz-[\w-]+|-webkit-[\w-]+|-ms-[\w-]+)(\([^)]*\))?/g;
      const list = [];
      ctx.rules((r, sheet) => { if (r.type === 1) list.push([r, sheet]); }, true);
      for (let i = 0; i < list.length; i++) {
        const [r, sheet] = list[i];
        if (i % 400 === 0) await tick();
        const key = sheet.href || "inline <style>";
        let st = per.get(key); if (!st) { st = { total: 0, unused: 0 }; per.set(key, st); }
        const len = (r.cssText || "").length; st.total += len;
        const sels = String(r.selectorText).split(",").map((s) => s.replace(DYN, "").trim() || "*");
        let used = false;
        for (const s of sels) { try { if (document.querySelector(s)) { used = true; break; } } catch (e) { used = true; break; } }
        if (!used) st.unused += len;
        n++;
      }
      const out = [];
      per.forEach((st, url) => { if (st.unused > 2048) out.push({ url, text: Math.round(st.unused / Math.max(1, st.total) * 100) + "% unused", value: st.unused }); });
      out.sort((a, b) => b.value - a.value);
      const waste = out.reduce((s, x) => s + x.value, 0);
      if (!n) return { score: null };
      return { score: waste > 20 * 1024 ? 0 : waste > 10 * 1024 ? 0.5 : 1, display: waste > 2048 ? "≈ " + fmtKB(waste) + " unused" : "", items: items(out) };
    } });
  add({ id: "unminified", cat: "performance", weight: 0, group: "opportunity", title: "JavaScript and CSS are minified", failTitle: "Minify JavaScript and CSS",
    desc: "Comments and whitespace in shipped JS/CSS cost bytes and parse time. Estimated from the files of this page.",
    async run(ctx) {
      const files = ctx.pageNet.filter((n) => (n.type === "script" || n.type === "css") && n.status === 200 && n.method === "GET").slice(0, 15);
      const out = [];
      for (const f of files) {
        let txt = "";
        try { const r = await fetch(f.url, { cache: "force-cache", credentials: (function () { try { return new URL(f.url, location.href).origin === location.origin ? "include" : "omit"; } catch (e) { return "omit"; } })() }); txt = await r.text(); } catch (e) { continue; }
        if (txt.length > 1024 * 1024 || txt.length < 2048) continue;
        const comments = (txt.match(/\/\*[\s\S]*?\*\//g) || []).reduce((s, c) => s + c.length, 0) + (f.type === "script" ? (txt.match(/^\s*\/\/.*$/gm) || []).reduce((s, c) => s + c.length, 0) : 0);
        const indent = (txt.match(/^[ \t]+/gm) || []).reduce((s, c) => s + c.length, 0);
        const blank = (txt.match(/\n\s*\n/g) || []).length;
        const waste = comments + indent + blank;
        if (waste > 4096 && waste / txt.length > 0.1) out.push({ url: f.url, text: Math.round(waste / txt.length * 100) + "% removable", value: waste });
      }
      if (!files.length) return { score: null };
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "third-parties", cat: "performance", weight: 0, group: "diagnostic", title: "Third-party code", failTitle: "Reduce the impact of third-party code",
    desc: "Requests to other sites (analytics, ads, widgets, CDNs). Requests Firefox classifies as trackers are marked.",
    run(ctx) {
      const by = new Map();
      ctx.pageNet.forEach((n) => {
        if (!n.thirdParty) return;
        const h = host(n.url); const s = by.get(h) || { req: 0, bytes: 0, tracker: false };
        s.req++; s.bytes += Math.max(0, n.size || 0);
        if (n.classification && n.classification.thirdParty && n.classification.thirdParty.length) s.tracker = true;
        by.set(h, s);
      });
      const out = Array.from(by.entries()).sort((a, b) => b[1].bytes - a[1].bytes).map(([h, s]) => ({ text: h + " · " + s.req + " req" + (s.tracker ? " · tracker" : ""), value: s.bytes }));
      const bytes = out.reduce((s, x) => s + x.value, 0);
      if (!out.length) return { score: 1, display: "none" };
      return { score: bytes > 500 * 1024 ? 0 : bytes > 150 * 1024 ? 0.5 : 1, display: out.length + " domain" + (out.length > 1 ? "s" : "") + " · " + fmtKB(bytes), items: items(out) };
    } });
  add({ id: "redirects", cat: "performance", weight: 0, group: "opportunity", title: "No document redirects", failTitle: "Avoid multiple page redirects",
    desc: "Each redirect of the main document adds a full network round trip before anything can load.",
    run(ctx) {
      const r = ctx.m.redirectCount || 0;
      const hops = ctx.pageNet.filter((n) => n.type === "doc" && n.status >= 300 && n.status < 400).map((n) => ({ url: n.url, text: String(n.status) + " → " + hdr(n.resHeaders, "location") }));
      const count = Math.max(r, hops.length);
      return { score: count > 1 ? 0 : count === 1 ? 0.5 : 1, display: count ? count + " redirect" + (count > 1 ? "s" : "") : "", items: hops };
    } });

  /* Accessibility */
  add({ id: "image-alt", cat: "accessibility", weight: 10, title: "Image elements have [alt] attributes", failTitle: "Image elements do not have [alt] attributes",
    desc: "Informative images need a short text alternative; decorative images should use alt=\"\".",
    run(ctx) {
      const imgs = Array.from(document.querySelectorAll('img, input[type="image"], [role="img"]')).filter((e) => !hiddenFromAT(e));
      if (!imgs.length) return { score: null };
      const bad = imgs.filter((e) => e.localName === "img" || e.localName === "input" ? !e.hasAttribute("alt") && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && e.getAttribute("role") !== "presentation" && e.getAttribute("role") !== "none" : !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: n.currentSrc || n.src || n.localName }))) };
    } });
  add({ id: "button-name", cat: "accessibility", weight: 10, title: "Buttons have an accessible name", failTitle: "Buttons do not have an accessible name",
    desc: "Screen readers announce a button by its name: give it text, aria-label or aria-labelledby.",
    run(ctx) {
      const els = Array.from(document.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]')).filter((e) => !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + ">" }))) };
    } });
  add({ id: "link-name", cat: "accessibility", weight: 7, title: "Links have a discernible name", failTitle: "Links do not have a discernible name",
    desc: "Link text (or aria-label) tells users where the link goes; icon-only links need a label.",
    run(ctx) {
      const els = Array.from(document.querySelectorAll("a[href], [role=link]")).filter((e) => !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: n.getAttribute("href") || "link" }))) };
    } });
  add({ id: "label", cat: "accessibility", weight: 7, title: "Form elements have associated labels", failTitle: "Form elements do not have associated labels",
    desc: "Every input, select and textarea needs a <label>, aria-label or aria-labelledby (a placeholder is not a label).",
    run(ctx) {
      const els = Array.from(document.querySelectorAll("input, select, textarea")).filter((e) => !/^(hidden|submit|reset|button|image)$/.test(e.type) && !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.labels && e.labels.length && Array.from(e.labels).some((l) => l.textContent.trim())) || e.getAttribute("title")));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + (n.type ? " type=" + n.type : "") + (n.name ? " name=" + n.name : "") + ">" }))) };
    } });
  add({ id: "color-contrast", cat: "accessibility", weight: 7, title: "Text has sufficient color contrast", failTitle: "Background and foreground colors do not have a sufficient contrast ratio",
    desc: "WCAG AA: at least 4.5:1 for normal text and 3:1 for large text (24 px, or 18.66 px bold). Text over images or gradients is skipped.",
    async run(ctx) {
      const bad = []; let checked = 0, skipped = 0;
      for (let i = 0; i < ctx.all.length && checked < 2500; i++) {
        const el = ctx.all[i];
        if (i % 300 === 0) await tick();
        let hasText = false;
        for (const c of el.childNodes) if (c.nodeType === 3 && c.data.trim().length > 1) { hasText = true; break; }
        if (!hasText || /^(script|style|noscript|template|option)$/.test(el.localName) || hiddenFromAT(el) || !visible(el)) continue;
        const cs = getComputedStyle(el);
        let fg = parseColor(cs.color); if (!fg) continue;
        let bg = { r: 255, g: 255, b: 255, a: 1 }, layers = [], uncertain = false;
        for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (s.backgroundImage && s.backgroundImage !== "none") { uncertain = true; break; }
          const c = parseColor(s.backgroundColor);
          if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
        }
        if (uncertain) { skipped++; continue; }
        for (let k = layers.length - 1; k >= 0; k--) bg = blend(layers[k], bg);
        if (fg.a < 1) fg = blend(fg, bg);
        checked++;
        const ratio = contrast(fg, bg);
        const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
        const large = size >= 24 || (bold && size >= 18.66);
        const need = large ? 3 : 4.5;
        if (ratio < need) bad.push({ node: el, text: ratio.toFixed(2) + ":1 (needs " + need + ":1) · " + el.textContent.trim().slice(0, 40) });
      }
      if (!checked) return { score: null };
      return { score: bad.length ? 0 : 1, display: bad.length ? bad.length + " element" + (bad.length > 1 ? "s" : "") : "", items: items(bad), note: skipped ? skipped + " text element(s) over images/gradients need a manual check." : "" };
    } });
  add({ id: "document-title", cat: "accessibility", weight: 7, title: "Document has a <title> element", failTitle: "Document doesn't have a <title> element",
    desc: "The title is the first thing screen readers announce and what users see in tabs and search results.",
    run() { return { score: document.title.trim() ? 1 : 0, display: document.title.trim().slice(0, 50) }; } });
  add({ id: "html-has-lang", cat: "accessibility", weight: 7, title: "<html> has a valid [lang] attribute", failTitle: "<html> element does not have a valid [lang] attribute",
    desc: "The language lets screen readers pronounce the text correctly.",
    run() {
      const l = document.documentElement.getAttribute("lang") || "";
      const ok = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/i.test(l.trim());
      return { score: ok ? 1 : 0, display: l || "missing" };
    } });
  add({ id: "meta-viewport", cat: "accessibility", weight: 10, title: "Zooming and scaling are allowed", failTitle: "[user-scalable=\"no\"] is used or [maximum-scale] is less than 5",
    desc: "Users with low vision rely on pinch-zoom. Do not disable it in the viewport meta tag.",
    run() {
      const m = document.querySelector('meta[name="viewport"]');
      if (!m) return { score: null };
      const c = (m.content || "").toLowerCase().replace(/\s+/g, "");
      const noScale = /user-scalable=(no|0)/.test(c);
      const mx = /maximum-scale=([\d.]+)/.exec(c);
      const bad = noScale || (mx && parseFloat(mx[1]) < 5);
      return { score: bad ? 0 : 1, display: bad ? m.content : "", items: bad ? [{ node: m, text: m.content }] : [] };
    } });
  add({ id: "duplicate-id-aria", cat: "accessibility", weight: 10, title: "Referenced IDs are unique", failTitle: "IDs used by ARIA and labels are not unique",
    desc: "IDs referenced by label[for], aria-labelledby, aria-describedby or aria-controls must be unique.",
    run() {
      const refs = new Set();
      document.querySelectorAll("label[for]").forEach((l) => refs.add(l.htmlFor));
      document.querySelectorAll("[aria-labelledby],[aria-describedby],[aria-controls],[aria-owns]").forEach((e) => ["aria-labelledby", "aria-describedby", "aria-controls", "aria-owns"].forEach((a) => (e.getAttribute(a) || "").split(/\s+/).forEach((id) => id && refs.add(id))));
      const bad = [];
      refs.forEach((id) => { let n = 0; try { n = document.querySelectorAll("#" + CSS.escape(id)).length; } catch (e) {} if (n > 1) bad.push({ node: document.getElementById(id), text: "#" + id + " × " + n }); });
      if (!refs.size) return { score: null };
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "heading-order", cat: "accessibility", weight: 3, title: "Heading levels only increase by one", failTitle: "Heading elements are not in a sequentially-descending order",
    desc: "Skipping levels (h2 → h4) breaks the outline screen-reader users navigate by.",
    run() {
      const hs = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).filter((h) => !hiddenFromAT(h));
      if (!hs.length) return { score: null };
      const bad = []; let prev = 0;
      hs.forEach((h) => { const l = +h.localName[1]; if (prev && l > prev + 1) bad.push({ node: h, text: "h" + prev + " → h" + l + " · " + h.textContent.trim().slice(0, 40) }); prev = l; });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "frame-title", cat: "accessibility", weight: 7, title: "<frame> and <iframe> elements have a title", failTitle: "<frame> or <iframe> elements do not have a title",
    desc: "A title describes the frame's content to screen-reader users.",
    run() {
      const fr = Array.from(document.querySelectorAll("iframe, frame")).filter((f) => !hiddenFromAT(f) && visible(f));
      if (!fr.length) return { score: null };
      const bad = fr.filter((f) => !(f.title || f.getAttribute("aria-label")));
      return { score: bad.length ? 0 : 1, items: bad.map((f) => ({ node: f, url: f.src, text: "iframe" })) };
    } });
  add({ id: "tabindex", cat: "accessibility", weight: 7, title: "No element has a [tabindex] greater than 0", failTitle: "Some elements have a [tabindex] value greater than 0",
    desc: "Positive tabindex values create a confusing focus order. Use 0 or -1 and fix the DOM order instead.",
    run() {
      const bad = Array.from(document.querySelectorAll("[tabindex]")).filter((e) => parseInt(e.getAttribute("tabindex"), 10) > 0);
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "tabindex=" + n.getAttribute("tabindex") }))) };
    } });
  const ROLES = new Set("alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main mark marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem doc-abstract doc-acknowledgments doc-afterword doc-appendix doc-backlink doc-biblioentry doc-bibliography doc-biblioref doc-chapter doc-colophon doc-conclusion doc-cover doc-credit doc-credits doc-dedication doc-endnote doc-endnotes doc-epigraph doc-epilogue doc-errata doc-example doc-footnote doc-foreword doc-glossary doc-glossref doc-index doc-introduction doc-noteref doc-notice doc-pagebreak doc-pagelist doc-part doc-preface doc-prologue doc-pullquote doc-qna doc-subtitle doc-tip doc-toc graphics-document graphics-object graphics-symbol".split(" "));
  add({ id: "aria-roles", cat: "accessibility", weight: 7, title: "[role] values are valid", failTitle: "[role] values are not valid",
    desc: "Misspelled or invented roles are ignored by assistive technology.",
    run() {
      const els = Array.from(document.querySelectorAll("[role]"));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !e.getAttribute("role").trim().split(/\s+/).some((r) => ROLES.has(r)));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "role=" + n.getAttribute("role") }))) };
    } });
  add({ id: "aria-hidden-focus", cat: "accessibility", weight: 7, title: "[aria-hidden=\"true\"] elements contain no focusable descendants", failTitle: "[aria-hidden=\"true\"] elements contain focusable descendants",
    desc: "Focusable elements inside aria-hidden content are reachable by keyboard but invisible to screen readers.",
    run() {
      const hid = Array.from(document.querySelectorAll('[aria-hidden="true"]'));
      if (!hid.length) return { score: null };
      const bad = [];
      hid.forEach((h) => h.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach((f) => { if (f.getAttribute("tabindex") !== "-1" && !f.disabled && visible(f)) bad.push({ node: f, text: "<" + f.localName + "> inside aria-hidden" }); }));
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "list", cat: "accessibility", weight: 7, title: "Lists contain only <li> elements", failTitle: "Lists do not contain only <li> elements",
    desc: "<ul> and <ol> may only contain <li>, <script> and <template> as direct children.",
    run() {
      const lists = Array.from(document.querySelectorAll("ul, ol"));
      if (!lists.length) return { score: null };
      const bad = lists.filter((l) => Array.from(l.children).some((c) => !/^(li|script|template)$/.test(c.localName) && !/^(listitem|none|presentation)$/.test(c.getAttribute("role") || "")));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + "> with non-<li> children" }))) };
    } });
  add({ id: "target-size", cat: "accessibility", weight: 7, title: "Touch targets are large enough", failTitle: "Touch targets are smaller than 24×24 px",
    desc: "WCAG 2.2 (2.5.8): interactive targets should be at least 24×24 CSS pixels, unless a 24 px circle centred on them does not touch any other target. Links inside a sentence are exempt.",
    run(ctx) {
      const bad = [];
      const targets = [];
      document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="checkbox"], [role="tab"]').forEach((e) => {
        if (hiddenFromAT(e) || !visible(e)) return;
        targets.push({ e, r: e.getBoundingClientRect() });
      });
      const small = targets.filter((t) => t.r.width < 24 || t.r.height < 24);
      const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      const circleHitsRect = (c, r) => { const dx = Math.max(r.left - c.x, 0, c.x - r.right), dy = Math.max(r.top - c.y, 0, c.y - r.bottom); return dx * dx + dy * dy < 144; };
      small.forEach((t) => {
        const e = t.e, r = t.r;
        if (e.localName === "a" && getComputedStyle(e).display === "inline" && e.parentElement && e.parentElement.textContent.trim().length > e.textContent.trim().length + 20) return;
        const c = center(r);
        // spacing exception: the 24 px circle touches no other target and no other small target's circle
        const crowded = targets.some((o) => o !== t && !o.e.contains(e) && !e.contains(o.e) && circleHitsRect(c, o.r)) ||
                        small.some((o) => o !== t && Math.hypot(center(o.r).x - c.x, center(o.r).y - c.y) < 24);
        if (!crowded) return;
        bad.push({ node: e, text: Math.round(r.width) + "×" + Math.round(r.height) + " px · " + (accName(e) || e.localName).slice(0, 30) });
      });
      return { score: bad.length ? (bad.length < 3 ? 0.5 : 0) : 1, display: bad.length ? bad.length + " target" + (bad.length > 1 ? "s" : "") : "", items: items(bad) };
    } });
  add({ id: "bypass", cat: "accessibility", weight: 3, title: "The page has a main landmark or a skip link", failTitle: "The page does not have a main landmark or skip link",
    desc: "A <main> element (or a \"skip to content\" link) lets keyboard and screen-reader users jump past repeated navigation.",
    run() {
      const ok = document.querySelector('main, [role="main"]') || Array.from(document.querySelectorAll('a[href^="#"]')).slice(0, 3).some((a) => /skip|content|main/i.test(a.textContent));
      return { score: ok ? 1 : 0 };
    } });
  add({ id: "video-caption", cat: "accessibility", weight: 10, title: "<video> elements have captions", failTitle: "<video> elements do not contain a <track> element with [kind=\"captions\"]",
    desc: "Captions make video content available to deaf and hard-of-hearing users.",
    run() {
      const v = Array.from(document.querySelectorAll("video")).filter(visible);
      if (!v.length) return { score: null };
      const bad = v.filter((x) => !x.querySelector('track[kind="captions"], track[kind="subtitles"]') && !x.muted);
      return { score: bad.length ? 0 : 1, items: bad.map((n) => ({ node: n, text: n.currentSrc || "video" })) };
    } });

  /* Best practices */
  const isLocal = () => /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.hostname.endsWith(".localhost");
  add({ id: "is-on-https", cat: "best-practices", weight: 5, title: "Uses HTTPS", failTitle: "Does not use HTTPS",
    desc: "All pages should be served over HTTPS, and should not load insecure (http://) sub-resources.",
    run(ctx) {
      const pageOk = location.protocol === "https:" || isLocal();
      const mixed = ctx.pageNet.filter((n) => /^http:/.test(n.url) && !/^http:\/\/(localhost|127\.)/.test(n.url));
      return { score: pageOk && !mixed.length ? 1 : 0, display: pageOk ? (mixed.length ? mixed.length + " insecure request" + (mixed.length > 1 ? "s" : "") : "") : "page served over http", items: items(mixed.map((n) => ({ url: n.url, text: n.type }))) };
    } });
  add({ id: "errors-in-console", cat: "best-practices", weight: 5, title: "No browser errors logged to the console", failTitle: "Browser errors were logged to the console",
    desc: "Errors in the console point to unresolved problems: failed requests, script errors, CSP blocks.",
    run(ctx) {
      const errs = ctx.logs.filter((l) => l.type === "error" && !l.restored);
      return { score: errs.length ? 0 : 1, display: errs.length ? errs.length + " error" + (errs.length > 1 ? "s" : "") : "", items: items(errs.map((e) => ({ text: e.text.slice(0, 160), src: e.source }))) };
    } });
  add({ id: "image-aspect-ratio", cat: "best-practices", weight: 5, title: "Displays images with correct aspect ratio", failTitle: "Displays images with incorrect aspect ratio",
    desc: "Images displayed with a different aspect ratio than their natural one look stretched (use object-fit or matching dimensions).",
    run() {
      const bad = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.naturalWidth || !visible(img)) return;
        const cs = getComputedStyle(img); if (cs.objectFit && cs.objectFit !== "fill") return;
        const r = img.getBoundingClientRect(); if (r.width < 5 || r.height < 5) return;
        const nat = img.naturalWidth / img.naturalHeight, disp = r.width / r.height;
        if (Math.abs(nat - disp) / nat > 0.05) bad.push({ node: img, text: "natural " + nat.toFixed(2) + " · displayed " + disp.toFixed(2) });
      });
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "image-size-responsive", cat: "best-practices", weight: 5, title: "Serves images with appropriate resolution", failTitle: "Serves images with low resolution",
    desc: "Images should have at least the displayed size × device pixel ratio (up to 2×), or they look blurry.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.naturalWidth || !visible(img) || /\.svg(\?|$)/i.test(img.currentSrc || img.src)) return;
        const r = img.getBoundingClientRect(); if (r.width < 32) return;
        const need = r.width * Math.min(ctx.dpr, 2) * 0.75;
        if (img.naturalWidth < need) bad.push({ node: img, text: img.naturalWidth + " px wide, needs ≥ " + Math.round(need) });
      });
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "doctype", cat: "best-practices", weight: 5, title: "Page has the HTML doctype", failTitle: "Page lacks the HTML doctype, thus triggering quirks-mode",
    desc: "<!DOCTYPE html> prevents the browser from using quirks mode.",
    run() { return { score: document.doctype && document.doctype.name.toLowerCase() === "html" && document.compatMode === "CSS1Compat" ? 1 : 0, display: document.compatMode }; } });
  add({ id: "charset", cat: "best-practices", weight: 5, title: "Properly defines charset", failTitle: "Charset declaration is missing or occurs too late in the HTML",
    desc: "Declare UTF-8 in the Content-Type header or with <meta charset> in the first 1024 bytes.",
    run(ctx) {
      const ct = ctx.doc ? hdr(ctx.doc.resHeaders, "content-type") : "";
      const meta = document.querySelector("meta[charset], meta[http-equiv='Content-Type' i]");
      return { score: /charset=/i.test(ct) || meta ? 1 : 0, display: document.characterSet };
    } });
  add({ id: "passive-listeners", cat: "best-practices", weight: 5, title: "Uses passive listeners to improve scrolling performance", failTitle: "Does not use passive listeners to improve scrolling performance",
    desc: "touchstart, touchmove and wheel listeners on the document should be {passive: true} unless they call preventDefault(), or scrolling waits for them.",
    run(ctx) {
      if (!ctx.api.page.listenerTracking) return { score: null, display: "n/a" };
      const bad = [];
      [[window, "window"], [document, "document"], [document.documentElement, "html"], [document.body, "body"]].forEach(([t, name]) => {
        if (!t) return;
        (ctx.api.page.listeners(t) || []).forEach((l) => { if (/^(touchstart|touchmove|wheel|mousewheel)$/.test(l.type) && !l.passive) bad.push({ text: name + " · " + l.type + (l.where ? " · " + l.where.split("@").pop() : "") }); });
      });
      const r = { score: bad.length ? 0 : 1, items: bad };
      if (!ctx.api.page.earlyCapture) r.note = "Reload & analyze to include listeners added during page start-up.";
      return r;
    } });
  add({ id: "no-unload-listeners", cat: "best-practices", weight: 5, title: "Avoids unload event listeners", failTitle: "Registers an unload listener",
    desc: "unload handlers are unreliable on mobile and disable the back/forward cache. Use pagehide or visibilitychange.",
    run(ctx) {
      const bad = [];
      try { if (window && window.onunload) bad.push({ text: "window.onunload" }); } catch (e) {}
      if (ctx.api.page.listenerTracking) (ctx.api.page.listeners(window) || []).forEach((l) => { if (l.type === "unload") bad.push({ text: "window unload listener" + (l.where ? " · " + l.where.split("@").pop() : "") }); });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "js-libraries", cat: "best-practices", weight: 5, title: "Avoids front-end JavaScript libraries with known security vulnerabilities", failTitle: "Includes front-end JavaScript libraries with known security vulnerabilities",
    desc: "Libraries detected on the page; outdated versions with published vulnerabilities are flagged.",
    run(ctx) {
      const W = ctx.api.page.window, found = [], bad = [];
      const g = (fn) => { try { return fn(); } catch (e) { return null; } };
      const ver = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
      const jq = g(() => W.jQuery && W.jQuery.fn && W.jQuery.fn.jquery);
      if (jq) { found.push("jQuery " + jq); if (ver(jq, "3.5.0") < 0) bad.push({ text: "jQuery " + jq + " — XSS in htmlPrefilter (CVE-2020-11022, CVE-2020-11023); update to ≥ 3.5.0" }); }
      const lo = g(() => W._ && W._.VERSION && typeof W._.debounce === "function" && W._.VERSION);
      if (lo) { found.push("Lodash " + lo); if (ver(lo, "4.17.21") < 0) bad.push({ text: "Lodash " + lo + " — command injection / prototype pollution (CVE-2021-23337, CVE-2020-8203); update to ≥ 4.17.21" }); }
      const ng = g(() => W.angular && W.angular.version && W.angular.version.full);
      if (ng) { found.push("AngularJS " + ng); bad.push({ text: "AngularJS " + ng + " — end of life since Jan 2022, no security fixes" }); }
      const bs = g(() => (W.bootstrap && W.bootstrap.Tooltip && W.bootstrap.Tooltip.VERSION) || (W.jQuery && W.jQuery.fn.tooltip && W.jQuery.fn.tooltip.Constructor && W.jQuery.fn.tooltip.Constructor.VERSION));
      if (bs) { found.push("Bootstrap " + bs); if (ver(bs, "3.4.1") < 0 || (ver(bs, "4.0.0") >= 0 && ver(bs, "4.3.1") < 0)) bad.push({ text: "Bootstrap " + bs + " — XSS in tooltip/popover data-template (CVE-2019-8331); update to 3.4.1 / ≥ 4.3.1" }); }
      const mo = g(() => W.moment && W.moment.version);
      if (mo) { found.push("Moment " + mo); if (ver(mo, "2.29.4") < 0) bad.push({ text: "Moment " + mo + " — ReDoS in RFC 2822 parsing (CVE-2022-31129); update to ≥ 2.29.4" }); }
      const rv = g(() => W.React && W.React.version); if (rv) found.push("React " + rv);
      const vv = g(() => W.Vue && W.Vue.version); if (vv) found.push("Vue " + vv);
      if (!found.length) return { score: null, display: "none detected" };
      return { score: bad.length ? 0 : 1, display: found.join(", "), items: bad };
    } });
  add({ id: "csp-xss", cat: "best-practices", weight: 0, title: "Content-Security-Policy is effective against XSS", failTitle: "No effective Content-Security-Policy against XSS",
    desc: "A strict CSP (script-src with nonces or hashes and 'strict-dynamic', no 'unsafe-inline') makes cross-site scripting much harder.",
    run(ctx) {
      const pol = ctx.doc ? (ctx.doc.resHeaders || []).filter((h) => h.name.toLowerCase() === "content-security-policy").map((h) => h.value) : [];
      document.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]').forEach((m) => pol.push(m.content));
      if (!pol.length) return { score: 0, display: "no CSP" };
      const all = pol.join(";").toLowerCase();
      const script = /(?:^|;)\s*script-src\s+([^;]+)/.exec(all) || /(?:^|;)\s*default-src\s+([^;]+)/.exec(all);
      if (!script) return { score: 0, display: "no script-src", items: pol.map((p) => ({ text: p.slice(0, 200) })) };
      const v = script[1];
      const strict = /'(nonce-|sha(256|384|512)-)/.test(v) || (!/'unsafe-inline'/.test(v) && !/(^|\s)(https?:|\*|data:)(\s|$)/.test(v));
      return { score: strict ? 1 : 0, display: strict ? "" : "script-src allows inline/any source", items: pol.map((p) => ({ text: p.slice(0, 200) })) };
    } });
  add({ id: "paste-preventing-inputs", cat: "best-practices", weight: 5, title: "Allows users to paste into input fields", failTitle: "Prevents users from pasting into input fields",
    desc: "Blocking paste (e.g. in password fields) hurts usability and pushes users to weaker passwords.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll("input, textarea").forEach((i) => {
        const a = (i.getAttribute("onpaste") || "").replace(/\s/g, "");
        if (/returnfalse|preventDefault/.test(a)) bad.push({ node: i, text: "onpaste=\"" + i.getAttribute("onpaste") + "\"" });
      });
      return { score: bad.length ? 0 : 1, items: bad };
    } });

  /* SEO */
  add({ id: "viewport", cat: "seo", weight: 10, title: "Has a <meta name=\"viewport\"> tag with width or initial-scale", failTitle: "Does not have a <meta name=\"viewport\"> tag with width or initial-scale",
    desc: "Without it, mobile browsers render the page at desktop width and shrink it.",
    run() { const m = document.querySelector('meta[name="viewport"]'); return { score: m && /width|initial-scale/.test(m.content) ? 1 : 0, display: m ? m.content : "missing" }; } });
  add({ id: "seo-title", cat: "seo", weight: 10, title: "Document has a <title> element", failTitle: "Document doesn't have a <title> element",
    desc: "Search engines show the title as the headline of the result.",
    run() { const t = document.title.trim(); return { score: t ? 1 : 0, display: t ? t.length + " characters" : "" }; } });
  add({ id: "meta-description", cat: "seo", weight: 10, title: "Document has a meta description", failTitle: "Document does not have a meta description",
    desc: "The meta description is often used as the snippet in search results.",
    run() { const m = document.querySelector('meta[name="description" i]'); const c = m && (m.content || "").trim(); return { score: c ? 1 : 0, display: c ? c.length + " characters" : "" }; } });
  add({ id: "http-status-code", cat: "seo", weight: 10, title: "Page has a successful HTTP status code", failTitle: "Page has an unsuccessful HTTP status code",
    desc: "Pages answered with 4xx/5xx may not be indexed.",
    run(ctx) { if (!ctx.doc || !ctx.doc.status) return { score: null }; return { score: ctx.doc.status < 400 ? 1 : 0, display: String(ctx.doc.status) }; } });
  add({ id: "is-crawlable", cat: "seo", weight: 10, title: "Page isn't blocked from indexing", failTitle: "Page is blocked from indexing",
    desc: "A robots meta tag or X-Robots-Tag header with noindex keeps the page out of search results.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]').forEach((m) => { if (/noindex|none/i.test(m.content)) bad.push({ node: m, text: m.name + ": " + m.content }); });
      const x = ctx.doc ? hdr(ctx.doc.resHeaders, "x-robots-tag") : "";
      if (/noindex|none/i.test(x)) bad.push({ text: "X-Robots-Tag: " + x });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "link-text", cat: "seo", weight: 7, title: "Links have descriptive text", failTitle: "Links do not have descriptive text",
    desc: "Generic link text such as \"click here\" or \"read more\" gives search engines and users no context.",
    run() {
      const GENERIC = /^(click here|click this|here|this|more|read more|learn more|go|start|right here|link|details|info|clicca qui|qui|leggi di più|altro|ici|cliquez ici|en savoir plus|hier|mehr|más|aquí|leer más)$/i;
      const links = Array.from(document.querySelectorAll("a[href]")).filter((a) => visible(a) && !/^(#|javascript:)/i.test(a.getAttribute("href")));
      if (!links.length) return { score: null };
      const bad = links.filter((a) => GENERIC.test(a.textContent.trim().replace(/[.…›»→]+$/, "").trim()));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "\"" + n.textContent.trim() + "\" → " + n.getAttribute("href") }))) };
    } });
  add({ id: "crawlable-anchors", cat: "seo", weight: 7, title: "Links are crawlable", failTitle: "Links are not crawlable",
    desc: "Search engines follow <a href> URLs only. Links built with javascript: or without href are not crawlable.",
    run() {
      const bad = Array.from(document.querySelectorAll("a")).filter((a) => visible(a) && ((/^javascript:/i.test(a.getAttribute("href") || "") && !/^javascript:void\(0\);?$/i.test(a.getAttribute("href"))) || (!a.hasAttribute("href") && (a.hasAttribute("onclick") || a.getAttribute("role") === "link"))));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: (n.getAttribute("href") || "no href") + " · " + n.textContent.trim().slice(0, 30) }))) };
    } });
  add({ id: "seo-image-alt", cat: "seo", weight: 7, title: "Image elements have [alt] attributes", failTitle: "Image elements do not have [alt] attributes",
    desc: "Alt text helps search engines understand images (image search, context).",
    run(ctx) { return ctx.result("image-alt"); } });
  add({ id: "hreflang", cat: "seo", weight: 3, title: "Document has a valid hreflang", failTitle: "Document doesn't have a valid hreflang",
    desc: "hreflang alternates must use valid language codes (or x-default) and absolute URLs.",
    run() {
      const ls = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'));
      if (!ls.length) return { score: null };
      const bad = ls.filter((l) => !/^(x-default|[a-z]{2,3}(-[A-Za-z]{4})?(-([A-Za-z]{2}|\d{3}))?)$/i.test(l.hreflang) || !/^https?:\/\//.test(l.getAttribute("href") || ""));
      return { score: bad.length ? 0 : 1, items: bad.map((l) => ({ node: l, text: l.hreflang + " → " + l.getAttribute("href") })) };
    } });
  add({ id: "canonical", cat: "seo", weight: 3, title: "Document has a valid rel=canonical", failTitle: "Document does not have a valid rel=canonical",
    desc: "One absolute canonical URL avoids duplicate-content problems.",
    run() {
      const c = Array.from(document.querySelectorAll('link[rel="canonical"]'));
      if (!c.length) return { score: null };
      if (c.length > 1) return { score: 0, display: c.length + " canonical links", items: c.map((l) => ({ node: l, text: l.getAttribute("href") })) };
      const href = c[0].getAttribute("href") || "";
      let ok = /^https?:\/\//.test(href);
      try { if (ok && new URL(href).pathname === "/" && location.pathname !== "/") ok = false; } catch (e) { ok = false; }
      return { score: ok ? 1 : 0, display: href };
    } });
  add({ id: "font-size", cat: "seo", weight: 7, title: "Document uses legible font sizes", failTitle: "Document doesn't use legible font sizes",
    desc: "On mobile, at least 60% of the text should be 12 px or larger.",
    run(ctx) {
      if (ctx.mode !== "mobile") return { score: null, display: "mobile only" };
      let total = 0, small = 0; const bad = [];
      ctx.all.forEach((el) => {
        let len = 0; el.childNodes.forEach((c) => { if (c.nodeType === 3) len += c.data.trim().length; });
        if (!len || !visible(el)) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        total += len; if (fs < 12) { small += len; if (bad.length < 20) bad.push({ node: el, text: fs + " px · " + el.textContent.trim().slice(0, 40) }); }
      });
      if (!total) return { score: null };
      const pct = (total - small) / total * 100;
      return { score: pct >= 60 ? 1 : 0, display: Math.round(pct) + "% legible text", items: pct >= 60 ? [] : bad };
    } });
  add({ id: "robots-txt", cat: "seo", weight: 7, title: "robots.txt is valid", failTitle: "robots.txt is not valid",
    desc: "A malformed robots.txt can stop search engines from crawling the site.",
    async run() {
      if (!/^https?:$/.test(location.protocol)) return { score: null };
      let res; try { res = await fetch(location.origin + "/robots.txt", { credentials: "omit", cache: "no-cache" }); } catch (e) { return { score: null, display: "could not fetch" }; }
      if (res.status >= 500) return { score: 0, display: "HTTP " + res.status };
      if (res.status >= 400) return { score: null, display: "none (HTTP " + res.status + ")" };
      const txt = await res.text();
      if (/<html|<!doctype/i.test(txt.slice(0, 200))) return { score: 0, display: "returns an HTML page" };
      const bad = [];
      txt.split(/\r?\n/).forEach((line, i) => {
        const l = line.replace(/#.*/, "").trim(); if (!l) return;
        const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(l);
        if (!m) { bad.push({ text: "line " + (i + 1) + ": " + line.slice(0, 80) }); return; }
        if (!/^(user-agent|allow|disallow|sitemap|crawl-delay|host|clean-param|request-rate|visit-time|noindex)$/i.test(m[1])) bad.push({ text: "line " + (i + 1) + ": unknown directive " + m[1] });
        else if (/^sitemap$/i.test(m[1]) && !/^https?:\/\//.test(m[2])) bad.push({ text: "line " + (i + 1) + ": sitemap must be an absolute URL" });
      });
      if (/^\s*user-agent\s*:\s*\*\s*$[\s\S]*?^\s*disallow\s*:\s*\/\s*$/im.test(txt)) bad.push({ text: "Disallow: / for every user agent — the whole site is blocked" });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "structured-data", cat: "seo", weight: 0, title: "Structured data is valid JSON-LD", failTitle: "Structured data contains invalid JSON-LD",
    desc: "JSON-LD blocks must be valid JSON with an @context/@type to be used for rich results.",
    run() {
      const blocks = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      if (!blocks.length) return { score: null, display: "none" };
      const bad = [], types = [];
      blocks.forEach((b, i) => {
        try { const d = JSON.parse(b.textContent); [].concat(d["@graph"] || d).forEach((x) => x && x["@type"] && types.push([].concat(x["@type"]).join("/"))); }
        catch (e) { bad.push({ node: b, text: "block " + (i + 1) + ": " + e.message }); }
      });
      return { score: bad.length ? 0 : 1, display: types.slice(0, 5).join(", "), items: bad };
    } });

  /* ── runner ────────────────────────────────────────────────────── */
  async function runAudits(api, cats, onProgress) {
    const t0 = Date.now();
    onProgress("Collecting metrics…", 0.02);
    const m = await collectMetrics(api);
    const net = api.network.list();
    const docEntry = net.filter((n) => n.type === "doc" && n.url.split("#")[0] === location.href.split("#")[0]).pop() || net.filter((n) => n.type === "doc").pop() || null;
    const pageNet = docEntry ? net.filter((n) => n.t0 >= docEntry.t0 - 5) : net;
    const results = {};
    const ctx = {
      api, m, mode: api.isMobile ? "mobile" : "desktop",
      dpr: window.devicePixelRatio || 1, vw: innerWidth, vh: innerHeight,
      all: elementsOf(api), net, pageNet, doc: docEntry, logs: api.console.list(),
      sizeOf(url) { const n = pageNet.filter((x) => x.url === url).pop(); return n ? n.size : -1; },
      rules(fn, deep) {
        const walk = (rules, sheet) => { for (let i = 0; i < rules.length; i++) { const r = rules[i]; fn(r, sheet); let k = null; try { k = r.cssRules; } catch (e) {} if (k && r.type !== 1) walk(k, sheet); } };
        Array.from(document.styleSheets).forEach((s) => { let rs = null; try { rs = s.cssRules; } catch (e) { return; } if (rs) walk(rs, s); });
      },
      result(id) { return results[id] ? Object.assign({}, results[id]) : { score: null }; }
    };
    const list = A.filter((a) => cats.indexOf(a.cat) >= 0 || (a.id === "image-alt" && cats.indexOf("seo") >= 0));
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      onProgress(a.title, 0.05 + 0.95 * i / list.length);
      await tick();
      let r;
      try { r = await a.run(ctx); } catch (e) { r = { score: null, display: "error", note: "Audit failed: " + e.message }; }
      results[a.id] = r || { score: null };
    }
    const report = {
      tool: "MobiDevTools Pharos", version: api.version, url: location.href, title: document.title,
      fetchTime: new Date().toISOString(), mode: ctx.mode, userAgent: navigator.userAgent,
      viewport: innerWidth + "×" + innerHeight + " @" + ctx.dpr + "x", duration: Date.now() - t0,
      metrics: { fcp: m.fcp, lcp: m.lcp, cls: m.cls, tbt: m.tbt, ttfb: m.ttfb, inp: m.inp },
      categories: {}, audits: {}
    };
    CATS.forEach((c) => {
      if (cats.indexOf(c.id) < 0) return;
      const auds = A.filter((a) => a.cat === c.id).map((a) => {
        const r = results[a.id] || { score: null };
        return { id: a.id, cat: a.cat, title: r.score != null && r.score < 0.9 && a.failTitle ? a.failTitle : a.title, desc: a.desc, weight: a.weight, group: a.metric ? "metric" : (a.group || "audit"),
                 score: r.score, display: r.display || "", note: r.note || "", items: r.items || [], numeric: r.numeric };
      });
      // TBT not measurable → its weight goes to the other metrics proportionally (already excluded by catScore)
      report.categories[c.id] = { id: c.id, title: c.title, score: catScore(auds) };
      auds.forEach((a) => { report.audits[a.id] = a; });
    });
    return report;
  }

  /* ── HTML export ───────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c])); }
  function describeNode(n) {
    try { const x = (n); let s = "<" + x.localName; if (x.id) s += " id=\"" + x.id + "\""; const c = x.getAttribute("class"); if (c) s += " class=\"" + c.slice(0, 60) + "\""; return s + ">"; } catch (e) { return ""; }
  }
  function reportToHTML(rep) {
    const color = (s) => s == null ? "#888" : s >= 90 ? "#0cce6b" : s >= 50 ? "#ffa400" : "#ff4e42";
    let h = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>Pharos report — " + esc(rep.title || rep.url) + "</title><style>"
      + "body{font:14px/1.5 system-ui,sans-serif;margin:0;background:#f6f7f9;color:#202124}header{background:#202124;color:#fff;padding:20px}header a{color:#8ab4f8}main{max-width:900px;margin:0 auto;padding:16px}"
      + ".gauges{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin:20px 0}.g{text-align:center;width:120px}.g b{display:block;font-size:34px}.cat{background:#fff;border-radius:8px;padding:16px;margin:16px 0;box-shadow:0 1px 3px #0002}"
      + "h2{margin:0 0 8px}.a{border-top:1px solid #eee;padding:8px 0}.a summary{cursor:pointer}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}.d{color:#666;font-size:13px}.it{font:12px monospace;color:#444;padding-left:18px;word-break:break-all}.v{float:right;color:#666}"
      + "</style></head><body><header><div style=\"font-size:20px;font-weight:600\">Pharos report</div><div><a href=\"" + esc(rep.url) + "\">" + esc(rep.url) + "</a></div><div style=\"opacity:.7;font-size:12px\">" + esc(rep.fetchTime) + " · " + esc(rep.mode) + " · " + esc(rep.viewport) + " · MobiDevTools " + esc(rep.version) + "</div></header><main><div class=\"gauges\">";
    Object.values(rep.categories).forEach((c) => { h += "<div class=\"g\"><b style=\"color:" + color(c.score) + "\">" + (c.score == null ? "—" : c.score) + "</b>" + esc(c.title) + "</div>"; });
    h += "</div><p class=\"d\">Measured on this device during this page load, without throttling. Metric scores use Lighthouse's scoring curves.</p>";
    Object.values(rep.categories).forEach((c) => {
      h += "<section class=\"cat\"><h2>" + esc(c.title) + " <span style=\"color:" + color(c.score) + "\">" + (c.score == null ? "—" : c.score) + "</span></h2>";
      const auds = Object.values(rep.audits).filter((a) => a.cat === c.id).sort((a, b) => (a.score == null ? 2 : a.score) - (b.score == null ? 2 : b.score));
      auds.forEach((a) => {
        const s = a.score == null ? null : Math.round(a.score * 100);
        h += "<details class=\"a\"><summary><span class=\"dot\" style=\"background:" + color(s) + "\"></span>" + esc(a.title) + (a.display ? "<span class=\"v\">" + esc(a.display) + "</span>" : "") + "</summary><div class=\"d\">" + esc(a.desc) + (a.note ? "<br><i>" + esc(a.note) + "</i>" : "") + "</div>";
        (a.items || []).forEach((it) => { h += "<div class=\"it\">" + esc([it.node ? describeNode(it.node) : "", it.url || "", it.text || "", it.value != null && !it.raw ? fmtKB(it.value) : (it.raw ? it.value : "")].filter(Boolean).join(" · ")) + "</div>"; });
        h += "</details>";
      });
      h += "</section>";
    });
    return h + "<p class=\"d\" style=\"text-align:center\">Generated by MobiDevTools Pharos</p></main></body></html>";
  }
  function reportToJSON(rep) {
    return JSON.stringify(rep, (k, v) => (v && typeof v === "object" && v.nodeType === 1) ? describeNode(v) : v, 2);
  }

  /* ── UI ────────────────────────────────────────────────────────── */
  const CSS = `
    .ph-wrap { flex:1; overflow:auto; min-height:0; -webkit-overflow-scrolling:touch; }
    .ph-start { padding:18px 14px; display:flex; flex-direction:column; gap:12px; max-width:560px; }
    .ph-h { font:600 15px var(--ui); color:var(--wht); display:flex; align-items:center; gap:8px; }
    .ph-sub { font:12px/1.55 var(--ui); color:var(--dim); }
    .ph-cats { display:flex; flex-wrap:wrap; gap:6px 14px; }
    .ph-cats label { display:flex; align-items:center; gap:6px; font:13px var(--ui); color:var(--wht); }
    .ph-btns { display:flex; flex-wrap:wrap; gap:8px; }
    .ph-btn { background:var(--acc); color:#111; border:0; border-radius:4px; padding:${"var(--ph-pad, 8px 16px)"}; font:600 13px var(--ui); cursor:pointer; min-height:var(--touch-sm); }
    .ph-btn.sec { background:var(--bg3); color:var(--wht); }
    .ph-progress { padding:30px 16px; text-align:center; font:13px var(--ui); color:var(--wht); }
    .ph-bar { height:4px; background:var(--bg3); border-radius:2px; margin:14px auto; max-width:360px; overflow:hidden; }
    .ph-bar > div { height:100%; background:var(--acc); transition:width .2s; }
    .ph-step { color:var(--dim); font-size:11px; min-height:16px; }
    .ph-top { display:flex; flex-wrap:wrap; justify-content:center; gap:${"10px 22px"}; padding:14px 8px 8px; border-bottom:1px solid var(--bdr); }
    .ph-gauge { display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; width:84px; -webkit-tap-highlight-color:transparent; }
    .ph-gauge svg { width:64px; height:64px; }
    .ph-gauge .t { font:12px var(--ui); color:var(--wht); text-align:center; }
    .ph-gauge .d { font:10px var(--ui); }
    .ph-meta { font:11px var(--ui); color:var(--dim); text-align:center; padding:6px 10px 10px; }
    .ph-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; padding:0 8px 10px; border-bottom:1px solid var(--bdr); }
    .ph-cat { padding:6px 12px 14px; border-bottom:6px solid var(--bg1); }
    .ph-cat-h { display:flex; align-items:center; gap:10px; padding:10px 0; font:600 15px var(--ui); color:var(--wht); }
    .ph-metrics { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:6px; margin-bottom:10px; }
    .ph-metric { background:var(--bg1); border-radius:4px; padding:7px 10px; border-left:3px solid var(--dim); }
    .ph-metric .n { font:11px var(--ui); color:var(--dim); }
    .ph-metric .v { font:600 18px var(--ui); }
    .ph-group { font:600 10px var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:12px 0 4px; display:flex; align-items:center; gap:6px; cursor:pointer; }
    .ph-audit { border-top:1px solid var(--bdr); }
    .ph-ah { display:flex; align-items:center; gap:8px; padding:8px 2px; cursor:pointer; min-height:var(--touch-sm); -webkit-tap-highlight-color:transparent; }
    .ph-ic { width:12px; height:12px; flex-shrink:0; }
    .ph-at { flex:1; font:13px var(--ui); color:var(--wht); }
    .ph-av { font:12px var(--ui); color:var(--dim); text-align:right; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-chev { color:var(--dim); font-size:9px; width:10px; }
    .ph-ab { display:none; padding:0 4px 10px 22px; }
    .ph-audit.open .ph-ab { display:block; }
    .ph-desc { font:12px/1.55 var(--ui); color:var(--dim); margin-bottom:6px; }
    .ph-note { font:11px var(--ui); color:var(--org); margin-bottom:6px; }
    .ph-item { display:flex; align-items:center; gap:8px; padding:4px 0; border-bottom:1px solid rgba(255,255,255,.04); font:11px var(--mono); color:var(--wht); }
    .ph-item .x { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-item .k { color:var(--dim); flex-shrink:0; }
    .ph-node { color:#569cd6; cursor:pointer; flex-shrink:0; max-width:50%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-node:hover { text-decoration:underline; }
    .ph-url { color:var(--acc); }
    .ph-hidden { display:none; }
    .ph-warn { margin:10px 12px 0; padding:8px 10px; border-radius:4px; background:rgba(255,164,0,.12); color:var(--wht); font:12px/1.5 var(--ui); }
  `;
  const COLORS = { pass: "#0cce6b", average: "#ffa400", fail: "#ff4e42", na: "#888" };

  function gauge(ui, score, title, delta) {
    const NS = "http://www.w3.org/2000/svg";
    const g = ui.el("div", "ph-gauge");
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 120 120");
    const col = COLORS[rating(score == null ? null : score / 100)];
    const bg = document.createElementNS(NS, "circle"); bg.setAttribute("cx", "60"); bg.setAttribute("cy", "60"); bg.setAttribute("r", "52");
    bg.setAttribute("fill", col + "22"); bg.setAttribute("stroke", col + "33"); bg.setAttribute("stroke-width", "10");
    const arc = document.createElementNS(NS, "circle"); arc.setAttribute("cx", "60"); arc.setAttribute("cy", "60"); arc.setAttribute("r", "52");
    arc.setAttribute("fill", "none"); arc.setAttribute("stroke", col); arc.setAttribute("stroke-width", "10"); arc.setAttribute("stroke-linecap", "round");
    const len = 2 * Math.PI * 52; arc.setAttribute("stroke-dasharray", ((score || 0) / 100 * len) + " " + len); arc.setAttribute("transform", "rotate(-90 60 60)");
    const tx = document.createElementNS(NS, "text"); tx.setAttribute("x", "60"); tx.setAttribute("y", "71"); tx.setAttribute("text-anchor", "middle");
    tx.setAttribute("font-size", "34"); tx.setAttribute("font-family", "system-ui,sans-serif"); tx.setAttribute("font-weight", "600"); tx.setAttribute("fill", col);
    tx.textContent = score == null ? "—" : String(score);
    svg.appendChild(bg); svg.appendChild(arc); svg.appendChild(tx);
    g.appendChild(svg); g.appendChild(ui.el("div", "t", title));
    if (delta) { const d = ui.el("div", "d", (delta > 0 ? "▲ +" : "▼ ") + delta); d.style.color = delta > 0 ? COLORS.pass : COLORS.fail; g.appendChild(d); }
    return g;
  }
  function icon(score) {
    const NS = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 12 12"); s.setAttribute("class", "ph-ic");
    const r = rating(score);
    let shape;
    if (r === "fail") { shape = document.createElementNS(NS, "path"); shape.setAttribute("d", "M6 1L11 11H1z"); }
    else if (r === "average") { shape = document.createElementNS(NS, "rect"); shape.setAttribute("x", "1.5"); shape.setAttribute("y", "1.5"); shape.setAttribute("width", "9"); shape.setAttribute("height", "9"); }
    else { shape = document.createElementNS(NS, "circle"); shape.setAttribute("cx", "6"); shape.setAttribute("cy", "6"); shape.setAttribute("r", "4.5"); }
    shape.setAttribute("fill", COLORS[r]);
    s.appendChild(shape);
    return s;
  }

  function createPanel(container, api) {
    const ui = api.ui;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "ph-wrap");
    container.appendChild(wrap);
    let lastReport = null, running = false;
    const selected = new Set(CATS.map((c) => c.id));
    const storeKey = () => "last:" + location.origin + location.pathname;

    function startScreen() {
      wrap.textContent = "";
      const s = ui.el("div", "ph-start");
      const h = ui.el("div", "ph-h"); h.appendChild(ui.icon(ICON)); h.appendChild(document.createTextNode("Pharos — page audits"));
      s.appendChild(h);
      s.appendChild(ui.el("div", "ph-sub", "Checks performance, accessibility, best practices and SEO of this page, scores each category from 0 to 100 and lists the elements to fix. It runs here, on this device: for clean performance numbers use “Reload & analyze”."));
      const cats = ui.el("div", "ph-cats");
      CATS.forEach((c) => {
        const l = ui.el("label"); const cb = ui.el("input"); cb.type = "checkbox"; cb.checked = selected.has(c.id);
        cb.addEventListener("change", () => { if (cb.checked) selected.add(c.id); else selected.delete(c.id); });
        l.appendChild(cb); l.appendChild(document.createTextNode(c.title)); cats.appendChild(l);
      });
      s.appendChild(cats);
      s.appendChild(ui.el("div", "ph-sub", "Mode: " + (api.isMobile ? "mobile" : "desktop") + " thresholds · viewport " + innerWidth + "×" + innerHeight + " @" + (window.devicePixelRatio || 1) + "x"));
      const btns = ui.el("div", "ph-btns");
      const run = ui.el("button", "ph-btn", "Analyze page"); run.addEventListener("click", () => analyze());
      const reload = ui.el("button", "ph-btn sec", "Reload & analyze"); reload.addEventListener("click", () => {
        api.storage.set("pending", { url: location.href, at: Date.now(), cats: Array.from(selected) }).then(() => api.page.reload());
      });
      btns.appendChild(run); btns.appendChild(reload);
      s.appendChild(btns);
      if (lastReport) { const back = ui.button("‹ Back to the last report", () => render(lastReport)); s.appendChild(back); }
      wrap.appendChild(s);
    }

    async function analyze(cats) {
      if (running) return;
      running = true;
      const list = cats || Array.from(selected);
      if (!list.length) { api.toast("Select at least one category"); running = false; return; }
      wrap.textContent = "";
      const p = ui.el("div", "ph-progress");
      p.appendChild(ui.el("div", "", "Analyzing " + location.host + "…"));
      const bar = ui.el("div", "ph-bar"); const fill = ui.el("div"); fill.style.width = "2%"; bar.appendChild(fill); p.appendChild(bar);
      const step = ui.el("div", "ph-step"); p.appendChild(step);
      wrap.appendChild(p);
      let prev = null;
      try { prev = await api.storage.get(storeKey(), null); } catch (e) {}
      try {
        const rep = await runAudits(api, list, (label, frac) => { step.textContent = label; fill.style.width = Math.round(frac * 100) + "%"; });
        lastReport = rep;
        const summary = {}; Object.values(rep.categories).forEach((c) => { summary[c.id] = c.score; });
        api.storage.set(storeKey(), { at: rep.fetchTime, scores: summary });
        render(rep, prev);
        api.console.info("Pharos: " + Object.values(rep.categories).map((c) => c.title + " " + (c.score == null ? "—" : c.score)).join(" · "));
      } catch (e) {
        wrap.textContent = ""; wrap.appendChild(ui.empty("Analysis failed: " + e.message));
      }
      running = false;
    }

    function render(rep, prev) {
      wrap.textContent = "";
      const top = ui.el("div", "ph-top");
      const sections = {};
      Object.values(rep.categories).forEach((c) => {
        const d = prev && prev.scores && prev.scores[c.id] != null && c.score != null ? c.score - prev.scores[c.id] : 0;
        const g = gauge(ui, c.score, c.title, d);
        g.addEventListener("click", () => sections[c.id] && sections[c.id].scrollIntoView({ behavior: "smooth", block: "start" }));
        top.appendChild(g);
      });
      wrap.appendChild(top);
      wrap.appendChild(ui.el("div", "ph-meta", new Date(rep.fetchTime).toLocaleString() + " · " + rep.mode + " · " + rep.viewport + " · " + (rep.duration / 1000).toFixed(1) + " s" + (prev && prev.at ? " · compared with " + new Date(prev.at).toLocaleString() : "")));
      const acts = ui.el("div", "ph-actions");
      acts.appendChild(ui.button("↻ Analyze again", () => analyze(Object.keys(rep.categories))));
      acts.appendChild(ui.button("Reload & analyze", () => api.storage.set("pending", { url: location.href, at: Date.now(), cats: Object.keys(rep.categories) }).then(() => api.page.reload())));
      acts.appendChild(ui.button("⬇ HTML report", () => ui.download("pharos-" + location.hostname + ".html", reportToHTML(rep), "text/html")));
      acts.appendChild(ui.button("⬇ JSON", () => ui.download("pharos-" + location.hostname + ".json", reportToJSON(rep), "application/json")));
      acts.appendChild(ui.button("Settings", () => startScreen()));
      wrap.appendChild(acts);
      if (rep.categories.performance && document.readyState !== "complete") wrap.appendChild(ui.el("div", "ph-warn", "The page had not finished loading when the analysis ran: some metrics may be missing."));

      Object.values(rep.categories).forEach((c) => {
        const sec = ui.el("div", "ph-cat"); sections[c.id] = sec;
        const h = ui.el("div", "ph-cat-h");
        const mini = ui.el("span"); mini.textContent = c.score == null ? "—" : c.score; mini.style.color = COLORS[rating(c.score == null ? null : c.score / 100)];
        h.appendChild(mini); h.appendChild(document.createTextNode(c.title));
        sec.appendChild(h);
        const auds = Object.values(rep.audits).filter((a) => a.cat === c.id);
        if (c.id === "performance") {
          const grid = ui.el("div", "ph-metrics");
          auds.filter((a) => a.group === "metric").forEach((a) => {
            const m = ui.el("div", "ph-metric"); m.style.borderLeftColor = COLORS[rating(a.score)];
            m.appendChild(ui.el("div", "n", a.title));
            const v = ui.el("div", "v", a.display || "—"); v.style.color = COLORS[rating(a.score)]; m.appendChild(v);
            m.title = a.desc + (a.note ? "\n" + a.note : "");
            grid.appendChild(m);
          });
          sec.appendChild(grid);
          sec.appendChild(ui.el("div", "ph-sub", "Values measured on this device during this page load. Scores follow Lighthouse's curves (" + rep.mode + "). Opportunities and diagnostics below do not change the score."));
        }
        const rest = auds.filter((a) => a.group !== "metric");
        const failed = rest.filter((a) => a.score != null && a.score < 0.9).sort((a, b) => (b.weight - a.weight) || (a.score - b.score));
        const passed = rest.filter((a) => a.score != null && a.score >= 0.9);
        const na = rest.filter((a) => a.score == null);
        const group = (title, list, open) => {
          if (!list.length) return;
          const gh = ui.el("div", "ph-group"); const arrow = ui.el("span", "", open ? "▼" : "▶");
          gh.appendChild(arrow); gh.appendChild(document.createTextNode(title + " (" + list.length + ")"));
          const box = ui.el("div", open ? "" : "ph-hidden");
          gh.addEventListener("click", () => { box.classList.toggle("ph-hidden"); arrow.textContent = box.classList.contains("ph-hidden") ? "▶" : "▼"; });
          list.forEach((a) => box.appendChild(auditRow(a)));
          sec.appendChild(gh); sec.appendChild(box);
        };
        if (c.id === "performance") {
          group("Opportunities & diagnostics", failed, true);
        } else group("Needs attention", failed, true);
        group("Passed audits", passed, false);
        group("Not applicable", na, false);
        wrap.appendChild(sec);
      });
    }

    function auditRow(a) {
      const row = ui.el("div", "ph-audit");
      const h = ui.el("div", "ph-ah");
      h.appendChild(icon(a.score));
      h.appendChild(ui.el("div", "ph-at", a.title));
      if (a.display) h.appendChild(ui.el("div", "ph-av", a.display));
      h.appendChild(ui.el("span", "ph-chev", "▶"));
      const b = ui.el("div", "ph-ab");
      b.appendChild(ui.el("div", "ph-desc", a.desc));
      if (a.note) b.appendChild(ui.el("div", "ph-note", a.note));
      (a.items || []).forEach((it) => {
        const r = ui.el("div", "ph-item");
        if (it.node) {
          const n = ui.el("span", "ph-node", describeNode(it.node) || "element");
          n.title = "Tap: show in Elements";
          n.addEventListener("mouseenter", () => api.page.highlight(it.node));
          n.addEventListener("mouseleave", () => api.page.unhighlight());
          n.addEventListener("click", (e) => { e.stopPropagation(); api.page.unhighlight(); api.page.reveal(it.node); });
          r.appendChild(n);
        }
        const x = ui.el("span", "x");
        if (it.url) { const u = ui.el("span", "ph-url", shortUrl(it.url)); u.title = it.url; x.appendChild(u); if (it.text) x.appendChild(document.createTextNode(" · ")); }
        if (it.text) x.appendChild(document.createTextNode(it.text));
        if (it.src) x.appendChild(document.createTextNode("  (" + it.src + ")"));
        r.appendChild(x);
        if (it.value != null && it.value >= 0) r.appendChild(ui.el("span", "k", it.raw ? String(it.value) : fmtKB(it.value)));
        b.appendChild(r);
      });
      h.addEventListener("click", () => { row.classList.toggle("open"); h.lastChild.textContent = row.classList.contains("open") ? "▼" : "▶"; });
      row.appendChild(h); row.appendChild(b);
      return row;
    }

    startScreen();
    // "Reload & analyze": the flag survives the reload in the plugin storage
    api.storage.get("pending", null).then((p) => {
      if (!p || p.url !== location.href || Date.now() - p.at > 120000) return;
      api.storage.set("pending", null);
      wrap.textContent = "";
      wrap.appendChild(ui.el("div", "ph-progress", "Waiting for the page to finish loading…"));
      const go = () => setTimeout(() => analyze(p.cats), 3000);   // let LCP/CLS settle
      if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    });

    return {};
  }

  modules.MDT_PLUGINS.register({
    id: "pharos",
    title: "Pharos",
    icon: ICON,
    order: 50,
    description: "Lighthouse-style audits: performance, accessibility, best practices, SEO",
    mount: createPanel
  });

  // exposed for tests and for other plugins that want to reuse the audits
  modules.MDT_PHAROS = { audits: A, runAudits, logNormalScore, reportToHTML, reportToJSON };
})();

/* Shared in-page measurements for Performance and Pharos. */
function createVitals() {
  const observers = [];
  let fcp = null, lcp = null, lcpEl = null;
  let cls = null, clsSources = [], windowScore = 0, windowStart = 0, lastShift = 0, windowSources = [];
  const interactions = new Map();
  const longTasks = [];
  const timeline = [];
  let timelineRevision = 0;
  const seen = new Map();
  let startTime = Infinity;
  let supported = new Set();

  function ownUI(node) {
    if (!node) return false;
    return Boolean(node.closest?.(glowSurfaceSelector) || node.getRootNode?.().host?.closest?.(glowSurfaceSelector));
  }

  function collect(type, list) {
    for (const entry of list) {
      const key = [entry.startTime, entry.duration, entry.name, entry.interactionId].join("/");
      const known = seen.get(type);
      if (known.has(key)) continue;
      known.add(key);
      if (known.size > 4000) known.delete(known.values().next().value);
      const pageEntry = type !== "event" || !ownUI(entry.target);
      const shiftSource = type === "layout-shift" ? entry.sources?.map(source => source.node).find(node => node && !ownUI(node)) : null;
      if (pageEntry && (type !== "layout-shift" || !entry.hadRecentInput && (!entry.sources?.length || shiftSource)) &&
          (type !== "largest-contentful-paint" || !ownUI(entry.element))) {
        timeline.push({ type, name: type === "layout-shift" ? "Layout shift " + entry.value.toFixed(3) : entry.name || type,
          start: entry.startTime, duration: entry.duration, node: shiftSource });
        if (timeline.length > 120) timeline.shift();
        timelineRevision++;
      }
      if (type === "paint" && entry.name === "first-contentful-paint") fcp ??= entry.startTime;
      else if (type === "largest-contentful-paint" && !ownUI(entry.element) && (entry.element || entry.startTime < startTime)) {
        lcp = entry.startTime;
        lcpEl = entry.element || null;
      } else if (type === "layout-shift" && !entry.hadRecentInput) {
        const sources = entry.sources?.map(source => source.node).filter(Boolean) || [];
        if (sources.length && sources.every(ownUI)) continue;
        const time = entry.startTime;
        if (!windowScore || time - lastShift >= 1000 || time - windowStart >= 5000) {
          windowScore = 0;
          windowStart = time;
          windowSources = [];
        }
        lastShift = time;
        windowScore += entry.value;
        windowSources = [...windowSources, ...sources.filter(node => !ownUI(node))].slice(-20);
        if (windowScore > cls) {
          cls = windowScore;
          clsSources = windowSources;
        }
      } else if (type === "event" && entry.interactionId > 0 && !ownUI(entry.target)) {
        interactions.set(entry.interactionId, Math.max(interactions.get(entry.interactionId) || 0, entry.duration));
        if (interactions.size > 200) {
          let minimum = entry.interactionId;
          for (const [id, duration] of interactions) if (duration < interactions.get(minimum)) minimum = id;
          interactions.delete(minimum);
        }
      } else if (type === "longtask" && Number.isFinite(entry.duration)) {
        longTasks.push({ at: entry.startTime, duration: entry.duration });
        if (longTasks.length > 3000) longTasks.splice(0, 200);
      }
    }
  }

  return {
    start() {
      if (observers.length || typeof PerformanceObserver !== "function") return;
      startTime = Math.min(startTime, performance.now());
      for (const type of ["paint", "largest-contentful-paint", "layout-shift", "event", "longtask"]) {
        if (PerformanceObserver.supportedEntryTypes && !PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        try {
          if (!seen.has(type)) seen.set(type, new Set());
          const observer = new PerformanceObserver(list => collect(type, list.getEntries()));
          observer.observe(type === "event" ? { type, buffered: true, durationThreshold: 16 } : { type, buffered: true });
          observers.push([type, observer]);
          supported.add(type);
          if (type === "layout-shift") cls ??= 0;
        } catch { /* Unsupported measurement is represented as unavailable. */ }
      }
    },
    stop() {
      for (const [type, observer] of observers.splice(0)) {
        collect(type, observer.takeRecords());
        observer.disconnect();
      }
    },
    timeline() { return { revision: timelineRevision, entries: timeline.slice() }; },
    read() {
      for (const [type, observer] of observers) collect(type, observer.takeRecords());
      const nav = performance.getEntriesByType("navigation")[0];
      const sorted = [...interactions.values()].sort((a, b) => b - a);
      const count = Number.isFinite(performance.interactionCount) ? performance.interactionCount : interactions.size;
      const inp = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(count / 50))] : null;
      return {
        fcp, lcp, lcpEl, cls: cls == null ? null : Math.round(cls * 1000) / 1000, clsSources,
        inp, longtasks: supported.has("longtask"),
        // WebKit does not expose the TTI endpoint. Keep this observed window
        // explicitly scoped from FCP to document load.
        tbt: supported.has("longtask") && fcp != null && nav?.loadEventEnd > 0 ?
          Math.round(longTasks.filter(task => task.at >= fcp && task.at < nav.loadEventEnd)
            .reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)) : null,
        ttfb: nav?.responseStart > 0 ? Math.max(0, nav.responseStart - (nav.activationStart || 0)) : null,
        domContentLoaded: nav?.domContentLoadedEventEnd > 0 ? nav.domContentLoadedEventEnd : null,
        load: nav?.loadEventEnd > 0 ? nav.loadEventEnd : null,
        redirectCount: nav?.redirectCount ?? null, navType: nav?.type ?? null,
        loaded: document.readyState === "complete",
      };
    },
  };
}

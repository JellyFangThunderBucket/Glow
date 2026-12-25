import { readFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const source = await readFile(process.env.GLOW_BENCH_SCRIPT || new URL("../../Glow.user.js", import.meta.url), "utf8");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const size = { width: 440, height: 956 };
  const page = await browser.newPage({ viewport: size, hasTouch: true, isMobile: true });
  const cdp = await page.context().newCDPSession(page);
  await page.route("https://benchmark.glow.test/**", route => route.fulfill(route.request().url().endsWith("/data")
    ? { json: { value: "sample" } }
    : { contentType: "text/html", body: '<meta name="viewport" content="width=device-width,initial-scale=1"><main>' + "<div><span>Fixture</span></div>".repeat(5000) + "</main>" }));
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (options) {
      const shadow = attach.call(this, options);
      if (this.localName === "mobidevtools-host") window.glowRoot = shadow;
      return shadow;
    };
  });
  await page.addInitScript({ content: source });
  await page.goto("https://benchmark.glow.test/");
  const start = performance.now();
  await page.evaluate(() => window[Symbol.for("glow.safari.activate")]());
  await page.waitForFunction(() => glowRoot?.querySelector("#mdt-root.open"));
  const open = performance.now() - start;
  const rotations = [];
  for (let i = 0; i < 20; i++) {
    const viewport = i % 2 ? size : { width: size.height, height: size.width };
    const start = performance.now();
    await page.setViewportSize(viewport);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    rotations.push(performance.now() - start);
  }
  const burst = await page.evaluate(async () => {
    const start = performance.now();
    for (let i = 0; i < 8; i++) await Promise.all(Array.from({ length: 25 }, () => fetch("/data").then(r => r.json())));
    return performance.now() - start;
  });
  await page.waitForTimeout(250);
  await cdp.send("HeapProfiler.collectGarbage");
  const heap = await cdp.send("Runtime.getHeapUsage");
  const counts = await cdp.send("Memory.getDOMCounters");
  const sorted = rotations.toSorted((a, b) => a - b);
  console.log(JSON.stringify({ openMs: Math.round(open), rotationP50Ms: Math.round(sorted[9]), rotationP95Ms: Math.round(sorted[18]),
    burst200Ms: Math.round(burst), heapMiB: +(heap.usedSize / 1048576).toFixed(2), domNodes: counts.nodes }));
} finally {
  await browser.close();
}

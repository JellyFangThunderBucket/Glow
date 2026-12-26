import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const privacySource = await read("../src/privacy.js");
const runtimeSource = await read("../src/runtime.js");
const vitalsSource = await read("../src/vitals.js");

test("credential masking preserves non-sensitive query values and repeated keys", () => {
  const api = vm.runInNewContext(privacySource + "\n({maskURL, maskText, maskedNetwork})", { URL, URLSearchParams });
  const result = api.maskURL("https://user:pass@site.test/a?tag=one&access_token=secret&tag=two#fragment");
  const parsed = new URL(result);
  assert.equal(parsed.username, "");
  assert.equal(parsed.password, "");
  assert.deepEqual(parsed.searchParams.getAll("tag"), ["one", "two"]);
  assert.equal(parsed.searchParams.get("access_token"), "[redacted]");
  assert.equal(parsed.hash, "#fragment");
  assert.equal(api.maskURL("https://site.test/a?x=1#hash", true), "https://site.test/a");
});

test("masked copy/export representation leaves the capture intact", () => {
  const api = vm.runInNewContext(privacySource + "\n({maskURL, maskText, maskedNetwork})", { URL, URLSearchParams });
  const entry = {
    url: "https://site.test/?api_key=concealed", finalUrl: "https://site.test/?password=concealed",
    reqHeaders: [{ name: "authorization", value: "Bearer concealed" }, { name: "Accept", value: "*/*" }],
    resHeaders: [{ name: "Set-Cookie", value: "concealed" }],
    reqBody: { kind: "form", data: { client_secret: ["concealed"], description: ["keep"] } },
  };
  const displayed = api.maskedNetwork(entry);
  assert.equal(displayed.reqHeaders[0].value, "[redacted]");
  assert.equal(displayed.reqHeaders[1].value, "*/*");
  assert.ok(!JSON.stringify(displayed).includes("concealed"));
  assert.ok(JSON.stringify(entry).includes("concealed"));
  assert.deepEqual(JSON.parse(api.maskText('{"secret":{"nested":"hide"},"message":"keep"}')), {
    secret: "[redacted]", message: "keep",
  });
  assert.ok(!api.maskText('{"token":"partial-secret').includes("partial-secret"));
  assert.equal(api.maskText("status=healthy"), "status=healthy");
});

test("restoration keeps descriptors and leaves replacement methods installed by the page", () => {
  const patches = vm.runInNewContext(runtimeSource + "\ncreateMethodHooks()", { addEventListener() {} });
  const original = () => 4;
  const replacement = () => 7;
  const api = {};
  Object.defineProperty(api, "method", { value: original, writable: true, configurable: true, enumerable: false });
  const descriptor = Object.getOwnPropertyDescriptor(api, "method");
  patches.wrap(api, "method", fn => () => fn() + 1);
  assert.equal(api.method(), 5);
  patches.restore();
  assert.deepEqual(Object.getOwnPropertyDescriptor(api, "method"), descriptor);
  patches.wrap(api, "method", fn => () => fn() + 1);
  api.method = replacement;
  patches.restore();
  assert.equal(api.method, replacement);
  const inherited = Object.create(api);
  patches.wrap(inherited, "method", fn => () => fn() + 1);
  patches.restore();
  assert.equal(Object.hasOwn(inherited, "method"), false);
  assert.equal(inherited.method, replacement);
});

test("vitals distinguish missing measurements from observed zero and apply session windows", () => {
  const listeners = new Map();
  const document = { readyState: "complete" };
  class FakeObserver {
    static supportedEntryTypes = ["layout-shift", "event"];
    constructor(callback) { this.callback = callback; }
    observe({ type }) { listeners.set(type, entries => this.callback({ getEntries: () => entries })); }
    takeRecords() { return []; }
    disconnect() {}
  }
  const performance = { now: () => 10, getEntriesByType: () => [] };
  const metrics = vm.runInNewContext(vitalsSource + "\ncreateVitals()", { document, performance, PerformanceObserver: FakeObserver });
  assert.equal(metrics.read().cls, null);
  metrics.start();
  assert.equal(metrics.read().cls, 0);
  assert.equal(metrics.read().tbt, null);
  assert.equal(metrics.read().ttfb, null);
  assert.equal(metrics.read().inp, null);
  listeners.get("layout-shift")([
    { startTime: 40, value: 0.08 }, { startTime: 200, value: 0.11 },
    { startTime: 300, value: 0.8, hadRecentInput: true }, { startTime: 1700, value: 0.14 },
  ]);
  listeners.get("event")([{ interactionId: 0, duration: 700 }, { interactionId: 2, duration: 160 }]);
  assert.equal(metrics.read().cls, 0.19);
  assert.equal(metrics.read().inp, 160);
  metrics.stop();
});

test("network capture preserves fetch streams and rejections, correlates timing and evicts bounded previews", async () => {
  const networkSource = await read("../src/network.js");
  const page = new EventTarget();
  const document = Object.assign(new EventTarget(), {
    baseURI: "https://fixture.test/", querySelectorAll: () => [],
  });
  const failure = new Error("native rejection");
  let publishTiming;
  const stalled = [];
  let applicationCancels = 0;
  Object.assign(page, {
    document, location: new URL(document.baseURI),
    performance: { timeOrigin: 1000, now: () => 5, getEntriesByType: () => [] },
    Request, Response, URL, Headers, FormData, URLSearchParams, Object,
    HTMLFormElement: class { submit() {} },
    PerformanceObserver: class {
      constructor(fn) { publishTiming = item => fn({ getEntries: () => [item] }); }
      observe() {}
      disconnect() {}
    },
    fetch: async input => {
      if (input === "/fail") throw failure;
      if (typeof input === "string" && input.startsWith("/stall")) {
        return new Response(new ReadableStream({
          start(controller) { stalled.push(controller); },
          cancel() { applicationCancels++; },
        }), { headers: { "content-type": "text/plain" } });
      }
      if (input === "/exact") return new Response("x".repeat(128 * 1024), { headers: { "content-type": "text/plain" } });
      if (input === "/stream") {
        return new Response(new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode("first "));
            controller.enqueue(new TextEncoder().encode("second"));
            controller.close();
          },
        }), { headers: { "content-type": "text/plain" } });
      }
      return new Response("x".repeat(140000), { headers: { "content-type": "text/plain" } });
    },
  });
  const native = page.fetch;
  const api = vm.runInNewContext(runtimeSource + networkSource +
    "\nstartNetworkCapture(); modules.network.setEnabled(true); modules.network", {
    window: page, document, performance: page.performance, URL, Headers, FormData, URLSearchParams,
    TextDecoder, AbortController, setTimeout, clearTimeout, addEventListener() {},
    Object, MutationObserver: class { observe() {} disconnect() {} },
  });
  try {
    api.setBodyBudget(1);
    const request = new Request("https://fixture.test/request", { method: "POST", body: "untouched" });
    const first = await page.fetch(request);
    assert.equal(await request.text(), "untouched");
    assert.equal((await first.text()).length, 140000);
    const timing = { name: request.url, initiatorType: "fetch", entryType: "resource", startTime: 5, responseEnd: 15 };
    publishTiming(timing);
    publishTiming(timing);
    const record = api.snapshot().find(entry => entry.url === request.url);
    assert.equal(api.snapshot().filter(entry => entry.url === request.url).length, 1);
    assert.equal(record.method, "POST");
    assert.equal(record.source, "Fetch");
    assert.equal(record.timingSource, "Resource Timing");
    assert.match(record.requestBodyReason, /untouched/);
    const stream = await page.fetch("/stream");
    assert.equal(await stream.text(), "first second");
    const streamId = api.snapshot().find(entry => entry.url.endsWith("/stream")).id;
    await new Promise(resolve => setTimeout(resolve, 25));
    assert.equal(api.body(streamId)?.body, "first second");
    for (let i = 0; i < 6; i++) await (await page.fetch("/large-" + i)).text();
    await new Promise(resolve => setTimeout(resolve, 30));
    assert.equal(api.body(record.id), undefined);
    const retained = api.snapshot().map(item => api.body(item.id)).filter(Boolean);
    assert.ok(retained.reduce((sum, item) => sum + item.bytes, 0) <= 1024 * 1024);
    assert.ok(retained.some(item => item.body.length === 128 * 1024 && /truncated/.test(item.note)));
    await assert.rejects(page.fetch("/fail"), error => error === failure);
    api.clear();
    const originalStreams = await Promise.all(Array.from({ length: 6 }, (_, i) => page.fetch("/stall-" + i)));
    const manual = api.readBody(new ReadableStream({}));
    api.clear();
    assert.equal(await manual, null);
    const exact = await page.fetch("/exact");
    assert.equal((await exact.text()).length, 128 * 1024);
    for (const controller of stalled) {
      controller.enqueue(new TextEncoder().encode("application stream still readable"));
      controller.close();
    }
    for (const original of originalStreams) assert.equal(await original.text(), "application stream still readable");
    assert.equal(applicationCancels, 0);
    assert.equal(api.snapshot().length, 1);
    const exactRecord = api.snapshot()[0];
    for (let i = 0; i < 20 && !api.body(exactRecord.id); i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(api.body(exactRecord.id)?.truncated, false);
    const over = await api.readBody(new Response("x".repeat(128 * 1024 + 1)).body);
    assert.equal(over.truncated, true);
    assert.equal(over.body.length, 128 * 1024);

    const form = new FormData();
    for (let i = 0; i < 50; i++) form.append("repeat", '"'.repeat(4500));
    form.append("x".repeat(512 * 1024), "long key");
    await (await page.fetch("/form", { method: "POST", body: form })).text();
    const payload = api.snapshot().find(item => item.url.endsWith("/form")).reqBody;
    assert.ok(JSON.stringify(payload).length <= 128 * 1024);
    assert.equal(payload.data.repeat[0].length, 4096);
    assert.equal(payload.truncated, true);
    const small = new FormData();
    small.append("__proto__", "a");
    small.append("__proto__", "b");
    await (await page.fetch("/small", { method: "POST", body: small })).text();
    const smallPayload = api.snapshot().find(item => item.url.endsWith("/small")).reqBody;
    assert.equal(smallPayload.truncated, false);
    assert.equal(smallPayload.data.__proto__.join(","), "a,b");
    const encoded = new URLSearchParams({ giant: "é".repeat(512 * 1024) });
    await (await page.fetch("/encoded", { method: "POST", body: encoded })).text();
    const rawPayload = api.snapshot().find(item => item.url.endsWith("/encoded")).reqBody;
    assert.equal(rawPayload.truncated, true);
    assert.equal(rawPayload.data.length, 128 * 1024);
  } finally {
    api.setEnabled(false);
  }
  assert.equal(page.fetch, native);
});

test("workspace keeps valid unique panes and clamps restored layouts", async () => {
  const source = await read("../src/workspace.js");
  const api = vm.runInNewContext(source + "\n({ normalizeWorkspace, workspaceLandscape })");
  const layout = api.normalizeWorkspace({ main: "elements", side: "elements", bottom: "console",
    dock: "invalid", columns: 4, rows: -1, height: Infinity, sideCollapsed: "yes" });
  assert.deepEqual(JSON.parse(JSON.stringify(layout)), { main: "elements", side: "", bottom: "console",
    sideCollapsed: false, bottomCollapsed: false, dock: "bottom", columns: .75, rows: .25, height: 0 });
  assert.equal(api.workspaceLandscape(956, 440, 900), true);
  assert.equal(api.workspaceLandscape(440, 956, 440), false);
  assert.equal(api.workspaceLandscape(956, 440, 400), false);
});

test("GraphQL inspection only labels readable operation envelopes", async () => {
  const source = await read("../src/diagnostics.js");
  const get = vm.runInNewContext(source + "\nobservedGraphQLOperations", { URL });
  const raw = data => ({ kind: "raw", data: JSON.stringify(data) });
  const url = "https://example.test/api";
  assert.equal(get(raw({ query: "search text" }), url).length, 0);
  assert.equal(get({ ...raw({ query: "{ message }" }), truncated: true }, url).length, 0);
  assert.equal(get(raw([{ query: "{ message }" }, { query: "mutation Update { setValue }" }]), url)[1].name, "Update");
  assert.equal(get(null, url + "?query=" + encodeURIComponent("# before\r\nquery # between\r Status { status }"))[0].name, "Status");
  const operations = get(raw([{ query: "\uFEFF, # first\n # second\nmutation , Update { setValue }" },
    { query: "# shorthand\n{ message }" }, { query: "queryLike Q { message }" }]), url);
  assert.equal(operations.length, 2);
  assert.equal(operations[0].name, "Update");
  assert.equal(operations[1].type, "query");
  assert.equal(get(raw({ query: "# comment without an operation" }), url).length, 0);
});

test("source map lookup handles multiple lines, unmapped segments and invalid maps", async () => {
  const source = await read("../src/diagnostics.js");
  const lookup = vm.runInNewContext(source + "\nsourceMapLocation");
  const map = { version: 3, sources: ["a.ts"], sourcesContent: ["original"], mappings: "AAAA,E;AACA" };
  assert.equal(lookup(map, 1, 0).file, "a.ts");
  assert.equal(lookup(map, 1, 2), null);
  assert.equal(lookup(map, 2, 0).line, 2);
  assert.equal(lookup(map, 3, 0), null);
  assert.equal(lookup({ ...map, mappings: "AAAA,=" }, 1, 20), null);
});

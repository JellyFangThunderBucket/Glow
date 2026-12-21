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

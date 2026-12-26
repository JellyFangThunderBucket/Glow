/* Data extraction shared by the panel and either page-world distribution. */
const noGraphQLOperations = Object.freeze([]);
// GraphQL ignores BOM, whitespace, commas and line comments between tokens.
function graphQLOperationHeader(query) {
  const ignored = /(?:[\uFEFF \t\r\n,]|#[^\r\n]*)*/y;
  const name = /[_A-Za-z][_A-Za-z0-9]*/y;
  let at = 0;
  function skip() { ignored.lastIndex = at; ignored.exec(query); at = ignored.lastIndex; }
  function word() {
    name.lastIndex = at;
    const token = name.exec(query)?.[0] || "";
    at += token.length;
    return token;
  }
  skip();
  if (query[at] === "{") return { type: "query", name: "" };
  const type = word();
  if (!["query", "mutation", "subscription"].includes(type)) return null;
  skip();
  const operationName = word();
  skip();
  return ["(", "@", "{"].includes(query[at]) ? { type, name: operationName } : null;
}
function observedGraphQLOperations(body, url) {
  // Attach a label only when the request exposes a GraphQL-over-HTTP envelope.
  function operation(value) {
    if (!value || typeof value !== "object") return null;
    const query = typeof value.query === "string" ? value.query : "";
    const match = graphQLOperationHeader(query);
    const persisted = Boolean(value.extensions?.persistedQuery?.sha256Hash);
    if (!match && !persisted) return null;
    const named = typeof value.operationName === "string" ? value.operationName : match?.name;
    return { type: match?.type || "", name: /^[_A-Za-z]\w{0,127}$/.test(named || "") ? named : "", persisted };
  }
  if (body?.kind === "raw" && !body.truncated && body.data.length <= 131072 && /^\s*[\[{]/.test(body.data)) {
    try {
      const data = JSON.parse(body.data);
      const operations = (Array.isArray(data) ? data.slice(0, 10) : [data]).map(operation).filter(Boolean);
      if (operations.length) return operations;
    } catch { /* A non-JSON body may still accompany a URL query. */ }
  }
  if (!url?.includes("?")) return noGraphQLOperations;
  try {
    const params = new URL(url).searchParams;
    const found = operation({ query: params.get("query"), operationName: params.get("operationName") });
    return found ? [found] : noGraphQLOperations;
  } catch { return noGraphQLOperations; }
}

function inspectionCapabilities(view = window) {
  const timings = view.PerformanceObserver?.supportedEntryTypes || [];
  return Object.freeze({
    world: "page",
    backend: "page-api",
    performanceEntries: Object.freeze(Array.from(timings)),
    secureContext: view.isSecureContext === true,
    storageEstimate: typeof view.navigator?.storage?.estimate === "function",
    animationInspection: typeof view.Element?.prototype?.getAnimations === "function",
    debuggerProtocol: false,
    nativeAccessibilityTree: false,
  });
}

const vlqAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function sourceMapLocation(map, line, column) {
  if (map?.version !== 3 || !Array.isArray(map.sources) || typeof map.mappings !== "string" ||
      !Number.isSafeInteger(line) || line < 1 || !Number.isSafeInteger(column) || column < 0) return null;
  let file = 0, originalLine = 0, originalColumn = 0, name = 0, generated = 0, currentLine = 1;
  let best = null, fields = [], pending = 0, multiplier = 1;
  for (const char of map.mappings + ";") {
    if (char === ";" || char === ",") {
      if (multiplier !== 1 || ![0, 1, 4, 5].includes(fields.length)) return null;
      if (fields.length) {
        generated += fields[0];
        if (generated < 0) return null;
        if (fields.length > 1) {
          file += fields[1]; originalLine += fields[2]; originalColumn += fields[3];
          if (fields.length === 5) name += fields[4];
          if (file < 0 || originalLine < 0 || originalColumn < 0) return null;
        }
        if (currentLine === line) {
          if (generated > column) return best;
          best = fields.length > 1 && typeof map.sources[file] === "string"
            ? { file: map.sources[file], line: originalLine + 1, column: originalColumn + 1,
              content: map.sourcesContent?.[file], name: fields.length === 5 ? map.names?.[name] : undefined }
            : null;
        }
      }
      fields = [];
      if (char === ";") {
        if (currentLine === line) return best;
        currentLine++;
        generated = 0;
      }
      continue;
    }
    const digit = vlqAlphabet.indexOf(char);
    if (digit < 0 || multiplier > 32 ** 5 || fields.length >= 5) return null;
    pending += (digit % 32) * multiplier;
    if (digit < 32) {
      fields.push(Math.floor(pending / 2) * (pending % 2 ? -1 : 1));
      pending = 0; multiplier = 1;
    } else multiplier *= 32;
  }
  return null;
}

function summarizeHar(document, origin) {
  if (!Array.isArray(document?.log?.entries)) throw new Error("This file does not contain a HAR request log.");
  const rows = document.log.entries.slice(0, 1500).map(entry => {
    const method = typeof entry?.request?.method === "string" ? entry.request.method.slice(0, 25) : "";
    const status = entry?._glow?.statusUnavailable ? null : entry?.response?.status;
    const duration = Number.isFinite(entry?.time) && entry.time >= 0 ? entry.time : null;
    let route = "";
    try {
      const url = new URL(entry.request.url);
      if (["http:", "https:", "ws:", "wss:"].includes(url.protocol)) route = (url.origin === origin ? "" : url.origin) + url.pathname.slice(0, 512);
    } catch {}
    return { route, method, status, duration };
  });
  return { rows, omitted: Math.max(0, document.log.entries.length - rows.length) };
}

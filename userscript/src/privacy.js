/* Mask named credential fields without invoking getters on captured objects. */
const maskedValue = "[redacted]";
function credentialField(name) {
  return /^(?:authorization|proxy[-_]?authorization|(?:set[-_]?)?cookies?|password|passwd|pwd|credentials?|(?:client[-_]?)?secret|(?:(?:access|refresh|id|auth|session|csrf|xsrf|bearer)[-_]?)?token|(?:x[-_]?)?(?:api[-_]?key|auth[-_]?token|csrf[-_]?token|xsrf[-_]?token)|session(?:[-_]?id)?|signature)$/i.test(name);
}
function maskURL(value, stripQuery = false) {
  if (!value) return value;
  try {
    const url = new URL(value);
    let changed = Boolean(url.username || url.password);
    url.username = url.password = "";
    if (stripQuery) { url.search = ""; url.hash = ""; return url.href; }
    const params = new URLSearchParams();
    for (const [key, val] of url.searchParams) {
      const sensitive = credentialField(key);
      if (sensitive) changed = true;
      params.append(key, sensitive ? maskedValue : val);
    }
    if (changed) url.search = params.toString();
    if (url.hash && /[=&]/.test(url.hash)) {
      const masked = maskText(url.hash);
      if (masked !== url.hash) { url.hash = masked; changed = true; }
    }
    return changed ? url.href : value;
  } catch { return value; }
}
function maskText(value, mime = "") {
  if (typeof value !== "string" || !value) return value;
  const trim = value.trimStart();
  if (/json/i.test(mime) || /^[{[]/.test(trim)) {
    try {
      let changed = false;
      const data = JSON.parse(value, (key, val) => {
        if (!credentialField(key)) return val;
        changed = true;
        return maskedValue;
      });
      return changed ? JSON.stringify(data, null, 2) : value;
    } catch { /* A bounded response can be a partial document. */ }
  }
  return value
    .replace(/("(?:[^"\\]|\\.)+"\s*:\s*)("(?:[^"\\]|\\.)*"?|[^\s,}\]]+)/g, (match, prefix) => {
      const key = prefix.match(/^"((?:[^"\\]|\\.)+)"/)?.[1];
      return key && credentialField(key) ? prefix + JSON.stringify(maskedValue) : match;
    })
    .replace(/\b([\w-]+)\s*([=:])\s*((?:Bearer |Basic )?[^\s&;,"']+)/gi, (match, key, separator) => {
      return credentialField(key) ? key + separator + maskedValue : match;
    });
}
function maskedNetwork(entry) {
  const maskHeaders = list => list?.map(header => ({
    ...header,
    value: credentialField(header.name) ? maskedValue :
      /^(location|referer|referrer)$/i.test(header.name) ? maskURL(header.value) : header.value,
  }));
  let reqBody = entry.reqBody;
  if (reqBody?.kind === "form") {
    reqBody = { ...reqBody, data: Object.fromEntries(Object.entries(reqBody.data).map(([key, values]) =>
      [key, credentialField(key) ? values.map(() => maskedValue) : values])) };
  } else if (reqBody?.kind === "raw") {
    reqBody = { ...reqBody, data: maskText(reqBody.data, entry.requestMime) };
  }
  return {
    ...entry, url: maskURL(entry.url), originUrl: maskURL(entry.originUrl),
    finalUrl: maskURL(entry.finalUrl), reqHeaders: maskHeaders(entry.reqHeaders),
    resHeaders: maskHeaders(entry.resHeaders), reqBody,
    frames: entry.frames?.map(frame => ({ ...frame, text: frame.text == null ? null : maskedValue })),
  };
}

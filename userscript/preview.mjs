import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const routes = new Map([
  ["/iphone/", ["userscript/index.html", "text/html"]],
  ["/iphone/demo", ["userscript/demo.html", "text/html"]],
  ["/iphone/demo.js", ["Glow.user.js", "text/javascript"]],
  ["/iphone/demo-controls.js", ["userscript/demo-controls.js", "text/javascript"]],
  ["/iphone/Glow.user.js", ["Glow.user.js", "text/plain"]],
  ["/", ["demo/index.html", "text/html"]],
  ["/strict", ["demo/index.html", "text/html"]],
  ["/demo.css", ["demo/demo.css", "text/css"]],
  ["/favicon.ico", ["extension/icons/icon32.png", "image/png"]],
  ["/demo.js", ["demo/demo.js", "text/javascript"]],
  ["/glow.js", ["build/safari/glow.js", "text/javascript"]],
]);

const server = createServer(async (request, response) => {
  const path = request.url.split("?")[0];
  if (path === "/sample.json") {
    request.resume();
    response.writeHead(200, { "Content-Type": "application/json", "X-Glow-Sample": "captured" });
    response.end('{"message":"Glow sample response","ok":true}');
    return;
  }

  const route = routes.get(path);
  if (!route) { response.writeHead(404).end(); return; }
  const [file, contentType] = route;
  try {
    const data = await readFile(new URL(file, root));
    const headers = { "Content-Type": contentType.startsWith("text/") ? contentType + "; charset=utf-8" : contentType, "Cache-Control": "no-cache" };
    if (path === "/iphone/Glow.user.js" && request.url.endsWith("?download=1")) {
      headers["Content-Disposition"] = 'attachment; filename="Glow.user.js"';
    }
    if (path === "/strict") headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'";
    response.writeHead(200, headers).end(data);
  } catch (error) {
    response.writeHead(500).end("Could not load the demo. Run node tools/build.mjs first.");
    console.error(error.message);
  }
});
server.listen(Number(process.argv[2] || 3000), "0.0.0.0");

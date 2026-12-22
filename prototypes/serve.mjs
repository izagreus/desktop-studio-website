// Local preview only: node prototypes/serve.mjs  ->  http://localhost:4192/prototypes/
// Serves the repository folder on this PC (127.0.0.1) and never caches. Not part of the deployed site.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), port = Number(process.env.PORT) || 4192;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
createServer(async (q, r) => {
  try {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname);
    let file = normalize(join(root, path));
    if (!file.startsWith(root) || file.split(sep).some((p) => p.startsWith(".git"))) throw 0;
    if ((await stat(file)).isDirectory()) {
      if (!path.endsWith("/")) { r.writeHead(302, { location: path + "/" }); return r.end(); }
      file = join(file, "index.html");
    }
    const body = await readFile(file);
    r.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    r.end(body);
  } catch { r.writeHead(404, { "content-type": "text/plain" }); r.end("Not found"); }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/prototypes/`));

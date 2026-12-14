// Local dev server: serves the static site and routes POST /api/chat to the
// same handler Vercel runs. No Vercel login needed. `npm run dev`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { Readable } from "node:stream";
import { POST } from "../api/chat.js";

const PORT = Number(process.env.PORT) || 3000;
const ROOT = process.cwd();
const BLOCKED = /^\/(docs|lib|scripts|api|node_modules)\/|^\/\.|^\/package/;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf" };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/api/chat") {
    if (req.method !== "POST") return res.writeHead(405).end();
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(url, { method: "POST", headers: { ...req.headers, "x-forwarded-for": req.socket.remoteAddress }, body: Buffer.concat(chunks) });
    const response = await POST(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    return response.body ? Readable.fromWeb(response.body).pipe(res) : res.end();
  }
  let path = url.pathname === "/" ? "/index.html" : normalize(decodeURIComponent(url.pathname));
  if (!extname(path)) path = path.replace(/\/$/, "") + "/index.html"; // /research/x -> /research/x/index.html, like Vercel
  if (BLOCKED.test(path)) return res.writeHead(404).end();
  try {
    const data = await readFile(join(ROOT, path));
    res.writeHead(200, { "content-type": TYPES[extname(path).toLowerCase()] || "application/octet-stream" }).end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(PORT, () => console.log(`dev server: http://localhost:${PORT}`));

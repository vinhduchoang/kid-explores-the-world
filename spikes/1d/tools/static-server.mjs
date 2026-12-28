import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".wasm": "application/wasm",
  ".pck": "application/octet-stream",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".wasm", ".pck", ".svg"]);

function respond(response, status, body, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(body);
}

function precompressTree(root) {
  const cache = new Map();
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      if (name.startsWith(".")) continue;
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile() && COMPRESSIBLE.has(path.extname(full).toLowerCase()) && stat.size > 1024) {
        const source = fs.readFileSync(full);
        cache.set(`${full}|br`, zlib.brotliCompressSync(source, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }));
        cache.set(`${full}|gzip`, zlib.gzipSync(source, { level: 6 }));
      }
    }
  };
  if (fs.existsSync(root)) walk(root);
  return cache;
}

export function createStaticServer({
  rootDir,
  crossOriginIsolated = false,
  cacheControl = "no-store",
  compress = true,
  logger = null,
}) {
  const root = path.resolve(rootDir);
  const requests = [];
  const compressed = compress ? precompressTree(root) : new Map();

  const server = http.createServer((request, response) => {
    const entry = { method: request.method, url: request.url, status: 0, bytes: 0 };
    requests.push(entry);
    const finish = (status, body, headers = {}) => {
      entry.status = status;
      entry.bytes = Buffer.isBuffer(body) ? body.length : Buffer.byteLength(body);
      respond(response, status, body, headers);
      logger?.(entry);
    };

    if (request.method !== "GET" && request.method !== "HEAD") {
      finish(405, "Method Not Allowed", { Allow: "GET, HEAD" });
      return;
    }

    let pathname;
    try {
      const rawPath = String(request.url ?? "/").split("?")[0];
      const decodedRaw = decodeURIComponent(rawPath);
      if (decodedRaw.split(/[\\/]/).includes("..")) {
        finish(403, "Forbidden");
        return;
      }
      pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    } catch {
      finish(400, "Bad Request");
      return;
    }
    if (/[\u0000-\u001f\u007f]/.test(pathname)) {
      finish(400, "Bad Request");
      return;
    }
    const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    if (relative.split("/").some((part) => part === ".." || part.startsWith("."))) {
      finish(403, "Forbidden");
      return;
    }
    const filePath = path.resolve(root, relative);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      finish(403, "Forbidden");
      return;
    }

    fs.stat(filePath, (error, stat) => {
      if (error || !stat.isFile()) {
        finish(404, "Not Found");
        return;
      }
      let body = fs.readFileSync(filePath);
      const extension = path.extname(filePath).toLowerCase();
      const headers = {
        "Content-Type": MIME_TYPES[extension] ?? "application/octet-stream",
        "Cache-Control": cacheControl,
        "Cross-Origin-Resource-Policy": "same-origin",
      };
      if (crossOriginIsolated) {
        headers["Cross-Origin-Opener-Policy"] = "same-origin";
        headers["Cross-Origin-Embedder-Policy"] = "require-corp";
      }
      const accept = String(request.headers["accept-encoding"] ?? "");
      if (compress && body.length > 1024 && COMPRESSIBLE.has(extension)) {
        if (accept.includes("br") && compressed.has(`${filePath}|br`)) {
          body = compressed.get(`${filePath}|br`);
          headers["Content-Encoding"] = "br";
          headers.Vary = "Accept-Encoding";
        } else if (accept.includes("gzip") && compressed.has(`${filePath}|gzip`)) {
          body = compressed.get(`${filePath}|gzip`);
          headers["Content-Encoding"] = "gzip";
          headers.Vary = "Accept-Encoding";
        }
      }
      headers["Content-Length"] = body.length;
      entry.status = 200;
      entry.bytes = body.length;
      entry.contentEncoding = headers["Content-Encoding"] ?? "identity";
      response.writeHead(200, headers);
      logger?.(entry);
      if (request.method === "HEAD") response.end();
      else response.end(body);
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      const address = server.address();
      const origin = `http://127.0.0.1:${address.port}`;
      resolve({
        origin,
        port: address.port,
        requests,
        close: () =>
          new Promise((closeResolve) => {
            server.closeAllConnections?.();
            server.close(() => closeResolve());
          }),
      });
    });
  });
}

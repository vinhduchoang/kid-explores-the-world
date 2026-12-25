import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT_DIR, WEB_BUILD_DIR } from "./lib/godot-cli.mjs";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".pck": "application/octet-stream",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

function sendText(response, statusCode, text) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(text);
}

export function startStaticServer(rootDir = WEB_BUILD_DIR, port = 0) {
  const root = path.resolve(rootDir);

  const server = http.createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.setHeader("Allow", "GET, HEAD");
      sendText(response, 405, "Method Not Allowed");
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    } catch {
      sendText(response, 400, "Bad Request");
      return;
    }

    if (/[\u0000-\u001f\u007f]/.test(pathname)) {
      sendText(response, 400, "Bad Request");
      return;
    }

    const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    let filePath;
    try {
      filePath = path.resolve(root, relativePath);
    } catch {
      sendText(response, 400, "Bad Request");
      return;
    }

    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      sendText(response, 403, "Forbidden");
      return;
    }

    try {
      fs.stat(filePath, (statError, stats) => {
        if (statError || !stats.isFile()) {
          sendText(response, 404, "Not Found");
          return;
        }

        const headers = {
          "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream",
          "Content-Length": stats.size,
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "Cross-Origin-Resource-Policy": "same-origin",
        };

        response.writeHead(200, headers);
        if (request.method === "HEAD") {
          response.end();
          return;
        }

        const stream = fs.createReadStream(filePath);
        stream.on("error", () => {
          if (!response.headersSent) {
            sendText(response, 500, "Internal Server Error");
          } else {
            response.destroy();
          }
        });
        stream.pipe(response);
      });
    } catch {
      sendText(response, 400, "Bad Request");
    }
  });

  return new Promise((resolve, reject) => {
    const onError = (error) => {
      if (error.code === "EADDRINUSE") {
        reject(new Error(`Port ${port} is already in use on 127.0.0.1.`));
      } else {
        reject(error);
      }
    };
    server.once("error", onError);

    server.listen(port, "127.0.0.1", () => {
      server.off("error", onError);
      const address = server.address();
      const actualPort = typeof address === "object" && address ? address.port : port;
      resolve({
        url: `http://127.0.0.1:${actualPort}`,
        port: actualPort,
        close: () =>
          new Promise((closeResolve) => {
            server.closeAllConnections?.();
            server.close(() => closeResolve());
          }),
      });
    });
  });
}

async function main() {
  const rootArg = process.argv[2] ?? WEB_BUILD_DIR;
  const portArg = process.argv[3] ? Number.parseInt(process.argv[3], 10) : 4173;
  const root = path.resolve(ROOT_DIR, rootArg);
  const exportedBuildRoot = path.resolve(WEB_BUILD_DIR);

  if (root !== exportedBuildRoot) {
    console.error("serve:web only serves the exported web build at build/web.");
    process.exit(1);
  }
  if (!fs.existsSync(path.join(root, "index.html"))) {
    console.error(`No exported web build at ${root}. Run "npm run export:web" first.`);
    process.exit(1);
  }
  if (!Number.isInteger(portArg) || portArg < 0 || portArg > 65535) {
    console.error(`Invalid port: ${process.argv[3]}`);
    process.exit(1);
  }

  try {
    const server = await startStaticServer(root, portArg);
    console.log(`Serving ${path.relative(ROOT_DIR, root)} at ${server.url}`);
    console.log("Press Ctrl+C to stop.");
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
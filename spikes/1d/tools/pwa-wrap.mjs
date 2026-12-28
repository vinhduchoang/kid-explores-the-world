import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sha256File } from "./evidence.mjs";
import { makeIcon } from "./png.mjs";

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(TOOLS, "..", "s4-pwa");

function listFiles(root, current = root, result = []) {
  for (const name of fs.readdirSync(current).sort()) {
    const full = path.join(current, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) listFiles(root, full, result);
    else if (stat.isFile()) result.push(path.relative(root, full).replaceAll("\\", "/"));
  }
  return result;
}

const workerTemplate = (version, precache) => `const CACHE_NAME = "s1d-s4-${version}";
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(request).catch((error) => {
        if (request.mode === "navigate") {
          return caches.match("./index.html", { ignoreSearch: true }).then((fallback) => fallback || Promise.reject(error));
        }
        return Promise.reject(error);
      });
    })
  );
});
`;

export function wrapPwa(buildDir) {
  const root = path.resolve(buildDir);
  for (const file of ["s4-bridge.js", "pwa-register.js"]) {
    fs.copyFileSync(path.join(PROJECT, file), path.join(root, file));
  }
  fs.writeFileSync(path.join(root, "icon-192.png"), makeIcon(192, [238, 170, 82]));
  fs.writeFileSync(path.join(root, "icon-512.png"), makeIcon(512, [238, 170, 82]));
  const manifest = {
    name: "S1D S4 throwaway PWA save spike",
    short_name: "S4 spike",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#2a2233",
    theme_color: "#2a2233",
    icons: [
      { src: "icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  fs.writeFileSync(path.join(root, "manifest.webmanifest"), `${JSON.stringify(manifest, null, 2)}\n`);
  fs.rmSync(path.join(root, "sw.js"), { force: true });
  const files = listFiles(root).filter((file) => file !== "sw.js");
  const precache = ["./", ...files.filter((file) => file !== "index.html").map((file) => `./${file}`), "./index.html"];
  const version = sha256File(path.join(root, "index.pck")).slice(0, 12);
  fs.writeFileSync(path.join(root, "sw.js"), workerTemplate(version, precache));
  return {
    version,
    precache,
    files: listFiles(root).map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size })),
    manifest,
  };
}

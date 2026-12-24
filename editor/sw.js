// MoonBit Web Editor Service Worker
// 方針:
// - アプリシェルと onig.wasm はキャッシュし、オフラインでもエディタを開けるようにする
// - Worker スクリプト (destination === "worker") は絶対に横取りしない
//   （Moonpad / Monaco の Worker が壊れるため素通しする）
// - リリース時は CACHE 名のバージョンを上げること
const CACHE = "moonbit-editor-v1";

const PRECACHE = [
  "./",
  "./index.html",
  "./index.js",
  "./index.css",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./onig.wasm",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Worker スクリプトは SW で処理しない
  if (request.destination === "worker") return;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 画面遷移: ネットワーク優先、オフライン時はキャッシュしたシェルを返す
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }

  // onig.wasm: キャッシュ優先（中身はバージョン固定で変わらない）
  if (url.pathname.endsWith("/onig.wasm")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  // その他の同一オリジン資産: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});

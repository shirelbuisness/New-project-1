import { defineConfig, type Plugin } from 'vite';

/** Writes sw.js with the exact list of built files, for playing offline. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = ['./', './manifest.webmanifest', './icon-192.png', ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => `./${f}`)];
      // File names contain a hash of their content, so this changes per version.
      const version = files.join('|').split('').reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7).toString(36);
      this.emitFile({
        type: 'asset', fileName: 'sw.js', source: `
const CACHE = 'carrom-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('carrom-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Newest page when online, saved page when offline.
    e.respondWith(fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy))); }
      return r;
    }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
` });
    },
  };
}

// Relative paths, so the game works in any folder on any host.
export default defineConfig({ base: './', plugins: [offline()], build: { target: 'es2022', assetsInlineLimit: 0 } });

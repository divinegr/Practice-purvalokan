// Purvalokan Practice: service worker that decrypts the protected content (data/, pdfs/) on the fly.
// The AES key is derived from the password on index.html and kept in IndexedDB (non-extractable).
const DB = 'pv-lock', STORE = 'k';
let KEY = null;

const MIME = {
  js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', txt: 'text/plain; charset=utf-8',
};

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); };
    r.onerror = () => rej(r.error);
  });
}
async function getKey() {
  if (KEY) return KEY;
  try {
    const db = await idb();
    KEY = await new Promise((res) => {
      const g = db.transaction(STORE).objectStore(STORE).get('key');
      g.onsuccess = () => res(g.result || null);
      g.onerror = () => res(null);
    });
    db.close();
  } catch (e) { KEY = null; }
  return KEY;
}
async function decrypt(buf, key) {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (e.data === 'reset') KEY = null; });

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const rel = decodeURIComponent(url.pathname.slice(scope.pathname.length));
  if (/^(data|pdfs)\//.test(rel) && !rel.endsWith('.enc')) e.respondWith(serve(url, rel));
});

async function serve(url, rel) {
  const key = await getKey();
  if (!key) return new Response('Locked', { status: 401 });
  const r = await fetch(url.origin + url.pathname + '.enc');
  if (!r.ok) return new Response('', { status: r.status });
  try {
    const body = await decrypt(await r.arrayBuffer(), key);
    const ext = rel.split('.').pop().toLowerCase();
    return new Response(body, { headers: { 'Content-Type': MIME[ext] || 'application/octet-stream' } });
  } catch (err) {
    KEY = null;
    return new Response('Wrong key', { status: 403 });
  }
}

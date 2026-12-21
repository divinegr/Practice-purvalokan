// Boot loader for app.html on the shared site.
// Normal path: the service worker decrypts data/ and pdfs/ transparently, so just load the app.
// Fallback (browsers/in-app webviews that refuse service workers): decrypt in the page itself.
(async function () {
  const load = (src) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
    document.body.appendChild(s);
  });
  const fail = (msg) => {
    document.getElementById('view').innerHTML = `<div class="empty"><div class="big">⚠️</div><h2>Could not open</h2><p>${msg}</p><p><a href="index.html?v=6dc6d886d9">Back to the password page</a></p></div>`;
  };

  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    // The worker answers 401/403 when it holds no (valid) key; then fall through to in-page decryption.
    const ok = await fetch('data/library.js', { cache: 'no-store' }).then((r) => r.ok).catch(() => false);
    if (ok) {
      try { await load('data/library.js'); await load('assets/app.js?v=6dc6d886d9'); } catch (e) { fail(e.message); }
      return;
    }
  }

  // ---- fallback: in-page decryption
  let storageOk = true;
  try { localStorage.setItem('pv-probe', '1'); localStorage.removeItem('pv-probe'); } catch (e) { storageOk = false; }
  if (!storageOk) {
    // Site data is blocked: keep the app usable with in-memory storage for this visit.
    const mem = {};
    const shim = {
      getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); },
      removeItem: (k) => { delete mem[k]; }, clear: () => { for (const k in mem) delete mem[k]; },
      key: (i) => Object.keys(mem)[i] ?? null, get length() { return Object.keys(mem).length; },
    };
    try { Object.defineProperty(window, 'localStorage', { value: shim, configurable: true }); } catch (e) {}
  }

  let raw = null;
  if (window.name.startsWith('pvk:')) raw = window.name.slice(4);
  if (!raw && storageOk) raw = localStorage.getItem('pv-lock-raw');
  if (!raw) return location.replace('index.html?v=6dc6d886d9');

  let key;
  try {
    key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
  } catch (e) { return location.replace('index.html?v=6dc6d886d9'); }

  const fetchPlain = async (rel) => {
    const r = await fetch(encodeURI(rel).replace(/#/g, '%23') + '.enc');
    if (!r.ok) throw new Error('Could not load ' + rel + ' (' + r.status + ')');
    const buf = await r.arrayBuffer();
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  };
  const runScript = async (rel) => {
    const url = URL.createObjectURL(new Blob([await fetchPlain(rel)], { type: 'text/javascript' }));
    await load(url);
    URL.revokeObjectURL(url);
  };

  try {
    await runScript('data/library.js');
  } catch (e) {
    try { localStorage.removeItem('pv-lock-raw'); } catch (_) {}
    window.name = '';
    return location.replace('index.html?v=6dc6d886d9');
  }
  try {
    await Promise.all((window.PV_LIBRARY || []).map((b) => runScript(b.file)));
  } catch (e) { return fail(e.message); }

  // Figures: swap <img src="data/figs/…"> for decrypted blob URLs.
  const blobs = new Map();
  const blobFor = (rel, type) => {
    if (!blobs.has(rel)) blobs.set(rel, fetchPlain(rel).then((b) => URL.createObjectURL(new Blob([b], { type }))));
    return blobs.get(rel);
  };
  const fixImg = (img) => {
    const src = img.getAttribute('src');
    if (!src || !src.startsWith('data/figs/')) return;
    img.removeAttribute('src');
    blobFor(decodeURIComponent(src), 'image/jpeg').then((u) => { img.src = u; }).catch(() => {});
  };
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') { fixImg(m.target); continue; }
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'IMG') fixImg(n);
        n.querySelectorAll && n.querySelectorAll('img[src^="data/figs/"]').forEach(fixImg);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  // PDF page links: decrypt the book, then open it.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="pdfs/"]');
    if (!a) return;
    e.preventDefault();
    const [path, hash] = a.getAttribute('href').split('#');
    const w = window.open('', '_blank');
    if (w) w.document.write('<p style="font:16px system-ui;padding:20px">Opening the book…</p>');
    blobFor(decodeURIComponent(path), 'application/pdf').then((u) => {
      const target = u + (hash ? '#' + hash : '');
      if (w) w.location.href = target; else location.href = target;
    }).catch((err) => { if (w) w.close(); alert('Could not open the PDF: ' + err.message); });
  }, true);

  await load('assets/app.js?v=6dc6d886d9');
  if (!storageOk) {
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:9999;background:#d64545;color:#fff;padding:10px 14px;border-radius:10px;font:14px system-ui;max-width:92vw;text-align:center';
    t.textContent = 'This browser is blocking site storage, so your progress will not be saved. Open the link in Chrome or Safari for the full experience.';
    t.onclick = () => t.remove();
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 12000);
  }
})();

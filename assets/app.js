/* Purvalokan Practice — offline PYQ practice app. No dependencies; works from file://. */
(() => {
  'use strict';

  // ------------------------------------------------------------------ utils
  const LIB = window.PV_LIBRARY || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LET = 'ABCDE';
  const FIG_RE = /\[\[FIG:([\w.\-]+)\]\]/g;
  const figsIn = (s) => [...String(s || '').matchAll(FIG_RE)].map((m) => m[1]);
  const plain = (s) => String(s || '').replace(FIG_RE, '').replace(/\n{2,}/g, '\n').trim();
  const DAY = 86400000;
  const SRS_DAYS = [0, 1, 3, 7, 16, 35];
  const fmtN = (n) => Number(n || 0).toLocaleString('en-IN');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtTime = (sec) => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  const fmtDur = (sec) => { sec = Math.round(sec); if (sec < 60) return sec + 's'; const m = Math.round(sec / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; };
  const fmtDate = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const accColor = (a) => (a >= 75 ? 'var(--ok)' : a >= 50 ? 'var(--warn)' : 'var(--bad)');
  const accBadge = (a) => (a >= 75 ? 'ok' : a >= 50 ? 'warn' : 'bad');
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V4.5M8 7h8M8 11h6"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
    lib: '<path d="M4 19V5M9 19V5M14 19l-3-14M20 19l-4-14"/><path d="M3 21h18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICONS[n] || ''}</svg>`;

  // ------------------------------------------------------------------ storage
  const KEY = 'pv:v1';
  const SKEY = 'pv:session';
  const DEFAULT_SETTINGS = { theme: 'system', bank: null, neg: 1 / 3, secs: 72, intro: true };
  const store = (() => {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { d = {}; }
    return {
      settings: { ...DEFAULT_SETTINGS, ...(d.settings || {}) },
      progress: d.progress || {}, bookmarks: d.bookmarks || {}, notes: d.notes || {},
      tests: d.tests || [], daily: d.daily || {}, tnotes: d.tnotes || {}, nfigs: d.nfigs || {}, tfigs: d.tfigs || {},
    };
  })();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast('⚠️ Could not save progress (browser storage full?)'); }
    scheduleFsWrite();
  }

  const backupObj = () => ({ app: 'purvalokan-practice', exported: new Date().toISOString(), ...store });

  // preferLocal: keep existing local values and only fill in what is missing (used when restoring from the notes folder)
  function mergeBackup(d, preferLocal) {
    ['progress', 'bookmarks', 'notes', 'tnotes', 'nfigs', 'tfigs', 'daily'].forEach((k) => {
      const src = d[k] || {};
      store[k] = preferLocal ? { ...src, ...store[k] } : Object.assign(store[k], src);
    });
    const ids = new Set(store.tests.map((t) => t.id));
    store.tests = [...store.tests, ...(d.tests || []).filter((t) => !ids.has(t.id))].sort((a, b) => b.finished - a.finished);
  }

  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ------------------------------------------------------------------ auto-save to a folder (File System Access API, Chrome/Edge)
  const FS = { handle: null, status: 'window' in self && 'showDirectoryPicker' in window ? 'off' : 'unsupported', last: null };
  let fsTimer = null;

  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('pv-fs', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function idbGet(k) { const db = await idb(); return new Promise((res, rej) => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbSet(k, v) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }

  async function fsInit() {
    if (FS.status === 'unsupported') return;
    const h = await idbGet('dir');
    if (!h) return;
    FS.handle = h;
    FS.status = (await h.queryPermission({ mode: 'readwrite' })) === 'granted' ? 'on' : 'needs-permission';
  }

  async function fsWriteFile(name, text) {
    const fh = await FS.handle.getFileHandle(name, { create: true });
    const w = await fh.createWritable();
    await w.write(text); await w.close();
  }

  async function fsWriteNow() {
    if (FS.status !== 'on' || !bank) return;
    try {
      await fsWriteFile(`${bank.id}.md`, notebookMarkdown());
      await fsWriteFile('purvalokan-backup.json', JSON.stringify(backupObj(), null, 1));
      FS.last = Date.now();
    } catch (e) {
      FS.status = 'needs-permission';
      renderChrome(currentRoute);
    }
  }
  function scheduleFsWrite() { if (FS.status !== 'on') return; clearTimeout(fsTimer); fsTimer = setTimeout(fsWriteNow, 1500); }

  async function fsConnect() {
    let dir;
    try { dir = await window.showDirectoryPicker({ id: 'pv-notes', mode: 'readwrite' }); } catch (e) { return; }
    if (dir.name !== 'notes') dir = await dir.getDirectoryHandle('notes', { create: true });
    FS.handle = dir; FS.status = 'on';
    await idbSet('dir', dir);
    try {
      const f = await (await dir.getFileHandle('purvalokan-backup.json')).getFile();
      mergeBackup(JSON.parse(await f.text()), true);
      localStorage.setItem(KEY, JSON.stringify(store));
      toast('📂 Restored notes found in the folder');
    } catch (e) { /* no backup in the folder yet */ }
    await fsWriteNow();
    toast('💾 Auto-save is on');
    route();
  }

  // ------------------------------------------------------------------ theme
  function applyTheme() {
    let t = store.settings.theme;
    if (t === 'system') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  // ------------------------------------------------------------------ bank
  let bank = null;

  function loadBank(id) {
    return new Promise((resolve, reject) => {
      window.PV_BANKS = window.PV_BANKS || {};
      if (window.PV_BANKS[id]) return resolve(prepBank(window.PV_BANKS[id]));
      const meta = LIB.find((b) => b.id === id);
      if (!meta) return reject(new Error('Unknown bank ' + id));
      const s = document.createElement('script');
      s.src = meta.file;
      s.onload = () => (window.PV_BANKS[id] ? resolve(prepBank(window.PV_BANKS[id])) : reject(new Error('Bank file did not register')));
      s.onerror = () => reject(new Error('Could not load ' + meta.file));
      document.head.appendChild(s);
    });
  }

  function prepBank(b) {
    if (b._ready) return b;
    b.byId = new Map();
    b.topics.forEach((t, i) => { t.i = i; t.qs = []; });
    const fam = new Map();
    let y0 = 9999, y1 = 0;
    b.questions.forEach((q, i) => {
      q.i = i;
      q.fams = [...new Set(q.s.map((s) => s.e))];
      q.yrs = q.s.map((s) => s.y).filter(Boolean);
      q.dead = !!q.del || !q.a.length;
      q.fams.forEach((f) => fam.set(f, (fam.get(f) || 0) + 1));
      q.yrs.forEach((y) => { y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
      b.byId.set(q.id, q);
      b.topics[q.t].qs.push(q);
    });
    b.families = [...fam.entries()].sort((a, b2) => b2[1] - a[1]);
    b.years = [y0 === 9999 ? 1990 : y0, y1 || new Date().getFullYear()];
    // chapters in book order
    const chMap = new Map();
    b.chapters = [];
    b.topics.forEach((t) => {
      const k = t.part + '|' + t.chapter;
      if (!chMap.has(k)) { const c = { key: k, part: t.part, name: t.chapter, topics: [], i: b.chapters.length }; chMap.set(k, c); b.chapters.push(c); }
      const c = chMap.get(k);
      c.topics.push(t);
      t.ch = c;
    });
    b.parts = [...new Set(b.chapters.map((c) => c.part))];
    b._ready = true;
    return b;
  }

  const live = (qs) => qs.filter((q) => !q.dead);
  const chapterQs = (c) => c.topics.flatMap((t) => t.qs);
  const figSrc = (f) => `data/figs/${encodeURIComponent(bank.id)}/${f}`;
  const figImg = (f, cls = 'fig') => `<img class="${cls}" src="${figSrc(f)}" loading="lazy" alt="Figure from the book" data-act="zoom-fig" data-f="${esc(f)}">`;
  // escape text and turn [[FIG:file]] markers into images
  const rich = (s) => esc(s).replace(FIG_RE, (_, f) => figImg(f)).replace(/\n?(<img class="fig"[^>]*>)\n?/g, '$1');
  const mdFig = (f) => `![figure](../data/figs/${bank.id}/${f})`;
  const md = (s) => String(s || '').replace(FIG_RE, (_, f) => mdFig(f)).replace(/\n/g, '  \n');

  function topicFigs(t) {
    const set = new Set(figsIn(t.notes));
    t.qs.forEach((q) => { figsIn(q.q).forEach((f) => set.add(f)); figsIn(q.x).forEach((f) => set.add(f)); });
    return [...set];
  }
  function questionFigs(q) {
    const ref = q.xr && bank.byId.get(q.xr);
    const set = new Set([...figsIn(q.q), ...figsIn(q.x), ...(ref ? figsIn(ref.x) : [])]);
    topicFigs(bank.topics[q.t]).forEach((f) => set.add(f));
    return [...set];
  }
  const attached = (kind, key) => (kind === 'q' ? store.nfigs[key] : store.tfigs[key]) || [];
  function attachHtml(kind, key, tIdx) {
    const list = attached(kind, key);
    return `<div class="attach no-print">${list.map((f) => `<span class="att">${figImg(f, 'att-img')}<button class="att-x" data-act="fig-detach" data-kind="${kind}" data-key="${esc(key)}" data-t="${tIdx}" data-f="${esc(f)}" title="Remove">×</button></span>`).join('')}
      <button class="btn sm ghost" data-act="fig-pick" data-kind="${kind}" data-key="${esc(key)}" data-t="${tIdx}">📎 Attach figure</button></div>`;
  }

  const topicLabel = (q) => { const t = bank.topics[q.t]; return t.topic === 'General' ? t.chapter : `${t.chapter} › ${t.topic}`; };

  function statsFor(qs) {
    let att = 0, n = 0, c = 0;
    for (const q of qs) { const p = store.progress[q.id]; if (p) { att++; n += p.n; c += p.c; } }
    return { total: qs.length, att, n, c, acc: pct(c, n) };
  }

  // ------------------------------------------------------------------ progress / SRS
  function record(q, choice) {
    if (q.dead || choice == null) return null;
    const ok = q.a.includes(choice);
    const p = store.progress[q.id] || (store.progress[q.id] = { n: 0, c: 0 });
    p.n++; if (ok) p.c++;
    p.l = ok ? 1 : 0; p.t = Date.now();
    if (!ok) { p.b = 0; p.d = Date.now(); }
    else if (p.b != null) {
      p.b++;
      if (p.b >= SRS_DAYS.length) { delete p.b; delete p.d; } else p.d = startOfDay(Date.now()) + SRS_DAYS[p.b] * DAY;
    }
    const d = store.daily[dayKey()] || (store.daily[dayKey()] = { n: 0, c: 0 });
    d.n++; if (ok) d.c++;
    return ok;
  }
  const isDue = (q) => { const p = store.progress[q.id]; return !!p && p.b != null && p.d <= Date.now(); };
  const inSrs = (q) => { const p = store.progress[q.id]; return !!p && p.b != null; };

  function streak() {
    let s = 0, t = Date.now();
    if (!store.daily[dayKey(t)]) t -= DAY; // today not started yet: count from yesterday
    while (store.daily[dayKey(t)]) { s++; t -= DAY; }
    return s;
  }

  // ------------------------------------------------------------------ session
  let S = null;
  try { S = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { S = null; }
  let timerId = null;
  const persistSession = () => { if (S) localStorage.setItem(SKEY, JSON.stringify(S)); else localStorage.removeItem(SKEY); };

  function startSession({ mode, title, qs, minutes, neg, order }) {
    qs = qs.filter(Boolean);
    if (!qs.length) { toast('No questions match these filters'); return; }
    if (S && !confirm('You have an unfinished session. Discard it and start a new one?')) return;
    S = {
      id: 't' + Date.now().toString(36), bank: bank.id, mode, title,
      qids: (order === 'book' ? qs.slice().sort((a, b) => a.i - b.i) : shuffle(qs)).map((q) => q.id),
      idx: 0, ans: {}, rev: {}, marked: {}, visited: {}, time: {},
      started: Date.now(), dur: mode === 'mock' ? Math.round((minutes || qs.length * 1.2) * 60) : null,
      elapsed: 0, resumedAt: null,
      neg: mode === 'mock' ? (neg ?? store.settings.neg) : 0, shownAt: Date.now(),
    };
    persistSession();
    go('#/session');
  }

  function tickTime() {
    if (!S) return;
    const qid = S.qids[S.idx];
    S.time[qid] = (S.time[qid] || 0) + (Date.now() - (S.shownAt || Date.now())) / 1000;
    S.shownAt = Date.now();
  }

  // Mock timer only runs while the session screen is open, so leaving it acts as a pause.
  function pauseClock() {
    if (S && S.resumedAt) { S.elapsed = (S.elapsed || 0) + (Date.now() - S.resumedAt) / 1000; S.resumedAt = null; }
  }

  function finishSession(auto) {
    if (!S) return;
    tickTime();
    const qs = S.qids.map((id) => bank.byId.get(id)).filter(Boolean);
    let correct = 0, wrong = 0, skipped = 0, dead = 0;
    for (const q of qs) {
      const a = S.ans[q.id];
      if (q.dead) { dead++; continue; }
      if (a == null) skipped++;
      else if (q.a.includes(a)) correct++;
      else wrong++;
      if (S.mode === 'mock' && a != null) record(q, a);
    }
    const answered = correct + wrong;
    const test = {
      id: S.id, bank: S.bank, mode: S.mode, title: S.title, started: S.started, finished: Date.now(),
      qids: S.qids, ans: S.ans, marked: Object.keys(S.marked).filter((k) => S.marked[k]), time: S.time,
      neg: S.neg, correct, wrong, skipped, dead, max: qs.length - dead,
      score: +(correct - wrong * S.neg).toFixed(2), dur: S.dur, auto: !!auto,
    };
    S = null; persistSession(); clearInterval(timerId);
    if (!answered && test.mode === 'practice') { save(); toast('Session closed'); go('#/'); return; }
    store.tests.unshift(test);
    store.tests = store.tests.slice(0, 300);
    save();
    go('#/result/' + test.id);
  }

  // ------------------------------------------------------------------ UI helpers
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    $('#toast-root').appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function modal({ title, body, foot = '', size = '' }) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-close="1"><div class="modal ${size}" role="dialog">
      <div class="modal-head"><h2>${title}</h2><button class="btn icon ghost" data-close="1" aria-label="Close">${icon('x')}</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div></div>`;
    root.querySelector('.modal-backdrop').addEventListener('click', (e) => { if (e.target.closest('[data-close]') && (e.target.dataset.close || e.target.closest('button[data-close]'))) closeModal(); });
    return root.querySelector('.modal');
  }
  const closeModal = () => { $('#modal-root').innerHTML = ''; };
  const modalOpen = () => !!$('#modal-root').firstChild;

  const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

  const pdfHref = (q) => (bank.pdf ? encodeURI(bank.pdf).replace(/#/g, '%23') + '#page=' + q.p : null);

  function metaChips(q, { compact } = {}) {
    const t = bank.topics[q.t];
    const exams = q.s.slice(0, compact ? 2 : 6).map((s) => `<span class="badge" title="${esc(s.r)}">${esc(s.e)}${s.y ? ' ' + s.y : ''}</span>`).join('');
    const more = q.s.length > (compact ? 2 : 6) ? `<span class="badge">+${q.s.length - (compact ? 2 : 6)}</span>` : '';
    const hot = q.s.length >= 2 ? `<span class="badge warn" title="Asked in ${q.s.length} different exams">🔥 Asked ${q.s.length}×</span>` : '';
    const dead = q.del ? '<span class="badge bad" title="Answer key marked (*): question was deleted / had no correct option">Deleted in exam</span>' : '';
    const href = pdfHref(q);
    const page = href ? `<a class="badge accent" href="${href}" target="_blank" title="Open this page in the PDF">${icon('file', 'width="12" height="12"')} p.${esc(q.pl || q.p)}</a>` : '';
    const notes = !compact ? `<a class="badge accent" href="#" data-act="topic-notes" data-t="${t.i}">📖 Notes${store.tnotes[tkey(t)] ? ' ✍️' : ''}</a>` : '';
    return `<span class="badge accent">${esc(topicLabel(q))}</span>${hot}${dead}${exams}${more}${page}${notes}`;
  }

  function explanationHtml(q) {
    let html = '';
    if (q.x) html += `<div class="explain"><h4>💡 Explanation</h4>${rich(q.x)}</div>`;
    const ref = q.xr && bank.byId.get(q.xr);
    if (ref && ref.x) html += `<div class="explain"><h4>💡 Explanation <span class="badge">shared with a related question</span></h4>${rich(ref.x)}</div>`;
    if (!html) html = '<div class="explain muted">No explanation given in the book for this question.</div>';
    return html;
  }

  function optionsHtml(q, { chosen, reveal, disabled, act = 'choose' }) {
    return `<div class="opts">${q.o.map((o, i) => {
      let cls = '';
      if (reveal) {
        if (q.a.includes(i)) cls = 'correct';
        else if (chosen === i) cls = 'wrong';
        else cls = 'dim';
      } else if (chosen === i) cls = 'chosen';
      return `<button class="opt ${cls}" data-act="${act}" data-i="${i}" ${disabled ? 'disabled' : ''}><span class="letter">${LET[i]}</span><span class="otext">${esc(o)}</span></button>`;
    }).join('')}</div>`;
  }

  function showQuestionModal(q, extra = '') {
    const note = store.notes[q.id];
    modal({
      title: `Question <span class="muted small">#${q.n}</span>`,
      body: `<div class="qmeta">${metaChips(q)}</div><div class="qtext">${rich(q.q)}</div>
        ${optionsHtml(q, { reveal: true, disabled: true, chosen: extra === '' ? null : extra })}
        ${q.dead ? '<div class="feedback neutral"><div class="verdict">⚠️ No valid answer</div>The commission deleted this question or none of the options was correct.</div>' : ''}
        ${explanationHtml(q)}
        ${note ? `<div class="explain"><h4>📝 My note</h4>${esc(note)}</div>` : ''}`,
    });
  }

  const tkey = (t) => `${bank.id}|${t.part}|${t.chapter}|${t.topic}`;

  function showTopicNotes(t) {
    const k = tkey(t);
    modal({
      title: `📖 ${esc(t.topic === 'General' ? t.chapter : t.topic)}`,
      body: `<div class="field"><label>✍️ My notes for this topic</label>
          <textarea class="input" id="tnote" style="min-height:130px" placeholder="Your own summary, mnemonics, facts to remember…">${esc(store.tnotes[k] || '')}</textarea>
          ${attachHtml('t', k, t.i)}
          <div class="tiny muted" style="margin-top:6px">Saved automatically · all notes are collected in your <a href="#/notebook">📒 Notebook</a></div></div>
        ${t.notes ? `<h4 class="tiny muted" style="margin:22px 0 8px;text-transform:uppercase;letter-spacing:.08em">📖 Quick-revision notes from the book (${esc(t.chapter)})</h4><div class="notes-text">${rich(t.notes)}</div>` : ''}`,
      foot: `<button class="btn" data-close="1">Close</button>${t.qs.length ? `<button class="btn primary" data-act="practice-topic" data-t="${t.i}" data-nointro="1">${icon('play')} Practice this topic</button>` : ''}`,
    });
    const ta = $('#tnote');
    ta.addEventListener('input', debounce(() => {
      const v = ta.value.trim();
      if (v) store.tnotes[k] = v; else delete store.tnotes[k];
      save();
      if (currentRoute === 'notebook') viewNotebook();
    }, 400));
  }

  function showFigPicker(kind, key, tIdx) {
    const cands = kind === 'q' ? questionFigs(bank.byId.get(key)) : topicFigs(bank.topics[tIdx]);
    const on = new Set(attached(kind, key));
    modal({
      title: '📎 Attach figures', size: 'lg',
      body: cands.length
        ? `<p class="small muted" style="margin-top:0">Maps and diagrams from this ${kind === 'q' ? 'question and its topic' : 'topic'}. Click to attach or remove.</p>
           <div class="fig-grid">${cands.map((f) => `<button class="fig-pick ${on.has(f) ? 'on' : ''}" data-act="fig-toggle" data-kind="${kind}" data-key="${esc(key)}" data-f="${esc(f)}"><img src="${figSrc(f)}" loading="lazy" alt=""></button>`).join('')}</div>`
        : `<div class="empty"><div class="big">🗺️</div>No maps or diagrams were found for this ${kind === 'q' ? 'question\'s topic' : 'topic'}.<br>Use the 📄 page link to see the book page.</div>`,
      foot: `<button class="btn primary" data-act="fig-done" data-kind="${kind}" data-t="${tIdx}">Done</button>`,
    });
  }

  function refreshAfterFigs(kind, tIdx) {
    if (kind === 't') { showTopicNotes(bank.topics[tIdx]); if (currentRoute === 'notebook') viewNotebook(); return; }
    if (currentRoute === 'session') renderSession();
    else if (currentRoute === 'saved') viewSaved();
    else if (currentRoute === 'notebook') viewNotebook();
  }

  // ------------------------------------------------------------------ notebook
  function notebookData() {
    const out = [];
    for (const c of bank.chapters) {
      const topics = [];
      for (const t of c.topics) {
        const tn = store.tnotes[tkey(t)] || '';
        const tf = attached('t', tkey(t));
        const qn = t.qs.filter((q) => store.notes[q.id] || attached('q', q.id).length);
        if (tn || tf.length || qn.length) topics.push({ t, tn, tf, qn });
      }
      if (topics.length) out.push({ c, topics });
    }
    return out;
  }

  const srcText = (q) => q.s.map((s) => s.e + (s.y ? ' ' + s.y : '')).join(', ');
  const ansText = (q) => (q.dead ? 'deleted in exam' : q.a.map((a) => `(${LET[a]}) ${q.o[a]}`).join(' / '));

  function notebookMarkdown() {
    const data = notebookData();
    const L = [`# 📒 My notes — ${bank.title}`, '', `_Exported from Purvalokan Practice on ${new Date().toLocaleString('en-IN')}_`, ''];
    if (!data.length) L.push('_No notes yet._');
    let part = null;
    for (const { c, topics } of data) {
      if (bank.parts.length > 1 && c.part !== part) { L.push(`## ${c.part}`, ''); part = c.part; }
      L.push(`### ${c.name}`, '');
      for (const { t, tn, tf, qn } of topics) {
        if (t.topic !== 'General') L.push(`#### ${t.topic}`, '');
        if (tn || tf.length) L.push('**✍️ My topic notes**', '', tn.replace(/\n/g, '  \n'), ...tf.map((f) => '\n' + mdFig(f)), '');
        for (const q of qn) {
          L.push(`**Q.** ${md(q.q)}`, '');
          q.o.forEach((o, i) => L.push(`- (${LET[i]}) ${o}${q.a.includes(i) ? ' ✅' : ''}`));
          L.push('', `_Answer: ${ansText(q)} · ${srcText(q)} · book p.${q.pl || q.p}_`, '');
          if (store.notes[q.id]) L.push(store.notes[q.id].split('\n').map((x, i) => '> ' + (i ? '' : '📝 ') + x).join('\n'), '');
          attached('q', q.id).forEach((f) => L.push(mdFig(f), ''));
          L.push('---', '');
        }
      }
    }
    return L.join('\n');
  }

  function fsCard() {
    if (FS.status === 'unsupported') {
      return `<div class="card flat no-print nb-fs"><b>💾 Auto-save to folder</b> works in Chrome or Edge. In this browser, use <b>Export Markdown</b> and keep the file in the app's <code>notes/</code> folder.</div>`;
    }
    const when = FS.last ? ` · last saved ${new Date(FS.last).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : '';
    const info = {
      off: ['⚪', 'Auto-save to folder is off', 'Click <b>Connect folder</b> and choose this app\'s folder (<b>purvalokan practice</b>). Your notes are then written to its <code>notes/</code> folder on every change, as a readable Markdown file plus a full backup.'],
      'needs-permission': ['🟠', 'Auto-save paused', 'After a browser restart, the browser needs you to allow folder access again.'],
      on: ['🟢', 'Auto-saving to notes/', `<code>notes/${esc(bank.id)}.md</code> and <code>notes/purvalokan-backup.json</code> update automatically${when}.`],
    }[FS.status];
    const btns = {
      off: '<button class="btn primary sm" data-act="fs-connect">📂 Connect folder</button>',
      'needs-permission': '<button class="btn primary sm" data-act="fs-reconnect">Allow access</button><button class="btn sm" data-act="fs-connect">Choose another folder</button>',
      on: '<button class="btn sm" data-act="fs-save">Save now</button><button class="btn sm ghost" data-act="fs-connect">Change folder</button><button class="btn sm ghost" data-act="fs-disconnect">Turn off</button>',
    }[FS.status];
    return `<div class="card flat no-print nb-fs"><div class="row between wrap"><div class="grow" style="min-width:240px"><b>${info[0]} ${info[1]}</b><div class="small muted">${info[2]}</div></div><div class="row wrap">${btns}</div></div></div>`;
  }

  function viewNotebook() {
    const data = notebookData();
    const nT = data.reduce((a, x) => a + x.topics.filter((y) => y.tn || y.tf.length).length, 0);
    const nQ = data.reduce((a, x) => a + x.topics.reduce((b, y) => b + y.qn.length, 0), 0);
    view().innerHTML = `
      <div class="page-head"><div><h1>📒 My Notebook</h1><p>${esc(bank.title)} · ${nT} topic note${nT === 1 ? '' : 's'} · ${nQ} question note${nQ === 1 ? '' : 's'}, in book order.</p></div>
        <div class="row wrap no-print"><button class="btn" data-act="export-md" ${data.length ? '' : 'disabled'}>${icon('download')} Export Markdown</button><button class="btn primary" data-act="print" ${data.length ? '' : 'disabled'}>🖨️ Print / Save as PDF</button></div></div>
      ${fsCard()}
      ${data.length ? data.map(({ c, topics }) => `<section class="card nb-chapter">
          <div class="nb-part">${esc(c.part)}</div><h2>${esc(c.name)}</h2>
          ${topics.map(({ t, tn, tf, qn }) => `<div class="nb-topic">
            <div class="row between"><h3>${esc(t.topic === 'General' ? 'General' : t.topic)}</h3><button class="btn sm ghost no-print" data-act="topic-notes" data-t="${t.i}">✍️ ${tn || tf.length ? 'Edit' : 'Add'} topic note</button></div>
            ${tn ? `<div class="nb-tnote">${esc(tn)}</div>` : ''}
            ${tf.length ? `<div class="nb-figs">${tf.map((f) => figImg(f, 'nb-fig')).join('')}</div>` : ''}
            ${qn.map((q) => `<div class="nb-q">
              <div class="row between" style="align-items:flex-start"><div class="q grow">${rich(q.q)}</div><button class="btn sm ghost no-print" data-act="view-q" data-id="${q.id}">${icon('eye')}</button></div>
              <div class="nb-ans">✅ ${esc(ansText(q))}</div>
              <div class="tiny muted">${esc(srcText(q))} · book p.${esc(q.pl || q.p)}</div>
              ${store.notes[q.id] ? `<div class="nb-note">📝 ${esc(store.notes[q.id])}</div>` : ''}
              ${attached('q', q.id).length ? `<div class="nb-figs">${attached('q', q.id).map((f) => figImg(f, 'nb-fig')).join('')}</div>` : ''}
            </div>`).join('')}
          </div>`).join('')}
        </section>`).join('')
        : `<div class="card empty"><div class="big">📒</div><h2>No notes yet</h2><p>Write a <b>📝 My note</b> under any question while practising, or open <b>📖 Notes</b> on a topic to write your own topic notes. Use <b>📎 Attach figure</b> to add maps and diagrams from the book.<br>Everything you write shows up here.</p><a class="btn primary" href="#/topics">Go to Topics</a></div>`}`;
  }

  // ------------------------------------------------------------------ layout
  const NAV = [
    ['', 'home', 'Dashboard'], ['topics', 'book', 'Topics'], ['new', 'plus', 'Create test'],
    ['revise', 'repeat', 'Revise'], ['saved', 'star', 'Saved'], ['notebook', 'note', 'Notebook'], ['stats', 'chart', 'Analytics'], ['library', 'lib', 'Library'],
  ];

  function renderChrome(active) {
    const due = bank ? bank.questions.filter(isDue).length : 0;
    const navHtml = NAV.map(([r, ic, label]) => `<a href="#/${r}" class="${active === r ? 'active' : ''}">${icon(ic)}<span>${label}</span>${r === 'revise' && due ? `<span class="badge bad">${due}</span>` : ''}</a>`).join('');
    const dark = document.documentElement.dataset.theme === 'dark';
    $('#sidebar').innerHTML = `
      <div class="brand"><div class="brand-logo">P</div><div><div class="brand-name">Purvalokan</div><div class="brand-sub">PYQ Practice Studio</div></div></div>
      ${LIB.length > 1 ? `<div class="bank-pick"><label>Subject</label><select class="input" id="bank-select">${LIB.map((b) => `<option value="${esc(b.id)}" ${bank && b.id === bank.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}</select></div>`
        : bank ? `<div class="card flat" style="padding:12px 14px"><div class="tiny muted" style="font-weight:700;text-transform:uppercase;letter-spacing:.06em">Subject</div><div style="font-weight:700">${esc(bank.title)}</div></div>` : ''}
      <nav class="nav">${navHtml}</nav>
      <div class="sidebar-foot">
        ${S && active !== 'session' ? `<a class="btn primary" href="#/session">${icon('play')} Resume ${S.mode === 'mock' ? 'test' : 'practice'}</a>` : ''}
        ${FS.status === 'needs-permission' ? '<button class="btn sm" data-act="fs-reconnect" title="Notes auto-save needs permission again">🟠 Reconnect notes folder</button>' : ''}
        <button class="btn ghost" data-act="theme">${icon(dark ? 'sun' : 'moon')} ${dark ? 'Light' : 'Dark'} mode</button>
      </div>`;
    $('#bottomnav').innerHTML = NAV.filter(([r]) => r !== 'library' && r !== 'saved' && r !== 'notebook').map(([r, ic, label]) => `<a href="#/${r}" class="${active === r ? 'active' : ''}">${icon(ic)}<span>${label}</span></a>`).join('')
      + `<a href="#/library" class="${active === 'library' ? 'active' : ''}">${icon('lib')}<span>More</span></a>`;
    const sel = $('#bank-select');
    if (sel) sel.onchange = async () => {
      if (S && !confirm('Switching subject will discard the unfinished session. Continue?')) { sel.value = bank.id; return; }
      S = null; persistSession();
      store.settings.bank = sel.value; save(); bank = null; await ensureBank(); go('#/');
    };
  }

  // ------------------------------------------------------------------ views
  const view = () => $('#view');

  function quickStart(kind, n = 20) {
    let pool = live(bank.questions);
    let title = 'Quick practice';
    if (kind === 'new') { pool = pool.filter((q) => !store.progress[q.id]); title = 'Unattempted questions'; }
    if (kind === 'hot') { pool = pool.filter((q) => q.s.length >= 2); title = 'High-yield (asked 2+ times)'; }
    if (kind === 'upsc') { pool = pool.filter((q) => q.fams.some((f) => /UPSC/.test(f))); title = 'UPSC PYQs'; }
    if (kind === 'mock') {
      startSession({ mode: 'mock', title: `Full mock test · ${n} Q`, qs: shuffle(pool).slice(0, n), minutes: Math.round(n * store.settings.secs / 60) });
      return;
    }
    startSession({ mode: 'practice', title, qs: shuffle(pool).slice(0, n) });
  }

  function viewHome() {
    const all = bank.questions;
    const st = statsFor(live(all));
    const due = all.filter(isDue).length;
    const bm = Object.keys(store.bookmarks).filter((id) => bank.byId.has(id)).length;
    const unatt = live(all).filter((q) => !store.progress[q.id]).length;
    const hot = live(all).filter((q) => q.s.length >= 2).length;
    const tests = store.tests.filter((t) => t.bank === bank.id).slice(0, 5);
    const weak = bank.chapters.map((c) => ({ c, s: statsFor(chapterQs(c)) })).filter((x) => x.s.n >= 3).sort((a, b) => a.s.acc - b.s.acc).slice(0, 6);
    const hr = new Date().getHours();
    const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const today = store.daily[dayKey()] || { n: 0, c: 0 };

    view().innerHTML = `
      ${S ? `<div class="card" style="margin-bottom:16px;border-color:var(--accent)"><div class="row between wrap"><div><b>${S.mode === 'mock' ? '⏱️ Test in progress' : '📘 Practice in progress'}:</b> ${esc(S.title)} <span class="muted">· ${Object.keys(S.ans).length}/${S.qids.length} answered</span></div><a class="btn primary sm" href="#/session">${icon('play')} Resume</a></div></div>` : ''}
      <section class="hero">
        <div style="position:relative;z-index:1">
          <div class="small" style="opacity:.85;font-weight:600">${greet} 👋</div>
          <h1>${esc(bank.title)}</h1>
          <p>${fmtN(all.length)} previous-year questions · ${bank.chapters.length} chapters · ${bank.families.length} exams · ${bank.years[0]}–${bank.years[1]}</p>
          <div class="row wrap" style="margin-top:12px;gap:18px;font-weight:600">
            <span>🎯 Today: ${today.n} solved${today.n ? ` · ${pct(today.c, today.n)}% correct` : ''}</span>
            <span>🔥 ${streak()} day streak</span>
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn lg" data-act="quick" data-kind="all">${icon('play')} Quick practice · 20 Q</button>
          <button class="btn lg glass" data-act="quick" data-kind="mock" data-n="100">${icon('clock')} Full mock · 100 Q / 2 hr</button>
          <a class="btn lg glass" href="#/new">${icon('plus')} Custom test</a>
        </div>
      </section>

      <div class="grid cols-4" style="margin-top:20px">
        ${statCard('📚', 'var(--accent-soft)', `${fmtN(st.att)}<span class="muted small" style="font-weight:600"> / ${fmtN(st.total)}</span>`, 'Questions attempted', `<div class="progress thin" style="margin-top:8px"><div style="width:${pct(st.att, st.total)}%"></div></div>`)}
        ${statCard('🎯', 'var(--ok-soft)', st.n ? st.acc + '%' : '—', 'Overall accuracy')}
        ${statCard('🔁', 'var(--bad-soft)', due, 'Due for revision', due ? '<a class="small" href="#/revise">Revise now →</a>' : '')}
        ${statCard('⭐', 'var(--warn-soft)', bm, 'Bookmarked', bm ? '<a class="small" href="#/saved">Open →</a>' : '')}
      </div>

      <h2 style="margin:28px 0 14px">Start practising</h2>
      <div class="grid cols-3">
        ${actionCard('#/topics', '🗂️', 'Topic-wise practice', 'Go chapter by chapter, with quick notes for each topic.')}
        ${actionCard('#/new', '🧪', 'Create a custom test', 'Filter by topic, exam (UPSC, UPPCS, BPSC…), year and more.')}
        ${actionCard('#/revise', '🔁', 'Revise mistakes', due ? `${due} question${due > 1 ? 's' : ''} due today (spaced repetition).` : 'Wrong answers come back at smart intervals.')}
        ${actionCard('', '🆕', 'Unattempted questions', `${fmtN(unatt)} questions you haven't tried yet.`, 'data-act="quick" data-kind="new"')}
        ${actionCard('', '🔥', 'High-yield questions', `${fmtN(hot)} questions asked in 2+ exams.`, 'data-act="quick" data-kind="hot"')}
        ${actionCard('#/stats', '📈', 'Analytics', 'Accuracy by chapter & exam, activity and test history.')}
      </div>

      <div class="grid cols-2" style="margin-top:24px">
        <div class="card">
          <div class="card-title"><h3>Weakest chapters</h3><a class="small" href="#/stats">All analytics →</a></div>
          ${weak.length ? weak.map(({ c, s }) => `<div class="bar-row"><div class="name" title="${esc(c.name)}">${esc(c.name)}</div><div class="bar"><div style="width:${s.acc}%;background:${accColor(s.acc)}"></div></div><div class="val"><button class="btn sm" data-act="practice-chapter" data-c="${c.i}">${s.acc}%</button></div></div>`).join('')
            : '<div class="empty"><div class="big">📊</div>Answer a few questions to see where you need work.</div>'}
        </div>
        <div class="card">
          <div class="card-title"><h3>Recent tests</h3>${tests.length ? '<a class="small" href="#/stats">History →</a>' : ''}</div>
          ${tests.length ? `<table class="tbl"><tbody>${tests.map((t) => testRow(t)).join('')}</tbody></table>`
            : '<div class="empty"><div class="big">📝</div>No tests yet — take a quick mock to get started.</div>'}
        </div>
      </div>`;
  }

  const statCard = (emoji, bg, val, label, extra = '') => `<div class="card"><div class="stat"><div class="stat-icon" style="background:${bg}">${emoji}</div><div class="grow"><div class="stat-val">${val}</div><div class="stat-label">${label}</div>${extra}</div></div></div>`;
  const actionCard = (href, emoji, title, desc, attrs = '') => `<a class="card action-card" ${href ? `href="${href}"` : 'href="#" '} ${attrs}><div class="emoji">${emoji}</div><div><h3>${title}</h3><p>${desc}</p></div></a>`;
  const testRow = (t) => {
    const acc = pct(t.correct, t.correct + t.wrong);
    return `<tr class="click" data-act="open-test" data-id="${t.id}"><td><div style="font-weight:650">${esc(t.title)}</div><div class="tiny muted">${fmtDate(t.finished)} · ${t.mode === 'mock' ? 'Mock test' : 'Practice'}</div></td>
      <td class="nowrap">${t.mode === 'mock' ? `<b>${t.score}</b><span class="muted">/${t.max}</span>` : `<b>${t.correct}</b><span class="muted">/${t.correct + t.wrong}</span>`}</td>
      <td><span class="badge ${accBadge(acc)}">${acc}%</span></td></tr>`;
  };

  // ---------- topics
  let topicSearch = '';
  function viewTopics() {
    const parts = bank.parts.map((p) => {
      const chs = bank.chapters.filter((c) => c.part === p);
      return `<div class="part-title">${esc(p)}</div>${chs.map((c) => {
        const qs = chapterQs(c);
        const s = statsFor(live(qs));
        const single = c.topics.length === 1 && c.topics[0].topic === 'General';
        return `<div class="chapter" data-c="${c.i}">
          <div class="chapter-head" data-act="toggle-chapter">
            <span class="caret">${icon('chev', 'width="18" height="18"')}</span>
            <div class="grow"><div style="font-weight:700">${esc(c.name)}</div><div class="tiny muted">${qs.length} questions${single ? '' : ` · ${c.topics.length} topics`}${s.att ? ` · ${s.att} attempted` : ''}</div></div>
            ${s.n ? `<span class="badge ${accBadge(s.acc)}">${s.acc}%</span>` : ''}
            <div class="mini-progress"><div class="progress thin"><div style="width:${pct(s.att, s.total)}%"></div></div></div>
            <button class="btn sm" data-act="practice-chapter" data-c="${c.i}">${icon('play')} Practice</button>
            <button class="btn sm ghost" data-act="test-chapter" data-c="${c.i}" title="Timed test">${icon('clock')}</button>
          </div>
          <div class="chapter-body">${c.topics.map((t) => {
            const ts = statsFor(live(t.qs));
            return `<div class="topic-row">
              <div class="grow"><div style="font-weight:600">${esc(t.topic === 'General' ? 'All questions' : t.topic)}</div><div class="tiny muted">${t.qs.length} questions${ts.att ? ` · ${ts.att} attempted` : ''}</div></div>
              ${ts.n ? `<span class="badge ${accBadge(ts.acc)}">${ts.acc}%</span>` : ''}
              <div class="mini-progress"><div class="progress thin"><div style="width:${pct(ts.att, ts.total)}%"></div></div></div>
              <button class="btn sm ghost" data-act="topic-notes" data-t="${t.i}">📖 Notes${store.tnotes[tkey(t)] ? ' ✍️' : ''}</button>
              ${t.qs.length ? `<button class="btn sm" data-act="practice-topic" data-t="${t.i}">${icon('play')} Practice</button>` : ''}
            </div>`;
          }).join('')}</div>
        </div>`;
      }).join('')}`;
    }).join('');

    view().innerHTML = `
      <div class="page-head"><div><h1>Topics</h1><p>Practise chapter by chapter. Questions appear in book order so related questions stay together.</p></div></div>
      <div class="card" style="margin-bottom:8px">
        <div class="row"><span class="muted">${icon('search', 'width="18" height="18"')}</span><input class="input" id="qsearch" placeholder="Search all questions… e.g. Tropic of Cancer, Kaziranga, monsoon" value="${esc(topicSearch)}"></div>
        <div id="search-results"></div>
      </div>
      ${parts}`;
    const inp = $('#qsearch');
    const run = () => { topicSearch = inp.value; renderSearch(); };
    inp.addEventListener('input', debounce(run, 200));
    if (topicSearch) renderSearch();
  }

  function searchQs(term) {
    const words = term.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (!words.length) return [];
    return bank.questions.filter((q) => { const hay = (plain(q.q) + ' ' + q.o.join(' ')).toLowerCase(); return words.every((w) => hay.includes(w)); });
  }

  function highlight(text, term) {
    let h = esc(text);
    term.split(/\s+/).filter((w) => w.length > 2).forEach((w) => {
      h = h.replace(new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    });
    return h;
  }

  function renderSearch() {
    const box = $('#search-results');
    if (!box) return;
    if (topicSearch.trim().length < 3) { box.innerHTML = ''; return; }
    const res = searchQs(topicSearch);
    box.innerHTML = `<div class="row between" style="margin:14px 0 8px"><b>${res.length} matching question${res.length === 1 ? '' : 's'}</b>
      ${res.length ? `<button class="btn sm primary" data-act="practice-search">${icon('play')} Practice these</button>` : ''}</div>
      ${res.slice(0, 40).map((q) => `<div class="topic-row" style="padding-left:6px;cursor:pointer" data-act="view-q" data-id="${q.id}">
        <div class="grow"><div style="font-weight:550">${highlight(plain(q.q).split('\n')[0].slice(0, 180), topicSearch)}</div><div class="tiny muted">${esc(topicLabel(q))} · ${q.s.map((s) => esc(s.e) + ' ' + (s.y || '')).join(', ')}</div></div>
        <span class="muted">${icon('eye', 'width="18" height="18"')}</span></div>`).join('')}
      ${res.length > 40 ? `<div class="tiny muted" style="padding:8px 6px">Showing first 40 — use “Practice these” for all ${res.length}.</div>` : ''}`;
  }

  // ---------- builder
  const B = { mode: 'practice', topics: null, fams: new Set(), y0: null, y1: null, status: 'all', count: 25, order: 'random', neg: null, minutes: null, dead: false };

  function builderPool() {
    return bank.questions.filter((q) => {
      if (!B.topics.has(q.t)) return false;
      if (!B.dead && q.dead) return false;
      if (B.fams.size && !q.fams.some((f) => B.fams.has(f))) return false;
      if (q.yrs.length && !q.yrs.some((y) => y >= B.y0 && y <= B.y1)) return false;
      const p = store.progress[q.id];
      switch (B.status) {
        case 'new': return !p;
        case 'wrong': return !!p && p.l === 0;
        case 'bookmarked': return !!store.bookmarks[q.id];
        case 'hot': return q.s.length >= 2;
        default: return true;
      }
    });
  }

  function viewBuilder() {
    if (!B.topics || B._bank !== bank.id) {
      B.topics = new Set(bank.topics.map((t) => t.i)); B.fams = new Set(); B.y0 = bank.years[0]; B.y1 = bank.years[1]; B._bank = bank.id;
    }
    if (B.neg == null) B.neg = store.settings.neg;
    const years = []; for (let y = bank.years[0]; y <= bank.years[1]; y++) years.push(y);
    const statusOpts = [['all', 'All questions'], ['new', 'Unattempted'], ['wrong', 'Got wrong last time'], ['hot', 'High-yield (2+ exams)'], ['bookmarked', 'Bookmarked']];
    const tree = bank.parts.map((p) => `<div class="tiny muted" style="font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:8px 8px 4px">${esc(p)}</div>` + bank.chapters.filter((c) => c.part === p).map((c) => {
      const single = c.topics.length === 1;
      return `<div class="tree-ch" data-c="${c.i}">
        <div class="tree-line"><span class="exp" data-act="tree-exp">${single ? '' : icon('chev', 'width="14" height="14"')}</span><input type="checkbox" data-act="tree-ch" data-c="${c.i}"><span class="grow" data-act="tree-exp">${esc(c.name)}</span><span class="tiny muted">${chapterQs(c).length}</span></div>
        ${single ? '' : `<div class="tree-topics">${c.topics.map((t) => `<label class="tree-line"><input type="checkbox" data-act="tree-t" data-t="${t.i}"><span class="grow">${esc(t.topic === 'General' ? 'General' : t.topic)}</span><span class="tiny muted">${t.qs.length}</span></label>`).join('')}</div>`}
      </div>`;
    }).join('')).join('');

    view().innerHTML = `
      <div class="page-head"><div><h1>Create a test</h1><p>Mix and match topics, exams and years. Practice mode shows answers instantly; mock mode simulates the real exam.</p></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start" id="builder-grid">
        <div class="stack">
          <div class="card">
            <div class="card-title"><h3>1 · Mode</h3></div>
            <div class="grid cols-2">
              ${modeCard('practice', '📘', 'Practice', 'Instant feedback & explanation after each question. No timer.')}
              ${modeCard('mock', '⏱️', 'Mock test', 'Timed, negative marking, question palette. Results at the end.')}
            </div>
          </div>
          <div class="card">
            <div class="card-title"><h3>2 · Topics</h3><div class="row"><button class="btn sm ghost" data-act="tree-all">Select all</button><button class="btn sm ghost" data-act="tree-none">Clear</button></div></div>
            <div class="tree" id="tree">${tree}</div>
          </div>
          <div class="card">
            <div class="card-title"><h3>3 · Exams & years</h3><button class="btn sm ghost" data-act="fam-clear">Any exam</button></div>
            <div class="row wrap" style="gap:8px" id="fams">${bank.families.map(([f, n]) => `<span class="chip ${B.fams.has(f) ? 'on' : ''}" data-act="fam" data-f="${esc(f)}">${esc(f)} <span class="count">${n}</span></span>`).join('')}</div>
            <div class="row" style="margin-top:16px">
              <div class="field grow"><label>From year</label><select class="input" id="y0">${years.map((y) => `<option ${y === B.y0 ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
              <div class="field grow"><label>To year</label><select class="input" id="y1">${years.map((y) => `<option ${y === B.y1 ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
            </div>
          </div>
        </div>
        <div class="stack" style="position:sticky;top:20px">
          <div class="card">
            <div class="card-title"><h3>4 · Options</h3></div>
            <div class="stack">
              <div class="field"><label>Question pool</label><select class="input" id="status">${statusOpts.map(([v, l]) => `<option value="${v}" ${B.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
              <div class="field"><label>Number of questions</label><div class="seg" id="counts">${[10, 25, 50, 100, 'All'].map((n) => `<button data-act="count" data-n="${n}" class="${String(B.count) === String(n) ? 'on' : ''}">${n}</button>`).join('')}</div></div>
              <div class="field"><label>Order</label><div class="seg">${[['random', 'Shuffled'], ['book', 'Book order']].map(([v, l]) => `<button data-act="order" data-v="${v}" class="${B.order === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
              <div class="mock-only stack ${B.mode === 'mock' ? '' : 'hidden'}">
                <div class="field"><label>Negative marking (per wrong answer)</label><div class="seg">${[[0, 'None'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½']].map(([v, l]) => `<button data-act="neg" data-v="${v}" class="${Math.abs(B.neg - v) < 0.001 ? 'on' : ''}">${l}</button>`).join('')}</div></div>
                <div class="field"><label>Time limit (minutes)</label><input class="input" type="number" min="1" id="minutes" placeholder="auto"></div>
              </div>
              <label class="row small"><input type="checkbox" id="dead" ${B.dead ? 'checked' : ''}> Include questions deleted in the exam</label>
            </div>
          </div>
          <div class="card" style="text-align:center">
            <div class="muted small" style="font-weight:700">MATCHING QUESTIONS</div>
            <div class="match-count" id="match">0</div>
            <div class="small muted" id="match-sub"></div>
            <button class="btn primary lg" style="width:100%;margin-top:14px" data-act="build-start">${icon('play')} Start</button>
          </div>
        </div>
      </div>`;
    if (innerWidth < 1000) $('#builder-grid').style.gridTemplateColumns = '1fr';
    syncTree();
    updateMatch();
    $('#y0').onchange = (e) => { B.y0 = +e.target.value; if (B.y0 > B.y1) { B.y1 = B.y0; $('#y1').value = B.y1; } updateMatch(); };
    $('#y1').onchange = (e) => { B.y1 = +e.target.value; if (B.y1 < B.y0) { B.y0 = B.y1; $('#y0').value = B.y0; } updateMatch(); };
    $('#status').onchange = (e) => { B.status = e.target.value; updateMatch(); };
    $('#dead').onchange = (e) => { B.dead = e.target.checked; updateMatch(); };
    $('#minutes').oninput = (e) => { B.minutes = +e.target.value || null; updateMatch(); };
  }

  const modeCard = (m, emoji, title, desc) => `<div class="card flat action-card ${B.mode === m ? 'active-mode' : ''}" data-act="mode" data-m="${m}" style="${B.mode === m ? 'border-color:var(--accent);background:var(--accent-soft)' : ''}"><div class="emoji">${emoji}</div><div><h3>${title}</h3><p>${desc}</p></div></div>`;

  function syncTree() {
    bank.chapters.forEach((c) => {
      const el = $(`.tree-ch[data-c="${c.i}"]`);
      if (!el) return;
      const on = c.topics.filter((t) => B.topics.has(t.i)).length;
      const cb = el.querySelector('[data-act="tree-ch"]');
      cb.checked = on === c.topics.length; cb.indeterminate = on > 0 && on < c.topics.length;
      el.querySelectorAll('[data-act="tree-t"]').forEach((x) => { x.checked = B.topics.has(+x.dataset.t); });
    });
  }

  function updateMatch() {
    const pool = builderPool();
    const n = B.count === 'All' ? pool.length : Math.min(+B.count, pool.length);
    const mins = B.minutes || Math.max(1, Math.round(n * store.settings.secs / 60));
    $('#match').textContent = fmtN(pool.length);
    $('#match-sub').textContent = pool.length ? `Test will have ${n} question${n === 1 ? '' : 's'}${B.mode === 'mock' ? ` · ${mins} min` : ''}` : 'Loosen the filters to include more questions';
    const m = $('#minutes'); if (m && !B.minutes) m.placeholder = `${mins} (auto)`;
  }

  // ---------- topic / chapter introduction (book notes) before practice
  let pendingIntro = null;

  function startWithIntro(cfg, topics) {
    const withNotes = topics.filter((t) => t.notes && t.notes.trim());
    if (!store.settings.intro || !withNotes.length || !cfg.qs.length) return startSession(cfg);
    pendingIntro = { cfg, topics: withNotes };
    go('#/intro');
  }

  function viewIntro() {
    if (!pendingIntro) { go('#/topics'); return; }
    const { cfg, topics } = pendingIntro;
    const what = cfg.mode === 'mock' ? 'test' : 'practice';
    const nFigs = topics.reduce((a, t) => a + figsIn(t.notes).length, 0);
    const startBtn = `<button class="btn primary lg" data-act="intro-start">${icon('play')} Start ${what} · ${cfg.qs.length} Q</button>`;
    view().innerHTML = `
      <div class="page-head"><div><div class="small muted" style="font-weight:700">📖 BEFORE YOU START</div><h1>${esc(cfg.title)}</h1>
        <p>Read the book's introduction${topics.length > 1 ? ` (${topics.length} topics)` : ''}${nFigs ? ` · ${nFigs} map${nFigs > 1 ? 's' : ''}/diagram${nFigs > 1 ? 's' : ''}` : ''}, then start the ${what}.</p></div>
        <div class="row wrap"><a class="btn" href="#/topics">${icon('left')} Back</a>${startBtn}</div></div>
      ${topics.map((t) => `<section class="card intro-sec">
          <div class="row between"><h2>${esc(t.topic === 'General' ? t.chapter : t.topic)}</h2><button class="btn sm ghost" data-act="topic-notes" data-t="${t.i}">✍️ My notes${store.tnotes[tkey(t)] ? ' ✓' : ''}</button></div>
          <div class="notes-text">${rich(t.notes)}</div>
        </section>`).join('')}
      <div class="card row between wrap" style="margin-top:16px">
        <label class="row small"><input type="checkbox" data-act="intro-toggle" ${store.settings.intro ? 'checked' : ''}> Show the introduction before topic practice</label>
        ${startBtn}
      </div>`;
  }

  // ---------- session
  function viewSession() {
    if (!S) { view().innerHTML = `<div class="empty"><div class="big">🎯</div><h2>No active session</h2><p>Start a practice or test from the dashboard.</p><a class="btn primary" href="#/">Go to dashboard</a></div>`; return; }
    if (S.bank !== bank.id) { S = null; persistSession(); return viewSession(); }
    document.body.classList.toggle('focus', S.mode === 'mock');
    S.shownAt = Date.now();
    if (!S.resumedAt) S.resumedAt = Date.now();
    persistSession();
    renderSession();
    clearInterval(timerId);
    if (S.mode === 'mock') { timerId = setInterval(updateTimer, 1000); updateTimer(); }
  }

  function remaining() { return S.dur - ((S.elapsed || 0) + (S.resumedAt ? (Date.now() - S.resumedAt) / 1000 : 0)); }

  function updateTimer() {
    if (!S || S.mode !== 'mock') return clearInterval(timerId);
    const r = remaining();
    const el = $('#timer');
    if (el) { el.querySelector('span').textContent = fmtTime(r); el.classList.toggle('low', r < 300); }
    if (r <= 0) { toast('⏰ Time is up! Submitting your test…'); finishSession(true); }
  }

  function renderSession() {
    const q = bank.byId.get(S.qids[S.idx]);
    if (!q) { S.idx = 0; return; }
    S.visited[q.id] = true;
    const mock = S.mode === 'mock';
    const chosen = S.ans[q.id];
    const revealed = !mock && S.rev[q.id];
    const answered = Object.keys(S.ans).length;
    const correctSoFar = mock ? 0 : S.qids.filter((id) => S.rev[id] && S.ans[id] != null && bank.byId.get(id).a.includes(S.ans[id])).length;
    const revealedCount = mock ? 0 : S.qids.filter((id) => S.rev[id] && S.ans[id] != null).length;
    const bm = !!store.bookmarks[q.id];
    const last = S.idx === S.qids.length - 1;

    let feedback = '';
    if (revealed) {
      if (q.dead) feedback = `<div class="feedback neutral"><div class="verdict">⚠️ No valid answer</div>The commission deleted this question or none of the options was correct, so it isn't scored.</div>`;
      else if (chosen == null) feedback = `<div class="feedback neutral"><div class="verdict">👀 Answer: ${q.a.map((a) => LET[a]).join(' / ')}</div></div>`;
      else if (q.a.includes(chosen)) feedback = `<div class="feedback ok"><div class="verdict">✅ Correct!</div>${q.a.length > 1 ? `Accepted answers: ${q.a.map((a) => LET[a]).join(', ')}` : ''}</div>`;
      else feedback = `<div class="feedback bad"><div class="verdict">❌ Not quite — correct answer is ${q.a.map((a) => LET[a]).join(' / ')}</div>This question has been added to your revision queue.</div>`;
      feedback += explanationHtml(q);
      feedback += `<details style="margin-top:14px" ${store.notes[q.id] || attached('q', q.id).length ? 'open' : ''}><summary class="small muted" style="cursor:pointer;font-weight:700">📝 My note</summary><textarea class="input" id="qnote" style="margin-top:8px" placeholder="Write a memory hook, mnemonic or correction… (collected in your 📒 Notebook)">${esc(store.notes[q.id] || '')}</textarea>${attachHtml('q', q.id, q.t)}</details>`;
    }

    const palette = S.qids.map((id, i) => {
      const cls = [];
      if (mock) {
        if (S.marked[id]) cls.push('marked');
        if (S.ans[id] != null) cls.push('answered');
        else if (S.visited[id] && !S.marked[id]) cls.push('visited');
      } else if (S.rev[id]) {
        const qq = bank.byId.get(id);
        cls.push(S.ans[id] == null || qq.dead ? 'visited' : qq.a.includes(S.ans[id]) ? 'c-ok' : 'c-bad');
      }
      if (i === S.idx) cls.push('current');
      return `<div class="pcell ${cls.join(' ')}" data-act="jump" data-i="${i}">${i + 1}</div>`;
    }).join('');

    const legend = mock
      ? `<div class="legend"><span><i style="background:var(--ok);border-color:var(--ok)"></i>Answered</span><span><i style="background:var(--bad-soft);border-color:var(--bad)"></i>Not answered</span><span><i style="background:var(--mark);border-color:var(--mark)"></i>Marked</span><span><i></i>Not visited</span></div>`
      : `<div class="legend"><span><i style="background:var(--ok);border-color:var(--ok)"></i>Correct</span><span><i style="background:var(--bad);border-color:var(--bad)"></i>Wrong</span><span><i style="background:var(--bad-soft);border-color:var(--bad)"></i>Skipped</span><span><i></i>Not seen</span></div>`;

    view().innerHTML = `
      <div class="session-top">
        <a class="btn ghost sm" href="#/" title="Leave (your session is saved)">${icon('left')} ${mock ? 'Pause' : 'Exit'}</a>
        <div class="grow"><div class="title">${esc(S.title)}</div><div class="tiny muted">${mock ? `Mock test · ${+S.neg ? `−${(+S.neg).toFixed(2).replace(/\.?0+$/, '')} per wrong answer` : 'no negative marking'}` : 'Practice mode'} · ${answered}/${S.qids.length} answered${!mock && revealedCount ? ` · <b style="color:var(--ok)">${correctSoFar}</b> correct (${pct(correctSoFar, revealedCount)}%)` : ''}</div></div>
        ${mock ? `<div class="timer" id="timer">${icon('clock', 'width="18" height="18"')}<span>${fmtTime(remaining())}</span></div>` : ''}
        <button class="btn ${mock ? 'primary' : ''}" data-act="finish">${mock ? 'Submit test' : 'Finish'}</button>
      </div>
      <div class="progress" style="margin-bottom:18px"><div style="width:${pct(S.idx + 1, S.qids.length)}%"></div></div>
      <div class="session-layout">
        <div>
          <div class="card qcard">
            <div class="row between" style="margin-bottom:10px"><span class="qnum">QUESTION ${S.idx + 1} OF ${S.qids.length}</span>
              <div class="row" style="gap:6px">
                ${mock ? `<button class="btn sm ${S.marked[q.id] ? 'active' : ''}" data-act="mark" title="Mark for review (M)">${icon('flag')} ${S.marked[q.id] ? 'Marked' : 'Mark'}</button>` : ''}
                <button class="btn sm icon star ${bm ? 'on' : ''}" data-act="bookmark" title="Bookmark (F)">${icon('star', bm ? 'fill="currentColor"' : '')}</button>
              </div>
            </div>
            <div class="qmeta">${mock ? `<span class="badge accent">${esc(topicLabel(q))}</span>` : metaChips(q)}</div>
            <div class="qtext">${rich(q.q)}</div>
            ${optionsHtml(q, { chosen, reveal: revealed, disabled: revealed })}
            ${feedback}
            <div class="qactions">
              <button class="btn" data-act="prev" ${S.idx === 0 ? 'disabled' : ''}>${icon('left')} Prev</button>
              ${mock ? `<button class="btn ghost" data-act="clear" ${chosen == null ? 'disabled' : ''}>Clear</button>` : (!revealed ? `<button class="btn ghost" data-act="reveal">${icon('eye')} Show answer</button>` : '')}
              <span class="grow"></span>
              ${last ? `<button class="btn primary" data-act="finish">${mock ? 'Submit test' : 'Finish & see results'}</button>`
                : `<button class="btn primary" data-act="next">${mock && chosen != null ? 'Save & next' : 'Next'} ${icon('right')}</button>`}
            </div>
            <div class="tiny muted" style="margin-top:14px">Keys: <span class="kbd">A</span>–<span class="kbd">D</span> answer · <span class="kbd">←</span><span class="kbd">→</span> navigate · <span class="kbd">F</span> bookmark${mock ? ' · <span class="kbd">M</span> mark' : ' · <span class="kbd">R</span> reveal'}</div>
          </div>
        </div>
        <div class="card palette">
          <div class="card-title"><h3>Questions</h3><span class="tiny muted">${answered} done</span></div>
          <div class="palette-grid">${palette}</div>
          ${legend}
        </div>
      </div>`;
    const note = $('#qnote');
    if (note) note.addEventListener('input', debounce(() => { const v = note.value.trim(); if (v) store.notes[q.id] = v; else delete store.notes[q.id]; save(); }, 400));
    const cur = $('.pcell.current'); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function sessionGo(i) {
    if (!S) return;
    i = Math.max(0, Math.min(S.qids.length - 1, i));
    if (i === S.idx) return;
    tickTime();
    S.idx = i; persistSession(); renderSession();
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  function sessionChoose(i) {
    const q = bank.byId.get(S.qids[S.idx]);
    if (S.mode === 'mock') { S.ans[q.id] = i; persistSession(); renderSession(); return; }
    if (S.rev[q.id]) return;
    S.ans[q.id] = i; S.rev[q.id] = true;
    record(q, i); save(); persistSession(); renderSession();
  }

  function confirmFinish() {
    const answered = Object.keys(S.ans).length;
    const left = S.qids.length - answered;
    const marked = Object.values(S.marked).filter(Boolean).length;
    if (S.mode === 'practice' && !left) return finishSession();
    modal({
      title: S.mode === 'mock' ? 'Submit test?' : 'Finish practice?', size: 'sm',
      body: `<div class="grid cols-3" style="text-align:center">
          <div><div class="stat-val" style="color:var(--ok)">${answered}</div><div class="stat-label">Answered</div></div>
          <div><div class="stat-val" style="color:var(--bad)">${left}</div><div class="stat-label">Unanswered</div></div>
          <div><div class="stat-val" style="color:var(--mark)">${marked}</div><div class="stat-label">Marked</div></div></div>
        ${S.mode === 'mock' && left ? '<p class="small muted" style="margin-bottom:0">Unanswered questions get 0 marks (no negative marking).</p>' : ''}`,
      foot: `<button class="btn" data-close="1">Keep going</button><button class="btn primary" data-act="finish-now">${S.mode === 'mock' ? 'Submit' : 'Finish'}</button>`,
    });
  }

  // ---------- results
  function viewResult(id) {
    const t = store.tests.find((x) => x.id === id);
    if (!t) { view().innerHTML = '<div class="empty"><div class="big">🤷</div>Result not found.</div>'; return; }
    const qs = t.qids.map((x) => bank.byId.get(x)).filter(Boolean);
    const attempted = t.correct + t.wrong;
    const acc = pct(t.correct, attempted);
    const timeTotal = Object.values(t.time || {}).reduce((a, b) => a + b, 0) || (t.finished - t.started) / 1000;
    const scorePct = t.mode === 'mock' ? pct(Math.max(0, t.score), t.max) : acc;
    const grade = scorePct >= 75 ? ['🏆', 'Outstanding!'] : scorePct >= 60 ? ['🎉', 'Great work!'] : scorePct >= 40 ? ['💪', 'Good effort — keep going!'] : ['📚', 'Keep practising — you\'ll get there!'];
    const ok = t.correct, bad = t.wrong, sk = t.skipped;
    const tot = Math.max(1, ok + bad + sk);
    const ring = `conic-gradient(var(--ok) 0 ${(ok / tot) * 360}deg, var(--bad) 0 ${((ok + bad) / tot) * 360}deg, var(--bg-2) 0)`;

    const byCh = new Map();
    qs.forEach((q) => {
      if (q.dead) return;
      const k = bank.topics[q.t].chapter;
      const r = byCh.get(k) || { n: 0, c: 0, w: 0, s: 0 };
      const a = t.ans[q.id];
      r.n++; if (a == null) r.s++; else if (q.a.includes(a)) r.c++; else r.w++;
      byCh.set(k, r);
    });

    view().innerHTML = `
      <div class="page-head"><div><h1>${grade[0]} ${grade[1]}</h1><p>${esc(t.title)} · ${fmtDate(t.finished)}${t.auto ? ' · auto-submitted when time ran out' : ''}</p></div>
        <div class="row wrap">${bad + sk ? `<button class="btn" data-act="retry-wrong" data-id="${t.id}">${icon('repeat')} Practise wrong & skipped (${bad + sk})</button>` : ''}<a class="btn primary" href="#/">Dashboard</a></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)">
        <div class="card row" style="gap:24px;flex-wrap:wrap">
          <div class="score-ring" style="background:${ring}"><div>${t.mode === 'mock' ? `<div class="big">${t.score}</div><div class="tiny muted">out of ${t.max}</div>` : `<div class="big">${acc}%</div><div class="tiny muted">accuracy</div>`}</div></div>
          <div class="stack" style="gap:8px">
            <div><span class="badge ok">✓ ${ok} correct</span></div>
            <div><span class="badge bad">✗ ${bad} wrong</span></div>
            <div><span class="badge">– ${sk} skipped</span></div>
            ${t.dead ? `<div><span class="badge warn">${t.dead} deleted (not scored)</span></div>` : ''}
          </div>
        </div>
        <div class="card"><div class="grid cols-2">
          ${miniStat('Accuracy', acc + '%', `${ok} of ${attempted} attempted`)}
          ${t.mode === 'mock' ? miniStat('Score', `${t.score} / ${t.max}`, `−${(bad * t.neg).toFixed(2)} negative marks`) : miniStat('Answered', `${attempted} / ${t.max}`, 'questions')}
          ${miniStat('Time taken', fmtDur(timeTotal), t.dur ? `of ${fmtDur(t.dur)} allowed` : '')}
          ${miniStat('Avg / question', fmtDur(timeTotal / Math.max(1, attempted || qs.length)), 'per answered question')}
        </div></div>
      </div>
      ${byCh.size > 1 ? `<div class="card" style="margin-top:16px"><div class="card-title"><h3>By chapter</h3></div>
        ${[...byCh.entries()].sort((a, b) => pct(a[1].c, a[1].n) - pct(b[1].c, b[1].n)).map(([k, r]) => `<div class="bar-row"><div class="name" title="${esc(k)}">${esc(k)}</div><div class="bar"><div style="width:${pct(r.c, r.n)}%;background:${accColor(pct(r.c, r.n))}"></div></div><div class="val">${r.c}/${r.n}</div></div>`).join('')}</div>` : ''}
      <div class="row between wrap" style="margin:26px 0 12px"><h2>Review answers</h2>
        <div class="seg" id="rv-filter">${[['all', 'All'], ['wrong', 'Wrong'], ['skipped', 'Skipped'], ['correct', 'Correct'], ['marked', 'Marked']].map(([v, l], i) => `<button data-act="rv" data-v="${v}" class="${i === 0 ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div id="review"></div>`;
    renderReview(t, 'all');
  }

  const miniStat = (label, val, sub) => `<div><div class="stat-label">${label}</div><div class="stat-val" style="font-size:20px">${val}</div><div class="tiny muted">${sub}</div></div>`;

  function renderReview(t, filter) {
    const qs = t.qids.map((x) => bank.byId.get(x)).filter(Boolean);
    const rows = qs.map((q, i) => ({ q, i, a: t.ans[q.id] })).filter(({ q, a }) => {
      if (filter === 'wrong') return !q.dead && a != null && !q.a.includes(a);
      if (filter === 'skipped') return !q.dead && a == null;
      if (filter === 'correct') return !q.dead && a != null && q.a.includes(a);
      if (filter === 'marked') return (t.marked || []).includes(q.id);
      return true;
    });
    $('#review').innerHTML = rows.length ? rows.map(({ q, i, a }) => {
      const status = q.dead ? '<span class="badge warn">Not scored</span>' : a == null ? '<span class="badge">Skipped</span>' : q.a.includes(a) ? '<span class="badge ok">Correct</span>' : '<span class="badge bad">Wrong</span>';
      return `<div class="review-item">
        <div class="row between" style="margin-bottom:8px"><span class="qnum">Q${i + 1}</span><div class="row" style="gap:6px">${status}<button class="btn sm icon star ${store.bookmarks[q.id] ? 'on' : ''}" data-act="bm-toggle" data-id="${q.id}">${icon('star', store.bookmarks[q.id] ? 'fill="currentColor"' : '')}</button></div></div>
        <div class="qmeta">${metaChips(q, { compact: true })}</div>
        <div class="qtext">${rich(q.q)}</div>
        ${optionsHtml(q, { chosen: a, reveal: true, disabled: true })}
        <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--accent)">Show explanation</summary>${explanationHtml(q)}</details>
      </div>`;
    }).join('') : '<div class="empty"><div class="big">✨</div>Nothing here.</div>';
  }

  // ---------- revise
  function viewRevise() {
    const all = live(bank.questions);
    const due = all.filter(isDue);
    const srs = all.filter(inSrs);
    const boxes = SRS_DAYS.map((_, b) => srs.filter((q) => store.progress[q.id].b === b).length);
    const everWrong = all.filter((q) => { const p = store.progress[q.id]; return p && p.c < p.n; });
    const upcoming = srs.filter((q) => !isDue(q)).sort((a, b) => store.progress[a.id].d - store.progress[b.id].d);
    const next = upcoming[0] ? store.progress[upcoming[0].id].d : null;
    view().innerHTML = `
      <div class="page-head"><div><h1>Revise mistakes</h1><p>Every wrong answer enters a spaced-repetition queue. Answer it right and it comes back after 1, 3, 7, 16 and 35 days — then it's mastered.</p></div></div>
      <div class="grid cols-3">
        ${statCard('🔁', 'var(--bad-soft)', due.length, 'Due now')}
        ${statCard('🧠', 'var(--accent-soft)', srs.length, 'In revision queue')}
        ${statCard('❌', 'var(--warn-soft)', everWrong.length, 'Ever answered wrong')}
      </div>
      <div class="card" style="margin-top:16px;text-align:center;padding:32px">
        ${due.length ? `<div class="big" style="font-size:44px">🔁</div><h2>${due.length} question${due.length > 1 ? 's' : ''} ready for revision</h2><p class="muted">Takes about ${fmtDur(due.length * 45)}.</p>
          <button class="btn primary lg" data-act="revise-due">${icon('play')} Start revision</button>`
        : `<div style="font-size:44px">✨</div><h2>All caught up!</h2><p class="muted">${next ? `Next revision due ${fmtDate(next)}.` : 'Get some questions wrong and they will show up here 😉'}</p>`}
        ${everWrong.length ? `<div style="margin-top:14px"><button class="btn" data-act="revise-all">Practise all ${everWrong.length} questions I've ever got wrong</button></div>` : ''}
      </div>
      ${srs.length ? `<div class="card" style="margin-top:16px"><div class="card-title"><h3>Revision boxes</h3><span class="tiny muted">box → next interval</span></div>
        ${boxes.map((n, b) => `<div class="bar-row"><div class="name">Box ${b + 1} · ${b === 0 ? 'today' : SRS_DAYS[b] + ' days'}</div><div class="bar"><div style="width:${pct(n, srs.length)}%;background:var(--accent-grad)"></div></div><div class="val">${n}</div></div>`).join('')}</div>` : ''}`;
  }

  // ---------- saved
  let savedTab = 'bookmarks';
  function viewSaved() {
    const bms = bank.questions.filter((q) => store.bookmarks[q.id]).sort((a, b) => store.bookmarks[b.id] - store.bookmarks[a.id]);
    const notes = bank.questions.filter((q) => store.notes[q.id] || attached('q', q.id).length);
    const list = savedTab === 'bookmarks' ? bms : notes;
    view().innerHTML = `
      <div class="page-head"><div><h1>Saved</h1><p>Your bookmarked questions and personal notes.</p></div>
        ${list.length ? `<button class="btn primary" data-act="practice-saved">${icon('play')} Practise these ${list.length}</button>` : ''}</div>
      <div class="seg" style="margin-bottom:16px"><button data-act="saved-tab" data-v="bookmarks" class="${savedTab === 'bookmarks' ? 'on' : ''}">⭐ Bookmarks (${bms.length})</button><button data-act="saved-tab" data-v="notes" class="${savedTab === 'notes' ? 'on' : ''}">📝 Notes (${notes.length})</button></div>
      ${list.length ? list.map((q) => `<div class="review-item">
          <div class="row between" style="margin-bottom:8px"><div class="qmeta" style="margin:0">${metaChips(q, { compact: true })}</div>
            <div class="row" style="gap:6px"><button class="btn sm" data-act="view-q" data-id="${q.id}">${icon('eye')} Answer</button><button class="btn sm icon star ${store.bookmarks[q.id] ? 'on' : ''}" data-act="bm-toggle" data-id="${q.id}">${icon('star', store.bookmarks[q.id] ? 'fill="currentColor"' : '')}</button></div></div>
          <div class="qtext" style="margin-bottom:6px">${rich(q.q)}</div>
          <textarea class="input" data-note="${q.id}" placeholder="Add a note…" style="min-height:44px">${esc(store.notes[q.id] || '')}</textarea>
          ${attachHtml('q', q.id, q.t)}
        </div>`).join('')
        : `<div class="card empty"><div class="big">${savedTab === 'bookmarks' ? '⭐' : '📝'}</div>${savedTab === 'bookmarks' ? 'Tap the star on any question to save it here.' : 'Notes you write on questions show up here.'}</div>`}`;
    $$('[data-note]').forEach((ta) => ta.addEventListener('input', debounce(() => { const v = ta.value.trim(); if (v) store.notes[ta.dataset.note] = v; else delete store.notes[ta.dataset.note]; save(); }, 400)));
  }

  // ---------- stats
  function viewStats() {
    const all = live(bank.questions);
    const st = statsFor(all);
    const tests = store.tests.filter((t) => t.bank === bank.id);
    const days = []; for (let i = 29; i >= 0; i--) { const t = Date.now() - i * DAY; days.push({ k: dayKey(t), d: new Date(t), ...(store.daily[dayKey(t)] || { n: 0, c: 0 }) }); }
    const maxN = Math.max(5, ...days.map((d) => d.n));
    const W = 600, H = 170, bw = W / 30;
    const chart = `<svg class="chart" viewBox="0 0 ${W} ${H + 20}" preserveAspectRatio="none">${days.map((d, i) => {
      const h = (d.n / maxN) * H;
      const a = pct(d.c, d.n);
      return `<rect class="bar-rect" x="${i * bw + 3}" y="${H - h}" width="${bw - 6}" height="${Math.max(h, d.n ? 2 : 0)}" rx="4" fill="${d.n ? accColor(a) : 'var(--bg-2)'}"><title>${fmtDate(d.d)}: ${d.n} answered, ${a}% correct</title></rect>${i % 5 === 4 || i === 29 ? `<text x="${i === 29 ? W - 2 : i * bw + bw / 2}" y="${H + 15}" text-anchor="${i === 29 ? 'end' : 'middle'}">${d.d.getDate()}/${d.d.getMonth() + 1}</text>` : ''}`;
    }).join('')}</svg>`;
    const chs = bank.chapters.map((c) => ({ c, s: statsFor(live(chapterQs(c))) }));
    const famStats = bank.families.map(([f]) => ({ f, s: statsFor(all.filter((q) => q.fams.includes(f))) })).filter((x) => x.s.n);
    const timeAll = tests.reduce((a, t) => a + Object.values(t.time || {}).reduce((x, y) => x + y, 0), 0);
    const answeredInTests = tests.reduce((a, t) => a + t.correct + t.wrong, 0);

    view().innerHTML = `
      <div class="page-head"><div><h1>Analytics</h1><p>Where you stand and where to focus next.</p></div></div>
      <div class="grid cols-4">
        ${statCard('🧮', 'var(--accent-soft)', fmtN(st.n), 'Total answers')}
        ${statCard('🎯', 'var(--ok-soft)', st.n ? st.acc + '%' : '—', 'Accuracy')}
        ${statCard('📚', 'var(--warn-soft)', `${pct(st.att, st.total)}%`, `Coverage (${fmtN(st.att)} of ${fmtN(st.total)})`)}
        ${statCard('⏱️', 'var(--mark-soft)', answeredInTests ? fmtDur(timeAll / answeredInTests) : '—', 'Avg time / question')}
      </div>
      <div class="card" style="margin-top:16px"><div class="card-title"><h3>Last 30 days</h3><span class="tiny muted">bar colour = accuracy · 🔥 ${streak()} day streak</span></div>${chart}</div>
      <div class="grid cols-2" style="margin-top:16px">
        <div class="card"><div class="card-title"><h3>Accuracy by chapter</h3><span class="tiny muted">weakest first · click to practise</span></div>
          ${chs.filter((x) => x.s.n).length ? chs.filter((x) => x.s.n).sort((a, b) => a.s.acc - b.s.acc).map(({ c, s }) => `<div class="bar-row" style="cursor:pointer" data-act="practice-chapter" data-c="${c.i}" title="${s.c}/${s.n} correct · ${s.att}/${s.total} questions attempted"><div class="name">${esc(c.name)}</div><div class="bar"><div style="width:${s.acc}%;background:${accColor(s.acc)}"></div></div><div class="val">${s.acc}%</div></div>`).join('')
            : '<div class="empty">No answers yet.</div>'}
          ${(() => { const ns = chs.filter((x) => !x.s.n); return ns.length ? `<div class="tiny muted" style="margin-top:10px">${ns.length} chapter${ns.length > 1 ? 's' : ''} not started yet${ns.length <= 6 ? ': ' + ns.map((x) => esc(x.c.name)).join(', ') : ' — try a <a href="#/new">custom test</a> across all topics'}.</div>` : ''; })()}
        </div>
        <div class="stack">
          <div class="card"><div class="card-title"><h3>Accuracy by exam</h3></div>
            ${famStats.length ? famStats.map(({ f, s }) => `<div class="bar-row"><div class="name">${esc(f)}</div><div class="bar"><div style="width:${s.acc}%;background:${accColor(s.acc)}"></div></div><div class="val">${s.acc}%</div></div>`).join('') : '<div class="empty">No answers yet.</div>'}
          </div>
          <div class="card"><div class="card-title"><h3>Test history</h3><span class="tiny muted">${tests.length} sessions</span></div>
            ${tests.length ? `<div style="max-height:420px;overflow:auto"><table class="tbl"><tbody>${tests.map(testRow).join('')}</tbody></table></div>` : '<div class="empty">No tests yet.</div>'}
          </div>
        </div>
      </div>`;
  }

  // ---------- library & settings
  function viewLibrary() {
    const total = Object.keys(store.progress).length;
    view().innerHTML = `
      <div class="page-head"><div><h1>Library & settings</h1><p>Your subjects, data backup and preferences.</p></div></div>
      <h2 style="margin-bottom:12px">Subjects</h2>
      <div class="grid cols-3">${LIB.map((b) => `<div class="card" style="${bank && b.id === bank.id ? 'border-color:var(--accent)' : ''}">
          <div class="row between"><span class="badge accent">${esc(b.subject)}</span>${bank && b.id === bank.id ? '<span class="badge ok">Active</span>' : ''}</div>
          <h3 style="margin:10px 0 4px">${esc(b.title)}</h3><div class="small muted">${fmtN(b.questions)} questions · ${b.chapters} chapters · added ${esc(b.created)}</div>
          ${bank && b.id === bank.id ? '' : `<button class="btn sm" style="margin-top:12px" data-act="use-bank" data-id="${esc(b.id)}">Switch to this</button>`}
        </div>`).join('')}
        <div class="card flat" style="border-style:dashed">
          <h3>➕ Add another subject</h3>
          <p class="small muted">Got another Purvalokan / Preview book (Polity, History, Economy…)? Put the PDF in the <b>pdfs/</b> folder, run this in Terminal from the app folder, then refresh:</p>
          <code class="code">./tools/import_pdf.sh "Polity.pdf" "Indian Polity" "Polity"</code>
          <p class="tiny muted">See README.md for other formats.</p>
        </div>
      </div>

      <div class="grid cols-2" style="margin-top:24px">
        <div class="card"><div class="card-title"><h3>Preferences</h3></div>
          <div class="stack">
            <div class="field"><label>Theme</label><div class="seg">${[['system', 'System'], ['light', '☀️ Light'], ['dark', '🌙 Dark']].map(([v, l]) => `<button data-act="set-theme" data-v="${v}" class="${store.settings.theme === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
            <div class="field"><label>Default negative marking</label><div class="seg">${[[0, 'None'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½']].map(([v, l]) => `<button data-act="set-neg" data-v="${v}" class="${Math.abs(store.settings.neg - v) < 0.001 ? 'on' : ''}">${l}</button>`).join('')}</div></div>
            <div class="field"><label>Book introduction before topic practice</label><div class="seg">${[['1', 'Show'], ['0', 'Skip']].map(([v, l]) => `<button data-act="set-intro" data-v="${v}" class="${(store.settings.intro ? '1' : '0') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
            <div class="field"><label>Mock test time per question</label><div class="seg">${[[48, '48 s'], [60, '1 min'], [72, '1.2 min (UPSC)'], [90, '1.5 min']].map(([v, l]) => `<button data-act="set-secs" data-v="${v}" class="${store.settings.secs === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          </div>
        </div>
        <div class="card"><div class="card-title"><h3>Your data</h3></div>
          <p class="small muted" style="margin-top:0">Notes live in your <a href="#/notebook">📒 Notebook</a> (which can auto-save them into the <code>notes/</code> folder). Progress is stored in this browser (${fmtN(total)} questions tracked, ${store.tests.length} tests). Export a backup to move it to another browser or computer.</p>
          <div class="row wrap">
            <button class="btn" data-act="export">${icon('download')} Export backup</button>
            <label class="btn">${icon('upload')} Import backup<input type="file" accept=".json" id="import-file" hidden></label>
            <button class="btn danger" data-act="reset">${icon('trash')} Reset progress</button>
          </div>
        </div>
      </div>`;
    $('#import-file').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if (!d.progress) throw new Error('bad file');
          mergeBackup(d, false);
          save(); toast('✅ Backup imported'); route();
        } catch (err) { toast('⚠️ That file is not a valid backup'); }
      };
      r.readAsText(f);
    };
  }

  function viewEmpty() {
    view().innerHTML = `<div class="card" style="max-width:640px;margin:60px auto;text-align:center;padding:40px">
      <div style="font-size:48px">📥</div><h1>Add your first book</h1>
      <p class="muted">No question banks found. Put the PDF in the <b>pdfs/</b> folder, open Terminal in the app folder and run:</p>
      <code class="code" style="text-align:left">./tools/import_pdf.sh "Book.pdf" "General Geography" "Geography"</code>
      <p class="muted small">Then refresh this page.</p></div>`;
  }

  // ------------------------------------------------------------------ actions
  const ACTIONS = {
    theme() { const dark = document.documentElement.dataset.theme === 'dark'; store.settings.theme = dark ? 'light' : 'dark'; save(); applyTheme(); renderChrome(currentRoute); },
    quick(el) { quickStart(el.dataset.kind, +el.dataset.n || 20); },
    'practice-chapter'(el) { closeModal(); const c = bank.chapters[+el.dataset.c]; startWithIntro({ mode: 'practice', title: c.name, qs: live(chapterQs(c)), order: 'book' }, c.topics); },
    'test-chapter'(el) { const c = bank.chapters[+el.dataset.c]; const qs = live(chapterQs(c)); const n = Math.min(50, qs.length); startWithIntro({ mode: 'mock', title: `${c.name} · test`, qs: shuffle(qs).slice(0, n), minutes: Math.max(1, Math.round(n * store.settings.secs / 60)) }, c.topics); },
    'practice-topic'(el) {
      closeModal();
      const t = bank.topics[+el.dataset.t];
      const cfg = { mode: 'practice', title: t.topic === 'General' ? t.chapter : `${t.chapter} › ${t.topic}`, qs: live(t.qs), order: 'book' };
      if (el.dataset.nointro) startSession(cfg); else startWithIntro(cfg, [t]);
    },
    'intro-start'() { const p = pendingIntro; pendingIntro = null; if (p) startSession(p.cfg); },
    'intro-toggle'(el) { store.settings.intro = el.checked; save(); },
    'set-intro'(el) { store.settings.intro = el.dataset.v === '1'; save(); route(); },
    'topic-notes'(el, e) { e.preventDefault(); showTopicNotes(bank.topics[+el.dataset.t]); },
    'toggle-chapter'(el, e) { if (e.target.closest('button')) return; el.closest('.chapter').classList.toggle('open'); },
    'practice-search'() { startSession({ mode: 'practice', title: `Search: “${topicSearch.trim()}”`, qs: live(searchQs(topicSearch)), order: 'book' }); },
    'view-q'(el) { showQuestionModal(bank.byId.get(el.dataset.id)); },
    'zoom-fig'(el) {
      const o = document.createElement('div');
      o.className = 'zoom-overlay';
      o.innerHTML = `<img src="${figSrc(el.dataset.f)}" alt="Figure">`;
      o.addEventListener('click', () => o.remove());
      document.body.appendChild(o);
    },
    'fig-pick'(el) { showFigPicker(el.dataset.kind, el.dataset.key, +el.dataset.t); },
    'fig-toggle'(el) {
      const { kind, key, f } = el.dataset;
      const map = kind === 'q' ? store.nfigs : store.tfigs;
      const list = map[key] || [];
      map[key] = list.includes(f) ? list.filter((x) => x !== f) : [...list, f];
      if (!map[key].length) delete map[key];
      el.classList.toggle('on', (map[key] || []).includes(f));
      save();
    },
    'fig-done'(el) { closeModal(); refreshAfterFigs(el.dataset.kind, +el.dataset.t); },
    'fig-detach'(el) {
      const { kind, key, f } = el.dataset;
      const map = kind === 'q' ? store.nfigs : store.tfigs;
      map[key] = (map[key] || []).filter((x) => x !== f);
      if (!map[key].length) delete map[key];
      save();
      refreshAfterFigs(kind, +el.dataset.t);
    },
    // builder
    mode(el) { B.mode = el.dataset.m; viewBuilder(); },
    'tree-exp'(el) { el.closest('.tree-ch').classList.toggle('open'); },
    'tree-ch'(el) { const c = bank.chapters[+el.dataset.c]; c.topics.forEach((t) => (el.checked ? B.topics.add(t.i) : B.topics.delete(t.i))); syncTree(); updateMatch(); },
    'tree-t'(el) { const i = +el.dataset.t; el.checked ? B.topics.add(i) : B.topics.delete(i); syncTree(); updateMatch(); },
    'tree-all'() { bank.topics.forEach((t) => B.topics.add(t.i)); syncTree(); updateMatch(); },
    'tree-none'() { B.topics.clear(); syncTree(); updateMatch(); },
    fam(el) { const f = el.dataset.f; B.fams.has(f) ? B.fams.delete(f) : B.fams.add(f); el.classList.toggle('on'); updateMatch(); },
    'fam-clear'() { B.fams.clear(); $$('#fams .chip').forEach((c) => c.classList.remove('on')); updateMatch(); },
    count(el) { B.count = el.dataset.n === 'All' ? 'All' : +el.dataset.n; $$('#counts button').forEach((b) => b.classList.toggle('on', b === el)); updateMatch(); },
    order(el) { B.order = el.dataset.v; $$('[data-act="order"]').forEach((b) => b.classList.toggle('on', b === el)); },
    neg(el) { B.neg = +el.dataset.v; $$('[data-act="neg"]').forEach((b) => b.classList.toggle('on', b === el)); },
    'build-start'() {
      const pool = builderPool();
      const n = B.count === 'All' ? pool.length : Math.min(+B.count, pool.length);
      const picked = B.order === 'book' ? shuffle(pool).slice(0, n).sort((a, b) => a.i - b.i) : shuffle(pool).slice(0, n);
      const names = [...new Set(picked.map((q) => bank.topics[q.t].chapter))];
      const title = (names.length === 1 ? names[0] : names.length <= 3 ? names.join(', ') : `${names.length} chapters`) + (B.fams.size ? ` · ${[...B.fams].join(', ')}` : '');
      startSession({ mode: B.mode, title, qs: picked, order: B.order, neg: B.neg, minutes: B.minutes || Math.max(1, Math.round(n * store.settings.secs / 60)) });
    },
    // session
    choose(el) { if (S) sessionChoose(+el.dataset.i); },
    next() { sessionGo(S.idx + 1); },
    prev() { sessionGo(S.idx - 1); },
    jump(el) { sessionGo(+el.dataset.i); },
    clear() { delete S.ans[S.qids[S.idx]]; persistSession(); renderSession(); },
    mark() { const id = S.qids[S.idx]; S.marked[id] = !S.marked[id]; persistSession(); if (S.marked[id] && S.idx < S.qids.length - 1) sessionGo(S.idx + 1); else renderSession(); },
    reveal() { const id = S.qids[S.idx]; S.rev[id] = true; persistSession(); renderSession(); },
    bookmark() { const id = S.qids[S.idx]; toggleBookmark(id); renderSession(); },
    finish() { confirmFinish(); },
    'finish-now'() { closeModal(); finishSession(); },
    // results / lists
    'open-test'(el) { go('#/result/' + el.dataset.id); },
    rv(el) { $$('#rv-filter button').forEach((b) => b.classList.toggle('on', b === el)); renderReview(store.tests.find((t) => t.id === currentArgs[0]), el.dataset.v); },
    'retry-wrong'(el) { const t = store.tests.find((x) => x.id === el.dataset.id); const qs = t.qids.map((id) => bank.byId.get(id)).filter((q) => q && !q.dead && (t.ans[q.id] == null || !q.a.includes(t.ans[q.id]))); startSession({ mode: 'practice', title: `Retry: ${t.title}`, qs }); },
    'bm-toggle'(el) { toggleBookmark(el.dataset.id); const on = !!store.bookmarks[el.dataset.id]; el.classList.toggle('on', on); el.innerHTML = icon('star', on ? 'fill="currentColor"' : ''); },
    'revise-due'() { startSession({ mode: 'practice', title: 'Revision · due today', qs: live(bank.questions).filter(isDue) }); },
    'revise-all'() { startSession({ mode: 'practice', title: 'All past mistakes', qs: live(bank.questions).filter((q) => { const p = store.progress[q.id]; return p && p.c < p.n; }) }); },
    'saved-tab'(el) { savedTab = el.dataset.v; viewSaved(); },
    'practice-saved'() { const qs = bank.questions.filter((q) => (savedTab === 'bookmarks' ? store.bookmarks[q.id] : store.notes[q.id])); startSession({ mode: 'practice', title: savedTab === 'bookmarks' ? 'Bookmarked questions' : 'Questions with notes', qs: live(qs) }); },
    // library
    async 'use-bank'(el) {
      if (S && !confirm('Switching subject will discard the unfinished session. Continue?')) return;
      S = null; persistSession(); store.settings.bank = el.dataset.id; save(); bank = null; await ensureBank(); go('#/');
    },
    'set-theme'(el) { store.settings.theme = el.dataset.v; save(); applyTheme(); route(); },
    'set-neg'(el) { store.settings.neg = +el.dataset.v; B.neg = null; save(); route(); },
    'set-secs'(el) { store.settings.secs = +el.dataset.v; save(); route(); },
    export() { download(`purvalokan-backup-${dayKey()}.json`, JSON.stringify(backupObj(), null, 1), 'application/json'); toast('✅ Backup downloaded'); },
    'export-md'() { download(`my-notes-${bank.id}-${dayKey()}.md`, notebookMarkdown(), 'text/markdown'); toast('✅ Notes exported'); },
    print() { if (currentRoute !== 'notebook') go('#/notebook'); setTimeout(() => window.print(), 300); },
    'fs-connect'() { fsConnect(); },
    async 'fs-reconnect'() {
      if (!FS.handle) return fsConnect();
      if ((await FS.handle.requestPermission({ mode: 'readwrite' })) === 'granted') { FS.status = 'on'; await fsWriteNow(); toast('💾 Auto-save is back on'); }
      route();
    },
    async 'fs-save'() { await fsWriteNow(); toast(FS.status === 'on' ? '💾 Saved to notes/' : '⚠️ Could not save — allow access again'); route(); },
    async 'fs-disconnect'() { await idbSet('dir', null); FS.handle = null; FS.status = 'off'; toast('Auto-save turned off'); route(); },
    reset() {
      modal({ title: 'Reset all progress?', size: 'sm', body: '<p style="margin:0">This deletes answers, revision queue, bookmarks, notes and test history for <b>all subjects</b>. Consider exporting a backup first.</p>',
        foot: '<button class="btn" data-close="1">Cancel</button><button class="btn danger solid" data-act="reset-now">Delete everything</button>' });
    },
    'reset-now'() { ['progress', 'bookmarks', 'notes', 'tnotes', 'nfigs', 'tfigs', 'daily'].forEach((k) => { store[k] = {}; }); store.tests = []; S = null; persistSession(); save(); closeModal(); toast('Progress reset'); route(); },
  };

  function toggleBookmark(id) {
    if (store.bookmarks[id]) { delete store.bookmarks[id]; toast('Removed from bookmarks'); } else { store.bookmarks[id] = Date.now(); toast('⭐ Bookmarked'); }
    save();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !bank && el.dataset.act !== 'theme') return;
    const fn = ACTIONS[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
    fn(el, e);
  });
  // checkboxes fire click before change; tree handlers read el.checked, which is already updated on click.

  document.addEventListener('keydown', (e) => {
    const zoom = $('.zoom-overlay');
    if (e.key === 'Escape' && zoom) { zoom.remove(); return; }
    if (e.key === 'Escape' && modalOpen()) { closeModal(); return; }
    if (currentRoute === 'intro' && e.key === 'Enter' && !modalOpen() && !e.target.matches('textarea, input')) { ACTIONS['intro-start'](); return; }
    if (currentRoute !== 'session' || !S || modalOpen()) return;
    if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const q = bank.byId.get(S.qids[S.idx]);
    const idx = 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k);
    if (idx >= 0 && idx < q.o.length) { e.preventDefault(); if (S.mode === 'mock' || !S.rev[q.id]) sessionChoose(idx); }
    else if (k === 'arrowright' || k === 'enter' || k === 'n') { e.preventDefault(); if (S.idx < S.qids.length - 1) sessionGo(S.idx + 1); else confirmFinish(); }
    else if (k === 'arrowleft' || k === 'p') { e.preventDefault(); sessionGo(S.idx - 1); }
    else if (k === 'f') ACTIONS.bookmark();
    else if (k === 'm' && S.mode === 'mock') ACTIONS.mark();
    else if (k === 'r' && S.mode === 'practice' && !S.rev[q.id]) ACTIONS.reveal();
  });

  window.addEventListener('beforeunload', () => { if (S && currentRoute === 'session') { tickTime(); pauseClock(); persistSession(); } });

  // ------------------------------------------------------------------ router
  let currentRoute = '';
  let currentArgs = [];
  const VIEWS = { '': viewHome, topics: viewTopics, new: viewBuilder, session: viewSession, result: viewResult, revise: viewRevise, saved: viewSaved, notebook: viewNotebook, stats: viewStats, library: viewLibrary, intro: viewIntro };

  async function ensureBank() {
    if (bank) return bank;
    if (!LIB.length) return null;
    const id = (LIB.find((b) => b.id === store.settings.bank) || LIB[0]).id;
    store.settings.bank = id;
    bank = await loadBank(id);
    return bank;
  }

  async function route() {
    const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/');
    if (currentRoute === 'session' && name !== 'session' && S) { tickTime(); pauseClock(); persistSession(); }
    clearInterval(timerId);
    document.body.classList.remove('focus');
    closeModal();
    currentRoute = VIEWS[name] ? name : '';
    currentArgs = args.map(decodeURIComponent);
    try {
      await ensureBank();
    } catch (err) {
      view().innerHTML = `<div class="empty"><div class="big">⚠️</div><h2>Could not load question bank</h2><p>${esc(err.message)}</p></div>`;
      return;
    }
    if (!bank) { renderChrome(''); viewEmpty(); return; }
    renderChrome({ result: 'stats', intro: 'topics' }[currentRoute] ?? currentRoute);
    VIEWS[currentRoute](...currentArgs);
    if (currentRoute !== 'session') scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  applyTheme();
  fsInit().catch(() => {}).then(route);
})();

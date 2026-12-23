/* Habibi Apps shared game controls, v2.
 * One file, copied as is into habibiapps.com (assets/hb-controls.js), Mini Games
 * (src/web/hb-controls.js) and Shard Fall (src/game/hb-controls.js). Edit it in one
 * place and copy it to the others.
 *
 * HB.theme: the Calm / Neon Night look. It lives on <html class="calm|neon">, and the
 * choice is kept in a cookie on .habibiapps.com, so the main site, Mini Games and
 * Shard Fall all open in the look last picked on any of them.
 * HB.controls(box, options): the control row the games share, always in this order:
 * Full screen, Neon Night, Music, Sound, then any extra buttons a game adds.
 * HB.headerSwitch(container): the Calm / Neon Night switch for a site header.
 * HB.navToggle(): the phone Menu button of the shared header (see hb-shell.css).
 */
const COOKIE = 'hb-theme';
/** Arabic labels for pages with <html lang="ar"> (Arabic copies of the sites). */
const AR_TEXT = {
  'Full screen': 'ملء الشاشة', 'Exit full screen': 'الخروج من ملء الشاشة', 'Neon Night': 'ليل نيون', Calm: 'هادئ',
  Music: 'الموسيقى', Sound: 'الصوت', Pause: 'إيقاف مؤقت', Resume: 'متابعة', Restart: 'إعادة البدء', 'Game controls': 'أدوات التحكم باللعبة',
  Look: 'المظهر', 'Our games': 'ألعابنا', 'All our games': 'كل ألعابنا', 'Play now': 'العب الآن', 'Coming soon': 'قريبًا',
  Soon: 'قريبًا', Browser: 'المتصفح', Android: 'أندرويد', Back: 'رجوع', Help: 'مساعدة', Hint: 'تلميح', Undo: 'تراجع',
};
const isAr = () => typeof document !== 'undefined' && (document.documentElement.lang || '').slice(0, 2) === 'ar';
/** The label in the page's language. */
export const t = (en) => (isAr() && AR_TEXT[en]) || en;
/** Language links (.hb-lang): remember the choice for every habibiapps.com site, like the look. */
function langLinks() {
  if (typeof document === 'undefined' || document.documentElement.dataset.hbLang) return;
  document.documentElement.dataset.hbLang = '1';
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.hb-lang[data-lang]');
    if (!a) return;
    const dom = /(^|\.)habibiapps\.com$/.test(location.hostname) ? '; domain=.habibiapps.com' : '';
    document.cookie = `hb-lang=${a.dataset.lang}; path=/; max-age=31536000; SameSite=Lax${dom}`;
  });
}
const LOOKS = ['calm', 'neon'];
const ICON = {
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  exit: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  neon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
};
const svg = (name) =>
  `<svg class="hb-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ''}</svg>`;

export const CSS = `
.hb-ctl{--hb-bg:#fffdf8;--hb-ink:#202c35;--hb-line:#d8dad0;--hb-muted:#59605b;--hb-on:#202c35;--hb-onText:#f5f3ec;--hb-focus:#c44c34;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.neon .hb-ctl{--hb-bg:#1d1b3f;--hb-ink:#f3f0ff;--hb-line:#3a3670;--hb-muted:#bcb7e3;--hb-on:#ff7ab6;--hb-onText:#12112a;--hb-focus:#5ee6ff}
.hb-ctl button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--hb-line);border-radius:99px;background:var(--hb-bg);color:var(--hb-ink);font:700 13px/1 Arial,Helvetica,sans-serif;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}
.hb-ctl button:hover{border-color:var(--hb-ink)}
.hb-ctl button:focus-visible{outline:3px solid var(--hb-focus);outline-offset:3px}
.hb-ctl button[aria-pressed=false]{color:var(--hb-muted)}
.hb-ctl button[data-hb=music][aria-pressed=false] .hb-lbl,.hb-ctl button[data-hb=sound][aria-pressed=false] .hb-lbl{text-decoration:line-through}
.hb-ctl button[data-hb=neon][aria-pressed=true]{background:var(--hb-on);border-color:var(--hb-on);color:var(--hb-onText)}
.hb-ctl button:disabled{opacity:.5;cursor:default}
.hb-ico{flex:none}
.hb-switch{--hb-bg:#fffdf8;--hb-ink:#202c35;--hb-line:#d8dad0;--hb-on:#202c35;--hb-onText:#f5f3ec;--hb-focus:#c44c34;display:inline-flex;padding:3px;border:1px solid var(--hb-line);border-radius:99px;background:var(--hb-bg);flex:none}
.neon .hb-switch{--hb-bg:#1d1b3f;--hb-ink:#f3f0ff;--hb-line:#3a3670;--hb-on:#ff7ab6;--hb-onText:#12112a;--hb-focus:#5ee6ff}
.hb-switch button{min-height:44px;padding:0 14px;border:0;border-radius:99px;background:transparent;color:var(--hb-ink);font:700 13px/1 Arial,Helvetica,sans-serif;cursor:pointer;margin:0;white-space:nowrap}
.hb-switch button[aria-pressed=true]{background:var(--hb-on);color:var(--hb-onText)}
.hb-switch button:focus-visible{outline:3px solid var(--hb-focus);outline-offset:3px}
@media (max-width:760px){.hb-switch button{padding:0 10px;font-size:12px}}
.hb-full{position:fixed!important;inset:0!important;z-index:2000!important;margin:0!important;max-width:none!important;width:auto!important;border-radius:0!important;overflow:auto;background:#f5f3ec;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))!important;box-sizing:border-box}
.neon .hb-full{background:#12112a}
html.hb-noscroll,html.hb-noscroll body{overflow:hidden}
.nav-games{position:static;display:inline-flex}
.nav-games>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:7px;min-height:44px;white-space:nowrap}
.nav-games>summary::-webkit-details-marker{display:none}
.nav-games>summary::after{content:'';width:6px;height:6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg)}
.nav-games[open]>summary::after{transform:translateY(2px) rotate(-135deg)}
.nav-menu{--hb-bg:#fffdf8;--hb-ink:#202c35;--hb-line:#d8dad0;--hb-focus:#c44c34;position:absolute;z-index:60;top:calc(100% - 4px);left:0;display:flex;flex-direction:column;min-width:220px;max-width:calc(100vw - 24px);padding:8px;border:1px solid var(--hb-line);border-radius:14px;background:var(--hb-bg);box-shadow:0 18px 40px rgba(0,0,0,.16);box-sizing:border-box}
.neon .nav-menu{--hb-bg:#1d1b3f;--hb-ink:#f3f0ff;--hb-line:#3a3670;--hb-focus:#5ee6ff;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.nav-menu a{display:flex!important;align-items:center;min-height:44px;padding:0 14px!important;border-radius:9px;color:var(--hb-ink)!important;font-size:14px!important;font-weight:600;white-space:nowrap;text-decoration:none!important;border:0!important}
.nav-menu a:hover{background:rgba(127,127,160,.14)}
.nav-menu a[aria-current]{text-decoration:underline!important;text-underline-offset:5px}
.nav-menu a:focus-visible{outline:3px solid var(--hb-focus);outline-offset:-3px}
nav:has(.nav-games[open]){-webkit-mask-image:none!important;mask-image:none!important}
@media (max-width:480px){.hb-ctl{gap:6px}.hb-ctl button{width:48px;padding:0;justify-content:center}.hb-ctl .hb-lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
.nav-menu .nav-all{border-bottom:1px solid var(--hb-line)!important;border-radius:9px 9px 0 0;margin-bottom:4px}
`;

const doc = typeof document !== 'undefined' ? document : null;
let styled = false;
function style() {
  if (styled || !doc) return;
  styled = true;
  const s = doc.createElement('style');
  s.setAttribute('data-hb-controls', '');
  s.textContent = CSS;
  (doc.head || doc.documentElement).appendChild(s);
}

const onHabibi = () => typeof location !== 'undefined' && /(^|\.)habibiapps\.com$/.test(location.hostname);
function readCookie() {
  try {
    const m = doc.cookie.match(/(?:^|;\s*)hb-theme=(calm|neon)/);
    return m ? m[1] : null;
  } catch (e) { return null; }
}
function readStored() {
  try { const v = localStorage.getItem(COOKIE); return LOOKS.includes(v) ? v : null; } catch (e) { return null; }
}
const listeners = new Set();

export const theme = {
  /** The look now on the page. */
  get() { return doc && doc.documentElement.classList.contains('neon') ? 'neon' : 'calm'; },
  /** The look the visitor last picked on any Habibi Apps site, or null. */
  saved() { return readCookie() || readStored(); },
  set(look) {
    const v = look === 'neon' ? 'neon' : 'calm';
    const root = doc.documentElement;
    root.classList.remove('calm', 'neon');
    root.classList.add(v);
    try { localStorage.setItem(COOKIE, v); } catch (e) { /* storage blocked */ }
    try {
      doc.cookie = `${COOKIE}=${v}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}${onHabibi() ? '; Domain=.habibiapps.com' : ''}`;
    } catch (e) { /* cookies blocked */ }
    listeners.forEach((fn) => fn(v));
    try { root.dispatchEvent(new CustomEvent('hb-theme', { detail: v })); } catch (e) { /* old browser */ }
  },
  toggle() { this.set(this.get() === 'neon' ? 'calm' : 'neon'); },
  /** Calls fn(look) whenever the look changes. Returns a function that stops it. */
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

/** The inline <head> script for a page: puts the saved look on <html> before the page draws. */
export function bootScript(fallback = 'calm', legacyKey = '') {
  return `<script>(function(){var d=document.documentElement,t=null;try{var m=document.cookie.match(/(?:^|;\\s*)hb-theme=(calm|neon)/);if(m)t=m[1];if(!t){var s=localStorage.getItem('hb-theme')${legacyKey ? `||localStorage.getItem('${legacyKey}')` : ''};if(s==='calm'||s==='neon')t=s;else if(s==='light')t='calm';else if(s==='dark')t='neon'}}catch(e){}d.classList.remove('calm','neon');d.classList.add(t||'${fallback}');if(/[?&]app=1/.test(location.search)||window.Capacitor)d.classList.add('app')})()</script>`;
}

/** The switch's HTML, for pages that print it in their header before any script runs. */
export const SWITCH_HTML =
  `<div class="hb-switch" role="group" aria-label="${t('Look')}"><button type="button" data-look="calm" aria-pressed="true">${t('Calm')}</button><button type="button" data-look="neon" aria-pressed="false">${t('Neon Night')}</button></div>`;

/** Wires the Calm / Neon Night switch: pass a printed .hb-switch, or any element to add one to. */
export function headerSwitch(container) {
  style();
  let wrap = container;
  if (!container.classList.contains('hb-switch')) {
    const tmp = doc.createElement('div');
    tmp.innerHTML = SWITCH_HTML;
    wrap = tmp.firstChild;
    container.appendChild(wrap);
  }
  const sync = () => wrap.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === theme.get())));
  wrap.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) theme.set(b.dataset.look);
  });
  theme.onChange(sync);
  sync();
  return wrap;
}

/** Games that sit under "Our games" in the menu: [name, url, tag]. A tag of "Soon" marks a
 * game nobody can play yet; those are listed after the playable ones. Add new games here. */
export const GAMES = [
  ['Shard Fall', 'https://shardfall.habibiapps.com/', 'Browser'],
  ['Habibi Horde', 'https://habibiapps.com/habibihorde/', 'Browser'],
  ['Melon Drop', 'https://habibiapps.com/melondrop/', 'Browser'],
  ['Hexa Sort', 'https://habibiapps.com/hexasort/', 'Browser'],
  ['Void Stack', 'https://play.google.com/store/apps/details?id=com.oneapps.voidstack', 'Android'],
  ['Habibi, Run!', 'https://play.google.com/store/apps/details?id=com.oneapps.habibirun', 'Android'],
  ['Mosaic Drop', 'https://habibiapps.com/mosaicdrop/', 'Soon'],
  ['Balance Blast', 'https://habibiapps.com/balanceblast/', 'Soon'],
  ['3 Match Latte', 'https://habibiapps.com/lattematch/', 'Soon'],
  ['What Came First?', 'https://habibiapps.com/what-came-first/', 'Soon'],
];

/** The "Our games" menu item as HTML. `current` is the address of the page it is printed on. */
export function gamesMenuHtml(current = '', allHref = 'https://habibiapps.com/#games') {
  const link = ([name, url, tag]) => {
    const ext = url.includes('play.google') ? ' target="_blank" rel="noopener"' : '';
    const badge = tag === 'Soon' ? `<span class="nav-soon">${t('Soon')}</span>` : `<span class="nav-tag">${t(tag)}</span>`;
    return `<a href="${url}"${ext}${url === current ? ' aria-current="page"' : ''}>${name}${badge}</a>`;
  };
  const now = GAMES.filter((g) => g[2] !== 'Soon').map(link).join('');
  const soon = GAMES.filter((g) => g[2] === 'Soon').map(link).join('');
  return `<details class="nav-games"><summary>${t('Our games')}</summary><div class="nav-menu"><a class="nav-all" href="${allHref}">${t('All our games')}</a><span class="nav-group">${t('Play now')}</span>${now}<span class="nav-group">${t('Coming soon')}</span>${soon}</div></details>`;
}

/** The phone menu of the shared header (.hb-head): the Menu button opens and closes the
 * full list below 720px. Closes on Escape, on a link tap and when the screen gets wider. */
export function navToggle(root) {
  if (!doc) return;
  langLinks();
  for (const head of (root || doc).querySelectorAll('.hb-head')) {
    const btn = head.querySelector('.hb-menu-btn');
    if (!btn || btn.dataset.hbWired) continue;
    btn.dataset.hbWired = '1';
    const set = (open) => {
      head.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', () => set(!head.classList.contains('nav-open')));
    head.addEventListener('click', (e) => { if (e.target.closest('.hb-nav a')) set(false); });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && head.classList.contains('nav-open')) { set(false); btn.focus(); }
    });
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(min-width: 721px)');
      const off = () => { if (mq.matches) set(false); };
      if (mq.addEventListener) mq.addEventListener('change', off); else if (mq.addListener) mq.addListener(off);
    }
  }
}

/** Makes every "Our games" menu open under its button, and close on Escape or a click elsewhere. */
export function navMenus(root) {
  if (!doc) return;
  style();
  const menus = Array.from((root || doc).querySelectorAll('details.nav-games'));
  const place = (d) => {
    const menu = d.querySelector('.nav-menu');
    if (d.closest('.hb-head.nav-open')) { if (menu) { menu.style.top = ''; menu.style.left = ''; } return; }
    const header = d.closest('.hb-head') || d.closest('header') || doc.body;
    if (!menu) return;
    const h = header.getBoundingClientRect();
    const s = d.querySelector('summary').getBoundingClientRect();
    if (getComputedStyle(header).position === 'static') header.style.position = 'relative';
    menu.style.top = `${s.bottom - h.top + 2}px`;
    const width = menu.offsetWidth || 230;
    const rtl = getComputedStyle(header).direction === 'rtl';
    const left = Math.max(8, Math.min(rtl ? s.right - h.left - width + 8 : s.left - h.left - 8, h.width - width - 8));
    menu.style.left = `${left}px`;
  };
  for (const d of menus) {
    d.addEventListener('toggle', () => {
      if (d.open) { menus.forEach((o) => { if (o !== d) o.open = false; }); place(d); }
    });
  }
  doc.addEventListener('click', (e) => { for (const d of menus) if (d.open && !d.contains(e.target)) d.open = false; });
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const d of menus) if (d.open) { d.open = false; d.querySelector('summary').focus(); }
  });
  if (typeof window !== 'undefined') window.addEventListener('resize', () => menus.forEach((d) => d.open && place(d)));
}

/**
 * The shared control row. options:
 *   full: the element that goes full screen (leave out for no Full screen button)
 *   onFull(on): called after full screen turns on or off
 *   music, sound: { on: boolean, set(on) } (leave out when the game has none)
 *   theme: false to leave out the Neon Night button
 *   extra: [{ id, label, icon, onClick, pressed }] buttons after the shared ones
 */
export function controls(box, options = {}) {
  style();
  const row = doc.createElement('div');
  row.className = 'hb-ctl';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', t('Game controls'));
  const btn = (id, icon, label, pressed) =>
    `<button type="button" data-hb="${id}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${svg(icon)}<span class="hb-lbl">${t(label)}</span></button>`;
  let html = '';
  if (options.full) html += btn('full', 'full', 'Full screen');
  if (options.theme !== false) html += btn('neon', 'neon', 'Neon Night', theme.get() === 'neon');
  if (options.music) html += btn('music', 'music', 'Music', !!options.music.on);
  if (options.sound) html += btn('sound', 'sound', 'Sound', !!options.sound.on);
  for (const x of options.extra || []) html += btn(x.id, x.icon || x.id, x.label, x.pressed);
  row.innerHTML = html;
  const q = (id) => row.querySelector(`[data-hb="${id}"]`);

  // Full screen: the real Fullscreen API where there is one, and a fixed full-window mode
  // everywhere else (iPhone Safari), so the button always does something.
  const target = options.full;
  const fullBtn = q('full');
  const isFull = () => !!target && target.classList.contains('hb-full');
  const showFull = (on) => {
    target.classList.toggle('hb-full', on);
    doc.documentElement.classList.toggle('hb-noscroll', on);
    fullBtn.innerHTML = `${svg(on ? 'exit' : 'full')}<span class="hb-lbl">${t(on ? 'Exit full screen' : 'Full screen')}</span>`;
    fullBtn.setAttribute('aria-label', t(on ? 'Exit full screen' : 'Full screen'));
    if (options.onFull) setTimeout(() => options.onFull(on), 60);
  };
  const setFull = async (on) => {
    if (!target) return;
    if (!on) {
      if (doc.fullscreenElement) { try { await doc.exitFullscreen(); } catch (e) { /* ignore */ } }
      showFull(false);
      return;
    }
    showFull(true);
    if (target.requestFullscreen) { try { await target.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* stays in full-window mode */ } }
  };
  if (fullBtn) {
    fullBtn.addEventListener('click', () => setFull(!isFull()));
    doc.addEventListener('fullscreenchange', () => { if (!doc.fullscreenElement && isFull()) showFull(false); });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isFull() && !doc.fullscreenElement) showFull(false); });
  }

  const neonBtn = q('neon');
  if (neonBtn) {
    neonBtn.addEventListener('click', () => theme.toggle());
    theme.onChange((v) => neonBtn.setAttribute('aria-pressed', String(v === 'neon')));
  }
  const toggle = (id, spec) => {
    const b = q(id);
    if (!b || !spec) return;
    b.addEventListener('click', () => {
      const next = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(next));
      spec.set(next);
    });
  };
  toggle('music', options.music);
  toggle('sound', options.sound);
  for (const x of options.extra || []) { const b = q(x.id); if (b && x.onClick) b.addEventListener('click', () => x.onClick(b)); }

  box.appendChild(row);
  return {
    el: row,
    button: q,
    isFull,
    setFull,
    setMusic(on) { const b = q('music'); if (b) b.setAttribute('aria-pressed', String(on)); },
    setSound(on) { const b = q('sound'); if (b) b.setAttribute('aria-pressed', String(on)); },
  };
}

export const HB = { t, theme, controls, headerSwitch, bootScript, SWITCH_HTML, CSS, GAMES, gamesMenuHtml, navMenus, navToggle, version: 2 };
if (typeof window !== 'undefined') window.HB = HB;
export default HB;

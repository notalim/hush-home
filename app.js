// hush home: runs inside tizenbrew on the tv (served from 127.0.0.1:8081).
// for previews on the mac, pass ?tv=<tv ip> to aim app launches at the real tv,
// and ?mac=<host> or ?mac=<host:port> to reach hush somewhere else.

const params = new URLSearchParams(location.search);
const TV = params.get('tv') || '127.0.0.1';
const MAC = params.get('mac') || '192.168.1.236';
const HUSH = `http://${MAC.includes(':') ? MAC : `${MAC}:8787`}`;
const IN_TIZENBREW = location.port === '8081';

const APPS = [
  { key: 'netflix', name: 'Netflix', appId: '3201907018807', icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/49/40/c4/4940c495-d5d5-00ac-0d3b-65945eb7e4a2/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-0-85-220.png/512x512bb.jpg' },
  { key: 'disney', name: 'Disney+', appId: '3201901017640', icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/fa/74/2f/fa742f2d-ce8d-f1ab-18b4-c7a775d5ba94/AppIcon-0-0-1x_U007emarketing-0-8-0-0-0-85-220.png/512x512bb.jpg' },
  { key: 'prime', name: 'Prime Video', appId: '3201910019365', icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/1b/66/ff/1b66ffd8-2f43-9f46-f4ad-f308ad3dcb13/AppIcon-0-0-1x_U007epad-0-1-0-0-85-220.png/512x512bb.jpg' },
  { key: 'youtube', name: 'YouTube', appId: '111299001912', module: 'tizentube', badge: 'no ads', icon: 'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/82/43/be/8243be7f-17c3-33ae-720a-ffcde48bed61/logo_youtube_2024_q4_color-0-0-1x_U007emarketing-0-0-0-7-0-0-0-85-220.png/512x512bb.jpg' },
];

// original avatar art: a chill tabby in headphones, and a goofy googly-eyed blob
const AVATARS = {
  p1: `<svg viewBox="0 0 200 200">
    <path d="M44 104c0-46 25-70 56-70s56 24 56 70" fill="none" stroke="#15171a" stroke-width="11" stroke-linecap="round"/>
    <path d="M52 92 60 40l34 30zM148 92l-8-52-34 30z" fill="#8f959e"/>
    <path d="M62 78 66 52l18 18zM138 78l-4-26-18 18z" fill="#6c717a"/>
    <ellipse cx="100" cy="116" rx="60" ry="52" fill="#9ca2aa"/>
    <path d="M90 74v12M100 70v15M110 74v12" stroke="#6f757d" stroke-width="5" stroke-linecap="round"/>
    <path d="M68 112q12-7 24 0M108 112q12-7 24 0" fill="none" stroke="#1b1d21" stroke-width="5" stroke-linecap="round"/>
    <path d="M70 106h20M110 106h20" stroke="#7d838b" stroke-width="4" stroke-linecap="round"/>
    <path d="M95 126h10l-5 6z" fill="#f2a7b8"/>
    <path d="M90 136q5 5 10 0q5 5 10 0" fill="none" stroke="#1b1d21" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M58 128h-22M58 136l-20 6M142 128h22M142 136l20 6" stroke="#e8eaed" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <rect x="26" y="96" width="26" height="44" rx="12" fill="#1c1e22"/>
    <rect x="148" y="96" width="26" height="44" rx="12" fill="#1c1e22"/>
    <rect x="32" y="104" width="6" height="28" rx="3" fill="#d6d9df"/>
    <rect x="162" y="104" width="6" height="28" rx="3" fill="#d6d9df"/>
  </svg>`,
  p2: `<svg viewBox="0 0 200 200">
    <path d="M100 52c0-14 4-22 10-28" fill="none" stroke="#3f9a5a" stroke-width="5" stroke-linecap="round"/>
    <path d="M108 30c10-12 26-10 30-4-8 8-20 10-30 4zM104 36c-8-12-24-12-28-6 8 8 20 10 28 6z" fill="#5cc17a"/>
    <path d="M38 128c0-48 28-78 62-78s62 30 62 78c0 30-26 46-62 46s-62-16-62-46z" fill="#ff9cc4"/>
    <ellipse cx="62" cy="140" rx="13" ry="8" fill="#ff6fa3" opacity=".55"/>
    <ellipse cx="140" cy="140" rx="13" ry="8" fill="#ff6fa3" opacity=".55"/>
    <circle cx="76" cy="104" r="24" fill="#fff"/>
    <circle cx="86" cy="112" r="10" fill="#1b1d21"/>
    <circle cx="130" cy="100" r="14" fill="#fff"/>
    <circle cx="124" cy="94" r="6" fill="#1b1d21"/>
    <path d="M80 142q20 18 40 0z" fill="#7a2140"/>
    <path d="M98 148q-2 20 10 20t8-22z" fill="#ff5e8e"/>
    <path d="M107 152v10" stroke="#e0467a" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
};

const PROFILES = {
  p1: { name: 'User 1', theme: 'graphite', avatar: 'linear-gradient(150deg, #4a4e56, #1d1f23)' },
  p2: { name: 'User 2', theme: 'blush', avatar: 'linear-gradient(150deg, #ffd1e3, #ff8fbd)' },
};

// real names live on the mac, never in this public repo; the tv keeps the last ones it heard
let names = {};
try {
  names = JSON.parse(storage('hush.names') || '{}');
} catch (e) {
  names = {};
}

// extra tiles the mac offers: pages hush serves itself. the last list is kept so the row doesn't jump
let tiles = [];
try {
  tiles = JSON.parse(storage('hush.tiles') || '[]');
} catch (e) {
  tiles = [];
}

function nameOf(key) {
  return names[key] || PROFILES[key].name;
}

function paintNames() {
  document.querySelectorAll('.person[data-profile]').forEach((el) => {
    el.querySelector('.person-name').textContent = nameOf(el.dataset.profile);
  });
  if (state.profile) {
    document.getElementById('me-name').textContent = nameOf(state.profile);
    tickClock();
  }
}

// a picture dropped into the mac's avatars folder wins over the built-in art
function paintAvatar(el, key) {
  el.style.background = PROFILES[key].avatar;
  el.innerHTML = AVATARS[key];
  const img = new Image();
  img.onload = () => {
    el.innerHTML = '';
    el.appendChild(img);
  };
  img.src = `${HUSH}/avatars/${key}`;
}

const ICONS = {
  gamepad: '<svg viewBox="0 0 24 24"><path d="M6 9h4M8 7v4M15 10h.01M18 8h.01"/><path d="M7.5 4.5h9A5.5 5.5 0 0 1 22 10v4.5a3 3 0 0 1-5.3 1.9L15 14H9l-1.7 2.4A3 3 0 0 1 2 14.5V10a5.5 5.5 0 0 1 5.5-5.5z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  exit: '<svg viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4"/><path d="M5 12h10"/></svg>',
};

const state = { profile: null, mac: null, focus: null, countdown: null, rows: [], y: 0 };

// stage scaling for non-1080p previews; the tv is 1920x1080 already
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fit);
fit();

function storage(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) {
    return null;
  }
}

// MARK: focus and remote navigation

function focusables() {
  // an open sheet keeps focus inside it
  if (state.sheet) return [...state.sheet.querySelectorAll('.focusable')];
  const screen = document.querySelector('.screen:not([hidden])');
  return [...screen.querySelectorAll('.focusable')];
}

function setFocus(el) {
  if (!el) return;
  state.focus?.classList.remove('focused');
  state.focus = el;
  el.classList.add('focused');
  if (el.dataset.look) applyLook(el.dataset.look);
  follow(el);
}

// nearest element in the pressed direction, favouring ones lined up with the current focus
function move(dir) {
  if (state.focus?.classList.contains('row-card') && cardMove(dir)) return;
  const from = state.focus?.getBoundingClientRect();
  if (!from) return setFocus(focusables()[0]);
  const fx = from.left + from.width / 2;
  const fy = from.top + from.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const el of focusables()) {
    if (el === state.focus) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - fx;
    const dy = r.top + r.height / 2 - fy;
    const along = { left: -dx, right: dx, up: -dy, down: dy }[dir];
    if (along <= 1) continue;
    // left and right stay in the row
    if ((dir === 'left' || dir === 'right') && (r.bottom < from.top || r.top > from.bottom)) continue;
    const across = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    const score = along + across * 2.5;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  if (best) setFocus(best);
}

// only arrows, ok and back are handled; every other key (home above all) is left to the tv
addEventListener('keydown', (e) => {
  stopCountdown();
  const dir = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[e.keyCode];
  if (dir) {
    e.preventDefault();
    move(dir);
  } else if (e.keyCode === 13) {
    e.preventDefault();
    state.focus?.click();
  } else if (e.keyCode === 10009 || e.keyCode === 27) {
    // tv back button: home goes up to who's watching; there, twice in a row leaves hush home
    e.preventDefault();
    if (state.sheet) closeLooks(false);
    else if (!document.getElementById('home').hidden && state.focus?.closest('.rows')) setFocus(document.querySelector('.app'));
    else if (!document.getElementById('home').hidden) showWho();
    else askExit();
  }
});

addEventListener('mousemove', (e) => {
  const el = e.target.closest?.('.focusable');
  if (el) setFocus(el);
});

// MARK: who's watching

function showWho() {
  if (state.sheet) closeLooks(false);
  document.getElementById('home').hidden = true;
  document.getElementById('who').hidden = false;
  const last = storage('hush.profile') || 'p1';
  applyLook(lookOf(last));
  setFocus(document.querySelector(`.person[data-profile="${last}"]`));
  startCountdown(last);
}

function startCountdown(key) {
  let left = 4;
  const hint = document.getElementById('who-hint');
  const tick = () => {
    hint.textContent = `Continuing as ${nameOf(key)} in ${left}`;
    if (left-- === 0) {
      stopCountdown();
      choose(key);
    }
  };
  tick();
  state.countdown = setInterval(tick, 1000);
}

function stopCountdown() {
  if (!state.countdown) return;
  clearInterval(state.countdown);
  state.countdown = null;
  document.getElementById('who-hint').textContent = '';
}

function choose(key) {
  const profile = PROFILES[key];
  state.profile = key;
  storage('hush.profile', key);
  document.body.dataset.theme = profile.theme;
  applyLook(lookOf(key));
  document.getElementById('me-name').textContent = nameOf(key);
  paintAvatar(document.getElementById('me-avatar'), key);
  document.getElementById('who').hidden = true;
  document.getElementById('home').hidden = false;
  try {
    state.rows = JSON.parse(storage(`hush.rows.${key}`) || '[]');
  } catch (e) {
    state.rows = [];
  }
  renderHome();
  setFocus(document.querySelector('.app'));
  loadRows();
}

document.querySelectorAll('.person[data-profile]').forEach((el) => {
  paintAvatar(el.querySelector('.avatar'), el.dataset.profile);
  el.addEventListener('click', () => {
    stopCountdown();
    choose(el.dataset.profile);
  });
});
document.getElementById('me').addEventListener('click', showWho);
document.getElementById('look').addEventListener('click', openLooks);

// MARK: looks: five, each a palette, a type pairing, a card shape and a focus. classic is the look hush
// home always had. one per person, kept on the tv; the pages hush serves get it with ?look=

const LOOKS = [
  { id: 'classic', name: 'Classic', note: 'Today’s look', swatch: ['#1c2027', '#3a3f48', '#f2f3f5', '#d6d9df'] },
  { id: 'glass', name: 'Glass', note: 'Frosted, soft light', swatch: ['#1a2638', '#2b3a50', '#f4f7fb', '#ffffff'] },
  { id: 'cinema', name: 'Cinema', note: 'Serif, gold', swatch: ['#17130e', '#2b241b', '#f2ead9', '#e2a64e'] },
  { id: 'studio', name: 'Studio', note: 'Flat, square, orange', swatch: ['#0e0f11', '#2a2b2f', '#f5f5f1', '#ff5b29'] },
  { id: 'dusk', name: 'Dusk', note: 'Forest, cream, peach', swatch: ['#183229', '#20392f', '#f3eee2', '#f1b48b'] },
];

function lookOf(key) {
  const saved = storage(`hush.look.${key}`);
  return LOOKS.some((l) => l.id === saved) ? saved : 'classic';
}

// fonts come from the mac the first time a look needs them; the system font until then
let fontsAdded = false;
function applyLook(id) {
  document.body.dataset.look = id;
  if (id === 'classic' || fontsAdded) return;
  fontsAdded = true;
  const style = document.createElement('style');
  style.textContent = [['Fraunces', 'fraunces', '300 700'], ['Space Grotesk', 'space-grotesk', '400 700'], ['Manrope', 'manrope', '400 800']]
    .map(([family, file, weight]) => `@font-face{font-family:"${family}";src:url("${HUSH}/common/font-${file}.woff2") format("woff2");font-weight:${weight};font-display:swap}`)
    .join('');
  document.head.appendChild(style);
}

// the sheet: moving over a look shows it at once, ok keeps it, back puts the old one back
function openLooks() {
  if (state.sheet) return;
  const before = lookOf(state.profile);
  const scrim = document.createElement('div');
  scrim.className = 'sheet-scrim';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = '<div class="sheet-title">Look</div>';
  for (const look of LOOKS) {
    const el = document.createElement('button');
    el.className = `look-option focusable${look.id === before ? ' chosen' : ''}`;
    el.dataset.look = look.id;
    el.innerHTML = `<span class="look-swatch">${look.swatch.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span class="look-name"></span><span class="look-note"></span>`;
    el.querySelector('.look-name').textContent = look.name;
    el.querySelector('.look-note').textContent = look.note;
    el.addEventListener('click', () => {
      storage(`hush.look.${state.profile}`, look.id);
      report(`look ${state.profile} ${look.id}`);
      closeLooks(true);
      toast(`Look: ${look.name}`);
    });
    sheet.appendChild(el);
  }
  scrim.appendChild(sheet);
  document.getElementById('stage').appendChild(scrim);
  state.sheet = sheet;
  state.sheetBefore = before;
  setFocus(sheet.querySelector('.chosen') || sheet.querySelector('.look-option'));
}

function closeLooks(keep) {
  if (!state.sheet) return;
  if (!keep) applyLook(state.sheetBefore);
  state.sheet.parentElement.remove();
  state.sheet = null;
  setFocus(document.getElementById('look'));
}

// the ps5 sits next to the people, so the tv goes to it in one press without picking a profile
(function addWhoPS5() {
  const el = document.createElement('button');
  el.className = 'person who-ps5 focusable';
  el.id = 'who-ps5';
  el.innerHTML = `
    <span class="avatar lift ps5-icon">${ICONS.gamepad}<span class="ps5-word">PS5</span></span>
    <span class="person-name">PlayStation</span>
    <span class="who-ps5-state" id="who-ps5-state"></span>`;
  el.addEventListener('click', () => {
    stopCountdown();
    pressed(el);
    playPS5();
  });
  document.querySelector('.who-row').appendChild(el);
})();

// MARK: home

function renderHome() {
  const apps = document.getElementById('apps');
  apps.innerHTML = '';

  // ps5 leads the row: it's the most used thing on this tv
  const ps5 = document.createElement('button');
  ps5.className = 'app focusable';
  ps5.id = 'ps5';
  ps5.innerHTML = `
    <span class="app-icon lift ps5-icon">${ICONS.gamepad}<span class="ps5-word">PS5</span></span>
    <span class="app-name">PlayStation<span class="badge" id="ps5-badge"></span></span>`;
  ps5.addEventListener('click', () => {
    pressed(ps5);
    playPS5();
  });
  apps.appendChild(ps5);

  for (const app of APPS) {
    const el = document.createElement('button');
    el.className = 'app focusable';
    el.innerHTML = `
      <span class="app-icon lift"><span class="fallback">${app.name}</span><img alt=""></span>
      <span class="app-name">${app.name}${app.badge ? `<span class="badge">${app.badge}</span>` : ''}</span>`;
    const img = el.querySelector('img');
    img.onload = () => el.querySelector('.fallback').remove();
    img.onerror = () => img.remove();
    img.src = app.icon;
    el.addEventListener('click', () => {
      pressed(el);
      launch(app);
    });
    apps.appendChild(el);
  }
  for (const tile of tiles) apps.appendChild(tileButton(tile));

  const exit = document.createElement('button');
  exit.className = 'app app-exit focusable';
  exit.id = 'exit';
  exit.innerHTML = `<span class="app-icon lift exit-icon">${ICONS.exit}</span><span class="app-name">Exit</span>`;
  exit.addEventListener('click', () => {
    pressed(exit);
    exitHome('tile');
  });
  apps.appendChild(exit);

  // a sixth tile no longer fits at full size, a seventh needs smaller still, an eighth smaller again
  apps.classList.toggle('dense', apps.children.length > 5);
  apps.classList.toggle('denser', apps.children.length > 6);
  apps.classList.toggle('densest', apps.children.length > 7);
  renderCards();
  renderRows();
  tickClock();
}

function tileButton(tile) {
  const el = document.createElement('button');
  el.className = 'app focusable';
  el.dataset.tile = tile.key;
  el.innerHTML = '<span class="app-icon lift"><span class="fallback"></span><img alt=""></span><span class="app-name"></span>';
  el.querySelector('.fallback').textContent = tile.name;
  el.querySelector('.app-name').textContent = tile.name;
  const img = el.querySelector('img');
  img.onload = () => el.querySelector('.fallback')?.remove();
  img.onerror = () => img.remove();
  img.src = HUSH + tile.icon;
  el.addEventListener('click', () => {
    pressed(el);
    openTile(tile);
  });
  return el;
}

// the page lives on the mac; it comes back here through `back`, which skips who's watching
function openTile(tile) {
  if (!state.mac) return toast(`The Mac is offline, so ${tile.name} can’t open`);
  const back = `${location.href.split('#')[0]}#return=${state.profile}&tile=${encodeURIComponent(tile.key)}`;
  const query = new URLSearchParams({ profile: state.profile, theme: PROFILES[state.profile].theme, look: lookOf(state.profile), back });
  report(`tile ${tile.key}`);
  location.href = `${HUSH}${tile.path}?${query}`;
}

async function loadTiles() {
  try {
    const res = await fetch(`${HUSH}/api/tiles`, { cache: 'no-store' });
    // an older hush has no tiles: drop the kept ones
    if (!res.ok && res.status !== 404) return;
    const list = res.ok ? await res.json() : [];
    if (!Array.isArray(list) || JSON.stringify(list) === JSON.stringify(tiles)) return;
    tiles = list;
    storage('hush.tiles', JSON.stringify(list));
    if (document.getElementById('home').hidden) return;
    const apps = document.getElementById('apps');
    const at = [...apps.children].indexOf(state.focus);
    renderHome();
    if (at >= 0) setFocus(apps.children[Math.min(at, apps.children.length - 1)]);
  } catch (e) {}
}

// back from a page the mac serves: straight home as the same person, on the tile that opened it
function returning() {
  const match = /^#return=(p[12])(?:&tile=([\w-]+))?(?:&row=([\w-]+)&key=([\w:%-]+))?/.exec(location.hash);
  if (!match) return false;
  history.replaceState(null, '', location.pathname + location.search);
  choose(match[1]);
  const tile = match[2] && document.querySelector(`[data-tile="${match[2]}"]`);
  if (tile) setFocus(tile);
  if (match[3]) {
    state.returnTo = { row: match[3], key: decodeURIComponent(match[4]) };
    focusCard(state.returnTo);
  }
  return true;
}

// MARK: rows: continue watching, lists, recently viewed. the mac builds them (GET /api/rows) as plain cards,
// so this repo knows nothing of what's behind them; a card opens a page hush serves, like a tile

async function loadRows() {
  const profile = state.profile;
  try {
    const res = await fetch(`${HUSH}/api/rows?profile=${profile}`, { cache: 'no-store' });
    // an older hush has no rows
    const rows = res.ok ? await res.json() : res.status === 404 ? [] : null;
    if (!Array.isArray(rows) || profile !== state.profile) return;
    storage(`hush.rows.${profile}`, JSON.stringify(rows));
    if (JSON.stringify(rows) === JSON.stringify(state.rows)) return;
    const at = state.focus?.closest('.rows') ? { row: state.focus.closest('.shelf').dataset.row, key: state.focus.dataset.key } : null;
    state.rows = rows;
    renderRows();
    if (at) focusCard(at, true);
    else if (state.returnTo) focusCard(state.returnTo);
  } catch (e) {}
}

function renderRows() {
  const box = document.getElementById('rows');
  if (!box) return;
  box.innerHTML = '';
  document.getElementById('home').classList.toggle('has-rows', state.rows.length > 0);
  for (const row of state.rows) {
    if (!Array.isArray(row.items) || !row.items.length) continue;
    const shelf = document.createElement('section');
    shelf.className = 'shelf';
    shelf.dataset.row = row.id;
    const title = document.createElement('h3');
    title.textContent = row.title;
    shelf.appendChild(title);
    const view = document.createElement('div');
    view.className = 'shelf-view';
    const track = document.createElement('div');
    track.className = 'shelf-track';
    track.dataset.x = '0';
    for (const item of row.items) track.appendChild(rowCard(row, item));
    view.appendChild(track);
    shelf.appendChild(view);
    box.appendChild(shelf);
  }
  renderCards();
  lazyPosters();
}

function rowCard(row, item) {
  const el = document.createElement('button');
  el.className = 'row-card focusable';
  el.dataset.key = item.key;
  el.innerHTML = '<span class="poster lift"><span class="initial"></span></span><span class="card-name"></span><span class="card-sub"></span>';
  const art = el.querySelector('.poster');
  el.querySelector('.initial').textContent = (item.title || '?').trim().charAt(0);
  // posters load as their row comes near; the first rows at once
  if (item.image) art.dataset.image = item.image;
  el.querySelector('.card-name').textContent = item.title;
  el.querySelector('.card-sub').textContent = item.subtitle || '';
  if (item.watched) {
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    art.appendChild(tick);
  } else if (item.progress > 0) {
    const bar = document.createElement('span');
    bar.className = 'bar';
    const fill = document.createElement('i');
    fill.style.width = `${Math.max(4, Math.round(Math.min(1, item.progress) * 100))}%`;
    bar.appendChild(fill);
    art.appendChild(bar);
  }
  el.addEventListener('click', () => {
    pressed(el);
    openCard(row, item);
  });
  return el;
}

// posters of the rows on screen and the next one load; the rest wait
function lazyPosters() {
  const shelves = [...document.querySelectorAll('#rows .shelf')];
  const focusRow = shelves.indexOf(state.focus?.closest('.shelf'));
  shelves.forEach((shelf, i) => {
    if (i > Math.max(1, focusRow + 2)) return;
    for (const art of shelf.querySelectorAll('.poster[data-image]')) {
      const url = art.dataset.image;
      delete art.dataset.image;
      const img = new Image();
      img.onload = () => {
        art.style.backgroundImage = `url("${url.replace(/"/g, '%22')}")`;
        art.classList.add('loaded');
      };
      img.src = url;
    }
  });
}

function focusCard(at, quiet) {
  const shelf = document.querySelector(`#rows .shelf[data-row="${at.row}"]`);
  if (!shelf) return;
  const card = [...shelf.querySelectorAll('.row-card')].find((c) => c.dataset.key === at.key) || (quiet ? shelf.querySelector('.row-card') : null);
  if (card) setFocus(card);
}

function openCard(row, item) {
  if (!state.mac) return toast(`The Mac is offline, so ${item.title} can’t open`);
  if (typeof item.path !== 'string' || !item.path.startsWith('/')) return;
  const back = `${location.href.split('#')[0]}#return=${state.profile}&row=${encodeURIComponent(row.id)}&key=${encodeURIComponent(item.key)}`;
  const query = new URLSearchParams({ profile: state.profile, theme: PROFILES[state.profile].theme, look: lookOf(state.profile), back });
  report(`card ${row.id} ${item.key}`);
  location.href = `${HUSH}${item.path}${item.path.includes('?') ? '&' : '?'}${query}`;
}

// along a row one card at a time; up and down to the card nearest on screen in the next row
function cardMove(dir) {
  const card = state.focus;
  const shelf = card.closest('.shelf');
  const cards = [...shelf.querySelectorAll('.row-card')];
  const i = cards.indexOf(card);
  if (dir === 'left') {
    if (i > 0) setFocus(cards[i - 1]);
    return true;
  }
  if (dir === 'right') {
    if (i < cards.length - 1) setFocus(cards[i + 1]);
    return true;
  }
  const shelves = [...document.querySelectorAll('#rows .shelf')];
  const j = shelves.indexOf(shelf);
  const target = shelves[dir === 'up' ? j - 1 : j + 1];
  // above the first row: the app row, found the usual way
  if (!target) return dir === 'down';
  const x = screenX(card);
  let best = null;
  let bestGap = Infinity;
  for (const other of target.querySelectorAll('.row-card')) {
    const gap = Math.abs(screenX(other) - x);
    if (gap < bestGap) {
      bestGap = gap;
      best = other;
    }
  }
  if (best) setFocus(best);
  return true;
}

// where a card sits on screen, from layout and its row's offset (never mid-animation rectangles)
function screenX(card) {
  const track = card.parentElement;
  return card.offsetLeft - Number(track.dataset.x || 0);
}

// keeps the focused card on screen: its row slides sideways, the home slides up to the row
const VIEW = 1680;
function follow(el) {
  const track = document.getElementById('track');
  if (!track) return;
  const shelf = el.closest('#rows .shelf');
  if (!shelf) {
    state.y = 0;
    track.style.transform = '';
    return;
  }
  const row = el.parentElement;
  let x = Number(row.dataset.x || 0);
  const left = el.offsetLeft;
  const right = left + el.offsetWidth;
  if (left - x < 0) x = left;
  else if (right - x > VIEW) x = right - VIEW;
  // the last cards never leave a gap at the end
  x = Math.max(0, Math.min(x, Math.max(0, row.scrollWidth - VIEW)));
  row.dataset.x = String(x);
  row.style.transform = x ? `translateX(${-x}px)` : '';
  // the focused row sits under the top margin, the first one shows the apps above it
  const shelves = [...document.querySelectorAll('#rows .shelf')];
  const first = shelves.indexOf(shelf) === 0;
  const top = offsetIn(shelf, track);
  // the first row keeps the apps above it when it fits whole inside the 5% margins, sliding up at most by the
  // top margin; when it doesn't, it goes to the top like the others, never a half-cut clock
  const need = top + shelf.offsetHeight + 54 - 1080;
  const y = first && need <= 54 ? Math.max(0, need) : Math.max(0, top - 96);
  state.y = Math.min(y, Math.max(0, track.scrollHeight - 1080 + 72));
  track.style.transform = state.y ? `translateY(${-state.y}px)` : '';
  lazyPosters();
}

function offsetIn(el, ancestor) {
  let top = 0;
  for (let n = el; n && n !== ancestor; n = n.offsetParent) top += n.offsetTop;
  return top;
}

function ps5Word(mac) {
  return mac ? { on: 'on', rest: 'asleep', off: 'off' }[mac.ps5] || '' : 'mac offline';
}

function paintWhoPS5() {
  const tile = document.getElementById('who-ps5');
  if (!tile) return;
  document.getElementById('who-ps5-state').textContent = ps5Word(state.mac);
  tile.classList.toggle('unavailable', !state.mac);
}

function renderCards() {
  const mac = state.mac;
  const badge = document.getElementById('ps5-badge');
  if (badge) {
    // switching the tv needs the mac; without it the tile can't do anything
    badge.textContent = ps5Word(mac);
    document.getElementById('ps5').classList.toggle('unavailable', !mac);
  }

  const cards = document.getElementById('cards');
  const focusedKey = state.focus?.dataset.card;
  cards.innerHTML = '';
  const line = document.getElementById('status-line');
  if (line) line.textContent = '';
  if (!mac) return;

  const blocking = mac.protection ? `${mac.blocked.toLocaleString()} ads blocked today` : 'Ad blocking is off';
  // with rows below the apps, the ad count is a quiet line up top instead of a card
  if (state.rows.length && line) {
    line.textContent = blocking;
    return;
  }
  addCard(cards, 'blocking', ICONS.shield, 'Hush', blocking, mac.protection, null);

  if (focusedKey) setFocus(cards.querySelector(`[data-card="${focusedKey}"]`));
}

function addCard(parent, key, icon, title, status, on, action) {
  const el = document.createElement('button');
  el.className = `card focusable${on ? ' on' : ''}`;
  el.dataset.card = key;
  el.innerHTML = `<span class="card-icon">${icon}</span><span><div class="card-title">${title}</div><div class="card-status">${status}</div></span>`;
  if (action) el.addEventListener('click', action);
  parent.appendChild(el);
}

function tickClock() {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  h = h % 12 || 12;
  document.getElementById('clock').textContent = `${h}:${m}`;
  document.getElementById('date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const name = state.profile ? nameOf(state.profile) : '';
  document.getElementById('greeting').textContent = `Good ${part}${name ? `, ${name}` : ''}`;
}
setInterval(tickClock, 10000);

// MARK: launching

function pressed(el) {
  el.classList.add('pressed');
  setTimeout(() => el.classList.remove('pressed'), 140);
}


let toastTimer = null;
function toast(text) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.getElementById('stage').appendChild(el);
  }
  el.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2200);
}

// errors from the tv's browser are invisible otherwise; ship them to the mac's log
function report(message) {
  try {
    new Image().src = `${HUSH}/api/log/${encodeURIComponent(message)}`;
  } catch (e) {}
}

function launch(app) {
  toast(`Opening ${app.name}`);
  if (app.module) {
    launchModule(app.module).then((ok) => {
      report(`module ${app.module} via tizenbrew: ${ok}`);
      if (!ok) launchTizenBrewModule('npm', '@foxreis/tizentube');
    });
    return;
  }
  // 1: the tv's own app api, when the runtime hands it to module pages
  if (window.tizen && tizen.application) {
    try {
      tizen.application.launch(
        app.appId,
        () => report(`tizen launch ok ${app.key}`),
        (e) => {
          report(`tizen launch failed ${app.key}: ${e.name} ${e.message}`);
          launchElsewhere(app);
        },
      );
      return;
    } catch (e) {
      report(`tizen launch threw ${app.key}: ${e.message}`);
    }
  }
  launchElsewhere(app);
}

// 2: the mac relays to the tv's rest api (known to work); 3: hit that api directly
function launchElsewhere(app) {
  if (state.mac) {
    post(`/api/launch/${app.appId}`);
    return;
  }
  fetch(`http://${TV}:8001/api/v2/applications/${app.appId}`, { method: 'POST', mode: 'no-cors' })
    .then(() => report(`direct rest sent ${app.key}`))
    .catch((e) => report(`direct rest failed ${app.key}: ${e.message}`));
}

function playPS5() {
  if (!state.mac) return toast('The Mac is offline, so Hush can’t switch inputs');
  // hush can't wake the ps5 (that needs remote play pairing); its controller does
  toast(state.mac.ps5 === 'on' ? 'Switching to PS5' : 'Switching to PS5 · press PS on the controller to wake it');
  report(`ps5 tile: ps5=${state.mac.ps5}`);
  post('/api/ps5');
}

// inside tizenbrew: ask its service for the module list, launch the match, then navigate, the same way tizenbrew's own ui does
function launchModule(match) {
  return new Promise((resolve) => {
    if (!IN_TIZENBREW) return resolve(false);
    let ws;
    try {
      ws = new WebSocket('ws://localhost:8081');
    } catch (e) {
      return resolve(false);
    }
    const timer = setTimeout(() => {
      ws.close();
      resolve(false);
    }, 3000);
    ws.onopen = () => ws.send(JSON.stringify({ type: 4, payload: true }));
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type !== 4 || !Array.isArray(msg.payload)) return;
      clearTimeout(timer);
      const mdl = msg.payload.find((m) => (m.fullName || m.name || '').toLowerCase().includes(match));
      if (!mdl) {
        ws.close();
        return resolve(false);
      }
      ws.send(JSON.stringify({ type: 5, payload: mdl }));
      resolve(true);
      setTimeout(() => {
        location.href = mdl.appPath;
      }, 150);
    };
    ws.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
  });
}

// outside tizenbrew: relaunch tizenbrew with the module as app-control data
function launchTizenBrewModule(type, name) {
  fetch(`http://${TV}:8001/api/v2/applications/xvvl3S1bvH.TizenBrewStandalone`, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ moduleName: name, moduleType: type }),
  }).catch(() => {});
}

// MARK: leaving

// tizenbrew hands module pages no tizen api (the tv logs tizen=false), and going back to
// tizenbrew's own page makes it relaunch, which autolaunch sends straight back here.
// so: the tv's app api when there is one, else the mac presses home, else close the window
let exitArmed = null;
let left = false;

function askExit() {
  if (exitArmed) return exitHome('back');
  toast('Press Back again to exit');
  // armed as long as the toast shows
  exitArmed = setTimeout(() => {
    exitArmed = null;
  }, 2200);
}

function exitHome(how) {
  clearTimeout(exitArmed);
  exitArmed = null;
  left = true;
  report(`exit ${how}: tizen=${!!(window.tizen && tizen.application)} mac=${!!state.mac}`);
  try {
    if (window.tizen && tizen.application) {
      tizen.application.getCurrentApplication().exit();
      return;
    }
  } catch (e) {
    report(`exit: tizen threw ${e.message}`);
  }
  toast('Leaving Hush Home');
  // keepalive: the request still goes out if the window closes under it
  if (state.mac) fetch(`${HUSH}/api/key/KEY_HOME`, { method: 'POST', keepalive: true }).catch(() => {});
  // the tv may freeze a hidden app's timers and run them when it comes back; a late timer must not close it then
  const at = Date.now();
  const stillHere = (ms) => left && !document.hidden && Date.now() - at < ms;
  setTimeout(() => {
    if (!stillHere(1500)) return;
    try {
      window.close();
    } catch (e) {}
  }, 300);
  setTimeout(() => {
    if (!stillHere(5000)) return;
    report('exit: still on screen');
    toast('Press Home on the remote to leave');
  }, 3000);
}

// back on screen after leaving (tizenbrew stayed in the background): start over at who's watching
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !left) return;
  left = false;
  showWho();
});

// MARK: the mac (optional: ps5, ad stats)

function post(path) {
  fetch(HUSH + path, { method: 'POST' }).catch(() => {});
}

async function pollMac() {
  try {
    const res = await fetch(`${HUSH}/api/state`, { cache: 'no-store' });
    state.mac = await res.json();
  } catch (e) {
    state.mac = null;
  }
  paintWhoPS5();
  if (!document.getElementById('home').hidden) renderCards();
}

async function loadNames() {
  try {
    const res = await fetch(`${HUSH}/api/profiles`, { cache: 'no-store' });
    names = await res.json();
    storage('hush.names', JSON.stringify(names));
    paintNames();
  } catch (e) {}
}

paintNames();
if (!returning()) showWho();
report(`boot origin=${location.origin} tizen=${!!window.tizen} appApi=${!!(window.tizen && tizen.application)} ua=${navigator.userAgent}`);
loadNames();
loadTiles();
pollMac();
setInterval(pollMac, 15000);

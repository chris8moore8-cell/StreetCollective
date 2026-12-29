// Edit here: the app's public link. While it's empty, pickup dates point to the group chat. With a link, they show "Get the app".
const APP_LINK = '';
const PLACE = { address: '1008 Santa Clara Pl, San Diego, CA', lat: 32.7834, lng: -117.2494 };
const HOURS = '6–8 PM';
const CUP = '2027-01-23';
const CANCELLED = ['2026-12-28']; // pickup dates that are off
const CHAT = 'https://chat.whatsapp.com/LVSFByOz0g89z1WuOPnOmS';
const LINKS = {
  team: { url: 'https://docs.google.com/forms/d/e/1FAIpQLScPuf_ZiHpfDLBCTBQMV2VdBGkB3d81vm-YNq6p_iNGaqyDYA/viewform', words: 'Get a team together for Collective Cup I, Saturday, January 23. Register here:' },
  guest: { url: 'https://partiful.com/e/daOxRw2JhMr1AyuoXMEb?c=-U3O7a3f', words: 'Come hang at Collective Cup I, Saturday, January 23. It’s free. RSVP here:' },
};
/* Streetwear: add fits here. { img: 'img/fits/f1.jpg', name: 'Fit 01', items: [{ brand: 'Brand', item: 'Piece', url: 'https://' }] } */
const FITS = [];

const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* Pages */
const PAGES = ['home', 'pickup', 'cup', 'collective', 'streetwear'];
const NAMES = { pickup: 'Pickup', cup: 'Collective Cup I', collective: 'Gallery', streetwear: 'Streetwear' };
const wanted = () => { const page = location.hash.slice(1).replace(/^shop$/, 'streetwear'); return PAGES.includes(page) ? page : 'home'; };
let page;
const endOpening = () => { root.classList.remove('opening'); $$('.bit').forEach((b) => b.remove()); };
// The phone menu: three lines in the top bar open it over the page.
const burger = $('.burger');
const setMenu = (open) => {
  root.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  $$('main, .foot').forEach((el) => { el.inert = open; });
};
const menuOpen = () => root.classList.contains('menu-open');
burger.addEventListener('click', () => setMenu(!menuOpen()));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));
$$('.menu a, .mono').forEach((a) => a.addEventListener('click', () => { if (a.hash === `#${page}`) setMenu(false); }));
const show = () => {
  page = wanted();
  root.dataset.page = page;
  if (page !== 'home') endOpening();
  document.title = NAMES[page] ? `${NAMES[page]} | The Street Collective` : 'The Street Collective';
  $('.menu').style.setProperty('--at', PAGES.indexOf(page));
  $$('.menu a').forEach((a) => { const on = a.hash === `#${page}`; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0);
  if (page === 'cup') { cup.scrollTop = 0; cup.focus({ preventScroll: true }); follow(); }
  if (page === 'collective') layAlbum();
  if (page === 'pickup') loadMap();
};
addEventListener('hashchange', () => {
  // From the open menu, the new page is already there when the menu fades away.
  if (menuOpen()) { if (wanted() !== page) show(); setMenu(false); return; }
  if (wanted() === page) { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; }
  $$('dialog[open]').forEach((d) => d.close());
  if (calm || !document.startViewTransition) { show(); return; }
  root.style.setProperty('--way', PAGES.indexOf(wanted()) > PAGES.indexOf(page) ? 1 : -1);
  document.startViewTransition(show);
});

/* Windows */
const box = $('#window');
const openWindow = (html) => { $('.in', box).innerHTML = html; box.showModal(); };
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-shut]')) d.close(); }));
const rows = (list) => `<dl>${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const done = '<button class="btn ghost" data-shut>Close</button>';
const WINDOWS = {
  rules: () => `<h3>Rules</h3>${rows([['Cost', 'Free'], ['Format', '5v5 king of the court'], ['Games', '4 min or first to 3'], ['Ties', 'Newest team on']])}<ul><li>Signups open a week before each session.</li><li>A spot on the roster guarantees you a bib. There are only enough bibs for the roster each session.</li><li>Showing up without signing up doesn’t guarantee you’ll play.</li><li>Can’t make it? Drop out so someone else gets your spot.</li></ul>${done}`,
  cup: () => `<h3>Collective Cup I</h3>${rows([['Date', 'Saturday, January 23'], ['Teams', 'Nine, five a side'], ['Price', '$20 a person, $100 a team'], ['Guests', 'Free, RSVP on Partiful'], ['Music', 'Local DJs on the court'], ['Drinks', 'Alcohol provided until it’s gone. BYOB is encouraged.']])}<p>Not for profit. Every dollar goes to the kits and the day. It’s a public court, so everything is at your own risk.</p>${done}`,
};

/* Pickup */
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE.address)}`;
$$('[data-directions]').forEach((a) => { a.href = directions; });
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const say = (d, how) => d.toLocaleDateString('en-US', how);
const now = new Date();
const sessions = [];
for (let n = 0; n < 21 && sessions.length < 3; n += 1) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const over = n === 0 && now.getHours() >= 20;
  if ([1, 3].includes(day.getDay()) && !over && !CANCELLED.includes(key(day))) sessions.push(day);
}
$('#next').textContent = `Next session: ${say(sessions[0], { weekday: 'short', month: 'short', day: 'numeric' })}, ${HOURS}`;
$('#dates').innerHTML = sessions.map((d, i) => `<li><button class="date" data-date="${i}"><img src="img/t/${['n1', 'a3', 'p10'][i]}.jpg" alt=""><span><small>${say(d, { weekday: 'long' })} &middot; ${HOURS}</small><b>${say(d, { month: 'short', day: 'numeric' })}</b></span><span class="go">Join</span></button></li>`).join('');
const openDate = (d) => openWindow(`<h3>${say(d, { weekday: 'long', month: 'short', day: 'numeric' })}</h3>${APP_LINK
  ? `<p>${HOURS}, free. Get a spot on the roster in the app.</p><a class="btn" href="${APP_LINK}" target="_blank" rel="noopener">Get the app</a><a class="btn ghost" href="${CHAT}" target="_blank" rel="noopener">Join the group chat</a>`
  : `<p>${HOURS}, free. Rosters are in our iPhone app, out soon. Until then, join the group chat to play.</p><a class="btn" href="${CHAT}" target="_blank" rel="noopener">Join the group chat</a>${done}`}`);

let mapAsked = false;
function loadMap() {
  if (mapAsked) return;
  mapAsked = true;
  const code = document.createElement('script');
  code.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
  code.onload = () => {
    const el = $('#map');
    const map = L.map(el, { center: [PLACE.lat, PLACE.lng], zoom: 16, scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomControl: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '&copy; OpenStreetMap contributors' }).addTo(map).once('tileload', () => el.classList.add('on'));
    L.marker([PLACE.lat, PLACE.lng], { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
    map.on('click', () => window.open(directions, '_blank', 'noopener'));
    setTimeout(() => map.invalidateSize(), 500);
  };
  document.head.appendChild(code);
}

/* The Cup */
const cup = $('#cup-pages');
const days = Math.ceil((new Date(`${CUP}T00:00`) - now) / 864e5);
$('#days').textContent = days > 1 ? ` · ${days} days to go` : days === 1 ? ' · tomorrow' : '';
$('#run').innerHTML = ['Local DJs', 'Drinks', 'Coffee', 'Vendors', 'Street soccer'].map((w) => `${w} &nbsp;/&nbsp; `).join('').repeat(8);
const byScroll = matchMedia('(max-width: 899px) and (min-height: 521px)'); // on a phone, scrolling plays the format's steps
const follow = () => { const middle = cup.scrollTop + cup.clientHeight / 2; $$('.page', cup).forEach((p) => p.classList.toggle('here', p.offsetTop <= middle && p.offsetTop + p.offsetHeight > middle)); if (byScroll.matches && page === 'cup') { const n = Math.max(0, Math.min(3, Math.round((cup.scrollTop - $('#format').offsetTop) / cup.clientHeight))); if (n !== Number(stage.dataset.step)) step(n); } };
cup.addEventListener('scroll', follow, { passive: true });
const go = (el) => el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

// The format, one tap at a time (on a phone, one scroll at a time): nine teams in three groups, then the six that go through in the knockout.
const GROUPS = [[62, 150], [180, 150], [298, 150]];
const KNOCKOUT = [[[150, 170], [45, 262]], [[210, 170], [105, 262]], [[255, 262], [315, 262]]];
const teams = GROUPS.flatMap(([x, y], g) => [[0, -26], [-24, 17], [24, 17]].map(([dx, dy], i) => ({ groups: [x + dx, y + dy], knockout: KNOCKOUT[g][i] || [x + dx, y + dy + 30], through: i < 2 })));
const at = ([x, y]) => `translate(${x}px, ${y}px)`;
const STEPS = [
  ['Nine teams', 'Three groups of three, king of the court. Games are 4 minutes or first to 3, for 40 minutes.'],
  ['Earn it', 'Level on points? Goal difference, then head to head.'],
  ['Six go on', 'The top two from every group go through.'],
  ['Knockout', 'Head to head. The top two seeds skip the first round.'],
];
const stage = $('#stage');
stage.innerHTML = `<svg class="court" viewBox="0 0 360 300" aria-hidden="true">
  <g class="lines"><path d="M-900 14H1260M-900 286H1260M180 14V98M180 202V286"/><circle cx="180" cy="150" r="52"/></g>
  ${GROUPS.map(([x, y]) => `<circle class="ring" cx="${x}" cy="${y}" r="52"/>`).join('')}
  ${['M45 262V216H105V262M75 216V170M75 170V122H150V170M112 122V82', 'M315 262V216H255V262M285 216V170M285 170V122H210V170M248 122V82', 'M112 82V44H248V82M180 44V30'].map((d) => `<path class="bracket" pathLength="1" d="${d}"/>`).join('')}
  ${[[75, 170], [285, 170], [112, 82], [248, 82]].map(([x, y]) => `<circle class="spot" cx="${x}" cy="${y}" r="10"/>`).join('')}<circle class="spot last" cx="180" cy="30" r="14"/>
  ${teams.map((t) => `<circle class="team ${t.through ? 'through' : 'out'}" r="12" style="transform:${at(t.groups)}"/>`).join('')}
  ${[[62, 3, 'win'], [180, 1, 'tie'], [298, 0, 'loss']].map(([x, n, r]) => `<text class="points" x="${x}" y="160">${n}<tspan x="${x}" dy="27">${r}</tspan></text>`).join('')}</svg>
  ${STEPS.map(([t, p]) => `<div class="says"><h2>${t}</h2><p>${p}</p></div>`).join('')}
  <button class="onward float" aria-label="Next"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h14M11 4l6 6-6 6"/></svg></button><div class="ticks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
const step = (n) => {
  stage.dataset.step = n;
  $$('.says', stage).forEach((el, i) => el.classList.toggle('on', i === n));
  $$('.ticks i', stage).forEach((el, i) => el.classList.toggle('on', i <= n));
  $$('.team', stage).forEach((el, i) => { el.style.transform = at(n === 3 ? teams[i].knockout : teams[i].groups); });
};
step(0);
stage.addEventListener('click', (e) => {
  if (byScroll.matches) return;
  const next = Number(stage.dataset.step) + (!e.target.closest('.onward') && e.clientX < innerWidth / 3 ? -1 : 1);
  if (next >= STEPS.length) go(stage.parentElement.nextElementSibling); else if (next >= 0) step(next);
});
$$('.invite').forEach((b) => { b.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 13.5V2M7 5.5 11 1.8l4 3.7M7 9H4.5v11h13V9H15"/></svg>'; });
const invite = async ({ words, url }) => {
  const message = `${words} ${url}`;
  if (navigator.share) { navigator.share({ text: message }).catch(() => {}); return; }
  try { await navigator.clipboard.writeText(message); openWindow(`<h3>Invite copied</h3><p>Paste it to your friends.</p>${done}`); } catch { openWindow(`<h3>Invite</h3><p style="overflow-wrap:anywhere">${message}</p>${done}`); }
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-window], [data-date], [data-to], [data-invite]');
  if (!el) return;
  const { window: name, date, to, invite: kind } = el.dataset;
  if (name) openWindow(WINDOWS[name]()); else if (date) openDate(sessions[date]); else if (to) go($(`#${to}`)); else invite(LINKS[kind]);
});

/* Gallery: [photo, height for a width of 1, what it shows] */
const PHOTOS = [
  ['a5', 1.637, 'Player in a red England shirt with a pool cue at a bar'],
  ['p9', 1.5, 'Three friends sitting against a concrete wall courtside'],
  ['h5', 1.623, 'Player in a white jacket against a chain-link fence at night'],
  ['a3', 1.508, 'Player in a red and black striped shirt in front of the net at night'],
  ['h1', 1.473, 'Player hugging herself against the cold on a night court'],
  ['n1', 1.25, 'Players in teal bibs on a court at golden hour'],
  ['a4', 1.508, 'Player in a white Brew Club shirt under a canopy by the pitch'],
  ['p7', 0.663, 'Friends in Arsenal scarves and a Sega kit in a living room'],
  ['h3', 1.509, 'Player in an orange jersey sitting with a dog on the court'],
  ['a2', 1.508, 'Player in a black training top on a court at night'],
  ['n2', 0.716, 'Players in light green bibs on a night court'],
  ['p10', 1.5, 'Two players in pink bibs giving thumbs up on a blue court'],
  ['a1', 0.663, 'Players in a red and black shirt and blue bibs on a night court'],
  ['p6', 0.663, 'Friends kicking a ball on the beach at dusk'],
  ['n3', 1.756, 'Two players in pink bibs arm in arm at dusk'],
  ['p8', 0.663, 'Two friends in Arsenal and Spain kits in a kitchen'],
  ['h4', 1.508, 'Player in a blue vintage Japan jersey holding a ball'],
  ['n4', 1.509, 'Player in an orange jacket laughing with a golden retriever'],
  ['p11', 1.5, 'Player in a green bib at sunset with palm trees'],
  ['p4', 0.662, 'Friends in vintage US soccer kits at a bar'],
  ['n5', 1.444, 'Player in a black hoodie with a yellow ball on a blue court'],
  ['p1', 0.662, 'Friends in Arsenal scarves and kit on a couch'],
  ['h2', 1.509, 'Player in a vintage Kappa top holding a yellow ball'],
  ['n6', 1.509, 'Player in a vintage Opel kit smiling on a night court'],
  ['p2', 1.509, 'Player juggling a yellow ball on a court'],
  ['n7', 1.509, 'Player in a light jacket with a goldendoodle against a chain-link fence'],
  ['p5', 1.464, 'Player pointing back on a lit court at night'],
];
const album = $('#album');
const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
let columns = 0;
function layAlbum() {
  const count = innerWidth < 700 ? 2 : innerWidth < 1300 ? 3 : 4;
  if (count === columns) return;
  columns = count;
  const cols = Array.from({ length: count }, () => ({ height: 0, el: document.createElement('div') }));
  PHOTOS.forEach(([name, ratio, alt], i) => {
    const col = cols.reduce((a, b) => (b.height < a.height - 0.01 ? b : a));
    const shot = document.createElement('button');
    shot.className = 'shot';
    shot.innerHTML = `<img src="img/t/${name}.jpg" alt="${alt}" width="900" height="${Math.round(900 * ratio)}" loading="${i < 6 ? 'eager' : 'lazy'}">`;
    shot.addEventListener('click', () => { view(i); viewer.showModal(); });
    col.el.append(shot);
    col.height += ratio;
    seen.observe(shot);
  });
  album.replaceChildren(...cols.map((c) => c.el));
}
addEventListener('resize', () => { if (page === 'collective') layAlbum(); });
const viewer = $('#viewer');
let current = 0;
const view = (i) => { current = (i + PHOTOS.length) % PHOTOS.length; const old = $('#shot'); const img = old.cloneNode(); img.src = `img/${PHOTOS[current][0]}.jpg`; img.alt = PHOTOS[current][2]; old.replaceWith(img); };
$('.pv').addEventListener('click', () => view(current - 1));
$('.nx').addEventListener('click', () => view(current + 1));
viewer.addEventListener('click', (e) => { if (e.target.id === 'shot') viewer.close(); });
viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') view(current + 1); if (e.key === 'ArrowLeft') view(current - 1); });
let from = null;
viewer.addEventListener('touchstart', (e) => { from = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener('touchend', (e) => { const by = e.changedTouches[0].clientX - from; if (Math.abs(by) > 50) view(current + (by < 0 ? 1 : -1)); }, { passive: true });

/* Streetwear */
if (FITS.length) {
  $('#soon').remove();
  $('#fits').innerHTML = FITS.map((f) => `<article class="fit"><img src="${f.img}" alt="${f.name}" loading="lazy"><h2>${f.name}</h2><ul>${f.items.map((t) => `<li><span>${t.brand}</span>${t.url ? `<a href="${t.url}" target="_blank" rel="noopener">${t.item}</a>` : t.item}</li>`).join('')}</ul></article>`).join('');
}

/* Scrolling down from the hero on a phone plays Home's tiles in, one after another (site.css), and again after going back up. */
if (!calm) {
  const tiles = $('.tiles');
  tiles.classList.add('wait');
  new IntersectionObserver(([{ intersectionRatio, isIntersecting, boundingClientRect }]) => {
    if (intersectionRatio >= .3) tiles.classList.remove('wait');
    else if (!isIntersecting && boundingClientRect.top > 0) tiles.classList.add('wait');
  }, { threshold: [0, .3, .5] }).observe(tiles);
}

/* Home's opening (its timing is in site.css). A tap, a key or a scroll plays the rest fast. */
if (root.classList.contains('opening')) {
  const hurry = () => document.getAnimations().forEach((a) => { if (a.effect.target.closest('.hero, .top, .menu')) a.updatePlaybackRate(6); });
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, hurry, { passive: true, once: true }));
  // Phones sometimes refuse to start a video by themselves: try again when it loads and on the first touch. Until then its photo shows.
  const bits = $$('.bit video');
  const start = () => bits.forEach((v) => { v.muted = true; if (v.paused) v.play().catch(() => {}); });
  start();
  bits.forEach((v) => v.addEventListener('canplay', start, { once: true }));
  addEventListener('touchstart', start, { passive: true, once: true });
  // Each square's clip starts as it appears, so it never jumps back to its start halfway.
  bits.forEach((v) => v.parentNode.addEventListener('animationstart', () => { v.currentTime = 0; }));
  $('.top').addEventListener('animationend', endOpening, { once: true });
}

show();

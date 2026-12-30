'use strict';
// The All Maps page: new maps from templates, and the maps that there are.

let homeMaps = [];
let homeView = 'all';     // 'all', 'recent' or 'star'
let homeQuery = '';
let homeSort = 'recent';
let homeList = false;
const thumbs = new Map(); // key -> a promise of the drawing

const stored = key => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

// ---- Thumbnails

// Draws a map that isn't the open one, with the editor's own drawing code.
function thumbnail(shown, placed) {
  const before = [view, plan, topics, wrapped, selected, editing];
  view = shown; plan = placed;
  topics = new Map(shown.sheet.topics.map(t => [t.id, t]));
  measureAll(); selected = []; editing = 0;
  const [l, t, r, b] = plan.bounds, m = 20;
  const svg = el('svg', { viewBox: `${l - m} ${t - m} ${r - l + m * 2} ${b - t + m * 2}`, 'aria-hidden': 'true' }, arrow(), drawing(true));
  svg.style.background = view.sheet.background;
  [view, plan, topics, wrapped, selected, editing] = before;
  return svg;
}
const sizesOf = shown => shown.sheet.topics.map(t => { const s = measure(t); return { id: t.id, w: s.w, h: s.h }; });
function cached(key, make) {
  if (!thumbs.has(key)) thumbs.set(key, make().catch(error => { thumbs.delete(key); throw error; }));
  return thumbs.get(key);
}
function fill(box, key, make) {
  cached(key, make).then(svg => box.replaceChildren(svg.cloneNode(true)), () => {});
}
const mapThumb = m => async () => {
  const shown = await post('open', { map: m.id });
  return thumbnail(shown, await post('layout', { map: m.id, sizes: sizesOf(shown) }));
};
const templateThumb = template => async () => {
  const text = JSON.stringify(templateDoc(template));
  const shown = await post('preview', { text });
  return thumbnail(shown, await post('preview', { text, sizes: sizesOf(shown) }));
};

// ---- Templates, one for each structure

const TEMPLATES = [
  { structure: 'map', name: tr('Sơ đồ tư duy'), theme: 'mono', line: 'curve' },
  { structure: 'right', name: tr('Sơ đồ logic'), theme: 'paper', line: 'curve' },
  { structure: 'brace', name: tr('Sơ đồ ngoặc'), theme: 'paper', line: 'rounded' },
  { structure: 'down', name: tr('Sơ đồ tổ chức'), theme: 'forest', line: 'rounded' },
  { structure: 'tree', name: tr('Sơ đồ cây'), theme: 'ocean', line: 'elbow' },
  { structure: 'timeline', name: tr('Dòng thời gian'), theme: 'night', line: 'elbow' },
  { structure: 'fishbone', name: tr('Xương cá'), theme: 'ocean', line: 'straight' },
  { structure: 'table', name: tr('Bảng cây'), theme: 'paper', line: 'elbow', subtopics: true },
  { structure: 'matrix', name: tr('Ma trận'), theme: 'mono', line: 'elbow', subtopics: true },
];
function templateDoc({ structure, name, theme, line, subtopics }) {
  const list = [{ id: 1, text: tr('Chủ đề trung tâm'), children: [] }];
  const add = (parent, text) => { const id = list.length + 1; list.push({ id, text, children: [] }); list[parent - 1].children.push(id); return id; };
  for (let i = 1; i <= 4; i++) {
    const main = add(1, tr('Chủ đề chính ') + i);
    if (subtopics) for (let j = 1; j <= 2; j++) add(main, tr('Chủ đề con ') + j);
  }
  return { format: 'rattle-mind', title: name, sheets: [{ id: 1, title: name, theme, structure, line, root: 1, topics: list }] };
}

// ---- The page

const PATHS = {
  all: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="10" y="3" width="5" height="5" rx="1"/><rect x="3" y="10" width="5" height="5" rx="1"/><rect x="10" y="10" width="5" height="5" rx="1"/>',
  recent: '<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.5 1.5"/>',
  star: '<path d="m9 2.5 2 4.2 4.5.6-3.3 3.1.8 4.5L9 12.7l-4 2.2.8-4.5-3.3-3.1 4.5-.6z"/>',
  search: '<circle cx="8" cy="8" r="4.5"/><path d="m11.5 11.5 3.5 3.5"/>',
  plus: '<path d="M9 4v10M4 9h10"/>',
  list: '<path d="M3 5h12M3 9h12M3 13h12"/>',
  sort: '<path d="M6 3v12M3 6l3-3 3 3M12 15V3M9 12l3 3 3-3"/>',
  more: '<path d="M4 9h.01M9 9h.01M14 9h.01" stroke-width="2.6"/>',
};
const icon = name => { const e = h('span', { className: 'glyph' }); e.innerHTML = `<svg viewBox="0 0 18 18">${PATHS[name]}</svg>`; return e; };
function button(className, onclick, ...children) { return h('button', { type: 'button', className, onclick }, ...children); }
function labelled(b, label) { b.title = label; b.setAttribute('aria-label', label); return b; }

const VIEWS = { all: tr('Tất cả bản đồ'), recent: tr('Gần đây'), star: tr('Gắn sao') };
function ago(time) {
  const seconds = (time - Date.now()) / 1000, format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]])
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  return format.format(0, 'second');
}
const plainText = text => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[\u0111\u0110]/g, 'd').toLowerCase();

function shownMaps() {
  const opened = stored('opened'), stars = stored('stars'), query = plainText(homeQuery.trim());
  const time = m => Math.max(opened[m.id] ?? 0, m.modified * 1000);
  const list = homeMaps.filter(m => plainText(m.title).includes(query) &&
    (homeView === 'all' || (homeView === 'star' ? stars[m.id] : opened[m.id])));
  if (homeView === 'recent') return list.sort((a, b) => opened[b.id] - opened[a.id]);
  return list.sort(homeSort === 'name' ? (a, b) => a.title.localeCompare(b.title, lang) : (a, b) => time(b) - time(a));
}

async function renameMap(m) {
  const title = prompt(tr('Tên bản đồ'), m.title)?.trim();
  if (!title || title === m.title) return;
  await inOrder(async () => {
    const answer = await post('op', { map: m.id, op: 'title', text: title });
    if (view?.map === m.id) await show(answer, true);
    await refresh();
  });
}
async function deleteMap(m) {
  if (!confirm(tr('Xóa "{0}"? Tệp sẽ được chuyển vào thư mục data/trash.').replace('{0}', () => m.title))) return;
  await inOrder(async () => {
    await post('delete', { map: m.id });
    if (view?.map === m.id) view = null;
    await refresh();
  });
}
function toggleStar(m) {
  const stars = stored('stars');
  if (stars[m.id]) delete stars[m.id]; else stars[m.id] = 1;
  store('stars', stars); drawMaps();
}
const mapMenu = (m, x, y) => openMenu(x, y, [
  [tr('Mở'), () => openMap(m.id)], [tr('Đổi tên'), () => renameMap(m)],
  [stored('stars')[m.id] ? tr('Bỏ gắn sao') : tr('Gắn sao'), () => toggleStar(m)], null, [tr('Xóa'), () => deleteMap(m)],
]);

function card(m) {
  const opened = stored('opened')[m.id], star = !!stored('stars')[m.id];
  const picture = h('span', { className: 'thumb' });
  fill(picture, `${m.id}/${m.modified}/${m.title}`, mapThumb(m));
  const main = button('open', () => openMap(m.id), picture, h('b', { textContent: m.title }),
    h('small', { textContent: opened ? tr('Mở gần nhất: ') + ago(opened) : tr('Sửa gần nhất: ') + ago(m.modified * 1000) }));
  const starred = labelled(button('star' + (star ? ' on' : ''), () => toggleStar(m), icon('star')), star ? tr('Bỏ gắn sao') : tr('Gắn sao'));
  const more = labelled(button('more', e => { const r = e.currentTarget.getBoundingClientRect(); mapMenu(m, r.left, r.bottom + 4); }, icon('more')), tr('Tác vụ'));
  const box = h('div', { className: 'card' }, main, starred, more);
  box.oncontextmenu = e => { e.preventDefault(); mapMenu(m, e.clientX, e.clientY); };
  return box;
}

function drawMaps() {
  const list = shownMaps(), box = $('home-maps');
  box.className = homeList ? 'as-list' : '';
  box.replaceChildren(...(list.length ? list.map(card) : [h('p', { textContent: tr('Không có bản đồ nào') })]));
}
function drawHome() {
  $('home-title').textContent = $('home-heading').textContent = VIEWS[homeView];
  for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', b.dataset.view === homeView);
  drawMaps();
}
function buildHome() {
  const blank = () => createMap({ title: tr('Bản đồ mới') });
  const tile = (name, run, ...inside) => button('template', run, h('span', { className: 'thumb' }, ...inside), h('span', { textContent: name }));
  const templates = TEMPLATES.map(t => {
    const b = tile(t.name, () => createMap({ kind: 'json', text: JSON.stringify(templateDoc(t)) }));
    fill(b.firstChild, 'template/' + t.structure, templateThumb(t));
    return b;
  });
  const nav = Object.entries(VIEWS).map(([v, name]) => {
    const b = button('', () => { homeView = v; drawHome(); }, icon(v), h('span', { textContent: name }));
    b.dataset.view = v;
    return b;
  });
  const search = h('input', { type: 'search', placeholder: tr('Tìm bản đồ'), oninput: () => { homeQuery = search.value; drawMaps(); } });
  search.setAttribute('aria-label', tr('Tìm bản đồ'));
  const language = languageButton(labelled(h('button', { type: 'button', className: 'lang', id: 'home-lang' }), tr('Ngôn ngữ')));
  $('home').replaceChildren(
    h('nav', {}, h('strong', {}, h('img', { src: 'logo.svg', alt: '', width: 32, height: 32 }), h('span', { textContent: 'Rattle Mind' })), ...nav),
    h('div', { className: 'content' },
      h('header', {}, h('h1', { id: 'home-title' }), h('span', { id: 'home-status', role: 'status' }), language),
      h('div', { className: 'body' },
        h('div', { className: 'templates' }, tile(tr('Tạo mới'), blank, icon('plus')), ...templates),
        h('div', { className: 'bar' },
          h('h2', { id: 'home-heading' }),
          h('label', { className: 'search' }, icon('search'), search),
          button('tool', () => $('file').click(), h('span', { textContent: tr('Nhập tệp') })),
          button('tool primary', blank, icon('plus'), h('span', { textContent: tr('Tạo mới') })),
          labelled(button('tool', () => { homeList = !homeList; drawMaps(); }, icon('list')), tr('Đổi kiểu hiển thị')),
          labelled(button('tool', e => {
            const r = e.currentTarget.getBoundingClientRect();
            openMenu(r.left, r.bottom + 4, [['recent', tr('Mới nhất')], ['name', tr('Theo tên')]].map(([v, name]) => [name, () => { homeSort = v; drawMaps(); }, '', homeSort === v]));
          }, icon('sort')), tr('Sắp xếp'))),
        h('div', { id: 'home-maps' }))));
}

// ---- Moving between this page and the editor. The address says which is shown.

async function refresh() {
  const r = await post('maps');
  themes = r.themes; homeMaps = r.maps;
  drawHome();
}
function goHome() {
  endEdit();
  if (!$('chat').hidden) toggleChat(false);
  editor.blur();
  $('home').hidden = false;
  if (location.hash !== '#maps') history.pushState(null, '', '#maps');
  document.title = tr('Tất cả bản đồ') + ' – Rattle Mind';
  inOrder(refresh);
}
function hideHome(id) {
  $('home').hidden = true;
  if (location.hash !== '#map=' + id) history.pushState(null, '', '#map=' + id);
  document.title = view.title + ' – Rattle Mind';
  store('opened', { ...stored('opened'), [id]: Date.now() });
  focusEditor();
}
function route() {
  closeMenu();
  const id = location.hash.startsWith('#map=') ? location.hash.slice(5) : '';
  if (id) openMap(id).then(() => { if (view?.map !== id) goHome(); });
  else goHome();
}
addEventListener('popstate', route);

document.fonts.ready.then(async () => {
  try {
    themes = (await post('maps')).themes; // needed before a map is opened
    buildHome();
    route();
  } catch (error) { say(error.message, true); }
});

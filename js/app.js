import * as B from './brain.js';
import { AISLES } from './catalog.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const COLORS = ['#2447b2', '#c4122f', '#7a2a8c', '#b84a06', '#0b7068', '#2f7420', '#a81b66', '#6b4a2f'];
const STORE = 'sabad.v1';
const CHECK = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 7"/></svg>';

/* ---------- Saved state ---------- */

const fresh = () => ({
  items: [],
  stores: [['dm', 'DM'], ['rossmann', 'Rossmann'], ['rewe', 'REWE'], ['kaufland', 'Kaufland']].map(([id, name], i) => ({ id, name, color: COLORS[i] })),
  mem: B.newMemory(),
  log: [], // cleared items, last 7 days
});

// Anything read from disk or a backup file is checked before it is trusted.
function clean(d) {
  if (!d || !Array.isArray(d.items) || !Array.isArray(d.stores) || typeof d.mem !== 'object') throw new Error('not a Sabad backup');
  const stores = d.stores.filter((s) => s && s.id && s.name).map((s) => ({
    id: String(s.id), name: String(s.name), color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : COLORS[0] }));
  const items = d.items.filter((i) => i && i.name).map((i) => ({
    id: String(i.id || uid()), name: String(i.name), qty: String(i.qty || ''), note: String(i.note || ''),
    store: stores.some((s) => s.id === i.store) ? i.store : null,
    also: (Array.isArray(i.also) ? i.also : []).filter((x) => x !== i.store && stores.some((s) => s.id === x)), why: i.why || null, done: Number(i.done) || 0,
    at: i.at ? String(i.at) : null }));
  const log = (Array.isArray(d.log) ? d.log : []).filter((e) => e && e.name && Number(e.when)).map((e) => ({
    name: String(e.name), qty: String(e.qty || ''), store: e.store ? String(e.store) : null, when: Number(e.when) }));
  return { items, stores, log, mem: { ...B.newMemory(), ...d.mem } };
}

let state;
try { const raw = localStorage.getItem(STORE); state = raw ? clean(JSON.parse(raw)) : fresh(); }
catch { localStorage.setItem(STORE + '.broken', localStorage.getItem(STORE) || ''); state = fresh(); }

let view = 'all', openDone = new Set(), flash = new Set(), editing = null;

function save() {
  $('toast').hidden = true; // an old Undo must not roll back newer changes
  try { localStorage.setItem(STORE, JSON.stringify(state)); }
  catch { toast('Your phone is out of space, so that change was not saved.'); }
}
/** Take ticked items off the list and into the history. */
function putAway(gone) {
  state.log = B.archive(state.log, gone);
  state.items = state.items.filter((i) => !gone.includes(i));
}
/** Once the day is over, whatever was ticked is put away by itself. */
function endDay() {
  const gone = B.fromEarlierDays(state.items);
  if (!gone.length || $('sheet').open) return false;
  for (const s of new Set(gone.map((i) => i.at))) if (s) B.endTrip(state.mem, s);
  putAway(gone);
  save();
  return true;
}
const commit = () => { save(); render(); };

// Another tab changed the list: take its version, so neither overwrites the other.
addEventListener('storage', (e) => {
  if (e.key !== STORE || !e.newValue) return;
  try { state = clean(JSON.parse(e.newValue)); if (view !== 'all' && !storeOf(view)) view = 'all'; render(); } catch { /* keep ours */ }
});

/* ---------- Helpers ---------- */

const storeOf = (id) => state.stores.find((s) => s.id === id);
const item = (id) => state.items.find((i) => i.id === id);
const keyOf = (i) => B.resolve(i.name).key;
const storesOf = (i) => (i.store ? [i.store, ...i.also] : []);
const sold = (i, store) => storesOf(i).includes(store);
const names = (ids) => ids.map((x) => storeOf(x).name).join(' or ');
/** Put an item in one or more stores and remember it. */
function place(it, ids) {
  if (ids.includes(it.store)) ids = [it.store, ...ids.filter((x) => x !== it.store)];
  [it.store, ...it.also] = ids;
  it.why = null;
  B.learnStores(state.mem, keyOf(it), ids);
}
const openKeys = () => new Set(state.items.filter((i) => !i.done).map(keyOf));
const amount = (q) => (/^[\d.,/]+$/.test(q) ? '×' + q : q); // a bare "2" reads as ×2, "500 g" stays
const nice = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

let toastTimer;
function toast(text, label, fn) {
  const t = $('toast');
  t.innerHTML = `<span>${esc(text)}</span>${label ? `<button type="button">${esc(label)}</button>` : ''}`;
  if (label) t.querySelector('button').onclick = () => { t.hidden = true; fn(); };
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, label ? 6000 : 3500);
}
function undoable(text, change) {
  const before = JSON.stringify(state);
  change();
  commit();
  toast(text, 'Undo', () => { state = JSON.parse(before); if (view !== 'all' && !storeOf(view)) view = 'all'; commit(); });
}

/* ---------- Actions ---------- */

function addText(text) {
  const parsed = B.parseInput(text, state.stores);
  if (!parsed.length) return;
  let last = null, sorted = 0, added = 0, dup = null;
  for (const p of parsed) {
    const key = B.resolve(p.name).key;
    const have = state.items.find((i) => !i.done && keyOf(i) === key);
    if (have) {
      if (p.qty) have.qty = p.qty;
      if (p.store) place(have, [p.store, ...p.also]);
      flash.add(have.id); dup = have; last = have;
      continue;
    }
    putAway(state.items.filter((i) => keyOf(i) === key)); // a ticked one makes room
    const it = { id: uid(), name: nice(p.name), qty: p.qty, note: '', store: null, also: [], why: null, done: 0 };
    if (p.store) place(it, [p.store, ...p.also]);
    else {
      const g = B.predict(state.mem, p.name, state.stores);
      it.store = g.store; it.also = g.also; it.why = g.why;
      if (!g.store && view !== 'all') { it.store = view; B.learn(state.mem, key, view); } // you're standing in that store
    }
    if (it.store) sorted++;
    state.items.push(it); flash.add(it.id); last = it; added++;
  }
  commit();
  document.querySelector(`[data-id="${last.id}"]`)?.scrollIntoView({ block: 'nearest' });
  if (!added && dup) toast(`${dup.name} is already on your list`);
  else if (parsed.length > 1) toast(`Added ${added}. ${sorted} went straight to a store${added - sorted ? `, ${added - sorted} to sort` : ''}.`);
  else if (last.store && view !== 'all' && !sold(last, view)) toast(`${last.name} went to ${names(storesOf(last))}`);
}

function assign(id, ...stores) {
  const it = item(id);
  undoable(`${it.name}: ${names(stores)}. I'll remember.`, () => {
    place(it, stores);
    flash.add(id);
  });
}

function tick(id, el) {
  const it = item(id);
  if (it.done) {
    B.unbought(state.mem, keyOf(it), it.done);
    it.done = 0; it.at = null;
    return commit();
  }
  const d = B.describe(it.name), at = sold(it, view) ? view : it.store; // where you bought it
  it.done = Date.now(); it.at = at;
  B.bought(state.mem, { key: d.key, name: it.name, store: at, aisle: d.aisle }, it.done);
  if (it.store) it.why = null;
  save();
  navigator.vibrate?.(12);
  (el.closest('.item') || el.closest('[data-id]')).classList.add('going');
  throwIn(d.emoji, el);
  if (sold(it, view) && !state.items.some((x) => sold(x, view) && !x.done)) setTimeout(celebrate, 400);
  setTimeout(render, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380);
}

function throwIn(emoji, from) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect(), b = $('basket').getBoundingClientRect();
  const s = document.createElement('span');
  s.className = 'fly'; s.textContent = emoji;
  s.style.left = a.left + 12 + 'px'; s.style.top = a.top + 12 + 'px';
  document.body.append(s);
  const x = b.left + b.width / 2 - a.left - 26, y = b.top + 8 - a.top;
  s.animate([{ transform: 'none' }, { transform: `translate(${x * 0.6}px,${y - 30}px) rotate(140deg)`, offset: 0.65 }, { transform: `translate(${x}px,${y}px) rotate(200deg)`, opacity: 0.6 }],
    { duration: 420, easing: 'ease-out' }).onfinish = () => { s.remove(); hop(); };
}

function hop() {
  $('basket').animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(1.06,.92)' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
}

// A handful of confetti when a store's list is finished.
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = $('basket').getBoundingClientRect();
  for (let n = 0; n < 26; n++) {
    const c = document.createElement('i');
    c.className = 'bit';
    c.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + 14}px;background:${['#f6c84c', '#e02a55', '#8fc23a', '#ff8a3c', '#fff'][n % 5]}`;
    document.body.append(c);
    const x = (Math.random() - 0.7) * 340, up = -20 - Math.random() * 40, down = 160 + Math.random() * 260;
    c.animate([{ transform: 'none' }, { transform: `translate(${x * 0.6}px,${up}px) rotate(200deg)`, offset: 0.25 }, { transform: `translate(${x}px,${down}px) rotate(700deg)`, opacity: 0 }],
      { duration: 1100 + Math.random() * 600, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}

function finish() {
  const gone = state.items.filter((i) => i.done && (view === 'all' || sold(i, view)));
  undoable(`Cleared ${gone.length} ${gone.length === 1 ? 'item' : 'items'}`, () => {
    putAway(gone);
    for (const s of view === 'all' ? state.stores.map((x) => x.id) : [view]) B.endTrip(state.mem, s);
    view = 'all';
  });
  $('tabs').scrollLeft = 0;
}

/* ---------- Screen ---------- */

function row(i, instore) {
  const d = B.describe(i.name), others = instore ? storesOf(i).filter((x) => x !== view) : i.also;
  const sub = [
    i.note && `<bdi>${esc(i.note)}</bdi>`,
    instore && others.length && `or ${esc(names(others))}`,
    (i.why === 'aisle' || i.why === 'similar') && !i.done && 'my guess, tap to change',
  ].filter(Boolean).join(' · ');
  return `<li data-id="${esc(i.id)}" class="${flash.has(i.id) ? 'flash' : ''}">
    <div class="item ${i.done ? 'done' : ''}">
      <button class="tick" data-act="tick" role="checkbox" aria-checked="${!!i.done}" aria-label="${esc(i.name)}"><i>${CHECK}</i></button>
      <button class="body" data-act="edit"><span class="emoji" aria-hidden="true">${d.emoji}</span>
        <span class="name"><bdi>${esc(i.name)}</bdi>${sub ? `<small>${sub}</small>` : ''}</span>
        ${!instore && others.length ? `<span class="others" role="img" aria-label="also at ${esc(names(others))}" title="Also at ${esc(names(others))}">${others.map((x) => `<i class="dot" style="--c:${storeOf(x).color}"></i>`).join('')}</span>` : ''}
        ${i.qty ? `<bdi class="qty">${esc(amount(i.qty))}</bdi>` : ''}</button>
    </div>
  </li>`;
}

let later = []; // unsorted items you skipped, asked again last
function sortCard(loose) {
  const rank = (i) => later.indexOf(i.id);
  const queue = [...loose].sort((a, b) => rank(a) - rank(b)), i = queue[0], rest = queue.slice(1);
  if (!i) return '';
  const info = [amount(i.qty), i.note].filter(Boolean).map((x) => `<bdi>${esc(x)}</bdi>`).join(' · ');
  if (picking.id !== i.id) picking = { id: i.id, stores: [] };
  const on = picking.stores;
  return `<section class="sort ${lastCard && lastCard !== i.id ? 'in' : ''}" data-id="${esc(i.id)}">
    <button class="face" data-act="edit"><span class="emoji" aria-hidden="true">${B.describe(i.name).emoji}</span><bdi>${esc(i.name)}</bdi>${info ? `<small>${info}</small>` : ''}</button>
    <p>Where do you get this?</p>
    <div class="opts">${state.stores.map((s) => `<button data-act="pick" aria-pressed="${on.includes(s.id)}" data-store="${esc(s.id)}" style="--c:${s.color}">${on.includes(s.id) ? CHECK : '<i class="dot"></i>'}${esc(s.name)}</button>`).join('')}</div>
    <button class="ok" data-act="picked" aria-label="Save stores" ${on.length ? '' : 'disabled'}>${CHECK}</button>
    <div class="side"><button data-act="tick">Already got it</button>${rest.length ? '<button data-act="later">Ask me later</button>' : ''}</div>
    ${rest.length ? `<p class="next">Next: ${rest.slice(0, 3).map((r) => `<bdi>${esc(r.name)}</bdi>`).join(', ')}${rest.length > 3 ? ` and ${rest.length - 3} more` : ''}</p>` : ''}
  </section>`;
}
let lastCard = null, picking = { id: null, stores: [] }; // stores ticked so far on the sorting card

function shelf(s, big) {
  const mine = state.items.filter((i) => (big ? sold(i, s.id) : i.store === s.id));
  const todo = mine.filter((i) => !i.done), done = mine.filter((i) => i.done);
  if (!mine.length) return '';
  const order = B.aisleOrder(state.mem, s.id);
  const groups = order.map((a) => [a, todo.filter((i) => B.describe(i.name).aisle === a)]).filter((g) => g[1].length);
  const list = big
    ? groups.map(([a, its]) => `<div class="aislebox"><h3 class="aisle">${AISLES.find((x) => x.id === a).name}</h3><ul>${its.map((i) => row(i, true)).join('')}</ul></div>`).join('')
    : `<ul>${groups.flatMap((g) => g[1]).map((i) => row(i)).join('')}</ul>`;
  return `<section class="shelf ${big ? 'big' : ''}" style="--c:${s.color}">
    ${big ? '' : `<h2><button data-act="view" data-view="${esc(s.id)}"><i class="dot"></i>${esc(s.name)}${todo.length ? '' : '<span>all done</span>'}</button></h2>`}
    ${list}
    ${done.length ? `<details data-done="${esc(s.id)}" ${openDone.has(s.id) ? 'open' : ''}><summary>${done.length} in the basket</summary><ul>${done.map((i) => row(i, big)).join('')}</ul></details>` : ''}
  </section>`;
}

function render() {
  const s = storeOf(view);
  const scope = s ? state.items.filter((i) => sold(i, s.id)) : state.items;
  const done = scope.filter((i) => i.done), todo = scope.length - done.length;

  document.body.classList.toggle('instore', !!s);
  document.body.classList.toggle('blank', !s && !scope.length);
  if (s) document.documentElement.style.setProperty('--band', s.color);
  document.querySelector('meta[name=theme-color]').content = s ? s.color : getComputedStyle(document.body).backgroundColor;
  $('title').innerHTML = s ? esc(s.name) : 'Sabad';
  $('count').textContent = !scope.length ? 'Nothing on the list' : !todo ? 'All in the basket' : done.length ? `${done.length} of ${scope.length} in the basket` : `${todo} to get`;
  const inside = done.slice(-9);
  $('pile').innerHTML = inside.map((i, n) => {
    const layer = n < 4 ? 0 : n < 7 ? 1 : 2, at = n - [0, 4, 7][layer], many = Math.min([4, 3, 2][layer], inside.length - [0, 4, 7][layer]);
    return `<span style="left:${50 + (at - (many - 1) / 2) * 25}%;bottom:${layer * 13 - 4}px;rotate:${((n * 47) % 50) - 25}deg">${B.describe(i.name).emoji}</span>`;
  }).join('');

  const tab = (id, name, n, c) => `<button data-act="view" data-view="${esc(id)}" aria-current="${view === id}">${c ? `<i class="dot" style="--c:${c}"></i>` : ''}${esc(name)}${n ? `<b>${n}</b>` : ''}</button>`;
  const left = (id) => state.items.filter((i) => !i.done && (id === 'all' || sold(i, id))).length;
  $('tabs').innerHTML = tab('all', 'All', left('all')) + state.stores.map((x) => tab(x.id, x.name, left(x.id), x.color)).join('');

  let html = '';
  const notice = B.closingNotice();
  if (notice && !s) html += `<div class="notice pad"><p>${esc(notice)}</p></div>`;

  if (s) {
    html += `<div class="shelves">${shelf(s, true)}</div>`;
    if (!scope.length) html += `<div class="empty"><h2>Nothing from ${esc(s.name)}</h2><p>Add something below while you're here and it goes straight onto this list, unless you usually buy it elsewhere.</p></div>`;
    else if (!todo) {
      const next = state.stores.find((x) => x.id !== s.id && left(x.id));
      html += `<div class="end"><h2>That's everything!</h2>${next ? `<p>Next stop: ${esc(next.name)}, ${left(next.id)} to get.</p>` : ''}<button class="btn" data-act="finish">Finish at ${esc(s.name)}</button></div>`;
    }
  } else {
    const low = B.runningLow(state.mem, new Set(state.items.map(keyOf)));
    if (low.length) html += `<section class="low pad"><h2>Running low?</h2><div class="row">${low.map((l) => `<button class="pill" data-act="quick" data-name="${esc(l.name)}">${B.describe(l.name).emoji} <bdi>${esc(l.name)}</bdi> <small>every ${l.every === 1 ? 'day' : l.every + ' days'}</small></button>`).join('')}</div></section>`;
    const loose = state.items.filter((i) => !i.store);
    const looseTodo = loose.filter((i) => !i.done), looseDone = loose.filter((i) => i.done);
    let shelves = '';
    const card = sortCard(looseTodo);
    lastCard = looseTodo.length ? card.match(/data-id="([^"]+)"/)[1] : null;
    if (card) html += `<div class="pad">${card}</div>`;
    // Stores with things left come first.
    shelves += [...state.stores].sort((a, b) => !left(a.id) - !left(b.id)).map((x) => shelf(x)).join('');
    if (looseDone.length) shelves += `<section class="shelf"><h2 class="plain">Other</h2><ul>${looseDone.map((i) => row(i)).join('')}</ul></section>`;
    if (shelves) html += `<div class="shelves many">${shelves}</div>`;
    else if (!card) {
      const usual = B.suggest(state.mem, '', new Set(low.map((l) => l.key))).map((u) => u.name);
      const names = usual.length ? usual : low.length ? [] : ['Milk', 'Bread', 'Eggs', 'Tomatoes', 'Cheese', 'Coffee'];
      html += `<div class="empty"><svg viewBox="0 0 120 84" aria-hidden="true"><use href="#basketArt"/></svg><h2>What do you need?</h2><div class="row">${names.map((n) => `<button class="pill" data-act="quick" data-name="${esc(n)}">${B.describe(n).emoji} <bdi>${esc(n)}</bdi></button>`).join('')}</div></div>`;
    }
    if (done.length) html += `<div class="end"><button class="btn ${todo ? 'quiet' : ''}" data-act="finish">Clear ${done.length} ticked</button></div>`;
  }
  const y = $('main').scrollTop;
  $('main').innerHTML = html;
  $('main').scrollTop = y;
  flash.clear();
  hints();
  keepAwake();
}

function setView(v) { view = v; $('main').scrollTop = 0; render(); $('tabs').querySelector('[aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }

// Screen stays on while you're looking at one store's list.
let lock = null;
async function keepAwake() {
  const want = view !== 'all' && document.visibilityState === 'visible';
  if (!want) { lock?.release(); lock = null; return; }
  if (lock && !lock.released) return;
  try { lock = await navigator.wakeLock?.request('screen'); } catch { lock = null; }
  if (view === 'all') { lock?.release(); lock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { endDay(); render(); } });
setInterval(() => { if (endDay()) render(); }, 60000);

/* ---------- Add bar ---------- */

const box = $('box');
function hints() {
  const active = document.activeElement === box, typed = box.value;
  const tail = typed.split(/[,،\n]/).at(-1).trim();
  const list = active && !(typed && !tail) ? B.suggest(state.mem, tail, openKeys()) : [];
  $('hints').innerHTML = list.map((h) => {
    const s = storeOf(B.predict(state.mem, h.name, state.stores).store);
    return `<button type="button" class="pill" data-act="hint" data-name="${esc(h.name)}">${B.describe(h.name).emoji} <bdi>${esc(nice(h.name))}</bdi>${s ? `<u style="--c:${s.color}" title="${esc(s.name)}"></u>` : ''}</button>`;
  }).join('');
}
function grow() { box.style.height = 'auto'; box.style.height = box.scrollHeight + 4 + 'px'; }
function submit() {
  const v = box.value;
  if (!v.trim()) return box.focus();
  box.value = ''; grow(); addText(v); box.focus();
}
box.addEventListener('input', () => { grow(); hints(); });
box.addEventListener('focus', hints);
box.addEventListener('blur', () => setTimeout(hints, 150));
box.addEventListener('beforeinput', (e) => { if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); submit(); } });
$('add').addEventListener('submit', (e) => { e.preventDefault(); submit(); });
$('hints').addEventListener('pointerdown', (e) => e.preventDefault()); // keep the keyboard open

/* ---------- Sheets ---------- */

const sheet = $('sheet');
const head = (t) => `<div class="sheethead"><h2><bdi>${esc(t)}</bdi></h2><button class="x" data-act="close" aria-label="Close">×</button></div>`;
function open(html) { $('sheetBody').innerHTML = html; if (!sheet.open) sheet.showModal(); }

function itemSheet(id) {
  const i = item(id), key = keyOf(i);
  editing = id;
  const pinned = i.store && state.mem.pins[key] === i.store;
  open(`${head(i.name)}
    <div><h3>Which store?</h3><div class="choose">${state.stores.map((s) => `<button data-act="move" data-store="${esc(s.id)}" style="--c:${s.color}" aria-pressed="${sold(i, s.id)}">${esc(s.name)}</button>`).join('')}</div>
    <label class="check"><input type="checkbox" id="many" ${i.also.length ? 'checked' : ''}> I can get it in several stores</label>
    ${i.store ? `<label class="check" ${i.also.length ? 'hidden' : ''}><input type="checkbox" id="pin" ${pinned ? 'checked' : ''}> Always get this from ${esc(storeOf(i.store).name)}</label>` : ''}</div>
    <div><h3 id="ql">How much?</h3><div class="qtyrow"><button data-act="less" aria-label="Less">−</button><input type="text" id="qty" dir="auto" aria-labelledby="ql" value="${esc(i.qty)}" placeholder="1"><button data-act="more" aria-label="More">+</button></div></div>
    <label class="f">Name <input type="text" id="name" dir="auto" value="${esc(i.name)}"></label>
    <label class="f">Note <input type="text" id="note" dir="auto" value="${esc(i.note)}" placeholder="Brand, size, the green one…"></label>
    <div class="two"><button class="btn danger" data-act="remove">Remove</button><button class="btn" data-act="close">Done</button></div>`);
}

function readItemSheet() {
  const i = editing && item(editing);
  if (!i || !$('name')) return;
  const name = $('name').value.trim();
  if (name && name !== i.name) { i.name = name; if (!i.store) { const g = B.predict(state.mem, name, state.stores); i.store = g.store; i.also = g.also; i.why = g.why; } }
  const picks = [...document.querySelectorAll('#sheet .choose [aria-pressed=true]')].map((b) => b.dataset.store);
  if (picks.length && [...picks].sort().join() !== storesOf(i).sort().join()) place(i, picks);
  i.qty = $('qty').value.trim();
  i.note = $('note').value.trim();
  const pin = $('pin');
  if (pin && i.store && !i.also.length) {
    const key = keyOf(i);
    if (pin.checked && state.mem.pins[key] !== i.store) { B.learn(state.mem, key, i.store); state.mem.pins[key] = i.store; i.why = null; }
    if (!pin.checked) delete state.mem.pins[key];
  }
}
function keepEdits() { if (editing === 'settings') readStores(); else if (editing) readItemSheet(); }
/** Close the sheet, keeping what was typed, before doing something that shows a message. */
function shut() { keepEdits(); editing = null; sheet.close(); commit(); }
sheet.addEventListener('close', () => { if (editing) { keepEdits(); editing = null; commit(); } });
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

function step(by) {
  const q = $('qty'), m = B.latinDigits(q.value).trim().match(/^(\d+(?:[.,]\d+)?)?\s*(.*)$/);
  const now = m[1] ? parseFloat(m[1].replace(',', '.')) : 1;
  const jump = now >= 100 ? 50 : 1;
  const n = Math.max(jump, now + by * jump);
  q.value = m[2] ? `${n} ${m[2]}` : n === 1 ? '' : String(n);
}

function readStores() {
  for (const el of document.querySelectorAll('[data-storename]')) {
    const s = storeOf(el.dataset.storename), v = el.value.trim();
    if (s && v) s.name = v;
  }
}

function memoryNames() {
  const rows = [];
  for (const key of new Set([...Object.keys(state.mem.votes), ...Object.keys(state.mem.pins), ...Object.keys(state.mem.sets)])) {
    const name = state.mem.history[key]?.name || state.items.find((i) => keyOf(i) === key)?.name || B.concept(key)?.en || key.replace(/^x:/, '');
    const g = B.predict(state.mem, key.startsWith('x:') ? key.slice(2) : B.concept(key)?.en || key, state.stores);
    if (g.store) rows.push({ key, name: nice(name), in: [g.store, ...g.also].map(storeOf) });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

function settingsSheet(openMemory) {
  editing = 'settings';
  const known = memoryNames();
  open(`${head('Settings')}
    <div><h3>Your stores</h3><p>Tap the circle to change a colour. Removing a store sends its items back to be sorted again.</p>
      ${state.stores.map((s, n) => `<div class="storerow" style="--c:${s.color}"><button class="dot" data-act="color" data-store="${esc(s.id)}" aria-label="Change colour of ${esc(s.name)}"></button><input type="text" data-storename="${esc(s.id)}" aria-label="Store name" value="${esc(s.name)}"><button data-act="up" data-store="${esc(s.id)}" aria-label="Move ${esc(s.name)} up" ${n ? '' : 'disabled'}>↑</button><button data-act="dropstore" data-store="${esc(s.id)}" aria-label="Remove ${esc(s.name)}">×</button></div>`).join('')}
      <button class="btn quiet" data-act="addstore">Add a store</button></div>
    <details ${openMemory ? 'open' : ''}><summary>What Sabad has learned (${known.length})</summary>
      ${known.map((k) => `<div class="memo"><bdi>${esc(k.name)}</bdi>${k.in.map((s) => `<span style="--c:${s.color}">${esc(s.name)}</span>`).join('')}<button data-act="forget" data-key="${esc(k.key)}">Forget</button></div>`).join('') || '<p>Nothing yet. Put a few items in stores first.</p>'}</details>
    <div><h3>Share and back up</h3><p>Your list is saved on this phone only. Save a backup now and then, or to move to a new phone.</p>
      <div class="two"><button class="btn quiet" data-act="share">Share list</button><button class="btn quiet" data-act="backup">Save backup</button><button class="btn quiet" data-act="restore">Open backup</button><button class="btn" data-act="close">Done</button></div></div>`);
}

function historySheet() {
  editing = null;
  const days = B.boughtByDay(state.log, state.items);
  open(`${head('Bought')}
    ${days.map((d) => `<section class="day"><h3>${d.label}</h3>${d.entries.map((e) => {
      const s = storeOf(e.store);
      return `<div class="got"><span class="emoji" aria-hidden="true">${B.describe(e.name).emoji}</span><span class="name"><bdi>${esc(e.name)}</bdi>${e.qty ? ` <bdi class="qty">${esc(amount(e.qty))}</bdi>` : ''}</span>${s ? `<span class="from"><i class="dot" style="--c:${s.color}"></i>${esc(s.name)}</span>` : ''}<button data-act="again" data-name="${esc(e.name)}" aria-label="Add ${esc(e.name)} again">+</button></div>`;
    }).join('')}</section>`).join('') || '<p>Nothing in the last 7 days. Things you tick off show up here.</p>'}`);
}

async function share() {
  const part = (name, its) => its.length ? `${name}:\n${its.map((i) => `- ${i.qty ? i.qty + ' ' : ''}${i.name}${i.also.length ? `, or ${names(i.also)}` : ''}${i.note ? ` (${i.note})` : ''}`).join('\n')}` : '';
  const todo = state.items.filter((i) => !i.done);
  const text = [...state.stores.map((s) => part(s.name, todo.filter((i) => i.store === s.id))), part('Anywhere', todo.filter((i) => !i.store))].filter(Boolean).join('\n\n');
  shut();
  if (!text) return toast('Your list is empty, so there is nothing to share.');
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast('List copied. Paste it anywhere.'); }
  } catch (e) { if (e.name !== 'AbortError') toast('Could not share the list from this browser.'); }
}
function backup() {
  const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
  a.download = `sabad-${day}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const next = clean(JSON.parse(await f.text()));
    undoable(`Backup opened: ${next.items.length} items`, () => { state = next; view = 'all'; });
  } catch { toast("That file isn't a Sabad backup. Nothing was changed."); }
});

/* ---------- Clicks ---------- */

const ACTS = {
  tick: (el, id) => tick(id, el),
  edit: (el, id) => itemSheet(id),
  view: (el) => setView(el.dataset.view),
  finish,
  pick(el) { const p = picking.stores, x = el.dataset.store; picking.stores = p.includes(x) ? p.filter((y) => y !== x) : [...p, x]; render(); },
  picked(el, id) { const p = picking.stores; picking = { id: null, stores: [] }; assign(id, ...p); },
  later(el, id) { later = [...later.filter((x) => x !== id), id]; render(); },
  quick: (el) => addText(el.dataset.name),
  hint(el) {
    const cut = Math.max(...[',', '،', '\n'].map((c) => box.value.lastIndexOf(c)));
    const before = cut >= 0 ? box.value.slice(0, cut + 1) : '';
    box.value = ''; grow(); addText(before + el.dataset.name); box.focus();
  },
  history: historySheet,
  again(el) { addText(el.dataset.name); el.innerHTML = CHECK; el.disabled = true; el.setAttribute('aria-label', 'Added'); },
  settings: () => settingsSheet(),
  close: () => sheet.close(),
  move(el) {
    if ($('many').checked) { // tap stores on and off, but keep at least one
      const on = el.getAttribute('aria-pressed') === 'true';
      if (!on || document.querySelectorAll('#sheet .choose [aria-pressed=true]').length > 1) el.setAttribute('aria-pressed', !on);
      return;
    }
    const id = editing; shut();
    if (item(id).store !== el.dataset.store || item(id).why || item(id).also.length) assign(id, el.dataset.store); },
  less: () => step(-1),
  more: () => step(1),
  remove() { const id = editing; shut(); const i = item(id); undoable(`Removed ${i.name}`, () => { state.items = state.items.filter((x) => x.id !== i.id); }); },
  color(el) { readStores(); const s = storeOf(el.dataset.store); s.color = COLORS[(COLORS.indexOf(s.color) + 1) % COLORS.length]; commit(); settingsSheet(); },
  up(el) { readStores(); const n = state.stores.findIndex((s) => s.id === el.dataset.store); state.stores.splice(n - 1, 0, ...state.stores.splice(n, 1)); commit(); settingsSheet(); },
  addstore() {
    readStores();
    const s = { id: uid(), name: 'New store', color: COLORS.find((c) => !state.stores.some((x) => x.color === c)) || COLORS[0] };
    state.stores.push(s); commit(); settingsSheet();
    const f = document.querySelector(`[data-storename="${s.id}"]`); f.focus(); f.select();
  },
  dropstore(el) {
    const s = storeOf(el.dataset.store);
    shut();
    undoable(`Removed ${s.name}`, () => {
      state.stores = state.stores.filter((x) => x !== s);
      for (const i of state.items) {
        if (i.store === s.id) { i.store = i.also.shift() ?? null; i.why = null; }
        i.also = i.also.filter((x) => x !== s.id);
      }
      if (view === s.id) view = 'all';
    });
  },
  forget(el) { readStores(); delete state.mem.votes[el.dataset.key]; delete state.mem.pins[el.dataset.key]; delete state.mem.sets[el.dataset.key]; commit(); settingsSheet(true); },
  share, backup,
  restore: () => { shut(); $('file').click(); },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el) ACTS[el.dataset.act](el, el.closest('[data-id]')?.dataset.id);
});
document.addEventListener('change', (e) => {
  if (e.target.id !== 'many') return;
  const i = item(editing), pin = $('pin')?.closest('label');
  if (pin) pin.hidden = e.target.checked;
  if (!e.target.checked) for (const b of document.querySelectorAll('#sheet .choose button')) b.setAttribute('aria-pressed', b.dataset.store === i.store);
});
document.addEventListener('toggle', (e) => { const id = e.target.dataset?.done; if (id) openDone[e.target.open ? 'add' : 'delete'](id); }, true);

// Installed on an iPhone, the page is told the screen ends one status bar too early, which
// leaves a gap under the Add bar. Stretch it by what is missing, and only in that case.
function fitPhone() {
  const root = document.documentElement;
  const missing = navigator.standalone && innerWidth === screen.width ? screen.height - root.clientHeight : 0;
  root.classList.toggle('iphone', !!navigator.standalone);
  root.style.setProperty('--missing', (missing > 0 && missing <= 80 ? missing : 0) + 'px');
}
addEventListener('resize', fitPhone);
fitPhone();

endDay();
render();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && (location.hostname !== 'localhost' || location.search.includes('sw'))) navigator.serviceWorker.register('sw.js');

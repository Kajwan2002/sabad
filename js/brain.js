// Everything "smart" lives here, with no screen code, so it can be tested on its own.
import { CATALOG, AISLES } from './catalog.js';

const DAY = 864e5;
export const isPersian = (s) => /[\u0600-\u06FF]/.test(s);

/* ---------- Reading words ---------- */

export const latinDigits = (s) => s
  .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
  .replace(/٫/g, '.');

// Same word, however it was typed: Arabic vs Persian letters, half-spaces, umlauts, capitals.
export function norm(s) {
  return latinDigits(s).toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640\u0653-\u0655]/g, '')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإآٱ]/g, 'ا')
    .replace(/[\u200c\u200d\u200e\u200f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function stem(w) {
  if (isPersian(w)) return w.length > 4 ? w.replace(/(های|ها)$/, '') : w;
  if (w.length < 4) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/(oes|ches|shes|xes)$/.test(w)) return w.slice(0, -2);
  if (/[^s]s$/.test(w)) return w.slice(0, -1);
  return w;
}
const squash = (words) => words.map(stem).join('');
const words = (s) => norm(s).split(' ').filter(Boolean);

const INDEX = new Map();
export const CONFLICTS = [];
for (const c of CATALOG) {
  for (const group of Object.values(c.names)) {
    for (const name of group) {
      const k = squash(words(name));
      const had = INDEX.get(k);
      if (had && had !== c) CONFLICTS.push(`${name}: ${had.id} / ${c.id}`);
      else INDEX.set(k, c);
    }
  }
}
const KEYS = [...INDEX.keys()];
const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));
export const concept = (id) => BY_ID.get(id);

function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev; prev = row;
  }
  return prev[b.length];
}

function fuzzy(k) {
  if (k.length < 5) return null;
  const max = k.length >= 9 ? 2 : 1;
  let best = null, score = max + 1;
  for (const cand of KEYS) {
    if (cand.length < 5 || cand[0] !== k[0]) continue;
    const d = distance(k, cand, max);
    if (d < score) { score = d; best = cand; }
  }
  return best && INDEX.get(best);
}

// The product a longer phrase is mostly about. English and German put the main word last
// ("cherry tomato"), Persian puts it first ("شیر بادام").
function headWord(ws, persian) {
  for (let n = ws.length - 1; n >= 1; n--) {
    const starts = Array.from({ length: ws.length - n + 1 }, (_, i) => i);
    if (!persian) starts.reverse();
    for (const i of starts) {
      const k = squash(ws.slice(i, i + n));
      if (k.length >= (persian ? 2 : 3) && INDEX.has(k)) return INDEX.get(k);
    }
  }
  const last = ws.at(-1) || '';
  if (!persian && last.length >= 7) { // German compounds: Weidemilch -> Milch
    for (let i = 2; i <= last.length - 4; i++) {
      const hit = INDEX.get(stem(last.slice(i)));
      if (hit) return hit;
    }
  }
  return null;
}

/** What is this text? `key` is its identity for learning; `exact` means we know the product. */
export function resolve(text) {
  const ws = words(text);
  const k = squash(ws);
  const hit = INDEX.get(k);
  if (hit) return { key: hit.id, concept: hit, exact: true };
  const near = fuzzy(k);
  if (near) return { key: near.id, concept: near, exact: false };
  return { key: 'x:' + ws.map(stem).join(' '), concept: headWord(ws, isPersian(text)), exact: false };
}

export function describe(text) {
  const r = resolve(text);
  const aisle = r.concept?.aisle || 'other';
  return { ...r, aisle, emoji: r.concept?.emoji || AISLES.find((a) => a.id === aisle).emoji };
}

/* ---------- Reading what was typed ---------- */

const UNITS = 'kg|kilos?|g|gr|grams?|gramm|l|lit(?:er|re)s?|ml|cl|packs?|packets?|packung(?:en)?|pck|bottles?|flaschen?|cans?|dosen?|bags?|boxe?s?|jars?|gl[aä]ser|pcs|pieces?|st[uü]ck|stk|bunch(?:es)?|bund|dozen|کیلوگرم|کیلو|گرم|لیتر|بسته|عدد|تا|دونه|دانه|بطری|قوطی|شیشه|پاکت|دسته';
const NUM = '\\d+(?:[.,/]\\d+)?';
const FIRST = new RegExp(`^(${NUM})\\s*(?:[x×]\\s*)?(?:(${UNITS})(?=\\s))?\\s+(?:of\\s+)?(.+)$`, 'iu');
const FIRSTX = new RegExp(`^(${NUM})\\s*[x×]\\s*()(.+)$`, 'iu');
const LAST = new RegExp(`^(.+?)\\s+[(]?[x×]?\\s*(${NUM})\\s*[x×]?\\s*(${UNITS})?[)]?$`, 'iu');
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10, یک: 1, یه: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, ده: 10, نیم: 0.5, zwei: 2, drei: 3 };

export function parseItem(raw) {
  const text = raw.replace(/^\s*(?:[-*•–]\s*)?(?:\[[ xX]?\]\s*)?/, '').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  if (resolve(text).exact) return { name: text, qty: '' };
  let t = latinDigits(text);
  const [w, ...rest] = t.split(' ');
  if (rest.length && WORDS[w.toLowerCase()]) t = WORDS[w.toLowerCase()] + ' ' + rest.join(' ');
  let m = t.match(FIRSTX) || t.match(FIRST);
  if (m) return { name: m[3].trim(), qty: (m[1] + ' ' + (m[2] || '')).trim() };
  m = t.match(LAST);
  if (m) return { name: m[1].trim(), qty: (m[2] + ' ' + (m[3] || '')).trim() };
  return { name: text, qty: '' };
}

function storeNamed(text, stores) {
  const n = norm(text).replace(/ /g, '');
  if (!n) return null;
  return stores.find((s) => norm(s.name).replace(/ /g, '') === n)
    || (n.length >= 5 && stores.find((s) => { const m = norm(s.name).replace(/ /g, ''); return m[0] === n[0] && distance(m, n, 1) <= 1; })) || null;
}

// "milk and eggs" is two things; "salt and vinegar chips" is one.
function splitAnd(piece) {
  if (resolve(piece).exact) return [piece];
  const parts = piece.split(/\s+(?:and|und|&|و)\s+/i);
  if (parts.length < 2) return [piece];
  const known = parts.every((p) => { const i = parseItem(p); return i && resolve(i.name).exact; });
  return known ? parts : [piece];
}

// "milk rewe kaufland", "milk from rewe or kaufland", "milk rewe/kaufland"
function trailingStores(piece, stores) {
  let ws = piece.split(/\s+/);
  const slash = ws.at(-1).split('/');
  if (slash.length > 1 && slash.every((x) => storeNamed(x.replace(/^@/, ''), stores))) ws = [...ws.slice(0, -1), ...slash];
  const found = [];
  for (let again = true; again;) {
    again = false;
    for (let n = Math.min(3, ws.length - 1); n >= 1; n--) {
      const s = storeNamed(ws.slice(-n).join(' ').replace(/^@/, ''), stores);
      if (!s) continue;
      ws = ws.slice(0, -n);
      if (!found.includes(s.id)) found.unshift(s.id);
      while (ws.length > 1 && /^(from|at|or|and|von|bei|oder|und|از|یا|و|@|&|\/|\+)$/i.test(ws.at(-1))) ws.pop();
      again = true;
      break;
    }
  }
  return { body: ws.join(' '), found };
}

/** Turn typed or pasted text into items. Understands lists, quantities and store names. */
export function parseInput(text, stores) {
  const out = [];
  let section = null;
  for (let line of text.split(/\n/)) {
    line = line.trim();
    if (!line) continue;
    const head = line.match(/^#*\s*([^:]+?)\s*:\s*(.*)$/);
    const named = head && storeNamed(head[1], stores);
    if (named) { section = named.id; line = head[2]; if (!line) continue; }
    else {
      const alone = /\n/.test(text.trim()) && storeNamed(line, stores);
      if (alone) { section = alone.id; continue; }
    }
    for (const chunk of line.split(/[،;؛]|(?<!\d),|,(?!\d)/)) {
      for (const piece of splitAnd(chunk.trim())) {
        const { body, found } = trailingStores(piece, stores);
        const item = parseItem(body);
        if (item) out.push({ ...item, store: found[0] ?? section, also: found.slice(1) });
      }
    }
  }
  return out;
}

/* ---------- Learning which store ---------- */

export const newMemory = () => ({ votes: {}, pins: {}, sets: {}, history: {}, routes: {}, trips: {} });

const FADE = 0.6, CAP = 2.5;

/** You put this item in this store. Old choices fade, so habits can change. */
export function learn(mem, key, store) {
  const v = mem.votes[key] ||= {};
  for (const s in v) { v[s] *= FADE; if (v[s] < 0.05) delete v[s]; }
  v[store] = (v[store] || 0) + 1;
  if (mem.pins[key] && mem.pins[key] !== store) delete mem.pins[key];
  delete mem.sets[key];
}

/** The same, for something you can get in any of several stores. */
export function learnStores(mem, key, stores) {
  learn(mem, key, stores[0]);
  if (stores.length > 1) { mem.sets[key] = [...stores]; delete mem.pins[key]; }
}

// Several stores for one item: the one you use most comes first.
function several(mem, key, alive) {
  const set = (mem.sets[key] || []).filter((s) => alive.has(s));
  if (!set.length) return null;
  const store = top(mem.votes[key], new Set(set))?.store || set[0];
  return { store, also: set.filter((s) => s !== store) };
}

function top(votes, alive) {
  let best = null, sum = 0;
  for (const [s, w] of Object.entries(votes || {})) {
    if (!alive.has(s)) continue;
    sum += w;
    if (!best || w > best.w) best = { store: s, w };
  }
  return best && { ...best, share: best.w / sum };
}

/** Best store for an item, plus any others that have it (`also`).
    `why` says how sure we are: pin, habit, then two kinds of guess. */
export const predict = (mem, text, stores) => ({ also: [], ...guess(mem, text, stores) });

function guess(mem, text, stores) {
  const alive = new Set(stores.map((s) => s.id));
  const r = resolve(text);
  if (alive.has(mem.pins[r.key])) return { store: mem.pins[r.key], why: 'pin' };
  const many = several(mem, r.key, alive);
  if (many) return { ...many, why: 'habit' };
  const own = top(mem.votes[r.key], alive);
  if (own) return { store: own.store, why: 'habit' };

  if (r.concept && r.concept.id !== r.key) { // "cherry tomatoes bio" -> what you do with tomatoes
    const both = several(mem, r.concept.id, alive);
    if (both) return { ...both, why: 'similar' };
    const parent = alive.has(mem.pins[r.concept.id]) ? { store: mem.pins[r.concept.id] } : top(mem.votes[r.concept.id], alive);
    if (parent) return { store: parent.store, why: 'similar' };
  }
  const mine = new Set(r.key.replace(/^x:/, '').split(' '));
  if (r.key.startsWith('x:')) { // shares half its words with something you've sorted
    let best = null;
    for (const key in mem.votes) {
      if (!key.startsWith('x:')) continue;
      const other = key.slice(2).split(' ');
      const both = other.filter((w) => mine.has(w)).length;
      const score = both / (mine.size + other.length - both);
      const t = top(mem.votes[key], alive);
      if (t && score >= 0.5 && (!best || score > best.score)) best = { store: t.store, score };
    }
    if (best) return { store: best.store, why: 'similar' };
  }
  if (r.concept) { // where you buy the rest of that aisle
    const tally = {};
    let n = 0;
    for (const key in mem.votes) {
      const aisle = (BY_ID.get(key) || resolve(key.replace(/^x:/, '')).concept)?.aisle;
      const t = aisle === r.concept.aisle && top(mem.votes[key], alive);
      if (t) { tally[t.store] = (tally[t.store] || 0) + 1; n++; }
    }
    const t = top(tally, alive);
    if (n >= 2 && t.share >= 0.7) return { store: t.store, why: 'aisle' };
  }
  return { store: null, why: null };
}

/* ---------- Shopping: history, restock, route ---------- */

/** Ticked off in a store. Remembers when, and quietly confirms the store. */
export function bought(mem, { key, name, store, aisle }, now = Date.now()) {
  const h = mem.history[key] ||= { name, times: [] };
  h.name = name;
  h.times = [...h.times, now].slice(-20);
  if (!store) return;
  const v = mem.votes[key];
  if (!v) learn(mem, key, store);
  else if (mem.sets[key]) { for (const s in v) v[s] *= 0.8; v[store] = (v[store] || 0) + 0.5; }
  else if (Object.entries(v).sort((a, b) => b[1] - a[1])[0]?.[0] === store) v[store] = Math.min(CAP, v[store] + 0.3);
  const trip = mem.trips[store];
  if (trip && now - trip.last > DAY / 8) endTrip(mem, store);
  const t = mem.trips[store] ||= { seq: [], last: now };
  t.last = now;
  if (!t.seq.includes(aisle)) t.seq.push(aisle);
}

export function unbought(mem, key, at) {
  const h = mem.history[key];
  if (!h) return;
  h.times = h.times.filter((t) => t !== at);
  if (!h.times.length) delete mem.history[key];
}

/** The order you ticked aisles in becomes the order that store is listed in. */
export function endTrip(mem, store) {
  const trip = mem.trips[store];
  delete mem.trips[store];
  if (!trip || trip.seq.length < 3) return;
  const route = mem.routes[store] ||= {};
  trip.seq.forEach((aisle, i) => {
    const pos = i / (trip.seq.length - 1);
    route[aisle] = aisle in route ? (route[aisle] + pos) / 2 : pos;
  });
}

export function aisleOrder(mem, store) {
  const route = mem.routes[store] || {};
  const pos = (id, i) => route[id] ?? i / (AISLES.length - 1);
  return AISLES.map((a, i) => [a.id, pos(a.id, i)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
}

const dayOf = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };

/** Things you buy regularly that are about due again. */
export function runningLow(mem, onList, now = Date.now()) {
  const out = [];
  for (const [key, h] of Object.entries(mem.history)) {
    const days = [...new Set(h.times.map(dayOf))].sort((a, b) => a - b);
    if (onList.has(key) || days.length < 3) continue;
    const gaps = days.slice(1).map((d, i) => d - days[i]).sort((a, b) => a - b);
    const every = gaps[Math.floor(gaps.length / 2)];
    const since = dayOf(now) - days.at(-1);
    if (since >= every * 0.9 && since <= every * 4) out.push({ key, name: h.name, every, since, late: since / every });
  }
  return out.sort((a, b) => b.late - a.late).slice(0, 6);
}

/** Suggestions while typing: your own things first, then the dictionary. */
export function suggest(mem, typed, onList, limit = 6) {
  const q = norm(typed);
  const mine = Object.entries(mem.history).filter(([k]) => !onList.has(k)).sort((a, b) => b[1].times.length - a[1].times.length);
  if (!q) return mine.slice(0, limit).map(([key, h]) => ({ key, name: h.name }));
  const out = [], seen = new Set(onList);
  const push = (key, name) => { if (!seen.has(key) && out.length < limit) { seen.add(key); out.push({ key, name }); } };
  for (const [key, h] of mine) if (norm(h.name).startsWith(q)) push(key, h.name);
  const langs = isPersian(typed) ? ['fa'] : ['en', 'fi'];
  for (const lang of langs) {
    const hits = CATALOG.map((c) => [c, c.names[lang].find((n) => norm(n).startsWith(q))]).filter((h) => h[1]);
    hits.sort((a, b) => a[1].length - b[1].length); // the plain product before its variations
    for (const [c, hit] of hits) push(c.id, lang === 'fi' ? c.fa : hit);
  }
  return out;
}

/* ---------- What you bought, last 7 days ---------- */

const DAYS = 7;
// Local midnight, n days back. Counted by calendar, so clock changes don't shift it.
const midnight = (now, back = 0) => { const d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back).getTime(); };
const receipt = (i) => ({ name: i.name, qty: i.qty, store: i.at ?? i.store, when: i.done });

/** Add cleared items to the log and drop everything older than 7 days. */
export const archive = (log, items, now = Date.now()) =>
  [...log, ...items.filter((i) => i.done).map(receipt)].filter((e) => e.when >= midnight(now, DAYS - 1));

/** Ticked before today: these leave the list when the day is over. */
export const fromEarlierDays = (items, now = Date.now()) => items.filter((i) => i.done && i.done < midnight(now));

/** The log plus what is ticked right now, newest day first. */
export function boughtByDay(log, items, now = Date.now()) {
  const all = archive(log, items, now), out = [];
  for (let n = 0; n < DAYS; n++) {
    const from = midnight(now, n), to = midnight(now, n - 1);
    const entries = all.filter((e) => e.when >= from && e.when < to).sort((a, b) => b.when - a.when);
    const label = n === 0 ? 'Today' : n === 1 ? 'Yesterday' : new Date(from).toLocaleDateString('en-GB', { weekday: 'long' });
    if (entries.length) out.push({ label, entries });
  }
  return out;
}

/* ---------- German closing days ---------- */

function holidays(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  const map = { '1-1': "New Year's Day", '5-1': 'Labour Day', '10-3': 'German Unity Day', '12-25': 'Christmas Day', '12-26': 'second day of Christmas' };
  const add = (off, name) => { const t = new Date(y, month - 1, day + off); map[`${t.getMonth() + 1}-${t.getDate()}`] = name; };
  add(-2, 'Good Friday'); add(1, 'Easter Monday'); add(39, 'Ascension Day'); add(50, 'Whit Monday');
  return map;
}
export const closedReason = (d) => holidays(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`] || (d.getDay() === 0 ? 'Sunday' : null);

/** A warning when shops are shut today or tomorrow (Sundays and nationwide holidays). */
export function closingNotice(now = new Date()) {
  const at = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const today = closedReason(at(0)), tomorrow = closedReason(at(1));
  if (!today && !tomorrow) return null;
  let n = today ? 0 : 1;
  while (closedReason(at(n))) n++;
  const opens = n === 1 ? 'tomorrow' : at(n).toLocaleDateString('en-GB', { weekday: 'long' });
  return today ? `Shops closed until ${opens} (${today})`
    : `Shops closed tomorrow (${tomorrow}), open ${opens}`;
}

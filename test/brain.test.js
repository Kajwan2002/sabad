import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../js/brain.js';
import { CATALOG } from '../js/catalog.js';

const stores = [{ id: 'dm', name: 'DM' }, { id: 'ross', name: 'Rossmann' }, { id: 'rewe', name: 'REWE' }, { id: 'kauf', name: 'Kaufland' }];
const id = (t) => B.resolve(t).concept?.id;
const key = (t) => B.resolve(t).key;
const items = (t) => B.parseInput(t, stores).map((i) => [i.name, i.qty, i.store].map((x) => x ?? '').join('|'));

test('no two products claim the same word', () => assert.deepEqual(B.CONFLICTS, []));

test('the same product in three languages is one thing', () => {
  for (const t of ['milk', 'Milk', 'شیر', 'شير', 'Milch', 'shir']) assert.equal(key(t), 'milk', t);
  for (const t of ['toothpaste', 'tooth paste', 'خمیر دندان', 'خمیردندان', 'خمیر‌دندان', 'Zahnpasta']) assert.equal(key(t), 'toothpaste', t);
  for (const t of ['egg', 'eggs', 'تخم مرغ', 'تخم‌مرغ', 'Eier']) assert.equal(key(t), 'eggs', t);
});

test('plurals and typos', () => {
  for (const t of ['tomato', 'tomatos', 'tomatoes', 'tomatoe', 'گوجه‌ها']) assert.equal(key(t), 'tomato', t);
  assert.equal(key('shampo'), 'shampoo');
  assert.equal(key('brocoli'), 'broccoli');
  assert.equal(key('strawbery'), 'strawberry');
  assert.equal(key('peas'), 'peas');
  assert.equal(key('pears'), 'pear');
});

test('main word of a longer phrase, in each language', () => {
  assert.equal(id('organic whole milk'), 'milk');
  assert.equal(id('شیر کم چرب'), 'milk');
  assert.equal(id('Weidemilch'), 'milk');
  assert.notEqual(key('organic whole milk'), 'milk');
  assert.equal(id('phone charger'), undefined);
});

test('quantities', () => {
  assert.deepEqual(items('2 milk'), ['milk|2|']);
  assert.deepEqual(items('milk x2'), ['milk|2|']);
  assert.deepEqual(items('2x milk'), ['milk|2|']);
  assert.deepEqual(items('500g rice'), ['rice|500 g|']);
  assert.deepEqual(items('rice 1,5 kg'), ['rice|1,5 kg|']);
  assert.deepEqual(items('2 bottles of water'), ['water|2 bottles|']);
  assert.deepEqual(items('۲ کیلو برنج'), ['برنج|2 کیلو|']);
  assert.deepEqual(items('دو تا نان'), ['نان|2 تا|']);
  assert.deepEqual(items('7 up'), ['7 up||']);
});

test('several items at once', () => {
  assert.deepEqual(items('milk, 2 eggs، نان'), ['milk||', 'eggs|2|', 'نان||']);
  assert.deepEqual(items('milk,2 eggs'), ['milk||', 'eggs|2|']);
  assert.deepEqual(items('شیر و نان'), ['شیر||', 'نان||']);
  assert.deepEqual(items('salt and vinegar chips'), ['salt and vinegar chips||']);
});

test('store names in the text', () => {
  assert.deepEqual(items('shampoo dm'), ['shampoo||dm']);
  assert.deepEqual(items('soap from rossman'), ['soap||ross']);
  assert.deepEqual(items('milk 2 rewe'), ['milk|2|rewe']);
  assert.deepEqual(items('شامپو @dm'), ['شامپو||dm']);
  assert.deepEqual(items('DM:\n- [ ] soap\n- [x] floss\nRewe\nmilk'), ['soap||dm', 'floss||dm', 'milk||rewe']);
});

test('learns a store across languages', () => {
  const m = B.newMemory();
  assert.equal(B.predict(m, 'milk', stores).store, null);
  B.learn(m, key('milk'), 'rewe');
  assert.deepEqual(B.predict(m, 'شیر', stores), { also: [], store: 'rewe', why: 'habit' });
  assert.equal(B.predict(m, 'organic milk', stores).why, 'similar');
});

test('an early correction wins at once, a strong habit needs two', () => {
  const m = B.newMemory();
  B.learn(m, 'milk', 'rewe'); B.learn(m, 'milk', 'kauf');
  assert.equal(B.predict(m, 'milk', stores).store, 'kauf');
  for (let i = 0; i < 5; i++) B.learn(m, 'milk', 'rewe');
  B.learn(m, 'milk', 'kauf');
  assert.equal(B.predict(m, 'milk', stores).store, 'rewe');
  B.learn(m, 'milk', 'kauf');
  assert.equal(B.predict(m, 'milk', stores).store, 'kauf');
});

test('guesses new things from the same aisle, ignores deleted stores', () => {
  const m = B.newMemory();
  B.learn(m, 'shampoo', 'dm'); B.learn(m, 'soap', 'dm');
  assert.deepEqual(B.predict(m, 'خمیر دندان', stores), { also: [], store: 'dm', why: 'aisle' });
  assert.equal(B.predict(m, 'milk', stores).store, null);
  assert.equal(B.predict(m, 'shampoo', stores.slice(1)).store, null);
});

test('running low after a regular rhythm', () => {
  const m = B.newMemory(), now = new Date(2026, 5, 30, 12).getTime(), day = 864e5;
  for (const d of [28, 21, 14, 7]) B.bought(m, { key: 'milk', name: 'شیر', store: 'rewe', aisle: 'dairy' }, now - d * day);
  B.bought(m, { key: 'salt', name: 'salt', store: 'rewe', aisle: 'spices' }, now - 9 * day);
  assert.deepEqual(B.runningLow(m, new Set(), now).map((x) => [x.name, x.every]), [['شیر', 7]]);
  assert.equal(B.runningLow(m, new Set(['milk']), now).length, 0);
});

test('learns the walking route of a store', () => {
  const m = B.newMemory();
  ['drinks', 'dairy', 'produce'].forEach((aisle, i) => B.bought(m, { key: aisle, name: aisle, store: 'rewe', aisle }, 1000 + i));
  B.endTrip(m, 'rewe');
  const o = B.aisleOrder(m, 'rewe');
  assert.ok(o.indexOf('drinks') < o.indexOf('dairy') && o.indexOf('dairy') < o.indexOf('produce'));
  assert.equal(B.aisleOrder(m, 'dm')[0], 'produce');
});

test('German closing days', () => {
  assert.match(B.closingNotice(new Date(2026, 11, 25)), /until Monday \(Christmas Day\)/);
  assert.match(B.closingNotice(new Date(2026, 11, 24)), /tomorrow.*Monday/);
  assert.equal(B.closingNotice(new Date(2026, 5, 30)), null);
  assert.equal(B.closedReason(new Date(2026, 3, 3)), 'Good Friday');
  assert.equal(B.closedReason(new Date(2027, 2, 29)), 'Easter Monday');
});

test('suggestions follow the script you type in', () => {
  const m = B.newMemory();
  assert.ok(B.suggest(m, 'tom', new Set()).some((s) => s.name === 'tomatoes'));
  assert.ok(B.suggest(m, 'گو', new Set()).some((s) => s.key === 'tomato'));
  assert.equal(B.suggest(m, 'سی', new Set())[0].name.length, 3);
  assert.ok(!B.suggest(m, 'mil', new Set(['milk'])).some((s) => s.key === 'milk'));
});

test('suggestions are never in German', () => {
  assert.deepEqual(B.suggest(B.newMemory(), 'Kartof', new Set()), []);
});

test('only emojis that older devices can draw', () => {
  const ok = [0x1fa79, 0x1fa92]; // plaster, razor (2019)
  const bad = CATALOG.filter((c) => [...c.emoji].some((ch) => { const n = ch.codePointAt(0); return (n >= 0x1fa70 && !ok.includes(n)) || n === 0x200d; }));
  assert.deepEqual(bad.map((c) => c.id + c.emoji), []);
});

test('one item, several stores: typing it', () => {
  const both = (t) => B.parseInput(t, stores).map((i) => [i.name, i.qty, i.store, ...i.also].join('|'));
  for (const t of ['milk rewe kaufland', 'milk from rewe or kaufland', 'milk rewe/kaufland', 'milk rewe and kaufland', 'milk @rewe @kaufland']) assert.deepEqual(both(t), ['milk||rewe|kauf'], t);
  assert.deepEqual(both('شیر از rewe یا kaufland'), ['شیر||rewe|kauf']);
  assert.deepEqual(both('2 milk rewe kaufland, soap dm'), ['milk|2|rewe|kauf', 'soap||dm']);
  assert.deepEqual(both('1/2 kg rice'), ['rice|1/2 kg|']);
});

test('one item, several stores: remembering it', () => {
  const m = B.newMemory();
  for (let i = 0; i < 5; i++) B.learn(m, 'milk', 'rewe');
  B.learnStores(m, 'milk', ['kauf', 'rewe']);
  assert.deepEqual(B.predict(m, 'شیر', stores), { also: ['kauf'], store: 'rewe', why: 'habit' });
  assert.deepEqual(B.predict(m, 'organic milk', stores).also, ['kauf']);
  for (let i = 0; i < 4; i++) B.bought(m, { key: 'milk', name: 'milk', store: 'kauf', aisle: 'dairy' }, i * 1000);
  assert.deepEqual(B.predict(m, 'milk', stores), { also: ['rewe'], store: 'kauf', why: 'habit' });
  assert.deepEqual(B.predict(m, 'milk', stores.filter((s) => s.id !== 'kauf')), { also: [], store: 'rewe', why: 'habit' });
  B.learn(m, 'milk', 'dm'); // choosing a single store ends it
  assert.deepEqual(B.predict(m, 'milk', stores).also, []);
});

test('history: days, order and the 7 day limit', () => {
  const now = new Date(2026, 11, 25, 15).getTime();
  const at = (back, h) => new Date(2026, 11, 25 - back, h).getTime();
  const it = (name, done, extra) => ({ name, qty: '', store: 'rewe', done, ...extra });
  const items = [it('milk', at(0, 9)), it('eggs', at(1, 23), { at: 'kauf' }), it('rice', 0)];
  assert.deepEqual(B.fromEarlierDays(items, now).map((i) => i.name), ['eggs']);
  const log = B.archive([], [it('old', at(7, 23)), it('edge', at(6, 0)), it('bread', at(1, 8))], now);
  assert.deepEqual(log.map((e) => e.name), ['edge', 'bread']);
  assert.deepEqual(B.boughtByDay(log, items, now).map((d) => [d.label, ...d.entries.map((e) => e.name + '@' + e.store)]),
    [['Today', 'milk@rewe'], ['Yesterday', 'eggs@kauf', 'bread@rewe'], ['Saturday', 'edge@rewe']]);
});

/**
 * The Crown's representative at work, and who is head of state: Royal Assent on the desk (given,
 * reserved, refused; cleared at year end), the year's duties, the ex officio order, and the
 * national-government card's head-of-state lines for realms, republics and divergent worlds.
 *
 *   node tests/viceregal.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { headOfState } from '../src/modules/politics/viceregal/HeadOfState.js';
import { billsOnDesk, viceRegalPost, dutiesNow, reserveIsLive } from '../src/modules/politics/viceregal/Duties.js';
import { assentIsYours, awaitAssent } from '../src/modules/politics/viceregal/Desk.js';
import { governmentCard } from '../src/ui/views/GovernmentCard.js';
import { viceRegalCard } from '../src/ui/views/ViceRegalCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId, startYear, seed = 7) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear });
  state.legal.record = [];
  return { engine, state, ctx: engine.context() };
}
const clear = (engine, state) => { for (let k = 0; k < 12 && state.prompts.length; k++) { const q = state.prompts[0]; engine.resolvePrompt(q.id, q.options[0].id); } state.prompts = []; };
const year = (engine, state) => { clear(engine, state); state.stats.health = 95; engine.ageUp(); };
const gg = (countryId, startYear, seed) => {
  const x = life(countryId, startYear, seed);
  x.state.character.age = 55;
  x.ctx.emit('politics:take', { officeId: { CA: 'ca_gg', AU: 'au_gg', NZ: 'nz_gg' }[countryId], appointed: true });
  return x;
};
/** A passed bill, put on the desk the way the legislature does. */
function deskBill(state) {
  const body = Object.values(state.legislature.bodies).find((b) => b.level === 'federal' && (b.bills ?? []));
  const bill = { id: `bill_t${body.bills.length}`, level: 'federal', where: state.character.countryId, lawId: 'minimumWage', direction: 'up', value: 15, sponsor: 'Government', stage: 'floor' };
  body.bills.push(bill);
  awaitAssent(state, bill);
  return bill;
}

const tests = {
  'head of state: the monarch with the realm style, and the Governor-General'() {
    const { engine, state } = gg('CA', 1940, 3);
    year(engine, state);
    const y = state.character.birthYear + state.character.age;
    const h = headOfState(state);
    assert.equal(h[0].role, 'Head of state');
    assert.match(h[0].name, /King|Queen/);
    if (y >= 1953) assert.match(h[0].note, /of Canada$/);
    assert.equal(h[1].role, 'Governor General');
    assert.ok(h[1].you, 'you hold it');
    const html = governmentCard(state);
    if (html) assert.match(html, /Head of state/);
  },
  'head of state: real presidents by year, the Free State\'s King, the in-game republic'() {
    const de = life('DE', 1960, 4);
    de.state.character.birthYear = 1960 - de.state.character.age;
    const at = (s, y) => { s.character.birthYear = y - s.character.age; return headOfState(s); };
    assert.equal(at(de.state, 1960)[0].name, 'Heinrich Lübke');
    assert.equal(at(de.state, 2020)[0].name, 'Frank-Walter Steinmeier');
    assert.equal(at(de.state, 1930)[0].role, 'Reichspräsident');
    const ie = life('IE', 1930, 5);
    const free = at(ie.state, 1930);
    assert.equal(free[0].name, 'King George V');
    assert.equal(free[1].name, 'James McNeill');
    assert.equal(at(ie.state, 2015)[0].name, 'Michael D. Higgins');
    const ind = life('IN', 1900, 6);
    assert.deepEqual(at(ind.state, 1900).filter((r) => /President/.test(r.role)), [], 'no President of India before 1950');
    assert.equal(at(ind.state, 1955)[0].name, 'Rajendra Prasad');
    const us = life('US', 1990, 7);
    assert.deepEqual(headOfState(us.state), [], 'the executive line is already the head of state');
    // A realm that voted itself a republic in this world.
    const au = life('AU', 1990, 8);
    au.state.world.republics = { AU: { year: 1999 } };
    year(au.engine, au.state);
    const r = headOfState(au.state);
    assert.equal(r[0].role, 'President');
    assert.ok(au.state.world.headsOfState?.AU?.name, 'an NPC president was chosen');
  },
  'Royal Assent: bills wait on the desk; assent, refusal, and the year-end clearing'() {
    const { engine, state } = gg('CA', 1990, 9);
    assert.ok(assentIsYours(state, 'federal', 'CA'));
    assert.ok(!assentIsYours(state, 'state', 'CA'));
    const a = deskBill(state);
    const b = deskBill(state);
    const c = deskBill(state);
    clear(engine, state);
    assert.equal(billsOnDesk(state).length, 3);
    assert.match(viceRegalCard(state), /Awaiting Royal Assent/);
    engine.dispatch('viceRegalDuties.assent', a.id);
    assert.equal(a.stage, 'law');
    const before = state.politics.office.approval;
    engine.dispatch('viceRegalDuties.refuse', b.id);
    assert.equal(b.stage, 'dead');
    assert.ok(!reserveIsLive('ca_gg', 1990));
    if (state.politics.office?.id === 'ca_gg') assert.ok(state.politics.office.approval < before, 'refusal costs dearly');
    // Left on the desk: assent at year end, on advice.
    year(engine, state);
    assert.equal(c.stage, 'law');
  },
  'reservation: a live power in early Canada, answered the next year'() {
    const { engine, state } = gg('CA', 1870, 10);
    state.character.birthYear = 1870 - state.character.age;
    assert.ok(reserveIsLive('ca_gg', 1870));
    clear(engine, state);
    const bill = deskBill(state);
    engine.dispatch('viceRegalDuties.reserve', bill.id);
    assert.equal(bill.stage, 'reserved');
    assert.equal(state.politics.office.id, 'ca_gg', 'a live power: no recall');
    year(engine, state);
    assert.ok(['law', 'dead'].includes(bill.stage), bill.stage);
  },
  'duties: era-gated, once a year, and the ex officio Order of Canada'() {
    const { engine, state } = gg('CA', 1990, 11);
    year(engine, state);
    const post = viceRegalPost(state);
    assert.ok(post, 'still in office');
    const ids = dutiesNow(state).map(([id]) => id);
    for (const id of ['throne', 'investiture', 'colours', 'credentials', 'stateVisit', 'awards']) assert.ok(ids.includes(id), id);
    assert.ok(state.honors.some((h) => h.id === 'order.CA.cc'), 'Chancellor and Principal Companion of the Order of Canada');
    clear(engine, state);
    const approval = state.politics.office.approval;
    engine.dispatch('viceRegalDuties.duty', 'throne');
    engine.dispatch('viceRegalDuties.duty', 'throne');
    assert.equal(state.yearly['viceRegalDuties.throne'], 1, 'once a year');
    assert.ok(state.politics.office.approval >= approval);
    engine.dispatch('viceRegalDuties.duty', 'patron');
    assert.equal(state.politics.office.vr.patronages.length, 1);
    // A lieutenant governor has no colours or state visits; an 1880 Governor General no state visit.
    const old = gg('CA', 1880, 12);
    old.state.character.birthYear = 1880 - old.state.character.age;
    assert.ok(!dutiesNow(old.state).some(([id]) => ['stateVisit', 'awards', 'credentials'].includes(id)));
    // The generic "constitutional court" duty no longer reaches a Governor-General.
    for (let i = 0; i < 3 && state.politics.office?.id === 'ca_gg'; i++) {
      year(engine, state);
      assert.ok(!state.prompts.some((p) => p.type === 'executive.headDuty'));
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) { console.log(`\n✘ ${failed} viceregal test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} viceregal tests passed`);

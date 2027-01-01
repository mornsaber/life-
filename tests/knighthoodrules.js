/**
 * The rules of knighthood and the baronetage: no Knight Bachelor for a knight of an order or for a
 * foreign national (an honorary KBE instead, no "Sir"), who counts as a British subject by year,
 * promotions within an order, and a baronetcy that passes to the heir male (or dies out).
 *
 *   node tests/knighthoodrules.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { honoursList, award, ORDERS, CHIVALRY, styledName, postNominals } from '../src/modules/world/Honours.js';
import { ladderTiers } from '../src/modules/world/HonoursOfTheDay.js';
import { britishStanding, isOrderKnight, mayBeKnightBachelor } from '../src/modules/world/HonoursRules.js';
import { awardForeign } from '../src/modules/world/ForeignAwards.js';
import { HonoursForfeitureModule } from '../src/modules/world/HonoursForfeiture.js';
import { inheritanceLawLines } from '../src/modules/people/InheritanceLaw.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ year = 2000, age = 60, countryId = 'GB', gender = 'male', citizenships } = {}, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, gender, startYear: year - age });
  state.character.age = age;
  if (citizenships) state.character.citizenships = citizenships;
  state.legal.record = [];
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const always = (ctx) => ({ ...ctx, rng: Object.assign(Object.create(Object.getPrototypeOf(ctx.rng)), ctx.rng, { chance: () => true }) });
const bath = () => CHIVALRY.GB.find((o) => o.id === 'bath');
const bathTier = (id) => bath().tiers.find((t) => t.id === id);
const kb = () => ORDERS.GB.tiers.find((t) => t.id === 'knight');
const logText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text)).join('\n');

const tests = {
  'a knight of an order is never then made a Knight Bachelor; a Knight Bachelor may join an order; a higher grade replaces the lower'() {
    const { state, ctx } = life();
    state.politics.history.push({ officeId: 'gb_mp', startAge: 40, endAge: 55, terms: 3 });
    award(ctx, 'GB', bathTier('bath_kcb'), bath().tiers, bath().name);
    assert.ok(isOrderKnight(state));
    assert.match(styledName(state), /^Sir /);
    assert.equal(award(ctx, 'GB', kb()), null, 'no Knight Bachelor after a KCB');
    assert.ok(!mayBeKnightBachelor(state));
    honoursList(always(ctx), { offer: true });
    assert.ok(!state.prompts.some((p) => p.data?.tier === 'knight'), 'not even offered');
    assert.ok(!state.honors.some((h) => /Knight Bachelor/.test(h.name)));
    // Promotion within the Bath: the GCB replaces the KCB.
    award(ctx, 'GB', bathTier('bath_gcb'), bath().tiers, bath().name);
    const inBath = state.honors.filter((h) => h.order === 'Order of the Bath');
    assert.deepEqual(inBath.map((h) => h.tier), ['bath_gcb']);
    assert.match(postNominals(state), /^GCB/);
    assert.doesNotMatch(postNominals(state), /KCB/);
    // The other way round is allowed.
    const b = life({}, 6);
    award(b.ctx, 'GB', kb());
    award(b.ctx, 'GB', bathTier('bath_kcb'), bath().tiers, bath().name);
    assert.ok(b.state.honors.some((h) => /Knight Bachelor/.test(h.name)) && b.state.honors.some((h) => h.tier === 'bath_kcb'));
    assert.equal(award(b.ctx, 'GB', kb()), null, 'and not knighted twice');
  },
  'who is a British subject for honours: realm citizens in the years their government asked, dual citizens, not foreigners'() {
    const at = (year, cits, countryId = 'GB') => britishStanding(life({ year, countryId, citizenships: cits }).state);
    assert.equal(at(1960, ['AU']), 'full', 'an Australian in 1960');
    assert.equal(at(2000, ['AU']), 'honorary', 'an Australian after the federal and state lists ended');
    assert.equal(at(1910, ['CA']), 'full', 'a Canadian before the Nickle Resolution');
    assert.equal(at(1990, ['CA']), 'honorary', 'a Canadian since');
    assert.equal(at(1990, ['CA', 'GB']), 'full', 'a dual citizen qualifies through British citizenship');
    assert.equal(at(1990, ['NZ']), 'full');
    assert.equal(at(2005, ['NZ']), 'honorary', 'New Zealand has its own order from 1996');
    assert.equal(at(1990, ['US']), 'honorary');
    assert.equal(at(1960, ['US'], 'AU'), 'honorary', 'an American living in Australia is a foreigner on the British list');
  },
  'a foreign national gets an honorary KBE, never a Knight Bachelor: no Sir, presented by the ambassador; naturalised, it becomes substantive'() {
    const { state, ctx } = life({ countryId: 'US' });
    award(ctx, 'GB', kb());
    const h = state.honors.find((x) => x.country === 'GB');
    assert.ok(h.honorary && /^Honorary Knight Commander of the Order of the British Empire/.test(h.name), h.name);
    assert.ok(!state.character.style?.prefix, 'no Sir');
    assert.match(h.citation, /British Ambassador/);
    assert.equal(postNominals(state), 'KBE');
    // A foreign state's decoration of a visiting grandee: at the top, an honorary KBE, not a knighthood.
    const f = life({ countryId: 'US' }, 7);
    awardForeign(f.ctx, { cc: 'GB', why: 'a state visit', tier: 3 });
    const fh = f.state.honors.find((x) => x.id === 'foreign.GB');
    assert.match(fh.name, /Knight Commander of the Order of the British Empire/);
    assert.doesNotMatch(fh.name, /Bachelor/);
    // Naturalised British: the honorary award is made substantive, with the title.
    state.character.citizenships = ['US', 'GB'];
    HonoursForfeitureModule.onYearEnd(ctx);
    assert.ok(!state.honors.find((x) => x.country === 'GB').honorary);
    assert.equal(state.character.style.prefix, 'Sir');
  },
  'a baronetcy from the honours list is hereditary and not a peerage: Sir, Bt, no seat; the son succeeds and is entered on the Roll'() {
    const { engine, state, ctx } = life({ year: 1950, age: 60 });
    const t = ladderTiers(state, 'GB').find((x) => x.id === 'baronet');
    assert.ok(t, 'baronetcies are on the list in 1950');
    award(ctx, 'GB', t);
    assert.equal(state.character.baronetcy?.number, 1);
    assert.match(styledName(state), /^Sir /);
    assert.match(postNominals(state), /^Bt/);
    assert.ok(!state.character.peerage, 'no peerage, no seat in the Lords');
    state.people.list.push({ id: 'son', firstName: 'Hal', lastName: state.character.lastName, gender: 'male', relation: 'child', ageOffset: -30, alive: true, relationship: 70 });
    assert.ok(inheritanceLawLines(state).some((l) => /baronetcy passes to Hal/.test(l)));
    ctx.die('Old age');
    const heir = engine.continueAsChild('son');
    assert.equal(heir.character.baronetcy?.number, 2);
    assert.ok(heir.character.baronetcy.roll, 'on the Official Roll of the Baronetage (from 1910)');
    assert.equal(heir.character.style?.prefix, 'Sir');
    assert.ok(!heir.character.peerage);
    assert.match(logText(heir), /Official Roll of the Baronetage/);
  },
  'with no heir male the baronetcy goes to an uncle, or is extinct; a daughter does not succeed'() {
    const { engine, state, ctx } = life({ year: 1950, age: 60 });
    award(ctx, 'GB', ladderTiers(state, 'GB').find((x) => x.id === 'baronet'));
    state.people.list.push({ id: 'girl', firstName: 'Ann', lastName: state.character.lastName, gender: 'female', relation: 'child', ageOffset: -30, alive: true, relationship: 70 });
    state.people.list = state.people.list.filter((p) => !(p.relation === 'sibling' && p.gender === 'male'));
    ctx.die('Old age');
    const heir = engine.continueAsChild('girl');
    assert.ok(!heir.character.baronetcy);
    assert.notEqual(heir.character.style?.prefix, 'Dame');
    assert.match(logText(heir), /extinct/);
  },
  'forfeiture: a prison sentence annuls the orders (and the Sir), but not a peerage; from 2014 the Lords seat goes'() {
    const { state, ctx } = life({ year: 2016, age: 60 });
    award(ctx, 'GB', ORDERS.GB.tiers.find((t) => t.id === 'cbe'));
    award(ctx, 'GB', kb());
    state.character.peerage = { cc: 'GB', rank: 'baron', kind: 'life', seat: true, number: 1 };
    state.legal.incarceration = { kind: 'prison', total: 2, yearsLeft: 2, served: 0, facility: 'HMP Belmarsh' };
    HonoursForfeitureModule.onYearEnd(ctx);
    assert.ok(!state.honors.some((h) => h.source === 'order'), 'the orders are gone');
    assert.ok(state.honoursDeclined.some((d) => d.forfeited));
    assert.ok(state.character.peerage, 'still a peer');
    assert.equal(state.character.peerage.seat, false, 'but no longer a member of the Lords');
    assert.match(logText(state), /cancelled and annulled/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} knighthood rules test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} knighthood rules tests passed`);

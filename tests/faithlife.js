/**
 * Faith as lived (community/FaithLife.js): a congregation of named people, the rites by their
 * dates, the church tax until you leave formally, what a mixed marriage cost, and the
 * secularisation of particular countries.
 *
 *   node tests/faithlife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { membership, newCommunity } from '../src/modules/community/Religions.js';
import { FaithLifeModule, churchTaxOf, mixedCost } from '../src/modules/community/FaithLife.js';
import { FaithInstitutionsModule } from '../src/modules/community/FaithInstitutions.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', startYear = 1950, seed = 5, age = 0, tid = 'catholic', gender, regionId } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear, ...(gender ? { gender } : {}) });
  if (gender) state.character.gender = gender;
  if (regionId) state.character.regionId = regionId;
  state.community = { ...newCommunity(tid, tid ? 'St. Anne\'s Parish' : null, 0), mentorYears: 0 };
  state.character.age = age;
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const year = (engine, mod = FaithLifeModule) => { const s = engine.state; s.character.age += 1; s.log.push({ age: s.character.age, year: null, entries: [] }); mod.onAgeUp(engine.context()); };
const lines = (state) => state.log.flatMap((b) => b.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'a congregation of named people: the parish priest and the lay people who keep it going'() {
    const { engine, state } = life({ age: 9 });
    year(engine);
    const cong = state.faithLife.cong;
    assert.equal(cong.key, 'St. Anne\'s Parish');
    assert.equal(cong.leader.prefix, 'Father');
    assert.equal(cong.leader.female, false, 'Catholic priests are men');
    assert.ok(cong.lay.length >= 1 && cong.lay[0].firstName);
    assert.match(lines(state), /Father \S+ \S+ is the parish priest/);
    // A priest is moved on by the bishop, and another comes.
    const first = cong.leader.firstName + cong.leader.lastName;
    for (let i = 0; i < 16; i++) year(engine);
    assert.notEqual(state.faithLife.cong.leader.firstName + state.faithLife.cong.leader.lastName, first);
    setCurrentCountry('US');
  },
  'bat mitzvah from 1922 only; the Orthodox are not confirmed at fourteen'() {
    const early = life({ startYear: 1897, age: 12, tid: 'reformJewish', gender: 'female' });
    year(early.engine, FaithInstitutionsModule);
    assert.equal(early.state.community.rites?.batMitzvah, undefined, 'no bat mitzvah in 1910');
    const later = life({ startYear: 1950, age: 12, tid: 'reformJewish', gender: 'female' });
    year(later.engine, FaithInstitutionsModule);
    assert.equal(later.state.community.rites?.batMitzvah, 13);
    const orth = life({ startYear: 1950, age: 13, tid: 'orthodoxChristian' });
    year(orth.engine, FaithInstitutionsModule);
    assert.equal(orth.state.community.rites?.confirmation, undefined);
    setCurrentCountry('US');
  },
  'First Communion at twelve before 1910, at seven after (Ireland)'() {
    const a = life({ countryId: 'IE', startYear: 1880, age: 11 });
    year(a.engine);
    assert.match(lines(a.state), /First Communion/);
    const b = life({ countryId: 'IE', startYear: 1950, age: 6 });
    year(b.engine);
    assert.match(lines(b.state), /First Communion/);
    setCurrentCountry('US');
  },
  'Germany: the Kirchensteuer is paid by the baptised who drifted away, until they leave formally'() {
    const { engine, state } = life({ countryId: 'DE', startYear: 1960, age: 40, tid: 'lutheran' });
    state.community.faith = null;
    state.community.former.push({ traditionId: 'lutheran', leftAge: 18, why: 'drifted away after high school' });
    const tax = churchTaxOf(state);
    assert.ok(tax, 'still on the church\'s books');
    assert.equal(tax.label, 'Kirchensteuer');
    state.finances.lastYear = { gross: 60000, federalTax: 12000, contributions: 2000 };
    const before = state.finances.cash;
    year(engine);
    assert.ok(state.finances.cash < before, 'the tax was taken');
    assert.match(lines(state), /Kirchensteuer/);
    // Leaving at the Standesamt ends it.
    engine.context().prompt({ type: 'faithLife.austritt', icon: '🧾', title: 'x', text: 'x', data: { church: 'lutheran' }, options: [{ id: 'leave', label: 'leave' }, { id: 'stay', label: 'stay' }, { id: 'decline', label: 'later' }] });
    const p = state.prompts.find((x) => x.type === 'faithLife.austritt');
    engine.resolvePrompt(p.id, 'leave');
    assert.ok(state.faithLife.leftChurch);
    assert.equal(churchTaxOf(state), null);
    // No church tax in America.
    const us = life({ countryId: 'US', age: 40, tid: 'lutheran' });
    assert.equal(churchTaxOf(us.state), null);
    setCurrentCountry('US');
  },
  'what a mixed marriage cost, by country and era'() {
    const ind = life({ countryId: 'IN', startYear: 1930, age: 28, tid: 'hindu' });
    assert.match(mixedCost(ind.ctx, 'hindu', 'sunni').text, /Special Marriage Act/);
    const isr = life({ countryId: 'IL', startYear: 1960, age: 28, tid: 'reformJewish' });
    assert.match(mixedCost(isr.ctx, 'reformJewish', 'catholic').text, /Cyprus/);
    const ire = life({ countryId: 'IE', startYear: 1920, age: 28, tid: 'catholic' });
    const r = mixedCost(ire.ctx, 'catholic', 'anglican');
    assert.match(r.text, /Ne Temere/);
    assert.ok(r.hit >= 15, 'families took it hard then');
    setCurrentCountry('US');
  },
  'secularisation: Quebec\'s Quiet Revolution, once; the Orthodox revival after 1991'() {
    const { engine, state } = life({ countryId: 'CA', startYear: 1930, age: 34, regionId: 'montreal' });
    state.community.faith = membership('catholic', 'St. Joseph\'s Parish', 0, { raised: true, attendance: 'regular' });
    for (let i = 0; i < 8; i++) year(engine);
    const t = lines(state);
    assert.match(t, /Quiet Revolution/);
    assert.equal(t.match(/Quiet Revolution/g).length, 1);
    const ru = life({ countryId: 'RU', startYear: 1960, age: 30, tid: null });
    for (let i = 0; i < 4; i++) year(ru.engine);
    assert.match(lines(ru.state), /churches are open again/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);

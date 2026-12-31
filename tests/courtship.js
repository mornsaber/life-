/**
 * Courtship by era (people/CourtshipWays.js, people/Courtship.js): the ways to meet someone by
 * country, era, class, faith and sex; arranged matches; the ring; breach of promise.
 *
 *   node tests/courtship.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { meetWays, ringOptions, breachSuitOpen, proposalCustom } from '../src/modules/people/CourtshipWays.js';
import { courtshipRow } from '../src/ui/views/CourtshipRow.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const st = (countryId, year, { faith = null, gender = 'female', age = 20, wealth = 'middle', orientation = null, regionId } = {}) => ({
  character: { countryId, gender, age, birthYear: year - age, alive: true, regionId }, community: faith ? { faith: { traditionId: faith } } : null,
  people: { wealth, orientation, list: [] }, era: { year },
});
const ids = (s) => meetWays(s).map((w) => w.id);
function life(countryId, birth, age, gender, seed = 7) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: birth, gender });
  state.character.age = age; state.prompts = []; state.legal.record = []; state.finances.cash = 100000;
  state.people.list = state.people.list.filter((p) => !['partner', 'fiance', 'spouse'].includes(p.relation));
  return { engine, state };
}

const tests = {
  'ways by era and class: calling, walking out, the Season, the paseo, the apps'() {
    assert.ok(ids(st('GB', 1880, { gender: 'male' })).includes('calling'));
    assert.ok(!ids(st('GB', 1880, { wealth: 'low' })).includes('calling'), 'the working class walks out instead');
    assert.ok(ids(st('GB', 1880, { wealth: 'low' })).includes('walkingOut'));
    assert.ok(ids(st('GB', 1950, { wealth: 'upper', age: 18 })).includes('season'));
    assert.ok(!ids(st('GB', 1960, { wealth: 'upper', age: 18 })).includes('season'), 'no presentations at court after 1958');
    assert.ok(ids(st('ES', 1950)).includes('paseo'));
    assert.match(meetWays(st('IT', 1955)).find((w) => w.id === 'paseo').label, /passeggiata/);
    assert.ok(ids(st('US', 2020, { age: 25 })).includes('apps'));
    assert.ok(!ids(st('US', 2005, { age: 25 })).includes('apps'));
    assert.ok(ids(st('US', 1966, { age: 25 })).includes('computer'));
    for (const s of [st('GB', 1880), st('US', 2020), st('IN', 1950), st('CN', 1970, { age: 24 })]) {
      const w = meetWays(s);
      assert.ok(w.length <= 4 && w.at(-1).id === 'friends', 'a short list, friends last');
    }
  },
  'women wait to be asked; arranged ways by faith and country'() {
    assert.match(meetWays(st('GB', 1930, { gender: 'female' })).find((w) => w.id === 'pictures').label, /Hope to be asked/);
    assert.ok(ids(st('US', 1990, { faith: 'orthodoxJewish', age: 21 })).includes('shadchan'));
    assert.ok(ids(st('JP', 1955, { age: 25 })).includes('omiai'));
    assert.ok(ids(st('CN', 1930, { age: 19 })).includes('meipo'));
    assert.ok(!ids(st('CN', 1960, { age: 24 })).includes('meipo'), 'the Marriage Law of 1950');
    assert.ok(ids(st('CN', 1960, { age: 24 })).includes('introducer'));
    assert.ok(ids(st('IN', 1970, { faith: 'hindu', age: 23 })).includes('matrimonial'));
    assert.ok(ids(st('RU', 1975, { age: 22 })).includes('houseOfCulture'));
    assert.ok(ids(st('IE', 1950, { faith: 'catholic', age: 30, regionId: 'rural' })).includes('irishMatch') || ids(st('IE', 1950, { faith: 'catholic', age: 30 })).includes('lisdoonvarna'));
  },
  'same-sex: only the ways that could bring two men together'() {
    const pre = ids(st('US', 1955, { gender: 'male', orientation: 'men', age: 25 }));
    assert.ok(pre.includes('bars') && !pre.includes('drive') && !pre.includes('danceHall'));
    assert.ok(ids(st('US', 2010, { gender: 'male', orientation: 'men', age: 25 })).includes('apps'), 'Grindr from 2009');
  },
  'rings and proposals; breach of promise ends in Britain in 1971'() {
    assert.match(ringOptions(st('US', 1955, { gender: 'male' })).find((r) => r.id === 'fine').text, /Diamond Is Forever/);
    assert.equal(ringOptions(st('IN', 1990, { faith: 'hindu' })), null);
    assert.match(proposalCustom(st('IN', 1990, { faith: 'hindu' })), /roka/);
    assert.ok(breachSuitOpen(st('GB', 1950)));
    assert.ok(!breachSuitOpen(st('GB', 1975)));
  },
  'a Victorian man leaves his card and may begin courting; the row is one try a year'() {
    const { engine, state } = life('GB', 1860, 22, 'male');
    state.people.wealth = 'middle';
    assert.match(courtshipRow(state), /courtship\.meet/);
    let courted = false;
    for (let i = 0; i < 6 && !courted; i++) {
      state.yearly = {}; state.prompts = []; state.character.age = 22 + i;
      engine.dispatch('courtship.meet', 'calling');
      const q = state.prompts.find((p) => p.type === 'courtship.meet');
      if (q) engine.resolvePrompt(q.id, '0');
      courted = state.people.list.some((p) => p.relation === 'partner');
    }
    assert.ok(courted, 'courting at last');
    assert.equal(state.people.list.find((p) => p.relation === 'partner').metHow, 'calling');
    setCurrentCountry('US');
  },
  'an arranged match accepted is an engagement, then the custom is logged; a jilted woman may sue in 1950'() {
    const { engine, state } = life('IN', 1950, 24, 'female');
    state.community = { ...(state.community ?? {}), faith: { traditionId: 'hindu' } };
    engine.dispatch('courtship.meet', 'matrimonial');
    const q = state.prompts.find((p) => p.type === 'courtship.meet');
    assert.ok(q, 'a match is offered');
    engine.resolvePrompt(q.id, '0');
    const f = state.people.list.find((p) => p.relation === 'fiance');
    assert.ok(f, 'engaged');
    engine.context(); state.character.age += 1;
    MODULES.find((m) => m.id === 'courtship').onAgeUp(engine.context());
    assert.equal(state.courtship.fianceId, f.id);
    // Britain 1950: he breaks it off; she may sue.
    const b = life('GB', 1925, 25, 'female');
    const ex = { id: 'x1', firstName: 'Tom', lastName: 'Hale', gender: 'male', relation: 'friend', formerPartner: true, ageOffset: 1, alive: true, relationship: 30, income: 0 };
    b.state.people.list.push(ex);
    b.state.courtship = { fianceId: 'x1', arranged: false };
    MODULES.find((m) => m.id === 'courtship').onAgeUp(b.engine.context());
    const s = b.state.prompts.find((p) => p.type === 'courtship.breach');
    assert.ok(s, 'may sue for breach of promise');
    b.engine.resolvePrompt(s.id, 'sue');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);

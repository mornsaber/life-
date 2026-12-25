/**
 * Customs of love and death (people/LoveCustoms.js, people/LoveAndLoss.js): courting, weddings,
 * funerals and mourning by era, country and faith.
 *
 *   node tests/loveandloss.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { cremationAllowed, marriageMoney, weddingRite, civilMarriageNote, mourningFor, funeralOptions, courtingNow, cremationShare } from '../src/modules/people/LoveCustoms.js';
import { customsCard } from '../src/ui/views/CustomsCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const st = (countryId, year, { faith = null, gender = 'female', age = 30 } = {}) => ({ character: { countryId, gender, age, birthYear: year - age, alive: true }, community: faith ? { faith: { traditionId: faith } } : null });
function life(countryId, birth, age, gender = 'female') {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: birth, gender });
  state.character.age = age; state.prompts = []; state.legal.record = [];
  return { engine, state };
}
const spouse = (state, extra = {}) => {
  const p = { id: 'sp', firstName: 'Ann', lastName: 'Lee', gender: state.character.gender === 'male' ? 'female' : 'male', relation: 'spouse', ageOffset: 0, alive: true, relationship: 80, income: 0, ...extra };
  state.people.list.push(p);
  return p;
};

const tests = {
  'cremation: lawful in Britain from 1885, forbidden to Catholics until 1963, never for Muslims'() {
    assert.equal(cremationAllowed(st('GB', 1880)).ok, false);
    assert.match(cremationAllowed(st('GB', 1880)).why, /Woking/);
    assert.equal(cremationAllowed(st('GB', 1890)).ok, true);
    assert.equal(cremationAllowed(st('IT', 1950, { faith: 'catholic' })).ok, false);
    assert.equal(cremationAllowed(st('IT', 1970, { faith: 'catholic' })).ok, true);
    assert.equal(cremationAllowed(st('GB', 2000, { faith: 'sunni' })).ok, false);
    assert.ok(cremationShare(st('GB', 2010)) > 0.7 && cremationShare(st('US', 1960)) < 0.05);
  },
  'wedding money: dowry banned in India from 1961, China bans betrothal gifts 1950, the mahr'() {
    assert.equal(marriageMoney(st('IN', 1950)).kind, 'dowry');
    assert.equal(marriageMoney(st('IN', 1950)).banned, null);
    assert.equal(marriageMoney(st('IN', 1970)).banned[0], 1961);
    assert.equal(marriageMoney(st('CN', 1960)), null);
    assert.equal(marriageMoney(st('CN', 1995)).kind, 'bridePrice');
    assert.equal(marriageMoney(st('ZA', 1990)).name, 'lobola');
    assert.equal(marriageMoney(st('EG', 1990)).kind, 'mahr');
    assert.equal(marriageMoney(st('GR', 1990)), null, 'Greece abolished the dowry in 1983');
  },
  'weddings by faith and era; civil marriage'() {
    assert.match(weddingRite(st('IN', 1990)), /saptapadi/);
    assert.match(weddingRite(st('JP', 1930)), /Shinto/);
    assert.match(weddingRite(st('JP', 1880)), /san-san-kudo/);
    assert.match(weddingRite(st('GB', 1830)), /best clothes/);
    assert.match(weddingRite(st('GB', 1950)), /in white/);
    assert.match(civilMarriageNote(st('IL', 2000)), /Cyprus/);
    assert.match(civilMarriageNote(st('DE', 1870)), /from 1876/);
  },
  'mourning: Victorian widow two years, shiva, forty-nine days; courting by era'() {
    assert.equal(mourningFor(st('GB', 1870), 'spouse').years, 2);
    assert.equal(mourningFor(st('GB', 1870, { gender: 'male' }), 'spouse').years, 1);
    assert.match(mourningFor(st('US', 1990, { faith: 'orthodoxJewish' }), 'father').text, /Kaddish/);
    assert.match(mourningFor(st('JP', 1990), 'mother').text, /Obon/);
    assert.ok(funeralOptions(st('GB', 1870)).some((o) => o.id === 'pomp'));
    assert.ok(!funeralOptions(st('IE', 1950, { faith: 'catholic' })).some((o) => o.id === 'cremation'));
    assert.match(courtingNow(st('GB', 1880)), /Calling/);
    assert.match(courtingNow(st('US', 2020)), /apps/);
  },
  'a Victorian widow keeps mourning, buries her husband, and puts off black after two years'() {
    const { engine, state } = life('GB', 1840, 35);
    state.finances.cash = 50000;
    const p = spouse(state);
    const ctx = engine.context();
    p.alive = false;
    ctx.emit('people:died', { person: p, cause: 'Consumption' });
    assert.equal(state.loveLoss.mourning.until, 1877);
    const q = state.prompts.find((x) => x.type === 'loveLoss.funeral');
    assert.ok(q, 'asked about the funeral');
    assert.ok(q.options.some((o) => o.id === 'pomp'));
    const before = state.finances.cash;
    engine.resolvePrompt(q.id, 'burial');
    assert.ok(state.finances.cash < before, 'the funeral cost money');
    assert.match(customsCard(state), /Mourning/);
    state.character.age = 37; state.prompts = [];
    engine.ageUp();
    assert.equal(state.loveLoss.mourning, null);
    setCurrentCountry('US');
  },
  'a Muslim wedding: the groom gives the mahr; the rite is logged'() {
    const { engine, state } = life('EG', 1960, 28, 'male');
    state.finances.cash = 100000;
    spouse(state);
    const before = state.finances.cash;
    engine.context().emit('people:married', { personId: 'sp' });
    assert.ok(state.finances.cash < before, 'paid the mahr');
    assert.ok(state.log.flatMap((b) => b.entries ?? []).some((l) => /nikah/.test(l.text)), 'the nikah described');
    setCurrentCountry('US');
  },
  'a single woman in 1950s Japan is offered an omiai'() {
    const { engine, state } = life('JP', 1930, 22);
    state.people.list = state.people.list.filter((p) => !['partner', 'fiance', 'spouse'].includes(p.relation));
    for (let i = 0; i < 8 && !state.loveLoss?.omiai; i++) { state.prompts = []; state.stats.health = 95; engine.ageUp(); }
    assert.ok(state.loveLoss?.omiai, 'an omiai was arranged');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);

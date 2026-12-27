/**
 * Animals beyond companions (life/animals/AnimalPursuits.js, AnimalData.js): racehorses and the
 * big races by country and year, riding to hounds and the bans, shows, pigeons, blood sports,
 * and the working horse.
 *
 *   node tests/animals.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { bigRacesHere, coloursBody, salesRing, huntHere, showHere, pigeonsHere, cockfightHere, bullfightHere } from '../src/modules/life/animals/AnimalData.js';
import { stringOf, AnimalPursuitsModule } from '../src/modules/life/animals/AnimalPursuits.js';
import { animalsCard } from '../src/ui/views/AnimalsCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(countryId, year, { age = 25, regionId, seed = 2 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'male', countryId, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  if (regionId) state.character.regionId = regionId;
  return { engine, state };
}
const names = (state, kind) => bigRacesHere(state, kind).map((r) => r.name).join('|');

const tests = {
  'the big races arrive in their real years'() {
    try {
      assert.doesNotMatch(names(at('GB', 1835).state), /Grand National/);
      assert.match(names(at('GB', 1840).state), /Grand National/);
      assert.match(names(at('GB', 1830).state), /the Derby/);
      assert.doesNotMatch(names(at('US', 1870).state), /Kentucky Derby/);
      assert.match(names(at('US', 1876).state), /Kentucky Derby/);
      assert.doesNotMatch(names(at('AU', 1860).state), /Melbourne Cup/);
      assert.match(names(at('AU', 1861).state), /Melbourne Cup/);
      assert.doesNotMatch(names(at('FR', 1919).state), /Arc/);
      assert.match(names(at('FR', 1920).state), /Arc/);
      assert.doesNotMatch(names(at('JP', 1980).state), /Japan Cup/);
      assert.match(names(at('JP', 1981).state), /Japan Cup/);
      assert.match(names(at('CA', 1930).state), /King's Plate/);
      assert.match(names(at('CA', 1960).state), /Queen's Plate/);
      assert.match(names(at('US', 1950).state, 'harness'), /Hambletonian/);
      assert.equal(bigRacesHere(at('SG', 2026).state).length, 0, 'Singapore racing ended in 2024');
      assert.equal(bigRacesHere(at('RU', 1960).state).length, 0, 'state studs only');
    } finally { setCurrentCountry('US'); }
  },
  'colours and the sales ring by era'() {
    try {
      assert.match(coloursBody(at('GB', 1900).state), /Jockey Club/);
      assert.match(coloursBody(at('GB', 2010).state), /British Horseracing Authority/);
      assert.match(coloursBody(at('FR', 2000).state), /France Galop/);
      assert.match(salesRing(at('GB', 1850).state), /Hyde Park Corner/);
      assert.match(salesRing(at('US', 1990).state), /Keeneland/);
    } finally { setCurrentCountry('US'); }
  },
  'hunting with hounds: the bans in Germany, Scotland, England and Wales'() {
    try {
      assert.equal(huntHere(at('DE', 1930).state).trail, undefined);
      assert.equal(huntHere(at('DE', 1950).state).trail, true);
      const eng = at('GB', 2000, { regionId: 'london' }).state;
      assert.equal(huntHere(eng).quarry, 'fox');
      assert.equal(huntHere(at('GB', 2006, { regionId: 'london' }).state).trail, true, 'the Hunting Act 2004');
      assert.equal(huntHere(at('GB', 2003, { regionId: 'london' }).state).quarry, 'fox');
      assert.equal(huntHere(at('GB', 2003, { regionId: 'glasgow' }).state).trail, true, 'Scotland, 2002');
      assert.equal(huntHere(at('ES', 1950).state), null);
    } finally { setCurrentCountry('US'); }
  },
  'shows, pigeons, cockpits and bullrings by law'() {
    try {
      assert.match(showHere(at('US', 1900).state).name, /state fair/);
      assert.equal(pigeonsHere(at('BE', 1942).state).occupied, true);
      assert.ok(pigeonsHere(at('BE', 1950).state));
      assert.equal(cockfightHere(at('GB', 1830).state).illegal, false);
      assert.equal(cockfightHere(at('GB', 1840).state).illegal, true);
      assert.equal(cockfightHere(at('PH', 1990).state).illegal, false);
      assert.equal(bullfightHere(at('PT', 1950).state).bloodless, true);
      assert.ok(bullfightHere(at('ES', 1950).state));
      assert.equal(bullfightHere(at('GB', 1950).state), null);
      assert.equal(bullfightHere(at('CO', 2030).state), null);
    } finally { setCurrentCountry('US'); }
  },
  'buy a yearling, register colours, pay the trainer, race a few seasons'() {
    try {
      const { engine, state } = at('GB', 1980);
      state.finances.cash = 5e7;
      engine.dispatch('animalPursuits.buyHorse', 'good:flat');
      assert.equal(stringOf(state).length, 1);
      assert.ok(state.turf.colours, 'colours registered');
      assert.ok(state.log.flatMap((b) => b.entries).some((l) => /Tattersalls/.test(l.text)));
      const before = state.finances.cash;
      for (let i = 0; i < 3; i += 1) {
        engine.ageUp();
        for (const p of [...state.prompts]) engine.resolvePrompt(p.id, p.type === 'animalPursuits.bigRace' ? 'small' : p.options?.[0]?.id);
        state.prompts = [];
      }
      assert.ok(state.log.flatMap((b) => b.entries).some((l) => / runs/.test(l.text)), 'the horse raced');
      assert.ok(state.finances.cash !== before);
      const html = animalsCard(state);
      assert.match(html, /Horses and Animals/);
      assert.doesNotMatch(html, /undefined|NaN/);
    } finally { setCurrentCountry('US'); }
  },
  'winning the big race pays the purse; a bet on your own horse goes through the gambling ledger'() {
    try {
      const { engine, state } = at('GB', 1985);
      state.finances.cash = 1e7;
      state.turf = { colours: 'black, a white sash', horses: [{ id: 'h1', name: 'Test Lad', sex: 'colt', age: 3, ability: 90, kind: 'flat', share: 1, paid: 1, value: 100, wins: 0, earned: 0, big: [], status: 'training' }], past: [] };
      const cash = state.finances.cash;
      AnimalPursuitsModule.resolvers.bigRace(engine.context(), { horseId: 'h1', race: 'the Derby', course: 'Epsom Downs', purse: 1000000, win: true, placed: false, odds: 8 }, 'small');
      assert.deepEqual(state.turf.horses[0].big, ['the Derby']);
      assert.ok(state.finances.cash > cash + 900000);
      assert.equal(state.gambling.played, 1);
      assert.ok(state.gambling.net > 0);
    } finally { setCurrentCountry('US'); }
  },
  'a High Society racehorse joins the string with a name'() {
    try {
      const { engine, state } = at('US', 1990);
      state.society = { standing: 40, oldMoney: false, attended: {}, clubs: [], yacht: 0, jet: 0, horses: 1, art: [], foundation: null, rival: null };
      state.finances.cash = 5e7;
      engine.ageUp();
      assert.equal(state.society.horses, 0);
      assert.ok((state.turf?.horses ?? []).length + (state.turf?.past ?? []).length >= 1);
    } finally { setCurrentCountry('US'); }
  },
  'a child sees no racing; a bloodsport is only where it was held'() {
    try {
      const { state } = at('GB', 1990, { age: 12 });
      assert.doesNotMatch(animalsCard(state), /yearling/);
      const es = at('ES', 1990).state;
      assert.match(animalsCard(es), /bullfight/);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack}`); }
}
if (failed) { console.log(`${failed} failed`); process.exit(1); }

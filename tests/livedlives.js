/**
 * Lived systems for Egypt, Iran, Turkey, Indonesia, Bangladesh and their neighbours
 * (src/modules/world/lived): the Hajj by era and quota, Ramadan at work and school, who married
 * you under which law, family working abroad, and the year's dated line.
 *
 *   node tests/livedlives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { riteEraBlock } from '../src/modules/community/RiteEras.js';
import { journey, hajjBlock } from '../src/modules/world/lived/Pilgrimage.js';
import { ramadanNote, marriageNote } from '../src/modules/world/lived/Lived.js';
import { LIVED_LINES } from '../src/modules/world/lived/LivedLines.js';
import { TEXTURE, NEWS } from '../src/modules/world/lived/texture/index.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function at(countryId, year, age = 30, seed = 4) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  state.community.faith = { traditionId: countryId === 'IR' ? 'shia' : 'sunni', congregation: 'the mosque', attendance: 'devout', devoutYears: 10, joinedAge: 0, raised: true, role: null };
  return { engine, state };
}
const said = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));
const year = (engine, state, n) => {
  for (let i = 0; i < n && state.character.alive; i++) {
    state.prompts = [];
    state.stats.health = 95;
    engine.ageUp();
  }
};

const tests = {
  'the road to Mecca by era: caravan, railway, steamer, aeroplane'() {
    assert.match(journey('EG', 1860), /caravan from Cairo/);
    assert.match(journey('TR', 1910), /Hejaz Railway/);
    assert.match(journey('ID', 1925), /Dutch.*Kamaran/);
    assert.match(journey('ID', 1970), /pilgrim ship/);
    assert.match(journey('BD', 1995), /Hajj Terminal/);
  },
  'from 1988 the quota: register, wait your turn, then go'() {
    try {
      const { engine, state } = at('ID', 2005);
      state.finances.cash = 50000;
      assert.match(riteEraBlock(state, 'hajj'), /Register/);
      engine.dispatch('lived.registerHajj');
      const turn = state.livedDays.hajj.turn;
      assert.ok(turn > 2005, `turn ${turn}`);
      assert.match(hajjBlock(state), new RegExp(String(turn)));
      engine.dispatch('faithInstitutions.rite', 'hajj');
      assert.equal(state.community.rites?.hajj, undefined, 'not before your turn');
      assert.match(VIEWS.community(state, {}), /your turn comes in/);
      state.livedDays.hajj.turn = 2005;
      engine.dispatch('faithInstitutions.rite', 'hajj');
      assert.ok(state.community.rites.hajj != null, 'went');
      assert.ok(said(state, /chartered hajj flight/));
      assert.equal(state.livedDays.hajj, undefined, 'off the list');
      // Before the quotas, and in the West, there is no list.
      assert.equal(hajjBlock(at('ID', 1975).state), null);
      assert.equal(hajjBlock(at('US', 2010).state), null);
      assert.ok(hajjBlock(at('IR', 1989).state), 'Iran\'s boycott');
    } finally { setCurrentCountry('US'); }
  },
  'Ramadan by country and era'() {
    try {
      const ir = at('IR', 1985).state;
      ir.era.events.iranRevolution = { year: 1979 };
      assert.match(ramadanNote(ir), /lash/);
      assert.doesNotMatch(ramadanNote(at('IR', 1970).state), /lash/);
      assert.match(ramadanNote(at('ID', 1970, 10).state), /no school/);
      assert.match(ramadanNote(at('ID', 1990, 10).state), /Daoed Joesoef/);
      assert.match(ramadanNote(at('EG', 1990).state), /misaharati/);
    } finally { setCurrentCountry('US'); }
  },
  'who married you: the registrar in Turkey after 1926, the sharia court in Egypt before 1956'() {
    try {
      const tr = at('TR', 1930).state;
      tr.era.events.ottomanEnd = { year: 1922 };
      assert.match(marriageNote(tr), /registrar/);
      assert.match(marriageNote(at('EG', 1950).state), /sharia court/);
      assert.match(marriageNote(at('EG', 1990).state), /national courts/);
      assert.match(marriageNote(at('MA', 2010).state), /Family Code of 2004/);
      assert.match(marriageNote(at('BD', 1980).state), /1961/);
    } finally { setCurrentCountry('US'); }
  },
  'a brother goes to the Gulf, sends money, and comes home'() {
    try {
      const { engine, state } = at('EG', 1976, 30);
      state.people.list.push({ id: 'bro', firstName: 'Hassan', lastName: state.character.lastName, gender: 'male', relation: 'sibling', ageOffset: -4, alive: true, relationship: 70 });
      state.people.list = state.people.list.filter((p) => p.id === 'bro' || !['sibling', 'father', 'child', 'uncle'].includes(p.relation));
      const bro = state.people.list.find((p) => p.id === 'bro');
      for (let i = 0; i < 40 && !state.livedDays?.kin; i++) { bro.ageOffset = 26 - state.character.age; year(engine, state, 1); }
      assert.ok(state.livedDays?.kin, 'went abroad');
      assert.ok(bro.livesIn || state.livedDays.kin.done, 'marked as living abroad');
      assert.ok(said(state, /Hassan has gone to work in/));
    } finally { setCurrentCountry('US'); }
  },
  'a few years in Bangladesh and Indonesia bring dated lines, once each'() {
    try {
      for (const [c, y] of [['BD', 1986], ['ID', 1980]]) {
        const { engine, state } = at(c, y, 25, 7);
        year(engine, state, 12);
        const seen = Object.keys(state.livedDays?.seen ?? {}).filter((k) => k.startsWith(c.toLowerCase()));
        assert.ok(seen.length >= 2, `${c}: ${seen.join(', ')}`);
      }
    } finally { setCurrentCountry('US'); }
  },
  'everyday texture: most years bring a line or two, none twice'() {
    try {
      const { engine, state } = at('TR', 1960, 8, 9);
      const before = state.log.length;
      year(engine, state, 10);
      const seen = Object.keys(state.livedDays.seen);
      assert.ok(seen.length >= 10, String(seen.length));
      const texts = state.log.slice(before).flatMap((b) => b.entries.map((e) => e.text)).filter((t) => /Andımız|simit|marbles|misket|Karagöz|dolmuş/.test(t));
      assert.equal(new Set(texts).size, texts.length, 'no repeats');
    } finally { setCurrentCountry('US'); }
  },
  'every line is well formed and in its window'() {
    const ids = new Set();
    for (const l of [...LIVED_LINES, ...Object.values(TEXTURE).flat(), ...Object.values(NEWS).flat()]) {
      assert.ok(!ids.has(l.id), `duplicate ${l.id}`); ids.add(l.id);
      assert.ok(l.y[0] <= l.y[1] && l.y[0] >= 1800 && l.y[1] <= 2026, l.id);
      assert.ok(typeof l.text === 'string' || typeof l.text === 'function', l.id);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);

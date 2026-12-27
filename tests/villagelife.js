/**
 * Village life by country and era: Swing, Arch's union, the boll weevil, the mir and Stolypin,
 * work points, the jatis, the tenant disputes, the mezzadria, Swynnerton, the moshav, the light
 * coming to the village, the road to town, and the village card.
 *
 *   node tests/villagelife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { REGIONS, regionsIn } from '../src/modules/life/Regions.js';
import { inVillage, notables, landHere, villageYear, POWER } from '../src/modules/farm/VillageLife.js';
import { villageCard } from '../src/ui/views/VillageCard.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age = 30, { gender = 'male', seed = 3, region } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  state.character.regionId = region ?? (regionsIn(cc).find((r) => r.type === 'Rural') ?? regionsIn(cc)[0]).id;
  state.prompts = [];
  if (state.farm) { state.farm.acres = 0; state.farm.leased = 0; }
  state.career.job = null;
  state.village = { seen: {}, power: 1 };
  return { engine, state };
};
const logged = (state, re) => state.log.some((b) => b.entries.some((e) => re.test(e.text)));
const tick = (engine, state) => { state.prompts = []; engine.modules.find((m) => m.id === 'villageLife').onAgeUp(engine.context()); };
const prompt = (state, type) => state.prompts.find((x) => x.type === `villageLife.${type}`);
const done = () => setCurrentCountry('US');

const tests = {
  'Swing, 1830: a Norfolk labourer is asked out with the machine-breakers'() {
    const { engine, state } = grown('GB', 1830, 25, { region: 'thetford' });
    tick(engine, state);
    const p = prompt(state, 'swing');
    assert.ok(p, 'Captain Swing');
    assert.ok(p.options.find((o) => o.id === 'rick').illegal, 'firing a rick is shown as a crime');
    engine.resolvePrompt(p.id, 'home');
    assert.ok(logged(state, /Special Commission/));
    const later = grown('GB', 1840, 25, { region: 'thetford' });
    tick(later.engine, later.state);
    assert.ok(!prompt(later.state, 'swing'), 'only in 1830');
    done();
  },
  'Arch\'s union in 1872, and the lockout of 1874'() {
    const { engine, state } = grown('GB', 1872, 30, { region: 'kendal' });
    tick(engine, state);
    engine.resolvePrompt(prompt(state, 'arch').id, 'join');
    assert.equal(state.village.union, 'NALU');
    state.character.age += 2;
    tick(engine, state);
    assert.ok(logged(state, /locked out/));
    done();
  },
  'the boll weevil reaches Georgia in 1916 and eats the cotton'() {
    const { engine, state } = grown('US', 1917, 40, { region: 'waycross' });
    state.farm.leased = 40;
    state.farm.fields = [{ crop: 'cotton' }];
    state.farm.lastYear = { revenue: 10000 };
    const cash = state.finances.cash;
    tick(engine, state);
    assert.ok(logged(state, /boll weevil/));
    assert.ok(state.finances.cash < cash, 'the crop loss');
    const before = grown('US', 1905, 40, { region: 'waycross' });
    tick(before.engine, before.state);
    assert.ok(!logged(before.state, /boll weevil/), 'not in Georgia yet in 1905');
    done();
  },
  'Russia: the mir, then Stolypin\'s separation'() {
    const { engine, state } = grown('RU', 1890, 20);
    tick(engine, state);
    assert.ok(logged(state, /mir/));
    const s = grown('RU', 1908, 35);
    s.state.farm.acres = 30;
    tick(s.engine, s.state);
    s.engine.resolvePrompt(prompt(s.state, 'stolypin').id, 'otrub');
    assert.equal(s.state.farm.acres, 33);
    done();
  },
  'China: work points on the commune, and the township after it'() {
    const { engine, state } = grown('CN', 1970, 25);
    tick(engine, state);
    assert.ok(logged(state, /work-point/));
    state.character.age += 15;
    tick(engine, state);
    assert.ok(logged(state, /township/));
    done();
  },
  'India: the jatis, then Panchayati Raj'() {
    const { engine, state } = grown('IN', 1965, 25);
    tick(engine, state);
    assert.ok(logged(state, /jatis/));
    tick(engine, state);
    assert.ok(logged(state, /Panchayati Raj/));
    done();
  },
  'Japan, 1925: a tenant dispute; Italy: the mezzadria; Kenya: Swynnerton'() {
    const jp = grown('JP', 1925, 30);
    jp.state.farm.leased = 3;
    tick(jp.engine, jp.state);
    jp.engine.resolvePrompt(prompt(jp.state, 'jpTenant').id, 'join');
    assert.ok(logged(jp.state, /landlord/));
    const it = grown('IT', 1955, 30, { region: 'rieti' });
    it.state.farm.leased = 20;
    tick(it.engine, it.state);
    assert.ok(logged(it.state, /mezzadri/));
    const ke = grown('KE', 1956, 30, { region: 'limuru' });
    tick(ke.engine, ke.state);
    assert.ok(logged(ke.state, /Swynnerton/));
    done();
  },
  'the electricity reaches an Irish village in its own window'() {
    const { engine, state } = grown('IE', 1975, 8);
    state.village = { seen: {} };
    tick(engine, state);
    assert.equal(state.village.power, 1975, 'the scheme was finishing in 1975');
    assert.ok(logged(state, /Rural Electrification Scheme/));
    const late = grown('IE', 1990, 30);
    late.state.village = { seen: {} };
    tick(late.engine, late.state);
    assert.equal(late.state.village.power, POWER.IE[1], 'long since connected: no news');
    done();
  },
  'the road to town moves you to the city'() {
    const { engine, state } = grown('GB', 1900, 18, { region: 'kendal' });
    let p;
    for (let i = 0; i < 80 && !p; i++) { state.world.seed = 500 + i; state.village.seen = { flight: 1, harvestFestival: 1 }; tick(engine, state); p = prompt(state, 'town'); }
    assert.ok(p, 'offered the road to town');
    engine.resolvePrompt(p.id, 'go');
    assert.notEqual(REGIONS[state.character.regionId].type, 'Rural');
    done();
  },
  'the village card: era and country'() {
    const gb = grown('GB', 1880, 30, { region: 'kendal' });
    assert.ok(inVillage(gb.state));
    assert.match(notables(gb.state), /squire/);
    assert.match(villageYear(gb.state), /hiring fair/);
    assert.match(villageCard(gb.state), /The Village/);
    const us = grown('US', 1925, 30, { region: 'natchitoches' });
    assert.match(landHere(us.state), /crop lien/);
    const city = grown('US', 1925, 30, { region: 'chicago' });
    assert.equal(villageCard(city.state), '', 'not in the city');
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); done(); }
}
if (failed) process.exit(1);

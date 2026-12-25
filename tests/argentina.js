/**
 * Argentina as a full country pack: one source (no nation() entry left), its own police, forces,
 * courts and honours; its parties through the eras, the draft of 1902–1995, and its episodes
 * (and Mexico's PRI-era and drug-war episodes) gated to their years.
 *
 *   node tests/argentina.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PACKS } from '../src/modules/world/packs/index.js';
import { NATIONS } from '../src/modules/world/packs/nations/index.js';
import { COUNTRIES, FOREIGN_CITIES } from '../src/modules/world/Countries.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { ORDERS } from '../src/modules/world/Honours.js';
import { PARTIES } from '../src/modules/politics/PartySystem.js';
import { ERA_CONSCRIPTION } from '../src/modules/world/Conscription.js';
import { LATAM_EPISODES } from '../src/modules/world/LatinAmericaEpisodes.js';
import { RELIGION_MIX } from '../src/modules/community/Religions.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (opts, seed = 5) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'male', ...opts });
  return { engine, state };
};
const at = (cc, y, age = 30, gender = 'male') => ({ character: { countryId: cc, age, gender } });
const ep = (id) => LATAM_EPISODES.find((e) => e.id === id);
const window = (list, y) => list.filter((p) => y >= p.from && y < p.until).map((p) => p.short);

const tests = {
  'Argentina is one full pack, not a nation() sketch'() {
    const packs = PACKS.filter((p) => p.id === 'AR');
    assert.equal(packs.length, 1);
    assert.ok(!packs[0].nation, 'hand-written pack');
    assert.ok(!NATIONS.some((n) => n.id === 'AR'), 'the nation() entry is gone');
    const c = COUNTRIES.AR;
    assert.ok(Object.keys(c.cities).length >= 10);
    for (const id of Object.keys(c.cities)) assert.equal(FOREIGN_CITIES[id]?.country, 'AR', id);
    assert.ok(RELIGION_MIX.AR, 'religion mix kept');
  },
  'its own institutions: provincial police, the three services, no honours for citizens'() {
    const police = LOCAL_AGENCIES.AR.police;
    assert.match(police.employer('La Plata, Buenos Aires', 'AR-B', 'Buenos Aires'), /Policía de la Provincia de Buenos Aires/);
    assert.match(police.employer('Buenos Aires', 'AR-C', 'Ciudad Autónoma de Buenos Aires'), /Policía de la Ciudad/);
    assert.equal(FORCES.AR.branches.army.name, 'Ejército Argentino');
    assert.equal(FORCES.AR.branches.navy.officer[0], 'Guardiamarina');
    assert.equal(FORCES.AR.branches.airforce.officer.at(-1), 'Brigadier general');
    assert.equal(FORCES.AR.conscription, null, 'volunteer force since 1995');
    assert.ok(ORDERS.AR == null, 'the San Martín and May orders go only to foreigners');
  },
  'parties of their era: the PAN before 1916, Perón proscribed 1955–72, La Libertad Avanza today'() {
    assert.deepEqual(window(PARTIES.AR, 1900).sort(), ['PAN', 'PS', 'UCR'].sort());
    const pj = PARTIES.AR.find((p) => p.short === 'PJ');
    assert.ok(pj.banned.some(([a, b]) => a <= 1960 && 1960 <= b));
    assert.ok(window(PARTIES.AR, 2024).includes('LLA'));
    assert.ok(!window(PARTIES.AR, 1940).includes('PJ'));
  },
  'the colimba: drafted in 1980, not in 2000'() {
    const era = (y) => ERA_CONSCRIPTION.AR.find((p) => y >= p.from && y < p.until);
    assert.ok(era(1980).scheme.kind === 'lottery');
    assert.equal(era(1950).scheme.age, 20);
    assert.equal(era(2000), undefined);
  },
  'episodes keep to their years and countries'() {
    assert.ok(ep('ar.bombardeo').when(at('AR', 30), 1955));
    assert.ok(!ep('ar.bombardeo').when(at('MX', 30), 1955));
    assert.ok(!ep('ar.amia').when(at('AR', 30), 1993));
    assert.ok(ep('ar.saenzPena').when(at('AR', 30), 1916));
    assert.ok(!ep('ar.saenzPena').when(at('AR', 30, 'female'), 1916), 'men only in 1916');
    assert.ok(ep('mx.acarreo').when(at('MX', 30), 1970));
    assert.ok(!ep('mx.acarreo').when(at('MX', 30), 2001), 'the PRI lost in 2000');
    assert.ok(ep('mx.ayotzinapa').when(at('MX', 20), 2014));
    for (const e of LATAM_EPISODES.filter((x) => /^(ar|mx)\./.test(x.id))) assert.ok(e.options.length >= 2, `${e.id} gives a choice`);
  },
  'lives run in Argentina under the junta and today'() {
    try {
      for (const startYear of [1975, 2020]) {
        setCurrentCountry('AR');
        const { engine, state } = life({ countryId: 'AR', startYear });
        for (let i = 0; i < 6 && state.character.alive; i++) { state.prompts = []; engine.ageUp(); }
        assert.equal(state.character.countryId, 'AR');
        assert.ok(VIEWS.career(state).length > 0);
      }
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} Argentina test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} Argentina tests passed`);

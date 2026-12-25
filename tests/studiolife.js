/**
 * Kitchens, hotels, fashion houses and drawing offices (career/studio/StudioLife.js,
 * content/packs/careers-fashion.js): Michelin only where and when it starred, tips by country,
 * the couture house from 1858, models ageing out, the collapses each profession heard of.
 *
 *   node tests/studiolife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession, JOB_FIELDS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { eraWorkBlock } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { michelinHere, tippingOf, showingOf, backdropsFor, housingDriveOf } from '../src/modules/career/studio/StudioData.js';
import { momentsFor, studioOf } from '../src/modules/career/studio/StudioLife.js';
import { SERVICE } from '../src/modules/career/vocations/service.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function worker(pid, levelId, { countryId = 'US', year = 1990, age = 30, seed = 3 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  const ctx = engine.context();
  const prof = getProfession(pid);
  const employer = createEmployer(ctx.rng, state, prof, state.character.regionId);
  employer.size = 'large';
  hire(ctx, { professionId: pid, levelId, employer });
  state.career.job.performance = 80;
  state.prompts = [];
  return { engine, state, ctx };
}

const tests = {
  'Michelin stars only where and when the guide gave them'() {
    assert.ok(michelinHere('FR', 1926));
    assert.ok(!michelinHere('FR', 1925), 'no stars before 1926');
    assert.ok(!michelinHere('US', 1980), 'no American stars before 2005');
    assert.ok(michelinHere('US', 2006));
    assert.ok(!michelinHere('GB', 1970) && michelinHere('GB', 1974));
    assert.ok(!michelinHere('IN', 2020), 'never in India');
    const star = SERVICE.awards.find((a) => a.id === 'michelin');
    assert.equal(typeof star.when, 'function');
    assert.ok(SERVICE.awards.some((a) => a.id === 'michelin3'), 'three stars exist');
  },
  'tips follow the custom of the country'() {
    assert.equal(tippingOf('JP', 1990).amount, 0);
    assert.match(tippingOf('US', 1912).text, /outlawed/);
    assert.ok(tippingOf('US', 1990).amount > tippingOf('GB', 1990).amount);
    assert.match(tippingOf('FR', 1990).text, /included by law/);
  },
  'the collections, the housing drives and the backdrops are dated'() {
    assert.match(showingOf('US', 1900), /salon/);
    assert.match(showingOf('US', 1950), /Press Week/);
    assert.match(showingOf('GB', 1980), /Paris/);
    assert.match(showingOf('GB', 1990), /London Fashion Week/);
    assert.equal(housingDriveOf('GB', 1940), null);
    assert.ok(housingDriveOf('GB', 1960));
    assert.equal(backdropsFor('US', 1911, 'tailoring').length, 1, 'the Triangle fire reaches the garment trade');
    assert.equal(backdropsFor('GB', 1968, 'architecture').length, 1, 'Ronan Point reaches British architects');
    assert.equal(backdropsFor('FR', 1968, 'architecture').length, 0);
  },
  'the couture house and the model open from 1858, on the arts board'() {
    assert.ok(JOB_FIELDS.arts.ids.includes('fashionDesign') && JOB_FIELDS.arts.ids.includes('modelling'));
    const p = getProfession('fashionDesign');
    assert.ok(p && p.levels.length >= 8);
    const { state } = worker('fashionDesign', 'designer', { countryId: 'FR', year: 1850, age: 25 });
    assert.match(eraWorkBlock(state, p) ?? '', /Doesn't exist yet/);
    setCurrentCountry('US');
  },
  'a cook in France meets the inspector; an American cook in 1980 never does'() {
    let { state } = worker('culinary', 'cdc', { countryId: 'FR', year: 1960 });
    assert.ok(momentsFor(state).includes('inspector'));
    ({ state } = worker('culinary', 'cdc', { countryId: 'US', year: 1980 }));
    assert.ok(!momentsFor(state).includes('inspector'));
    assert.ok(momentsFor(state).includes('tv'), 'American television wants a cook');
    setCurrentCountry('US');
  },
  'a model ages out; a front-desk clerk is tipped; answers resolve'() {
    const { engine, state } = worker('modelling', 'editorial', { countryId: 'US', year: 1990, age: 27 });
    for (let i = 0; i < 2; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); if (!state.career.job) break; }
    const aged = studioOf(state).aged || state.prompts.some((p) => p.data?.id === 'aged');
    assert.ok(aged, 'asked about ageing out at twenty-eight');
    const p = state.prompts.find((x) => x.data?.id === 'aged');
    if (p) { engine.resolvePrompt(p.id, 'quit'); assert.equal(state.career.job, null, 'left modelling'); }
    const h = worker('hospitality', 'frontDesk', { countryId: 'US', year: 1990, seed: 5 });
    const before = h.state.finances.cash;
    h.state.stats.health = 90;
    h.engine.ageUp();
    assert.ok(h.state.log.some((l) => /Tips are most of what you live on/.test(l.text ?? l.message ?? '')) || h.state.finances.cash !== before);
    // Every moment's answers resolve without throwing.
    for (const [pid, lvl, cc, y] of [['culinary', 'exec', 'FR', 1960], ['hospitality', 'supervisor', 'FR', 1960], ['fashionDesign', 'head', 'FR', 2015], ['architecture', 'senior', 'GB', 1960], ['architecture', 'designer', 'GB', 1880]]) {
      for (const id of momentsFor(worker(pid, lvl, { countryId: cc, year: y }).state)) {
        const w = worker(pid, lvl, { countryId: cc, year: y });
        w.state.finances.cash = 1e6;
        w.state.prompts = [];
        const ctx = w.engine.context();
        ctx.prompt({ type: 'studio.moment', icon: '•', title: id, text: id, data: { id, stake: 1000, fee: 1000, y }, options: [{ id: 'a' }] });
        const opts = { pass: ['oui', 'answer'], inspector: ['same', 'extra'], tv: ['yes', 'no'], ownPlace: ['open', 'no'], vip: ['discreet', 'sell'], clefs: ['yes', 'no'], showing: ['safe', 'daring'], licence: ['sign', 'refuse'], factory: ['cheap', 'audited'], articles: ['article', 'office'], estate: ['towers', 'low'], brutal: ['concrete', 'polite'], height: ['higher', 'hold'], stamp: ['refuse', 'sign'] }[id];
        assert.ok(opts, `answers for ${id}`);
        const pr = w.state.prompts.at(-1);
        w.engine.resolvePrompt(pr.id, opts[1]);
      }
    }
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);

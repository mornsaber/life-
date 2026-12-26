/**
 * Volunteer emergency services outside the US, as they were: the organisation of the day and
 * the unit in your own town, the rank titles of the day, history moving the unit on (the AFS
 * into the National Fire Service, communal corps into the SDIS), services stood down, real
 * disasters calling the volunteers out, and the Swiss fire-service tax.
 *
 *   node tests/volunteersabroad.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { setEraYear, yearNow } from '../src/modules/world/Eras.js';
import { SERVICES, joinEligibility } from '../src/modules/emergency/EmergencyEngine.js';
import { ABROAD, abroadRanks, serviceOpen } from '../src/modules/emergency/abroad/index.js';
import { CALLOUTS } from '../src/modules/emergency/abroad/Callouts.js';
import { isElectedRank } from '../src/modules/org/VolunteerOrgs.js';
import { FOREIGN_CITIES } from '../src/modules/world/Countries.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A 25-year-old in a city abroad in a given year. */
function life(countryId, regionId, when, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: when - 25 });
  state.character.age = 25;
  state.character.regionId = regionId;
  state.legal.record = [];
  state.prompts = [];
  Object.assign(state.stats, { fitness: 90, health: 95, smarts: 90 });
  setCurrentCountry(countryId);
  setEraYear(yearNow(state));
  const join = (id) => { engine.dispatch('emergency.join', id); return state.emergency[id]; };
  const year = () => { state.prompts = []; state.yearly = {}; assert.ok(engine.ageUp()); setEraYear(yearNow(state)); };
  return { engine, state, join, year };
}
const logText = (state) => state.log.flatMap((y) => y.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'a German volunteer joins the Freiwillige Feuerwehr of their own town, with elected leaders'() {
    const { state, join } = life('DE', 'garmisch', 2020);
    assert.equal(yearNow(state), 2020);
    const m = join('fire');
    assert.equal(m.unit, 'Freiwillige Feuerwehr Garmisch-Partenkirchen');
    assert.equal(SERVICES.fire.ranks[0].title, 'Feuerwehrmann-Anwärter');
    assert.equal(SERVICES.fire.ranks[3].title, 'Hauptfeuerwehrmann');
    const org = state.orgs.byId[m.orgId];
    assert.ok(org.parent?.elected, 'the Wehrführer is elected');
    assert.equal(isElectedRank('fire', 6, org), true);
  },
  'moving town transfers you to the new town\'s unit'() {
    const { engine, state, join } = life('DE', 'garmisch', 2020, 6);
    join('fire');
    state.character.regionId = 'kiel';
    engine.bus.emit('region:changed', { ctx: engine.context(), from: 'garmisch', to: 'kiel' });
    assert.match(state.emergency.fire.unit, /Freiwillige Feuerwehr Kiel/);
  },
  'Britain 1940: the Auxiliary Fire Service, which becomes the National Fire Service in 1941'() {
    const { state, join, year } = life('GB', 'kendal', 1940);
    const m = join('fire');
    assert.match(m.unit, /^Kendal Auxiliary Fire Service — Sub-Station \d$/);
    assert.equal(SERVICES.fire.ranks[1].title, 'Auxiliary Fireman');
    year();
    assert.match(state.emergency.fire.unit, /^National Fire Service — Kendal/);
    assert.equal(SERVICES.fire.ranks[1].title, 'Fireman (part-time)');
    assert.match(logText(state), /merged into one National Fire Service/);
    assert.match(state.orgs.byId[state.emergency.fire.orgId].parent.name, /National Fire Service/);
  },
  'retained firefighters answer to their county brigade, with the ranks of the day'() {
    const a = life('GB', 'kendal', 1990);
    assert.match(a.join('fire').unit, /Kendal Fire Station \(retained\) — Cumbria Fire Service/);
    assert.equal(SERVICES.fire.ranks[4].title, 'Leading Firefighter');
    const b = life('GB', 'kendal', 2020);
    assert.match(b.join('fire').unit, /\(on-call\) — Cumbria Fire and Rescue Service/);
    assert.equal(SERVICES.fire.ranks[4].title, 'Crew Manager');
    assert.equal(b.state.orgs.byId[b.state.emergency.fire.orgId].parent.paid, 'oncall', 'retained crews are paid');
    const c = life('GB', 'london', 2020);
    assert.equal(serviceOpen(c.state, 'fire').ok, false, 'no retained stations in London');
  },
  'lifeboat stations are where the coast is, and founded when they were'() {
    const a = life('GB', 'cornwall', 2000);
    assert.equal(a.join('auxiliary').unit, 'Falmouth Lifeboat Station (RNLI)');
    const b = life('GB', 'lincoln', 2000);
    assert.match(joinEligibility(b.state, 'auxiliary').reason, /No unit in Lincoln/);
    const c = life('GB', 'oban', 1960);
    assert.match(joinEligibility(c.state, 'auxiliary').reason, /Not founded yet \(from 1972\)/);
    const d = life('GB', 'kendal', 1825);
    assert.match(joinEligibility(d.state, 'police').reason, /from 1831/, 'no Special Constabulary before 1831');
  },
  'mountain rescue teams by area'() {
    const { join } = life('GB', 'fortwilliam', 2010);
    assert.equal(join('sar').unit, 'Lochaber Mountain Rescue Team');
    const k = life('GB', 'kendal', 2010, 9);
    assert.equal(k.join('sar').unit, 'Kendal Mountain Search and Rescue Team');
  },
  'France: the communal corps passes to the SDIS in 1996'() {
    const { state, join, year } = life('FR', 'rodez', 1995);
    const m = join('fire');
    assert.equal(m.unit, 'Corps des sapeurs-pompiers de Rodez');
    assert.equal(SERVICES.fire.ranks[6].title, 'Capitaine (chef de corps)');
    year();
    assert.equal(state.emergency.fire.unit, "Centre d'incendie et de secours de Rodez — SDIS de l'Aveyron");
    assert.match(state.orgs.byId[state.emergency.fire.orgId].parent.name, /SDIS de l'Aveyron/);
    const p = life('FR', 'paris', 2000);
    assert.equal(serviceOpen(p.state, 'fire').ok, false, 'Paris has military firefighters');
  },
  'a service stood down lets its members go'() {
    const { state, join, year } = life('GB', 'cambridge', 1967);
    assert.match(join('cert').unit, /Civil Defence Corps — Cambridge/);
    year();
    assert.equal(state.emergency.cert, null);
    assert.match(state.emergency.history.at(-1).reason, /stood down in March 1968/);
  },
  'Japan: the shōbōdan of 1948, the wartime keibōdan before it'() {
    life('JP', 'sapporo', 2020).join('fire');
    assert.equal(SERVICES.fire.ranks[0].title, 'Dan-in (団員)');
    assert.equal(SERVICES.fire.ranks[6].title, 'Danchō (団長)');
    const w = life('JP', 'osaka', 1942);
    assert.match(w.join('fire').unit, /^Osaka Keibōdan/);
  },
  'Chile: every firefighter a volunteer of a numbered company'() {
    const { join } = life('CL', 'valparaiso', 2000);
    assert.match(join('fire').unit, /Cuerpo de Bomberos de Valparaíso$/);
    assert.equal(SERVICES.fire.ranks[0].title, 'Aspirante');
    const s = life('CL', 'santiagocl', 1860);
    assert.match(joinEligibility(s.state, 'fire').reason, /from 1863/);
  },
  'Portugal\'s bombeiros voluntários and Australia\'s state services'() {
    assert.equal(life('PT', 'lisbon', 2000).join('fire').unit, 'Associação Humanitária dos Bombeiros Voluntários Lisbonenses');
    assert.match(life('AU', 'mildura', 2000).join('fire').unit, /^Mildura Fire Brigade \(CFA\)$/);
    assert.match(life('AU', 'dubbo', 1990).join('fire').unit, /^Dubbo Bush Fire Brigade$/);
    assert.match(life('AU', 'dubbo', 2000).join('fire').unit, /NSW RFS/);
  },
  'a real disaster calls out the volunteers where it struck'() {
    const { state, join, year } = life('AU', 'mildura', 2008);
    join('fire');
    year();
    const p = state.prompts.find((x) => x.type === 'emergency.disasterCallout');
    assert.ok(p, 'called out');
    assert.match(p.title, /Black Saturday/);
    assert.ok(state.volunteerAbroad.callouts.includes('AU:2009:Black Saturday'));
  },
  'Swiss communes charge the fire-service exemption tax to those who don\'t serve'() {
    const { state, year } = life('CH', 'bern', 2020);
    state.character.gender = 'male';
    year();
    assert.ok(state.volunteerAbroad?.swissTaxNoted, 'charged');
    const f = life('CH', 'bern', 2020, 8);
    f.state.character.gender = 'male';
    f.join('fire');
    f.year();
    assert.ok(!f.state.volunteerAbroad?.swissTaxNoted, 'a militia firefighter pays nothing');
  },
  'every era\'s rank ladder fits its service, and every place it names exists'() {
    for (const [cc, svcs] of Object.entries(ABROAD)) {
      for (const [id, entry] of Object.entries(svcs)) {
        for (const list of Array.isArray(entry) ? [entry] : Object.values(entry)) {
          for (const d of list) {
            if (d.ranks) assert.equal(d.ranks.length, SERVICES[id].ranks.length, d.key);
            for (const c of [...(d.only ?? []), ...(d.except ?? [])]) assert.equal(FOREIGN_CITIES[c]?.country, cc, `${d.key}: ${c}`);
            assert.ok(d.until == null || d.until > d.from, d.key);
          }
        }
      }
    }
    for (const c of CALLOUTS) for (const city of c.cities ?? []) assert.equal(FOREIGN_CITIES[city]?.country, c.cc, `${c.name}: ${city}`);
  },
  'the US is untouched'() {
    assert.equal(abroadRanks('US', 'fire', 1900), null);
    const { state, join } = life('US', 'smalltown', 2020);
    assert.ok(serviceOpen(state, 'fire').ok);
    assert.match(join('fire').unit, /Cedar Falls/);
  },
};

let failed = 0;
try {
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
  }
} finally { setCurrentCountry('US'); }
if (failed) { console.log(`\n${failed} volunteers-abroad test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} volunteers-abroad tests passed`);

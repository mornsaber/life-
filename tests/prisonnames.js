/**
 * Real prisons by name (legal/prisons/PrisonNames.js): the county jail, the state prison, the
 * federal penitentiary and the prisons abroad, by place, year, sex and sentence; the record and
 * the corrections officer's workplace use the same names.
 *
 *   node tests/prisonnames.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { assignFacility, charge } from '../src/modules/legal/JusticeSystem.js';
import { usJail, usStatePrison, usFederalPrison, worldPrison, correctionsSite, deathRowAt, gulagCamp } from '../src/modules/legal/prisons/PrisonNames.js';
import { STATE_PRISONS } from '../src/modules/legal/prisons/USPrisons.js';
import { STATES } from '../src/modules/life/States.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age, opts = {}, seed = 1) => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male', ...opts });
  state.character.age = age;
  return { engine, state };
};
const felony = { severity: 'felony' };

const tests = {
  'every state has a prison list, and each entry is well formed'() {
    for (const id of Object.keys(STATES).filter((s) => !STATES[s].country || STATES[s].country === 'US')) {
      assert.ok(STATE_PRISONS[id]?.length, `${id} has prisons`);
      for (const [from, to, name] of STATE_PRISONS[id]) assert.ok(from < to && typeof name === 'string' && name.length > 4, `${id}: ${name}`);
      assert.ok(usStatePrison(id, 2000), `${id} names a prison in 2000`);
    }
  },
  'state prisons by year: no Attica before 1931, Eastern State closed in 1971, Joliet in 2002'() {
    const hs = Array.from({ length: 20 }, (_, i) => i / 20);
    const ny1920 = new Set(hs.map((h) => usStatePrison('NY', 1920, { sec: 'x', h })));
    assert.ok(![...ny1920].some((n) => /Attica|Green Haven/.test(n)), [...ny1920].join(', '));
    assert.ok([...ny1920].some((n) => /Sing Sing|Auburn|Clinton|Great Meadow|Elmira/.test(n)));
    assert.ok(new Set(hs.map((h) => usStatePrison('NY', 1975, { sec: 'x', h }))).has('Attica Correctional Facility'), 'renamed in 1970');
    assert.ok(!hs.some((h) => /Eastern State/.test(usStatePrison('PA', 1980, { sec: 'x', h }))));
    assert.ok(!hs.some((h) => /^Joliet/.test(usStatePrison('IL', 2010, { sec: 'x', h }))));
    assert.ok(hs.some((h) => /Angola/.test(usStatePrison('LA', 1950, { sec: 'x', h }))));
    assert.match(usStatePrison('NY', 1960, { female: true }), /Westfield|Albion/);
    assert.match(usStatePrison('AK', 1930), /McNeil Island/, 'territorial Alaska sent its convicts to McNeil');
  },
  'federal prisons: Alcatraz 1934–63 for the few, Leavenworth and Atlanta, boarded out before 1895'() {
    const hs = Array.from({ length: 20 }, (_, i) => i / 20);
    assert.ok(hs.some((h) => /Alcatraz/.test(usFederalPrison('CA', 1950, { sec: 'x', extreme: true, h }))));
    assert.ok(!hs.some((h) => /Alcatraz/.test(usFederalPrison('CA', 1950, { sec: 'x', h }))), 'not every long sentence');
    assert.ok(!hs.some((h) => /Alcatraz|ADX/.test(usFederalPrison('CA', 1970, { sec: 'x', extreme: true, h }))), 'Alcatraz closed in 1963, ADX opened in 1994');
    assert.match(usFederalPrison('NY', 1870), /federal prisoner/);
    assert.ok(hs.some((h) => /Alderson/.test(usFederalPrison('WV', 1950, { female: true, h }))));
  },
  'jails belong to the county, by their names of the day'() {
    assert.equal(usJail('sunbelt', 2000), 'the Travis County Jail');
    assert.equal(usJail('nyc', 1920, { mode: 'r' }), 'the Tombs');
    assert.equal(usJail('nyc', 1950), 'Rikers Island');
    assert.match(usJail('chicago', 1950, { mode: 'r' }), /Cook County Jail/);
    assert.match(usJail('chicago', 1990), /Cook County Department of Corrections/);
    assert.equal(usJail('neworleans', 2000), 'Orleans Parish Prison');
    assert.equal(usJail('natchitoches', 2000), 'the Natchitoches Parish Jail');
    assert.match(usJail('losangeles', 2005), /Men's Central Jail/);
    assert.match(usJail('miami', 1990, { mode: 'r' }), /Pre-Trial/);
    assert.equal(usJail('honolulu', 2000), 'the Oʻahu Community Correctional Center', 'Hawaii runs its own jails');
  },
  'abroad: remand and sentence, women\'s prisons, and their years'() {
    assert.match(worldPrison('GB', 'london', 1990, { kind: 'r', female: true }), /Holloway/);
    assert.doesNotMatch(worldPrison('GB', 'london', 2020, { kind: 'r', female: true }) ?? '', /Holloway/, 'closed in 2016');
    assert.match(worldPrison('GB', 'glasgow', 1990, { kind: 'r' }), /Barlinnie/);
    assert.ok(!Array.from({ length: 10 }, (_, i) => worldPrison('GB', 'edinburgh', 1990, { kind: 'p', h: i / 10 })).some((n) => /Dartmoor|Parkhurst|Wandsworth/.test(n)), 'Scots serve in Scotland');
    assert.match(worldPrison('FR', 'paris', 1950, { kind: 'r' }), /Santé|Fresnes/);
    assert.match(worldPrison('DE', 'berlin', 1990, { kind: 'r' }), /Moabit/);
    assert.match(worldPrison('IT', 'milan', 1990, { kind: 'r' }), /San Vittore/);
    assert.match(worldPrison('RU', 'moscow', 2000, { kind: 'r' }), /Butyrka|Matrosskaya|Lefortovo/);
    assert.match(worldPrison('IN', 'delhi', 1990, { kind: 'r' }), /Tihar/);
    assert.match(worldPrison('CA', 'toronto', 1990, { kind: 'r' }), /Don Jail/);
    assert.match(worldPrison('AU', 'sydney', 1950, { kind: 'r' }), /Long Bay/);
    assert.match(worldPrison('JP', 'tokyo', 1990, { kind: 'r' }), /Kosuge/);
  },
  'a sentence names the real place, in the story and on the record'() {
    const { engine, state } = life('US', 1990, 30);
    state.character.regionId = 'sunbelt';
    state.legal.record = []; state.prompts = []; state.finances.cash = 1e5;
    const ctx = engine.context();
    charge(ctx, { offenseId: 'burglary', context: 'test', evidence: 0.99 });
    for (let i = 0; i < 6 && state.prompts.length; i++) { const q = state.prompts[0]; engine.resolvePrompt(q.id, q.options.find((o) => /plead|accept|custody|public/i.test(o.id))?.id ?? q.options[0].id); }
    const inc = state.legal.incarceration;
    assert.ok(inc, 'sent to prison');
    {
      assert.doesNotMatch(inc.facility, /^State Correctional Institution$|^County Jail$/);
      assert.equal(state.legal.record.at(-1).facility, inc.facility);
      assert.ok(state.log.some((b) => (b.entries ?? []).some((e) => e.text?.includes(inc.facility))), 'the story says where');
    }
    setCurrentCountry('US');
  },
  'the Gulag by name, the old generic names kept for old saves'() {
    const { engine, state } = life('RU', 1950, 30);
    assert.match(gulagCamp(state, 10), /Gulag/);
    assert.match(assignFacility(state, engine.rng, felony, 10).facility, /Gulag/);
    const tx = life('US', 1980, 30); tx.state.character.regionId = 'houston';
    assert.match(deathRowAt(tx.state), /Ellis Unit/);
    // An old save's generic name stays as it was.
    tx.state.legal.incarceration = { yearsLeft: 2, total: 3, served: 1, facility: 'State Correctional Institution', kind: 'state' };
    tx.state.prompts = []; tx.engine.ageUp();
    if (tx.state.legal.incarceration) assert.equal(tx.state.legal.incarceration.facility, 'State Correctional Institution');
    setCurrentCountry('US');
  },
  'a corrections officer works at a named prison'() {
    assert.ok(correctionsSite('corrections', 'sunbelt', 2000));
    assert.match(correctionsSite('jail', 'nyc', 1950), /Tombs|Rikers/);
    assert.equal(correctionsSite('police', 'nyc', 1950), null);
    const { state } = life('US', 2000, 30);
    const emp = createEmployer(new Random(3), state, getProfession('corrections'), 'sunbelt');
    assert.ok(emp.site && (STATE_PRISONS.TX.some((e) => e[2] === emp.site)), `site: ${emp.site}`);
    const jail = createEmployer(new Random(3), state, getProfession('jail'), 'sunbelt');
    assert.match(jail.name, /Travis County/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);

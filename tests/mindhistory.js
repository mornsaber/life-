/**
 * Psychiatry and addiction by era: the care plan offers only what existed that year, the
 * psychiatry of the day (the rest cure, homosexuality as a "disorder", community care), and how
 * people were hooked and helped (laudanum, the opium pipe, OxyContin, methadone, AA).
 *
 *   node tests/mindhistory.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { THERAPIES, MEDS, ofDay } from '../src/modules/health/MentalHealth.js';
import { PsychiatryModule, attemptCriminal, homosexualityADisorder } from '../src/modules/health/Psychiatry.js';
import { AddictionErasModule, overTheCounter, opiumSmokingHere, methadoneHere, aaHere } from '../src/modules/health/AddictionEras.js';
import { addCondition } from '../src/modules/health/HealthEngine.js';
import { eraMindCard } from '../src/ui/views/EraMindCard.js';
import { conditionsTab } from '../src/ui/views/HealthView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life in `countryId`, aged so the current year is `year`. */
function life(year, { countryId = 'US', age = 30, seed = 4, gender } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, ...(gender ? { gender } : {}) });
  state.character.age = age; state.prompts = []; state.legal.record = [];
  if (gender) state.character.gender = gender;
  assert.equal(yearNow(state), year);
  return { engine, state, ctx: engine.context() };
}
/** Run a module's year a number of times (fresh seed each time), collecting prompt types and log text. */
function roll(engine, state, mod, times = 60) {
  const seen = new Set();
  const text = [];
  for (let i = 0; i < times; i++) {
    state.world.seed = 1000 + i;
    state.prompts = [];
    const before = state.log.at(-1)?.entries.length ?? 0;
    mod.onAgeUp(engine.context());
    state.prompts.forEach((p) => seen.add(p.type));
    text.push(...(state.log.at(-1)?.entries ?? []).slice(before).map((e) => e.text));
  }
  return { seen, text: text.join('\n') };
}

const tests = {
  'the care plan offers only what existed: no SSRIs in 1950, Prozac from 1988, barbiturates gone by 1980'() {
    const at = (y) => life(y).state;
    assert.ok(!ofDay(at(1950), MEDS.ssri) && !ofDay(at(1950), MEDS.tca) && ofDay(at(1950), MEDS.barbiturate));
    assert.ok(ofDay(at(1960), MEDS.tca) && !ofDay(at(1960), MEDS.benzo));
    assert.ok(ofDay(at(1990), MEDS.ssri) && !ofDay(at(1980), MEDS.barbiturate) && !ofDay(at(1980), THERAPIES.trauma));
    assert.ok(!ofDay(at(1890), THERAPIES.talk) && !ofDay(at(1890), MEDS.barbiturate));
    // The action refuses an anachronism; the card says what there is.
    const { engine, state, ctx } = life(1950);
    const c = addCondition(ctx, 'depression', { severity: 50, diagnosed: true });
    engine.dispatch('mental.meds', 'depression:ssri');
    assert.ok(!c.care?.meds, 'no SSRI in 1950');
    engine.dispatch('mental.therapy', 'depression:talk');
    assert.equal(c.care?.therapy, 'talk');
    assert.match(conditionsTab(state), /Mind and Habit in 1950/);
    assert.doesNotMatch(conditionsTab(state), /SSRI/);
    const early = life(1880);
    addCondition(early.ctx, 'depression', { severity: 50, diagnosed: true });
    assert.match(conditionsTab(early.state), /No talking cure or pill/);
  },
  'law and classification: homosexuality a "disorder", attempted suicide a crime, by country and year'() {
    assert.ok(homosexualityADisorder(life(1970).state) && !homosexualityADisorder(life(1975).state));
    assert.ok(homosexualityADisorder(life(1985, { countryId: 'GB' }).state) && !homosexualityADisorder(life(1991, { countryId: 'GB' }).state));
    assert.ok(attemptCriminal(life(1955, { countryId: 'GB' }).state) && !attemptCriminal(life(1965, { countryId: 'GB' }).state));
    assert.ok(attemptCriminal(life(1985, { countryId: 'IE' }).state) && !attemptCriminal(life(1985, { countryId: 'FR' }).state));
  },
  'the psychiatry of the day: a gay man in 1960s America is sent for the cure; the APA vote in 1973'() {
    const { engine, state } = life(1962, { gender: 'male' });
    state.people.orientation = 'men';
    const { seen } = roll(engine, state, PsychiatryModule, 120);
    assert.ok(seen.has('psychiatry.cure'));
    state.prompts = [{ id: 'x', type: 'psychiatry.cure', options: [{ id: 'aversion' }], data: {} }];
    engine.resolvePrompt('x', 'aversion');
    assert.ok(state.health.trauma >= 15);
    const later = life(1973, { gender: 'male' });
    later.state.people.orientation = 'men';
    assert.match(roll(later.engine, later.state, PsychiatryModule, 1).text, /American Psychiatric Association/);
  },
  'the rest cure for a nervous woman in 1890s England; nothing of the kind in 1950'() {
    const { engine, state, ctx } = life(1895, { countryId: 'GB', gender: 'female' });
    addCondition(ctx, 'anxiety', { severity: 50, diagnosed: true });
    assert.match(roll(engine, state, PsychiatryModule, 80).text, /rest cure|nervous complaint/);
    const late = life(1950, { countryId: 'GB', gender: 'female' });
    addCondition(late.ctx, 'anxiety', { severity: 50, diagnosed: true });
    assert.doesNotMatch(roll(late.engine, late.state, PsychiatryModule, 40).text, /rest cure/);
  },
};

const addiction = {
  'over the counter before the drug laws: laudanum in 1880, not in 1930; Bayer\'s Heroin only 1898–1913'() {
    assert.ok(overTheCounter(life(1880, { countryId: 'GB' }).state) && !overTheCounter(life(1930, { countryId: 'GB' }).state));
    const { engine, state } = life(1905, { countryId: 'DE' });
    const { seen } = roll(engine, state, AddictionErasModule, 200);
    assert.ok(seen.has('addictionEras.counter'));
    const q = state.prompts.find((p) => p.type === 'addictionEras.counter') ?? (() => { for (let i = 0; i < 200; i++) { state.world.seed = 1000 + i; state.prompts = []; state.addictionEras.seen = {}; AddictionErasModule.onAgeUp(engine.context()); const p = state.prompts.find((x) => x.type === 'addictionEras.counter'); if (p) return p; } return null; })();
    assert.ok(q?.data.heroin, 'a 1905 German cough remedy is Bayer\'s Heroin');
  },
  'the opium pipe: open in Qing China and colonial Singapore, gone from China by the 1950s'() {
    assert.ok(opiumSmokingHere(life(1880, { countryId: 'CN' }).state) && opiumSmokingHere(life(1930, { countryId: 'SG' }).state));
    assert.ok(!opiumSmokingHere(life(1960, { countryId: 'CN' }).state) && !opiumSmokingHere(life(1920, { countryId: 'US' }).state));
    const { engine, state } = life(1839, { countryId: 'CN' });
    assert.match(roll(engine, state, AddictionErasModule, 1).text, /Lin Zexu/);
  },
  'OxyContin from 1996, methadone and AA when they existed, and a year on methadone helps'() {
    const { engine, state, ctx } = life(2000);
    addCondition(ctx, 'backInjury', { severity: 50, diagnosed: true });
    assert.ok(roll(engine, state, AddictionErasModule, 60).seen.has('addictionEras.oxy'));
    const old = life(1990);
    addCondition(old.ctx, 'backInjury', { severity: 50, diagnosed: true });
    assert.ok(!roll(old.engine, old.state, AddictionErasModule, 60).seen.has('addictionEras.oxy'));
    assert.ok(methadoneHere(life(1975).state) && !methadoneHere(life(1960).state) && !methadoneHere(life(1985, { countryId: 'DE' }).state));
    assert.ok(aaHere(life(1940).state) && !aaHere(life(1930).state));
    const m = life(1980);
    const c = addCondition(m.ctx, 'opioids', { severity: 60, diagnosed: true });
    m.state.prompts = [{ id: 'x', type: 'addictionEras.mat', options: [{ id: 'methadone' }], data: {} }];
    m.engine.resolvePrompt('x', 'methadone');
    assert.equal(m.state.addictionEras.mat.kind, 'methadone');
    m.state.prompts = [];
    AddictionErasModule.onAgeUp(m.engine.context());
    assert.ok(c.severity < 60 && c.treated);
    assert.match(eraMindCard(m.state), /Methadone maintenance is available/);
  },
  'a year of the whole game still runs with both modules, in 1890 London and 1990 New York'() {
    for (const [y, cc] of [[1890, 'GB'], [1990, 'US']]) {
      const { engine } = life(y, { countryId: cc, age: 20 });
      for (let i = 0; i < 4; i++) { engine.state.prompts = []; engine.ageUp(); }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries({ ...tests, ...addiction })) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);

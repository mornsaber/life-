/**
 * National service and its alternatives (world/NationalServiceChoice.js): objection before the
 * body of its day, evasion, flight, the amnesties, and America's peacetime draft.
 *
 *   node tests/nationalservice.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { ConscriptionModule } from '../src/modules/world/Conscription.js';
import { NationalServiceModule, objectionRegime, refuge, inGdr, usDraftText } from '../src/modules/world/NationalServiceChoice.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { age = 18, seed = 11, gender = 'male', regionId = null } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  Object.assign(state.character, { age, birthYear: year - age });
  if (regionId) state.character.regionId = regionId;
  if (state.industry) state.industry.mode = 'history'; // history's call-ups, not this world's own laws
  state.prompts = [];
  state.legal.record = [];
  state.legal.investigations = [];
  return { engine, state, ctx: engine.context() };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const ask = (state, type) => state.prompts.find((p) => p.type === type);

export const tests = {
  'objection by country and era: tribunals, the conscience exam, and no right at all'() {
    try {
      assert.match(objectionRegime(life('GB', 1917).state).body, /tribunal.*1916/);
      const exam = objectionRegime(life('DE', 1975).state);
      assert.match(exam.body, /conscience exam/);
      assert.ok(objectionRegime(life('DE', 1990).state).odds > exam.odds, 'the written procedure from 1984 is easier');
      assert.equal(objectionRegime(life('FR', 1960).state).right, false, 'France before the 1963 statute');
      assert.equal(objectionRegime(life('FR', 1970).state).right, true);
      assert.equal(objectionRegime(life('KR', 2015).state).right, false, 'Korea before alternative service');
      assert.equal(objectionRegime(life('KR', 2021).state).right, true);
      assert.equal(objectionRegime(life('SG', 2000).state).right, false, 'Singapore: no exemption');
      assert.equal(objectionRegime(life('TR', 2000).state).right, false);
      assert.match(objectionRegime(life('CH', 2012).state).body, /Tatbeweis/);
      assert.match(objectionRegime(life('US', 1943).state).body, /IV-E/);
      assert.match(objectionRegime(life('US', 1968).state).body, /1-O/);
    } finally { setCurrentCountry('US'); }
  },
  'the GDR: the NVA call-up from 1962 and the Bausoldaten from 1964'() {
    try {
      const { state, ctx } = life('DE', 1970, { regionId: 'leipzig' });
      assert.ok(inGdr(state), 'Leipzig is in East Germany in 1970');
      ConscriptionModule.onAgeUp(ctx);
      const q = ask(state, 'conscription.universal');
      assert.ok(q, 'called up');
      assert.match(q.title, /NVA/);
      assert.ok(q.options.some((o) => /Bausoldat/.test(o.label)));
      assert.ok(!q.options.some((o) => o.id === 'westBerlin' || o.id === 'flee'), 'no way out of the GDR');
    } finally { setCurrentCountry('US'); }
  },
  'West Germany: the call-up offers the exam, a doctor, and West Berlin; West Berliners are never called'() {
    try {
      const { state, ctx, engine } = life('DE', 1975, { regionId: 'munich' });
      ConscriptionModule.onAgeUp(ctx);
      const q = ask(state, 'conscription.universal');
      assert.ok(q.options.some((o) => /conscience exam/.test(o.label)));
      assert.ok(q.options.some((o) => o.id === 'westBerlin'));
      engine.resolvePrompt(q.id, 'westBerlin');
      assert.equal(state.character.regionId, 'berlin');
      assert.equal(state.military.conscription.status, 'exempt');
      const b = life('DE', 1980, { regionId: 'berlin' });
      ConscriptionModule.onAgeUp(b.ctx);
      assert.equal(b.state.military.conscription.status, 'exempt');
      assert.match(flat(b.state), /West Berlin/);
    } finally { setCurrentCountry('US'); }
  },
  'Korea before 2020: no alternative service, only prison'() {
    try {
      const { state, ctx } = life('KR', 2010, { age: 20 });
      state.stats.health = 90; state.stats.fitness = 70;
      ConscriptionModule.onAgeUp(ctx);
      const q = ask(state, 'conscription.korea');
      assert.ok(q && !q.options.some((o) => o.id === 'alternative'));
    } finally { setCurrentCountry('US'); }
  },
  'Israel: a Haredi yeshiva student is not called up before 2024'() {
    try {
      const { state, ctx } = life('IL', 1990);
      state.community = { ...(state.community ?? {}), upbringing: 'hasidic', faith: { traditionId: 'hasidic' } };
      ConscriptionModule.onAgeUp(ctx);
      assert.equal(state.military.conscription.status, 'exempt');
      assert.match(flat(state), /Torato Umanuto/);
    } finally { setCurrentCountry('US'); }
  },
  'the induction notice says what its year said'() {
    assert.match(usDraftText(1863), /Enrollment Act/);
    assert.match(usDraftText(1942), /Greeting/);
    assert.match(usDraftText(1966), /1-A/);
    assert.doesNotMatch(usDraftText(1966), /lottery/);
    assert.match(usDraftText(1971), /lottery/);
  },
  'Vietnam: to Canada, a warrant, and Carter\'s pardon brings you home'() {
    const { engine, state, ctx } = life('US', 1968, { age: 20 });
    assert.equal(refuge(state).to, 'CA');
    state.world.wars.US = { id: 'vietnamWar', country: 'US', phase: 'active', intensity: 3, draft: true, mobilized: false, operation: 'the war in Vietnam', front: 0, support: 50, casualties: 0, years: 3, homeFront: 0 };
    ctx.prompt({ type: 'world.draft', title: 'x', text: 'x', options: [{ id: 'flee', label: 'x' }], data: {} });
    engine.resolvePrompt(state.prompts[0].id, 'flee');
    assert.equal(state.character.countryId, 'CA');
    assert.equal(state.nationalService.warrant, 'US');
    // 1977: the pardon.
    state.prompts = [];
    state.character.age = 29; state.character.birthYear = 1948;
    state.nationalService.seen.ford1974 = 1974;
    NationalServiceModule.onAgeUp(ctx);
    const q = ask(state, 'nationalService.pardon');
    assert.ok(q, 'offered the pardon');
    assert.equal(state.nationalService.warrant, null);
    engine.resolvePrompt(q.id, 'home');
    assert.equal(state.character.countryId ?? 'US', 'US');
  },
  'America\'s peacetime draft, 1948–72: a call-up between the wars, and a choice'() {
    const { engine, state, ctx } = life('US', 1958, { age: 21 });
    let q = null;
    for (let s = 1; s < 400 && !q; s++) { state.world.seed = s; NationalServiceModule.onAgeUp(ctx); q = ask(state, 'nationalService.callUp'); }
    assert.ok(q, 'called up');
    assert.ok(q.options.some((o) => o.id === 'object' && /1-O/.test(o.label)));
    assert.ok(q.options.some((o) => o.id === 'flee'));
    engine.resolvePrompt(q.id, 'report');
    assert.ok(state.military.service, 'inducted');
    assert.equal(state.nationalService.us, 'served');
    // Not in 1975: the draft had ended.
    const late = life('US', 1975, { age: 21 });
    for (let s = 1; s < 200; s++) { late.state.world.seed = s; NationalServiceModule.onAgeUp(late.ctx); }
    assert.ok(!ask(late.state, 'nationalService.callUp'));
  },
};

if (import.meta.url === `file://${process.argv[1]}`) {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
  }
  process.exit(failed ? 1 : 0);
}

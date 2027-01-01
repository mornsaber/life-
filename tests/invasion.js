/**
 * Your country invaded while you serve (military/Invasion.js): mobilisation, the campaign on home
 * soil, and the real result, for a Belgian in 1940, a Pole in 1939, an American in the Philippines
 * in 1941–42, a South Korean in 1950 and a Ukrainian in 2022; and going over to the invader.
 *
 *   node tests/invasion.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { enlist } from '../src/modules/military/MilitaryEngine.js';
import { InvasionModule, homeWarRecord } from '../src/modules/military/Invasion.js';
import { INVASIONS } from '../src/modules/military/InvasionData.js';
import { WartimeModule } from '../src/modules/military/Wartime.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function soldier(cc, year, { track = 'enlisted', nation = cc, war = null, live = cc, seed = 21 } = {}) {
  setCurrentCountry(nation);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: nation, startYear: year - 24, gender: 'male' });
  Object.assign(state.character, { age: 24, birthYear: year - 24 });
  state.stats.fitness = 80;
  state.education.degrees.push({ type: 'highschool', programId: 'highschool', year: 18 }, { type: 'bachelor', programId: 'bachelor', major: 'history', schoolId: 'state', gpa: 3.4, year: 22 });
  const ctx = engine.context();
  enlist(ctx, { branch: 'army', track, component: 'active', specialty: 'infantry' });
  const svc = state.military.service;
  assert.ok(svc, `enlisted in ${nation} ${year}`);
  Object.assign(svc, { cadet: false, training: null, isNew: false }, nation === 'US' ? {} : { nation });
  if (war) state.world.wars[nation] = { id: war, country: nation, name: war, operation: war, phase: 'active', intensity: 4, homeFront: 0.6, adversary: 'x', front: 0, support: 60, casualties: 0, years: 1 };
  state.character.countryId = live;
  state.prompts = [];
  return { engine, state, ctx };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const ask = (state, type) => state.prompts.find((p) => p.type === `invasion.${type}`);
/** Nothing goes wrong by chance while `fn` runs: no death, no wound, no capture. */
const calm = (fn) => { const c = Random.prototype.chance; Random.prototype.chance = () => false; try { return fn(); } finally { Random.prototype.chance = c; } };
const next = (t) => { t.state.character.age += 1; t.state.prompts = []; WartimeModule.onAgeUp(t.ctx); InvasionModule.onAgeUp(t.ctx); };
const notes = (state) => homeWarRecord(state).flatMap((r) => r.notes).join(' | ');
const done = () => setCurrentCountry('US');

export const tests = {
  'the data: every invasion is dated and complete'() {
    const ids = new Set();
    for (const inv of INVASIONS) {
      assert.ok(!ids.has(inv.id), inv.id);
      ids.add(inv.id);
      assert.ok(inv.from <= inv.to && inv.name && inv.result, inv.id);
      if (['capitulation', 'fallen'].includes(inv.result)) assert.ok(inv.out?.length >= 2 && inv.end, inv.id);
      for (const k of inv.out ?? []) if (!['pow', 'camp', 'sea'].includes(k)) assert.ok(inv[k], `${inv.id}.${k}`);
      for (const o of inv.offers ?? []) assert.ok(o.d.force && o.d.ranks && o.d.after, inv.id);
    }
  },
  'a Belgian in 1940: mobilised, the Eighteen Days, the capitulation, and the Stalag or Oflag'() {
    const t = soldier('BE', 1940, { war: 'ww2' });
    t.state.military.service.component = 'reserve';
    InvasionModule.onAgeUp(t.ctx);
    assert.equal(t.state.military.service.component, 'active', 'the reserve is called up');
    assert.match(flat(t.state), /Eben-Emael/);
    const q = ask(t.state, 'fight');
    assert.ok(q && q.options.length >= 3 && q.options.some((o) => o.tone === 'danger'));
    calm(() => t.engine.resolvePrompt(q.id, 'withdraw'));
    const out = ask(t.state, 'outcome');
    assert.deepEqual(out.options.map((o) => o.id), ['pow', 'exile', 'resist']);
    calm(() => t.engine.resolvePrompt(out.id, 'pow'));
    const pow = t.state.military.service.pow;
    assert.match(pow.camp, /Stalag/);
    assert.ok(pow.until >= 1941);
    assert.match(notes(t.state), /Prisoner of war, a Stalag/);
    // An officer goes to the Oflag; another escapes to Britain.
    const o = soldier('BE', 1940, { war: 'ww2', track: 'officer', seed: 4 });
    InvasionModule.onAgeUp(o.ctx);
    calm(() => o.engine.resolvePrompt(ask(o.state, 'fight').id, 'hold'));
    calm(() => o.engine.resolvePrompt(ask(o.state, 'outcome').id, 'pow'));
    assert.match(o.state.military.service.pow.camp, /Oflag II-A at Prenzlau/);
    const x = soldier('BE', 1940, { war: 'ww2', seed: 6 });
    InvasionModule.onAgeUp(x.ctx);
    calm(() => x.engine.resolvePrompt(ask(x.state, 'fight').id, 'rear'));
    calm(() => x.engine.resolvePrompt(ask(x.state, 'outcome').id, 'exile'));
    assert.equal(x.state.character.countryId, 'GB');
    assert.equal(x.state.military.service.exile, 'be1940');
    // 1944: home with the re-formed army, at the old rank.
    for (let y = 1941; y <= 1944; y++) calm(() => next(x));
    assert.equal(x.state.character.countryId, 'BE');
    assert.match(notes(x.state), /Came home with the Belgian forces/);
    done();
  },
  'a Pole in 1939: the Bzura or Warsaw, then the underground army'() {
    const t = soldier('PL', 1939, { war: 'ww2' });
    InvasionModule.onAgeUp(t.ctx);
    assert.match(flat(t.state), /mobilisation was announced on 29 August/);
    calm(() => t.engine.resolvePrompt(ask(t.state, 'fight').id, 'counter'));
    calm(() => t.engine.resolvePrompt(ask(t.state, 'outcome').id, 'resist'));
    assert.equal(t.state.military.service, null, 'the army is gone');
    assert.equal(t.state.resistance.joined.homeArmy, 1939);
    assert.ok(t.state.occupation.st.pl.r >= 2, 'counts as resisting');
    assert.match(notes(t.state), /underground army/);
    done();
  },
  'an American in the Philippines, 1941–42: Bataan, and Camp O\'Donnell'() {
    const t = soldier('US', 1941, { war: 'ww2', live: 'PH' });
    InvasionModule.onAgeUp(t.ctx);
    assert.match(flat(t.state), /Clark Field/);
    const q = ask(t.state, 'fight');
    calm(() => t.engine.resolvePrompt(q.id, 'hold'));
    assert.equal(ask(t.state, 'outcome'), undefined, 'not over in 1941');
    calm(() => next(t));
    const q2 = ask(t.state, 'fight');
    assert.ok(q2.data.last);
    calm(() => t.engine.resolvePrompt(q2.id, 'withdraw'));
    const out = ask(t.state, 'outcome');
    assert.deepEqual(out.options.map((o) => o.id), ['pow', 'guerrilla']);
    calm(() => t.engine.resolvePrompt(out.id, 'pow'));
    assert.match(t.state.military.service.pow.camp, /O'Donnell/);
    assert.equal(t.state.military.service.pow.until, 1945);
    assert.ok(t.state.honors.some((h) => h.name === 'Philippine Defense Medal'));
    done();
  },
  'a South Korean in 1950: the Pusan Perimeter holds'() {
    const t = soldier('KR', 1950, { war: 'koreanWar' });
    InvasionModule.onAgeUp(t.ctx);
    assert.match(flat(t.state), /38th parallel/);
    calm(() => t.engine.resolvePrompt(ask(t.state, 'fight').id, 'hold'));
    assert.match(flat(t.state), /Pusan Perimeter held/);
    assert.ok(t.state.honors.some((h) => h.name === 'Korean War Service Medal'));
    assert.match(notes(t.state), /the invasion thrown back/);
    done();
  },
  'a Ukrainian in 2022: general mobilisation, Kyiv holds; or going over, and the price of it'() {
    const t = soldier('UA', 2022);
    t.state.character.posting = { place: 'a course in Germany', country: 'Germany', countryId: 'DE', kind: 'exercise', since: 24, until: 25 };
    InvasionModule.onAgeUp(t.ctx);
    assert.equal(t.state.character.posting, null, 'recalled home');
    assert.match(flat(t.state), /18 to 60/);
    const q = ask(t.state, 'fight');
    assert.ok(q.options.some((o) => o.id === 'defect'));
    calm(() => t.engine.resolvePrompt(q.id, 'hold'));
    assert.match(flat(t.state), /Kyiv held/);
    assert.ok(t.state.honors.some((h) => /Combatant status/.test(h.name)));
    // Going over.
    const d = soldier('UA', 2022, { seed: 8 });
    d.state.people.list.push({ id: 'm', firstName: 'Olena', relation: 'mother', alive: true, relationship: 80, ageOffset: 25 });
    InvasionModule.onAgeUp(d.ctx);
    calm(() => d.engine.resolvePrompt(ask(d.state, 'fight').id, 'defect'));
    assert.equal(d.state.military.service, null);
    assert.equal(d.state.military.history.at(-1).discharge, 'dishonorable');
    assert.equal(d.state.invasion.defector.force, 'the Russian armed forces');
    assert.equal(d.state.character.countryId, 'RU');
    assert.ok(d.state.legal.record.some((r) => /High treason/.test(r.name) && /in absentia/.test(r.sentence)));
    assert.ok(d.state.people.list.find((p) => p.id === 'm').relationship < 80, 'the family pays');
    assert.match(notes(d.state), /Went over to the Russian armed forces.*Convicted in absentia/);
    done();
  },
  'a Soviet prisoner in the Hiwi or the ROA: handed back under Yalta'() {
    const t = soldier('RU', 1941, { war: 'ww2' });
    InvasionModule.onAgeUp(t.ctx);
    // Taken in the Kiev pocket.
    const q = ask(t.state, 'fight');
    const c = Random.prototype.chance;
    Random.prototype.chance = (p) => p === 0.6;
    try { t.engine.resolvePrompt(q.id, 'hold'); } finally { Random.prototype.chance = c; }
    const svc = t.state.military.service;
    assert.ok(svc?.pow, 'captured');
    assert.match(flat(t.state), /Order No\. 270/);
    t.state.character.age += 1;
    t.state.prompts = [];
    Random.prototype.chance = (p) => p === 0.35;
    try { InvasionModule.onAgeUp(t.ctx); } finally { Random.prototype.chance = c; }
    const o = ask(t.state, 'offer');
    assert.ok(o, 'the recruiter in the camp');
    calm(() => t.engine.resolvePrompt(o.id, 'join'));
    assert.match(t.state.invasion.defector.force, /Hilfswillige/);
    t.state.era.events.ww2 = { year: 1939, ended: 1945, axisWon: false };
    t.state.character.age += 3;
    calm(() => next(t));
    const f = ask(t.state, 'fate');
    assert.ok(f && f.options.length === 3);
    calm(() => t.engine.resolvePrompt(f.id, 'face'));
    assert.ok(t.state.legal.incarceration?.political);
    assert.match(notes(t.state), /Repatriated/);
    done();
  },
};

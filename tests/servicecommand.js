/**
 * Running a service from the top (publicsafety/ChiefsCommand.js) and the medals of police, fire and
 * ambulance service (publicsafety/ServiceMedals.js); judges' robes (ui/Workwear.js).
 *
 *   node tests/servicecommand.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { chiefOf } from '../src/modules/publicsafety/ChiefsOffice.js';
import { commandLines } from '../src/modules/publicsafety/ChiefsCommand.js';
import { workOutfit } from '../src/ui/Workwear.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function officer(cc, year, pid = 'police', top = true) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 50, gender: 'male' });
  state.character.age = 49; engine.ageUp(); state.prompts = [];
  Object.assign(state.stats, { health: 95, smarts: 80 });
  const p = professionsFor(state).find((x) => (x.template ?? x.id) === pid) ?? getProfession(pid);
  const level = top ? p.levels.at(-1) : p.levels.find((l) => l.track === 'mgmt') ?? p.levels.at(-2);
  const job = hire(engine.context(), { professionId: p.id, levelId: level.id, employer: createEmployer(new Random(2), state, p, state.character.regionId) });
  return { engine, state, job };
}
const answer = (engine, state, type, option, data = {}) => {
  state.prompts.push({ id: `p_${type}`, type, title: 'x', options: [{ id: option, label: option }], data });
  engine.resolvePrompt(`p_${type}`, option);
};

const tests = {
  'a new chief chooses deputies, and they shape the service'() {
    try {
      const { engine, state } = officer('US', 2000);
      chiefOf(state);
      for (let i = 0; i < 4 && !(state.chief?.team?.length >= 2); i += 1) {
        state.prompts = []; state.stats.health = 95;
        engine.ageUp();
        const p = state.prompts.find((x) => x.type === 'chiefsCommand.deputy');
        if (p) engine.resolvePrompt(p.id, p.options[1].id);
      }
      assert.equal(state.chief.team.length, 2, 'operations and administration');
      assert.ok(commandLines(state).some(([k]) => /deputy for operations/i.test(k)));
    } finally { setCurrentCountry('US'); }
  },
  'holding the line on pay with an angry union: Britain\'s firefighters strike, America\'s police call in sick'() {
    try {
      const gb = officer('GB', 2002, 'fire');
      const c = chiefOf(gb.state); c.union = 10;
      answer(gb.engine, gb.state, 'chiefsCommand.contract', 'firm', { lawful: true, service: 'fire' });
      const us = officer('US', 1975);
      chiefOf(us.state).union = 10;
      answer(us.engine, us.state, 'chiefsCommand.contract', 'firm', { lawful: false, service: 'police' });
      assert.equal(gb.state.chief.contract.expires, 2005, 'a new three-year agreement');
      const logs = (s) => (s.log ?? []).flatMap((y) => y.entries ?? []).map((l) => l.text ?? '').join(' ');
      const both = logs(gb.state) + logs(us.state);
      assert.ok(/struck|blue flu|held the line/.test(both), 'an outcome either way');
    } finally { setCurrentCountry('US'); }
  },
  'a consent decree: signed, years of monitoring, then lifted'() {
    const { engine, state } = officer('US', 2005);
    chiefOf(state).team = [{ post: 'operations', name: 'A B', style: 'reformer', since: 2005 }, { post: 'admin', name: 'C D', style: 'outsider', since: 2005 }];
    answer(engine, state, 'chiefsCommand.decree', 'sign', { kind: 'decree' });
    assert.equal(state.chief.decree.kind, 'decree');
    assert.ok(commandLines(state).some(([k]) => k === 'Consent decree'));
    state.chief.decree.until = 2006;
    state.chief.confidence = 80; state.chief.public = 80;
    for (let i = 0; i < 2 && state.chief?.decree; i += 1) { state.prompts = []; state.stats.health = 95; engine.ageUp(); }
    assert.equal(state.chief?.decree ?? null, null, 'lifted');
  },
  'a British officer\'s medals: long service at 22 years in 1995, the Queen\'s Police Medal once'() {
    try {
      const { engine, state, job } = officer('GB', 1995, 'police', false);
      Object.assign(job, { yearsAtEmployer: 22, performance: 95, grade: 8 });
      for (let i = 0; i < 25; i += 1) { state.prompts = []; state.stats.health = 95; engine.ageUp(); if (!state.career.job) break; state.career.job.performance = 95; }
      const names = (state.honors ?? []).map((h) => h.name);
      assert.ok(names.includes('Police Long Service and Good Conduct Medal'), names.join(' | '));
      assert.equal(names.filter((n) => /Long Service and Good Conduct/.test(n)).length, 1, 'once');
      assert.ok((state.honors ?? []).filter((h) => /Long Service/.test(h.name)).every((h) => h.ribbon), 'with its ribbon');
      assert.ok(names.filter((n) => /Police Medal \((QPM|KPM)\)/.test(n)).length <= 1, 'the Queen\'s Police Medal at most once');
    } finally { setCurrentCountry('US'); }
  },
  'no British long-service medal before 1951'() {
    try {
      const { engine, state, job } = officer('GB', 1935, 'police', false);
      Object.assign(job, { yearsAtEmployer: 25, performance: 60 });
      engine.ageUp();
      assert.ok(!(state.honors ?? []).some((h) => /Long Service and Good Conduct/.test(h.name)));
    } finally { setCurrentCountry('US'); }
  },
  'a judge sits in a black robe'() {
    const { state, job } = officer('US', 2000, 'judiciary', false);
    job.levelId = 'judge';
    const robe = workOutfit(state, job);
    assert.equal(robe?.kind, 'vestments');
    assert.match(robe.note, /robe/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);

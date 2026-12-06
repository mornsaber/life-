/**
 * Colonial society round two: one colour line across the game (people/Ancestry.js africanDescent),
 * the people around you and their children, settlers and the communities in between
 * (world/ColonialSociety.js), the laws on civilian staff as politics (lobbying, the crew), the
 * colony data, and the uniform as the profile picture.
 *
 *   node tests/colonialsociety.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { COLONIES } from '../src/modules/world/Eras.js';
import { jimCrowHere } from '../src/modules/world/History.js';
import { africanDescent, childGroup, personAncestry } from '../src/modules/people/Ancestry.js';
import { registerLabel } from '../src/modules/world/Standing.js';
import { crewNow } from '../src/modules/publicsafety/Crew.js';
import { statuteIn } from '../src/modules/politics/StatuteBook.js';
import { avatarHtml } from '../src/ui/Avatar.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, extra = {}, opts = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(opts.seed ?? 13), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - (extra.age ?? 30), gender: 'male', ...opts });
  Object.assign(state.character, { age: 30, ...extra });
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const job = (e, s, pid, lvl = 0) => { const p = PROFESSIONS[pid]; hire(e.context(), { professionId: pid, levelId: p.levels[lvl].id, employer: createEmployer(new Random(4), s, p, s.character.regionId) }); s.prompts = []; };
/** Age up until a prompt of this type appears (or give up). */
function until(engine, state, type, years = 12) {
  for (let i = 0; i < years; i++) {
    state.prompts = [];
    engine.ageUp();
    const p = state.prompts.find((x) => x.type === type);
    if (p) return p;
    if (!state.character.alive) break;
  }
  return null;
}

const tests = {
  'one colour line: ancestry, not tone, decides Jim Crow'() {
    const al = (extra) => { const s = life('US', 1950, extra).state; s.character.regionId = 'birmingham'; return s; };
    const black = al({ skinTone: 5, ancestry: 'black' });
    const indian = al({ skinTone: 5, ancestry: 'indigenous' });
    const pale = al({ skinTone: 3, ancestry: 'black' });
    assert.ok(africanDescent(black) && !africanDescent(indian) && africanDescent(pale));
    if (jimCrowHere(black)) assert.ok(!jimCrowHere(indian), 'an American Indian is not read as Black');
  },
  'children: the one-drop rule in America, Coloured in South Africa'() {
    assert.equal(childGroup('white', 'black', 'US'), 'black');
    assert.equal(childGroup('white', 'native', 'ZA'), 'mixed');
    assert.equal(childGroup('white', 'native', 'ID'), 'mixed');
    assert.equal(childGroup('native', 'native', 'ZA'), 'native');
    const { state } = life('ZA', 1960, { ancestry: 'white' });
    state.people.list.push({ id: 'sp', relation: 'spouse', ancestry: 'native', firstName: 'A' }, { id: 'kid', relation: 'child', otherParentId: 'sp', firstName: 'B' });
    assert.equal(personAncestry(state, state.people.list.find((p) => p.id === 'kid')), 'mixed');
    assert.equal(registerLabel(state, 'mixed'), 'Coloured');
    assert.equal(registerLabel(life('GB', 1960).state, 'mixed'), null, 'no register in 1960s Britain');
  },
  'settlers: going home at independence'() {
    const { engine, state } = life('KE', 1962, { ancestry: 'white', skinTone: 1 });
    const p = until(engine, state, 'colonialSociety.goingHome', 3);
    assert.ok(p, 'asked in 1963');
    engine.resolvePrompt(p.id, 'GB');
    assert.equal(state.character.countryId, 'GB');
  },
  'Kenya\'s Asians: before the door closes (1968)'() {
    const { engine, state } = life('KE', 1966, { ancestry: 'indian', skinTone: 3 });
    const p = until(engine, state, 'colonialSociety.kenyaAsians', 4);
    assert.ok(p);
  },
  'Anglo-Indians: the railway colony'() {
    const { engine, state } = life('IN', 1925, { ancestry: 'mixed', skinTone: 3, age: 17 });
    const p = until(engine, state, 'colonialSociety.railways', 4);
    assert.ok(p, 'offered');
    engine.resolvePrompt(p.id, 'take');
    assert.ok(/railway|railroad/i.test(state.career.job?.professionId ?? ''), 'on the railway');
  },
  'the law on civilian staff is politics: lobbying passes a bill'() {
    const { engine, state, ctx } = life('IE', 1995);
    job(engine, state, 'police', 3);
    assert.equal(statuteIn(state, 'policeCivilians'), false);
    ctx.prompt({ type: 'civilianStaff.lobby', title: 'x', text: 'x', options: [{ id: 'for', label: 'a' }], data: { law: 'policeCivilians', on: false } });
    let passed = false;
    for (let i = 0; i < 20 && !passed; i++) {
      state.prompts = [];
      ctx.prompt({ type: 'civilianStaff.lobby', title: 'x', text: 'x', options: [{ id: 'for', label: 'a' }], data: { law: 'policeCivilians', on: false } });
      engine.resolvePrompt(state.prompts[0].id, 'for');
      passed = statuteIn(state, 'policeCivilians');
      state.character.age += 1;
    }
    assert.ok(passed, 'the bill passed in the end');
  },
  'the crew: civilians on the shift where the law has them'() {
    const gb = life('GB', 2008);
    job(gb.engine, gb.state, 'police', 2);
    gb.engine.ageUp();
    const c = crewNow(gb.state);
    assert.ok(c?.members.some((m) => m.civilian === 'PCSO'), 'a PCSO');
    assert.ok(c.members.some((m) => m.civilian === 'detention officer'));
    assert.ok(!c.partner?.civilian, 'your partner is sworn');
    const old = life('GB', 1950);
    job(old.engine, old.state, 'police', 2);
    old.engine.ageUp();
    assert.ok(!crewNow(old.state)?.members.some((m) => m.civilian), 'none before civilianisation');
  },
  'colony stages never overlap their successor'() {
    const bad = [];
    for (const [cc, stages] of Object.entries(COLONIES)) {
      stages.forEach((st, i) => {
        const nx = stages[i + 1];
        if (nx?.from && typeof st.until === 'number' && st.until > nx.from + 1) bad.push(`${cc}: ${st.name} (${st.until}) / ${nx.name} (${nx.from})`);
      });
    }
    assert.deepEqual(bad, []);
  },
  'the profile picture: the uniform you wear now'() {
    const { engine, state } = life('US', 1990);
    job(engine, state, 'police', 2);
    assert.match(avatarHtml(state), /avatar-uniform/);
    const clerk = life('US', 1990);
    job(clerk.engine, clerk.state, 'policeStaff', 0);
    assert.doesNotMatch(avatarHtml(clerk.state), /avatar-uniform/, 'civilian staff wear no uniform');
    assert.doesNotMatch(avatarHtml(clerk.state), /👮/, 'nor the police officer emoji');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);

/**
 * The performing arts of their day (career/performing): screen industries and stage circuits by
 * country and year, the studio contract, the blacklist, payola, managers, the streaming statement.
 *
 *   node tests/performingarts.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PerformingArtsModule, EVENTS, eventsNow } from '../src/modules/career/performing/PerformingArts.js';
import { screenIndustry, stageCircuit, talkiesNow, musicScene } from '../src/modules/career/performing/Industries.js';
import { performingSection } from '../src/ui/views/PerformingView.js';
import { ShowbizModule } from '../src/modules/career/Showbiz.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (year, prof, levelId, cc = 'US', age = 30) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(year + age), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age });
  state.character.age = age;
  state.prompts = [];
  state.finances.cash = 1e6;
  state.career.job = { professionId: prof, levelId, salary: 40000, employer: { name: 'x', benefits: {} }, sector: 'private', startedAge: 25, title: 'Actor' };
  return { engine, state, ctx: engine.context() };
};
const fire = (m, id, opt) => {
  m.state.prompts = [];
  m.ctx.prompt({ type: 'performing.event', icon: '', title: id, text: id, data: { id }, options: [{ id: opt, label: opt }] });
  m.engine.resolvePrompt(m.state.prompts[0].id, opt);
};
const ids = (m) => eventsNow(m.state).map((e) => e.id);

const tests = {
  'industries and circuits are right for the country and year'() {
    assert.equal(screenIndustry('US', 1940).system, 'studio');
    assert.equal(screenIndustry('US', 1950).system, 'independent');
    assert.equal(screenIndustry('NG', 1985), null, 'no Nollywood before 1992');
    assert.match(screenIndustry('NG', 1995).name, /Lagos home-video/);
    assert.equal(screenIndustry('NG', 2005).name, 'Nollywood');
    assert.equal(screenIndustry('IN', 1980).name, 'Bollywood');
    assert.equal(screenIndustry('RU', 1960).system, 'state');
    assert.equal(stageCircuit('US', 1910).kind, 'vaudeville');
    assert.equal(stageCircuit('US', 1925, true).name, 'the TOBA circuit');
    assert.equal(stageCircuit('GB', 1890).kind, 'musicHall');
    assert.ok(talkiesNow('US', 1928) && !talkiesNow('US', 1935) && talkiesNow('IN', 1932));
    assert.match(musicScene('US', 2015).format, /streams/);
    assert.match(musicScene('US', 1890).format, /sheet music/);
  },
  'events are gated by era and country'() {
    assert.ok(ids(life(1955, 'music', 'recording')).includes('payola'));
    assert.ok(!ids(life(1955, 'music', 'recording', 'GB')).includes('payola'), 'payola hearings were American');
    assert.ok(ids(life(1965, 'music', 'touring', 'GB')).includes('pirateRadio'));
    assert.ok(!ids(life(1975, 'music', 'touring', 'GB')).includes('pirateRadio'));
    assert.ok(ids(life(1950, 'acting', 'featured', 'GB')).includes('lordChamberlain'));
    assert.ok(!ids(life(1970, 'acting', 'featured', 'GB')).includes('lordChamberlain'), 'abolished 1968');
    assert.ok(ids(life(1940, 'acting', 'featured')).includes('studioContract'));
    assert.ok(!ids(life(1960, 'acting', 'featured')).includes('studioContract'), 'after the Paramount decision');
    assert.ok(ids(life(2000, 'acting', 'working', 'NG')).includes('homeVideo'));
    assert.ok(!ids(life(1985, 'acting', 'working', 'NG')).includes('homeVideo'));
    assert.ok(!ids(life(1940, 'acting', 'featured')).includes('huac'), 'no committee before 1947');
    const m = life(1950, 'acting', 'featured');
    assert.ok(!ids(m).includes('huac'), 'only those with a left past');
    m.state.performing = { seen: {}, left: 1 };
    assert.ok(ids(m).includes('huac'));
    assert.ok(!ids(life(1990, 'accounting', 'x')).length, 'performers only');
  },
  'the blacklist: fired, no screen offers, lifted in 1960'() {
    const m = life(1951, 'acting', 'featured');
    m.state.performing = { seen: {}, left: 2 };
    fire(m, 'huac', 'fifth');
    assert.ok(m.state.performing.blacklisted, 'blacklisted');
    m.state.career.job = { professionId: 'acting', levelId: 'featured', salary: 40000, employer: { name: 'x', benefits: {} }, sector: 'private', startedAge: 25, title: 'Actor' };
    m.state.prompts = [];
    ShowbizModule.onAgeUp(m.ctx);
    const offer = m.state.prompts.find((p) => p.type === 'showbiz.offer');
    assert.ok(offer && !offer.options.some((o) => ['series', 'studio'].includes(o.id)), 'stage only');
    m.state.prompts = [];
    m.state.character.age += 9; // 1960
    PerformingArtsModule.onAgeUp(m.ctx);
    assert.ok(m.state.performing.blacklisted.lifted, 'lifted');
    assert.match(performingSection(m.state), /The Business/);
  },
  'defying the committee means prison'() {
    const m = life(1947, 'acting', 'featured');
    m.state.performing = { seen: {}, left: 2 };
    fire(m, 'huac', 'defy');
    assert.ok(m.state.legal.incarceration);
    assert.ok(m.state.legal.record.some((r) => /Contempt of Congress/.test(r.name)));
  },
  'a studio contract, a manager who skims, the books'() {
    const m = life(1938, 'acting', 'featured');
    fire(m, 'studioContract', 'sign');
    assert.equal(m.state.performing.contract.until, 1945);
    m.state.performing.manager = { cut: 0.25, crooked: true, since: 1930 };
    const cash = m.state.finances.cash;
    for (let i = 0; i < 3; i++) { m.state.prompts = []; m.state.character.age += 1; PerformingArtsModule.onAgeUp(m.ctx); }
    assert.ok(m.state.performing.skimmed > 0 && m.state.finances.cash < cash);
    fire(m, 'audit', 'audit');
    assert.equal(m.state.performing.manager, null, 'fired the crook');
  },
  'a few years of a working life run cleanly in many places and eras'() {
    for (const [y, cc, prof, lvl] of [[1890, 'GB', 'acting', 'working'], [1925, 'US', 'music', 'gigging'], [1968, 'CN', 'music', 'recording'], [1934, 'DE', 'acting', 'star'], [1995, 'IN', 'acting', 'star'], [2012, 'US', 'music', 'headliner'], [2018, 'NG', 'acting', 'regular']]) {
      const m = life(y, prof, lvl, cc);
      for (let i = 0; i < 6; i++) {
        m.state.character.age += 1;
        PerformingArtsModule.onAgeUp(m.ctx);
        for (let g = 0; g < 5 && m.state.prompts.length; g++) { const p = m.state.prompts[0]; if (p.type.startsWith('performing.')) m.engine.resolvePrompt(p.id, (p.options.find((o) => !o.disabled) ?? p.options[0]).id); else m.state.prompts.shift(); }
      }
      assert.ok(Number.isFinite(m.state.finances.cash), `${cc} ${y}`);
    }
    for (const e of EVENTS) for (const o of (typeof e.options === 'function' ? e.options({ character: {}, community: {} }) : e.options)) assert.ok(o.fx, `${e.id}.${o.id} has an effect`);
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);

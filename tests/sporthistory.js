/**
 * Sport history: the Games and who could go, doping by era, the colour line and apartheid,
 * women and the marathon, the Paralympics.
 *
 *   node tests/sporthistory.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { gamesFor, paraGamesFor, dopingEra, catchChance, sportBarred, apartheidBar } from '../src/modules/sport/SportGates.js';
import { olympicYear } from '../src/modules/life/pursuits/registry.js';
import { sportHistoryCard } from '../src/ui/views/SportHistoryCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1980, age = 24, seed = 7 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const mod = MODULES.find((m) => m.id === 'sportHistory');
const resolve = (engine, state, type, option) => { const p = state.prompts.find((x) => x.type === type); assert.ok(p, `asked: ${type}`); engine.resolvePrompt(p.id, option); };

const tests = {
  'the Games of their day: hosts, cancellations, Tokyo in 2021, boycotts and exclusions'() {
    try {
      const us = life({ countryId: 'US', year: 1980 });
      assert.match(gamesFor(us.state).bar, /boycotted the Moscow 1980 Games/);
      assert.equal(gamesFor(us.state, { y: 1984 }).bar, null);
      assert.match(gamesFor(us.state, { y: 1940 }).bar, /cancelled/);
      assert.match(gamesFor(us.state, { y: 2020 }).bar, /postponed/);
      assert.equal(gamesFor(us.state, { y: 2021 }).city, 'Tokyo');
      assert.ok(olympicYear(2021) && !olympicYear(2020) && !olympicYear(1916));
      const gb = life({ countryId: 'GB', year: 1980 });
      assert.match(gamesFor(gb.state).note, /Olympic flag/);
      const de = life({ countryId: 'DE', year: 1948 });
      assert.match(gamesFor(de.state).bar, /not invited/);
      const ru = life({ countryId: 'RU', year: 1984 });
      assert.match(gamesFor(ru.state).bar, /boycotted/);
      assert.match(gamesFor(ru.state, { y: 2016, sport: 'running' }).bar, /doping/);
      assert.match(gamesFor(ru.state, { y: 2018, sport: 'skiing', winter: true }).note, /Olympic Athlete from Russia/);
      const za = life({ countryId: 'ZA', year: 1976 });
      assert.match(gamesFor(za.state).bar, /apartheid/);
      assert.match(paraGamesFor(za.state, 1984).bar, /apartheid/);
      const ke = life({ countryId: 'KE', year: 1976 });
      assert.match(gamesFor(ke.state).bar, /rugby tour/);
    } finally { setCurrentCountry('US'); }
  },
  'doping by era: no tests before 1968, four-year bans from 2015, a state programme tests its own first'() {
    assert.equal(dopingEra(1960).caught, 0);
    assert.match(dopingEra(1995).drug, /EPO/);
    assert.equal(dopingEra(2020).ban, 4);
    const { state } = life({ year: 2013 });
    assert.ok(catchChance(state) > 0);
    state.sportHistory = { programme: 'russia', seen: {} };
    assert.equal(catchChance(state), 0);
  },
  'a doping amateur is caught, banned and kept from the Games'() {
    const { engine, state, ctx } = life({ countryId: 'US', year: 2017 });
    state.hobbies = { running: { skill: 92, since: 10, practised: true, honours: [], doped: 2016 } };
    for (let i = 0; i < 30 && !state.hobbies.running.banUntil; i++) { state.prompts = []; mod.onAgeUp(ctx); if (!state.hobbies.running.banUntil) { state.hobbies.running.doped = 2016; state.character.age += 1; } }
    assert.ok(state.hobbies.running.banUntil > state.character.age, 'banned');
    assert.match(sportBarred(state, 'running', { id: 'olympics', olympic: true }), /ban/);
    void engine;
  },
  'apartheid: whites-only sides, isolation, and a rebel tour with its ban'() {
    try {
      const za = life({ countryId: 'ZA', year: 1980 });
      za.state.character.ancestry = 'black';
      const white = life({ countryId: 'ZA', year: 1980 });
      white.state.character.ancestry = 'white';
      const a = apartheidBar(za.state, 'cricket', 'cap');
      const b = apartheidBar(white.state, 'cricket', 'cap');
      assert.ok(a && b, 'both barred from a Test cap');
      const gb = life({ countryId: 'GB', year: 1982, age: 28 });
      gb.state.hobbies = { cricket: { skill: 90, since: 8, practised: true, honours: [] } };
      for (let i = 0; i < 40 && !gb.state.prompts.some((p) => p.type === 'sportHistory.rebel'); i++) { gb.state.sportHistory = { seen: {} }; gb.state.world.seed = i + 1; mod.onAgeUp(gb.ctx); }
      resolve(gb.engine, gb.state, 'sportHistory.rebel', 'go');
      assert.equal(gb.state.hobbies.cricket.banUntil, 28 + 3);
    } finally { setCurrentCountry('US'); }
  },
  'the marathon closed to women, and the card that sums up your day'() {
    const { engine, state, ctx } = life({ countryId: 'US', year: 1967, age: 22 });
    state.character.gender = 'female';
    state.hobbies = { running: { skill: 60, since: 12, practised: true, honours: [] } };
    for (let i = 0; i < 40 && !state.prompts.some((p) => p.type === 'sportHistory.marathon'); i++) { state.sportHistory = { seen: {} }; state.world.seed = i + 1; mod.onAgeUp(ctx); }
    resolve(engine, state, 'sportHistory.marathon', 'entry');
    assert.equal(state.sportHistory.marathon, 'entry');
    assert.match(sportHistoryCard(state), /Sport in Your Day/);
  },
  'a polio survivor takes up wheelchair sport and goes to the Paralympics'() {
    const { engine, state } = life({ countryId: 'GB', year: 1958, age: 20 });
    state.health.conditions.push({ id: 'polioParalysis', severity: 60 });
    // An old save's prompt: wheelchair sport is sport/ParaSport.js now.
    state.disability = { kind: 'mobility', cause: 'polio', since: 1950, seen: {} };
    state.prompts.push({ id: 'old', type: 'sportHistory.para', title: 'Wheelchair Sport', text: '', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }] });
    resolve(engine, state, 'sportHistory.para', 'yes');
    assert.ok(state.paraSport, 'a para-sport career began');
    for (let i = 0; i < 12 && !state.log.some((g) => (g.entries ?? []).some((l) => /Paralympics|Rome Games of 1960/.test(l.text))); i++) { state.prompts = []; state.paraSport.skill = 95; engine.ageUp(); }
    assert.ok(state.log.some((g) => (g.entries ?? []).some((l) => /(Rome Games of 1960|Tokyo Games of 1964|Tel Aviv 1968)/.test(l.text))), 'went to the Paralympics');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} sport history test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} sport history tests passed`);

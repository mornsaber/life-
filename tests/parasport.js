/**
 * Disability sport: who could compete in what and when, the Games by year and city, the
 * classification of the day, and a career from club to squad to medal to coaching.
 *
 *   node tests/parasport.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { paraGroup, sportsOpen, eventsFor, idWindow, classify, deafGamesName, nextEvent } from '../src/modules/sport/ParaGates.js';
import { paraSportCard } from '../src/ui/views/ParaSportCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', year = 1980, age = 24, seed = 7, gender, disability } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, ...(gender ? { gender } : {}) });
  state.character.age = age;
  if (gender) state.character.gender = gender;
  state.legal.record = [];
  state.prompts = [];
  if (disability) state.disability = { since: year - age, seen: {}, ...disability };
  return { engine, state, ctx: engine.context() };
}
const mod = MODULES.find((m) => m.id === 'paraSport');
const logged = (state, re) => state.log.some((g) => (g.entries ?? []).some((l) => re.test(l.text)));
const rngStub = { pick: (l) => l[0], int: (a) => a };

const tests = {
  'who could take up what, and when'() {
    try {
      const gb = life({ countryId: 'GB', year: 1950, disability: { kind: 'mobility', cause: 'war' } });
      assert.equal(paraGroup(gb.state), 'wheelchair');
      assert.ok(sportsOpen(gb.state).includes('archery'), 'archery at Stoke Mandeville, 1950');
      assert.ok(!sportsOpen(gb.state).includes('sledgeHockey'));
      const us = life({ countryId: 'US', year: 1947, disability: { kind: 'mobility', cause: 'war' } });
      assert.deepEqual(sportsOpen(us.state), ['wheelchairBasketball'], 'the veterans\' hospitals\' basketball');
      const cp = life({ countryId: 'US', year: 1975, disability: { kind: 'mobility', cause: 'birth' } });
      assert.equal(paraGroup(cp.state), 'cp');
      assert.ok(!sportsOpen(cp.state).includes('boccia'));
      cp.state.character.age += 11; // 1986
      assert.ok(sportsOpen(cp.state).includes('boccia'), 'boccia, Paralympic from 1984');
      const gw = life({ countryId: 'US', year: 1980, gender: 'female', disability: { kind: 'blind', cause: 'birth' } });
      assert.ok(!sportsOpen(gw.state).includes('goalball'), 'no women\'s goalball before 1984');
      const deaf = life({ countryId: 'FR', year: 1924, disability: { kind: 'deaf', cause: 'birth' } });
      assert.ok(sportsOpen(deaf.state).includes('football'));
      assert.ok(!sportsOpen(deaf.state).includes('wheelchairBasketball'));
      const none = life({ countryId: 'US', year: 1990 });
      assert.equal(paraGroup(none.state), null);
      none.state.health.conditions.push({ id: 'backInjury', severity: 80 });
      assert.equal(paraGroup(none.state), 'wheelchair', 'an acquired spinal injury');
    } finally { setCurrentCountry('US'); }
  },
  'the Games by year, city and name; exclusions and the ID ban'() {
    try {
      const gb = life({ countryId: 'GB', year: 1960, disability: { kind: 'mobility', cause: 'polio' } });
      const p = { sport: 'athletics', group: 'wheelchair' };
      assert.match(eventsFor(gb.state, p, 1960)[0].label, /Rome.*9th International Stoke Mandeville Games/);
      assert.match(eventsFor(gb.state, p, 1964)[0].label, /Tokyo.*first to be called the "Paralympics"/);
      assert.equal(eventsFor(gb.state, p, 1984)[0].city, 'Stoke Mandeville');
      assert.equal(eventsFor(gb.state, { sport: 'athletics', group: 'blind' }, 1984)[0].city, 'New York');
      assert.match(eventsFor(gb.state, p, 1988)[0].label, /Seoul 1988 Paralympics/);
      assert.equal(eventsFor(gb.state, p, 1952)[0].kind, 'stoke');
      assert.equal(eventsFor(gb.state, { sport: 'sledgeHockey', group: 'wheelchair' }, 1994)[0].city, 'Lillehammer');
      assert.equal(eventsFor(gb.state, { sport: 'sledgeHockey', group: 'wheelchair' }, 1992).length, 0, 'sledge hockey from 1994');
      assert.equal(eventsFor(gb.state, { sport: 'alpineSkiing', group: 'blind' }, 1976)[0].city, 'Örnsköldsvik');
      assert.match(eventsFor(gb.state, p, 2021)[0].label, /held in 2021/);
      assert.equal(deafGamesName(1924), 'International Silent Games');
      assert.equal(deafGamesName(2005), 'Deaflympics');
      assert.ok(idWindow(2000, 'basketball') && !idWindow(2004, 'athletics') && idWindow(2012, 'swimming'));
      const ru = life({ countryId: 'RU', year: 1980, disability: { kind: 'mobility', cause: 'war' } });
      assert.match(eventsFor(ru.state, p, 1980)[0].bar, /no invalids/);
      assert.match(eventsFor(ru.state, p, 2016)[0].bar, /doping/);
      const vet = life({ countryId: 'GB', year: 2014, disability: { kind: 'mobility', cause: 'war' } });
      assert.ok(eventsFor(vet.state, p, 2014).some((e) => e.kind === 'invictus' && e.city === 'London'));
      const id = life({ countryId: 'US', year: 1968, disability: { kind: 'intellectual', cause: 'birth' } });
      assert.equal(eventsFor(id.state, { sport: 'athletics', group: 'intellectual' }, 1968)[0].city, 'Chicago');
      assert.equal(eventsFor(id.state, { sport: 'athletics', group: 'intellectual' }, 2008).length, 0, 'no Paralympics for ID athletes 2001–2011');
    } finally { setCurrentCountry('US'); }
  },
  'classification by era: medical, group, functional'() {
    const { state } = life({ countryId: 'GB', year: 1970 });
    assert.match(classify(state, { group: 'wheelchair', sport: 'swimming' }, rngStub, 1970), /Stoke Mandeville class/);
    assert.match(classify(state, { group: 'blind', sport: 'swimming' }, rngStub, 1984), /^B1/);
    assert.match(classify(state, { group: 'blind', sport: 'swimming' }, rngStub, 1996), /^S11 \(functional/);
    assert.match(classify(state, { group: 'wheelchair', sport: 'athletics' }, rngStub, 2010), /T51.*Classification Code/);
    assert.match(classify(state, { group: 'deaf', sport: 'football' }, rngStub, 1960), /55 decibels/);
  },
  'a career: club, class, squad, London 2012, a medal, the lottery, and coaching'() {
    try {
      const { engine, state } = life({ countryId: 'GB', year: 2008, age: 22, disability: { kind: 'mobility', cause: 'war' } });
      engine.dispatch('paraSport.takeUp', 'athletics');
      assert.equal(state.paraSport.sport, 'athletics');
      engine.dispatch('paraSport.train');
      state.paraSport.skill = 98;
      const cash = state.finances.cash;
      for (let i = 0; i < 5; i++) { state.prompts = []; engine.ageUp(); state.paraSport.skill = 98; }
      assert.ok(state.paraSport.cls, 'classified');
      assert.ok(state.paraSport.squad, 'in the squad');
      assert.ok(logged(state, /London 2012 Paralympics/), 'went to London');
      assert.ok(state.honors.some((h) => /Paralympic (gold|silver|bronze) medal/.test(h.name)), 'a medal on the honours board');
      assert.ok(state.finances.cash > cash, 'lottery award and sponsors');
      assert.match(paraSportCard(state), /Disability Sport/);
      state.prompts = [];
      engine.dispatch('paraSport.retire', 'coach');
      assert.equal(state.paraSport.after, 'coach');
      assert.match(paraSportCard(state), /Coaching/);
    } finally { setCurrentCountry('US'); }
  },
  'an old save\'s wheelchair sport carries on here, medals and all'() {
    try {
      const { state, ctx } = life({ countryId: 'GB', year: 1966, age: 30, disability: { kind: 'mobility', cause: 'polio' } });
      state.sportHistory = { seen: {}, para: { since: 22, skill: 70, medals: [{ year: 1964, place: 1 }] } };
      mod.onAgeUp(ctx);
      assert.equal(state.paraSport.skill >= 70, true);
      assert.equal(state.paraSport.medals[0].year, 1964);
      assert.ok(state.sportHistory.para.adopted);
    } finally { setCurrentCountry('US'); }
  },
  'a deaf teenager is offered the club, and the card shows the way in'() {
    try {
      const { engine, state, ctx } = life({ countryId: 'US', year: 1990, age: 15, disability: { kind: 'deaf', cause: 'birth' } });
      assert.match(paraSportCard(state), /own Games/);
      for (let i = 0; i < 60 && !state.prompts.some((p) => p.type === 'paraSport.offer'); i++) { state.paraOffered = null; state.world.seed = i + 1; mod.onAgeUp(ctx); }
      const q = state.prompts.find((p) => p.type === 'paraSport.offer');
      assert.ok(q, 'offered');
      assert.match(q.text, /never had deaf events/);
      engine.resolvePrompt(q.id, q.options[0].id);
      assert.equal(state.paraSport.group, 'deaf');
      assert.match(nextEvent(state, state.paraSport, 1990).label, /World Games for the Deaf in Sofia/);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} para sport test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} para sport tests passed`);

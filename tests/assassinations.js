/**
 * Assassinations as lived moments (world/Assassinations.js): where you were when you heard,
 * how you took it, the mourning, the aftermath, your job's part in it, and the one choice.
 *
 *   node tests/assassinations.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { AssassinationsModule, ASSASSINATIONS, heardLine, eventsFor } from '../src/modules/world/Assassinations.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { REGIONS } from '../src/modules/life/Regions.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** Somebody of this age in this year and country, set down without simulating the years between. */
function at(countryId, year, age = 30, regionId = null) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.prompts = [];
  state.assassinations = { seen: {} };
  state.lived = [];
  return { engine, state, ctx: engine.context() };
}
const year = (ctx) => AssassinationsModule.onAgeUp(ctx);
const logText = (s) => (s.log ?? []).flatMap((b) => b.entries ?? []).map((l) => l.text).join(' | ');

const tests = {
  'the data: real countries, years in range, one choice at most, ids unique'() {
    const ids = new Set();
    for (const e of ASSASSINATIONS) {
      assert.ok(!ids.has(e.id), `duplicate ${e.id}`); ids.add(e.id);
      assert.ok(e.y >= 1800 && e.y <= 2026, e.id);
      for (const c of [...e.where, ...(Array.isArray(e.abroad) ? e.abroad : [])]) assert.ok(COUNTRIES[c], `${e.id}: ${c}`);
      assert.ok(e.flash && e.head && e.icon, e.id);
      if (e.ask) assert.ok(e.ask.options.length >= 2 && typeof e.ask.when === 'function', e.id);
    }
  },
  'Dallas, 1963: a schoolchild hears it in class, the mourning day, and Screens is not told twice'() {
    const { state, ctx } = at('US', 1963, 10, 'chicago');
    state.homeGadgets = { owned: { television: true } };
    year(ctx);
    const t = logText(state);
    assert.match(t, /At school.*President Kennedy has been shot in Dallas.*sent home early/);
    assert.match(t, /national day of mourning/);
    assert.equal(state.screens.seen.kennedy, 1963);
    assert.ok(state.lived.some((l) => l.id === 'assassination.jfk'));
    // Again: nothing more.
    const before = logText(state);
    year(ctx);
    assert.equal(logText(state), before);
  },
  'Dallas, 1963, heard abroad: an Irish house mourns, no American mourning day'() {
    const { state, ctx } = at('IE', 1963, 40);
    state.homeGadgets = { owned: { wireless: true } };
    state.career.job = null;
    for (let i = 0; i < 5 && !logText(state).includes('Kennedy'); i++) { state.assassinations.seen = {}; year(ctx); }
    const t = logText(state);
    assert.match(t, /Kennedy/);
    assert.doesNotMatch(t, /national day of mourning/);
    setCurrentCountry('US');
  },
  'how the news came, by era and what the house owned'() {
    const lincoln = ASSASSINATIONS.find((e) => e.id === 'lincoln');
    const abe = ASSASSINATIONS.find((e) => e.id === 'abe');
    const a = at('US', 1865, 40, 'nyc');
    a.state.career.job = null;
    assert.match(heardLine(a.state, lincoln), /telegraph|mail coach|from town/);
    const b = at('JP', 2022, 40);
    b.state.career.job = null;
    b.state.homeGadgets = { owned: { smartphone: true, television: true } };
    assert.match(heardLine(b.state, abe), /news alert/);
    setCurrentCountry('US');
  },
  'Delhi, 1984: a Sikh family\'s terror, and no second question (the November 1984 episode asks)'() {
    const { state, ctx } = at('IN', 1984, 35, 'delhi');
    state.community = { ...(state.community ?? {}), upbringing: 'sikh', faith: { traditionId: 'sikh' } };
    year(ctx);
    assert.match(logText(state), /pulling Sikhs off/);
    assert.ok(!state.prompts.some((p) => p.type === 'assassinations.ask'));
    setCurrentCountry('US');
  },
  'Tel Aviv, 1995: a young Israeli may go to light a candle in the square'() {
    const { engine, state, ctx } = at('IL', 1995, 17);
    year(ctx);
    const q = state.prompts.find((p) => p.type === 'assassinations.ask');
    assert.ok(q, 'asked');
    engine.resolvePrompt(q.id, 'candles');
    assert.ok(state.lived.some((l) => l.id === 'assassination.rabin.candles'));
    setCurrentCountry('US');
  },
  'the Pale, 1881: a Jewish family may leave for America'() {
    const { engine, state, ctx } = at('UA', 1881, 24);
    state.community = { ...(state.community ?? {}), upbringing: 'orthodoxJewish', faith: { traditionId: 'orthodoxJewish' } };
    year(ctx);
    assert.match(logText(state), /pogroms began in Elisavetgrad/);
    const q = state.prompts.find((p) => p.type === 'assassinations.ask');
    assert.ok(q, 'asked');
    engine.resolvePrompt(q.id, 'go');
    assert.equal(state.character.countryId ?? 'US', 'US');
    setCurrentCountry('US');
  },
  'job lines: a Secret Service agent in 1963, a reporter in 1968'() {
    const a = at('US', 1963, 35, 'dc');
    a.state.career.job = { professionId: 'usss', levelId: 'agent', title: 'Special Agent', salary: 60000, performance: 60 };
    year(a.ctx);
    assert.match(logText(a.state), /Warren Commission will take the detail apart/);
    const b = at('US', 1968, 35, 'chicago');
    b.state.career.job = { professionId: 'journalism', levelId: 'reporter', title: 'Reporter', salary: 50000, performance: 60 };
    year(b.ctx);
    assert.match(logText(b.state), /filed from the riots/);
  },
  'Sarajevo, 1914: only a war if this life\'s history went to war that year'() {
    const { state } = at('AT', 1914, 30);
    const ev = eventsFor(state, 1914).find(([e]) => e.id === 'sarajevo');
    assert.ok(ev && !ev[1], 'home news in Austria');
    state.era = { ...(state.era ?? {}), events: { ...(state.era?.events ?? {}) } };
    delete state.era.events.ww1;
    assert.match(ev[0].after(state), /nobody could say/);
    state.era.events.ww1 = { year: 1914 };
    assert.match(ev[0].after(state), /declared war on Serbia/);
    setCurrentCountry('US');
  },
  'a real life through 1961-1969: Kennedy, King and Bobby Kennedy, each told once'() {
    setCurrentCountry('US');
    const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
    const state = engine.newLife({ countryId: 'US', startYear: 1950 });
    for (let i = 0; i < 19 && state.character.alive; i++) { state.prompts = []; engine.ageUp(); }
    const t = logText(state);
    assert.ok(yearNow(state) >= 1969);
    assert.equal((t.match(/President Kennedy has been shot in Dallas/g) ?? []).length, 1);
    assert.equal((t.match(/Lorraine Motel/g) ?? []).length, 1);
    assert.equal((t.match(/President Kennedy was shot in Dallas\. For four days/g) ?? []).length, 0, 'Screens did not tell it again');
    assert.ok(state.lived.some((l) => l.id === 'assassination.rfk'));
  },
  'a toddler hears nothing; a life outside every list hears nothing'() {
    const a = at('US', 1963, 2);
    year(a.ctx);
    assert.doesNotMatch(logText(a.state), /Kennedy/);
    const b = at('US', 1990, 30);
    year(b.ctx);
    assert.equal(b.state.lived.length, 0);
    assert.ok(REGIONS.dc);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); } catch (e) { failed++; console.error(`✘ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
  finally { setCurrentCountry('US'); }
}
if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log(`✔ assassinations: ${Object.keys(tests).length} passed`);

/**
 * One-tap actions on top of long tabs: the Money desk (spend, invest, pay a debt, the payroll
 * retirement rate), Adopt for a single adult on People, habits and a flu jab on the doctor's card,
 * hobby practice with the activities, and volunteering and a neighbour's visit on Community.
 *
 *   node tests/quickactions.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { moneyView } from '../src/ui/views/MoneyView.js';
import { communityView } from '../src/ui/views/CommunityView.js';
import { healthOverview } from '../src/ui/views/HealthView.js';
import { lifestyleOf } from '../src/modules/health/Lifestyle.js';
import { pursuitsOpen, hobbiesOf } from '../src/modules/life/Hobbies.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

function adult(seed = 7, years = 30) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US' });
  for (let i = 0; i < years; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  state.prompts = [];
  return { engine, state };
}
/** The markup before the first card: what shows without scrolling. */
const top = (html) => html.split('<details')[0].split('<section')[0];
const first = (html) => Math.min(...['<details', '<section'].map((t) => html.indexOf(t)).filter((i) => i >= 0));
const { engine, state } = adult();

const tests = {
  'the money desk puts spending and a lump into the market first'() {
    state.finances.cash = 30000;
    const html = moneyView(state);
    const desk = html.slice(0, html.indexOf('Net worth'));
    assert.match(desk, /money-desk/);
    assert.match(desk, /data-action="finances.spending"/);
    const buy = desk.match(/data-action="investing.buy" data-arg="(\w+):(\d+)"/);
    assert.ok(buy, 'an Invest button on the desk');
    assert.ok(Number(buy[2]) <= 15000, 'leaves half the cash in hand');
    const cash = state.finances.cash;
    engine.dispatch('investing.buy', `${buy[1]}:${buy[2]}`);
    assert.equal(state.finances.cash, cash - Number(buy[2]));
  },
  'a tax debt gets a pay button on the desk'() {
    state.finances.tax.debt = 2000;
    state.finances.cash = 5000;
    const html = moneyView(state);
    assert.match(html.slice(0, html.indexOf('Net worth')), /data-action="taxes.payDebt"/);
    state.finances.tax.debt = 0;
  },
  'a single adult can adopt from the top of People'() {
    state.people.list = state.people.list.filter((p) => !['spouse', 'fiance', 'partner'].includes(p.relation));
    state.people.expecting = null;
    state.finances.cash = 60000;
    const html = VIEWS.people(state, {});
    const quick = html.match(/<div class="toggle-row people-quick">([\s\S]*?)<\/div>/)?.[1] ?? '';
    assert.match(quick, /data-action="fertility.adopt" data-arg="infant"/);
    engine.dispatch('fertility.adopt', 'infant');
    assert.ok(state.people.expecting?.adopted, 'the adoption is under way');
    assert.doesNotMatch(VIEWS.people(state, {}).match(/people-quick">([\s\S]*?)<\/div>/)?.[1] ?? '', /fertility.adopt/, 'not again while one is coming');
  },
  'the doctor\'s card carries the habits, and Exercise more works'() {
    const html = healthOverview(state);
    assert.match(html, /habit-quick/);
    assert.match(html, /data-arg="exercise:some"/);
    engine.dispatch('health.habit', 'exercise:none');
    engine.dispatch('health.habit', 'exercise:some');
    assert.equal(lifestyleOf(state).exercise, 'some');
  },
  'hobby practice sits with the activities'() {
    state.yearly = {};
    if (!Object.keys(hobbiesOf(state)).length) engine.dispatch('hobbies.take', pursuitsOpen(state)[0]);
    const id = Object.keys(hobbiesOf(state))[0];
    assert.ok(id, 'took one up');
    assert.match(VIEWS.activities(state, {}), new RegExp(`data-action="hobbies.practise" data-arg="${id}"`));
  },
  'community opens with volunteering one tap away'() {
    const html = communityView(state);
    assert.match(top(html), /people-quick/);
    assert.ok(html.indexOf('community.volunteer') < first(html), 'volunteer before the first card');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed++; console.log(`  ✘ ${name}\n    ${e.message}`); }
}
if (failed) process.exit(1);

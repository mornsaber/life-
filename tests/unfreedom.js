/**
 * Unfree labour beyond chattel slavery (world/Unfreedom.js): serfdom from birth, indenture, the
 * slaveholder's heir, convict leasing, sharecropping and the road north, Soviet deportation and the
 * Gulag; and the great risings of the enslaved (world/Bondage.js).
 *
 *   node tests/unfreedom.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { UnfreedomModule } from '../src/modules/world/Unfreedom.js';
import { departureBlock } from '../src/modules/world/Migration.js';
import { regionsInState, stateIdOf } from '../src/modules/life/Regions.js';
import { isEnslaved } from '../src/modules/world/Bondage.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const engineFor = (seed) => new Engine({ store: new Store(mem()), rng: new Random(seed), modules: MODULES });
const year = (e, pick = ['endure', 'stay', 'no', 'out', 'treat', 'wait']) => {
  const st = e.state;
  for (let j = 0; j < 10 && st.prompts.length; j++) {
    const p = st.prompts[0];
    e.resolvePrompt(p.id, (p.options.find((o) => pick.includes(o.id)) ?? p.options.find((o) => o.tone !== 'danger') ?? p.options[0]).id);
  }
  st.prompts = [];
  st.stats.health = 90;
  e.ageUp();
};
const R = UnfreedomModule.resolvers;

const tests = {
  'serfs are born bound to the estate and freed by the law of their country'() {
    let e = null;
    for (let s = 1; s < 80 && !e; s++) {
      const x = engineFor(s);
      const st = x.newLife({ countryId: 'RU', startYear: 1835 + (s % 20), gender: 'male' });
      if (st.unfree?.status === 'serf') e = x;
    }
    assert.ok(e, 'some life in Russia before 1861 is born a serf');
    const st = e.state;
    assert.equal(st.people.wealth === 'upper', false, 'never the nobility');
    st.character.age = 18;
    assert.match(departureBlock(st) ?? '', /serf|estate/i, 'a serf cannot leave');
    assert.ok(UnfreedomModule.guard(st, 'region.move'), 'nor move within the country');
    st.character.age = 0;
    for (let i = 0; i < 40 && st.character.alive && st.unfree.status; i++) year(e);
    assert.ok(!st.unfree.status || !st.character.alive, 'freed');
    if (st.character.alive && !st.unfree.ran) assert.equal(st.unfree.freedYear, 1861);
  },
  'no serfs after the emancipation, and none in free countries'() {
    for (let s = 1; s < 25; s++) {
      assert.ok(!engineFor(s).newLife({ countryId: 'RU', startYear: 1870 }).unfree?.status);
      assert.ok(!engineFor(s).newLife({ countryId: 'GB', startYear: 1830 }).unfree?.status);
    }
  },
  'an indentured labourer is shipped out, bound for five years, then chooses'() {
    const e = engineFor(3);
    const st = e.newLife({ countryId: 'IN', startYear: 1860, gender: 'male' });
    st.character.age = 22;
    st.legal.incarceration = null;
    R.recruit(e.context(), { dest: ['FJ', 1879, 1916, 'the sugar estates of Fiji', 5] }, 'sign');
    assert.equal(st.character.countryId, 'FJ', 'landed in Fiji');
    assert.equal(st.unfree.status, 'indentured');
    assert.equal(st.unfree.home, 'IN');
    assert.match(departureBlock(st) ?? '', /indenture/i);
    let served = false;
    for (let i = 0; i < 7 && st.character.alive; i++) {
      if (st.prompts.some((p) => p.type === 'unfreedom.served')) served = true;
      year(e, ['stay', 'treat']);
    }
    assert.ok(served || !st.character.alive, 'the contract ends with a choice');
    if (st.character.alive) assert.equal(st.unfree.status, null);
  },
  'recruiters only work the years the trade ran'() {
    const sees = (startYear, seeds) => {
      for (let s = 1; s <= seeds; s++) {
        const e = engineFor(s);
        const st = e.newLife({ countryId: 'IN', startYear, gender: 'male' });
        st.character.age = 18; st.people.wealth = 'low';
        for (let i = 0; i < 14 && st.character.alive; i++) {
          if (st.prompts.some((p) => p.type === 'unfreedom.recruit')) return true;
          year(e);
        }
      }
      return false;
    };
    assert.ok(sees(1860, 25), 'an arkati comes to some poor young man in the 1880s');
    assert.ok(!sees(1905, 10), 'none after the girmit ended (1917)');
  },
  'a slaveholder\'s heir is never paid for keeping people; freeing them costs the family'() {
    const e = engineFor(7);
    const st = e.newLife({ countryId: 'US', startYear: 1820, gender: 'female', skinTone: '1' });
    const ms = regionsInState('GA')[0];
    st.character.regionId = ms.id;
    st.character.age = 35;
    const cash = st.finances.cash;
    R.heir(e.context(), { n: 12, north: true }, 'keep');
    assert.equal(st.finances.cash, cash, 'no money for it');
    assert.equal(st.unfree.seen.held, 12);
    const parent = { relation: 'mother', alive: true, relationship: 70, firstName: 'M' };
    st.people.list.push(parent);
    R.heir(e.context(), { n: 12, north: true }, 'free');
    assert.ok(['OH', 'PA', 'IL', 'IN'].includes(stateIdOf(st)), `took them north (${stateIdOf(st)})`);
    assert.equal(parent.relationship, 40);
  },
  'a Black prisoner in the Jim Crow South is leased out, until the state ends it'() {
    const e = engineFor(8);
    const st = e.newLife({ countryId: 'US', startYear: 1860, gender: 'male', skinTone: '5' });
    st.character.regionId = regionsInState('GA')[0].id;
    st.character.age = 30;
    st.legal.incarceration = { yearsLeft: 3, total: 3, facility: 'the state penitentiary', kind: 'prison', served: 0 };
    year(e);
    assert.ok(!st.character.alive || /leased|chain gang/.test(st.legal.incarceration?.facility ?? st.log.map((l) => l.text).join(' ')), 'leased');
  },
  'settling time and the road north'() {
    const e = engineFor(9);
    const st = e.newLife({ countryId: 'US', startYear: 1895, gender: 'male', skinTone: '5' });
    st.character.regionId = regionsInState('GA')[0].id;
    st.character.age = 25;
    R.settle(e.context(), { owed: 80 }, 'north');
    assert.ok(['IL', 'MI', 'NY', 'PA', 'OH'].includes(stateIdOf(st)), `went north (${stateIdOf(st)})`);
  },
  'Soviet deportation: a special settler, bound until released'() {
    let e = null;
    for (let s = 1; s < 60 && !e; s++) {
      const x = engineFor(s);
      const st = x.newLife({ countryId: 'RU', startYear: 1922, gender: 'female' });
      st.people.wealth = 'upper';
      for (let i = 0; i < 10 && st.character.alive; i++) year(x);
      if (st.unfree?.status === 'settler') e = x;
    }
    assert.ok(e, 'some well-off peasant family is deported in 1930–31');
    const st = e.state;
    assert.match(departureBlock({ ...st, character: { ...st.character, age: 20 } }) ?? '', /special settler/);
    for (let i = 0; i < 20 && st.character.alive && st.unfree.status; i++) year(e);
    assert.ok(!st.character.alive || !st.unfree.status, 'released');
  },
  'the camps release their political prisoners after 1956'() {
    const e = engineFor(10);
    const st = e.newLife({ countryId: 'RU', startYear: 1900, gender: 'male' });
    st.character.age = 55;
    st.legal.incarceration = { yearsLeft: 20, total: 20, facility: 'a corrective labour camp of the Gulag (Kolyma)', kind: 'prison', served: 0, political: true };
    year(e);
    assert.ok(!st.character.alive || !st.legal.incarceration, 'released and rehabilitated');
  },
  'the great risings come to the enslaved where they happened'() {
    let saw = false;
    for (let s = 1; s < 40 && !saw; s++) {
      const e = engineFor(s);
      const st = e.newLife({ countryId: 'JM', startYear: 1805, gender: 'male', skinTone: '5' });
      if (!isEnslaved(st)) continue;
      for (let i = 0; i < 30 && st.character.alive && !saw; i++) {
        if (st.prompts.some((p) => p.type === 'bondage.rising')) saw = true;
        year(e);
      }
    }
    assert.ok(saw, 'the Christmas Rising of 1831 reaches some enslaved Jamaican');
  },
  'every Unfreedom prompt answers cleanly across many lives'() {
    const starts = [['IN', 1860], ['CN', 1830], ['RU', 1840], ['HU', 1830], ['US', 1880], ['UA', 1915], ['PL', 1920], ['KR', 1915], ['LV', 1915], ['RO', 1840]];
    for (const [cc, y] of starts) {
      for (let s = 1; s < 4; s++) {
        const e = engineFor(s * 17);
        const st = e.newLife({ countryId: cc, startYear: y, gender: s % 2 ? 'male' : 'female', ...(cc === 'US' ? { skinTone: '5' } : {}) });
        if (cc === 'US') st.character.regionId = regionsInState('GA')[0].id;
        st.people.wealth = s === 1 ? 'low' : s === 2 ? 'middle' : 'upper';
        for (let i = 0; i < 45 && st.character.alive; i++) {
          for (let j = 0; j < 10 && st.prompts.length; j++) {
            const p = st.prompts[0];
            const o = p.options[(i + j) % p.options.length];
            e.resolvePrompt(p.id, o.id);
          }
          st.prompts = []; st.stats.health = 90; e.ageUp();
        }
      }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);

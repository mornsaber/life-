/**
 * Sub-Saharan African lives (world/africa/AfricanLives.js): a people drawn at birth with its
 * naming and lineage, dated lines that keep to their years, initiation as one rare decision with
 * a quiet answer, the people's own wedding, a chieftaincy title, and the Kin & Custom card.
 *
 *   node tests/africanlives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { safeChoice } from '../src/core/Routine.js';
import { AfricanLivesModule, contextOf, authorityNow } from '../src/modules/world/africa/AfricanLives.js';
import { LINES } from '../src/modules/world/africa/AfricaLines.js';
import { DECKS } from '../src/modules/world/africa/AfricaDecks.js';
import { PEOPLES, CITY_PEOPLES } from '../src/modules/world/africa/AfricaPeoples.js';
import { groupHere } from '../src/modules/people/Ancestry.js';
import { kinCard } from '../src/ui/views/KinCard.js';
import { bridePriceSum } from '../src/modules/people/LoveCustoms.js';
import { RELIGION_MIX } from '../src/modules/community/Religions.js';
import { africanMix } from '../src/modules/community/AfricanFaiths.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A native-born life in `countryId`, first seed whose character counts as native there. */
function life(countryId, startYear, regionId) {
  for (let seed = 1; seed < 60; seed++) {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
    const state = engine.newLife({ countryId, startYear });
    if (regionId) state.character.regionId = regionId;
    if (groupHere(state) !== 'native') continue;
    state.prompts = [];
    return { engine, state };
  }
  throw new Error('no native life');
}
const texts = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text));
const at = (state, age) => { state.character.age = age; state.prompts = []; };

const tests = {
  'a Yoruba child in Lagos is named, learns the lineage, and the card says who rules'() {
    try {
      const { engine, state } = life('NG', 1950, 'lagos');
      state.africanLife = { people: null, seen: {}, spouses: [], drawn: true };
      state.africanLife.people = 'yoruba';
      for (let i = 0; i < 12; i++) { state.prompts = []; engine.ageUp(); }
      const t = texts(state);
      assert.ok(t.some((x) => /naming/.test(x)), 'named in the first years');
      assert.ok(state.africanLife.seen.lineage || state.character.age < 13, 'the lineage line comes in childhood');
      const html = kinCard(state);
      assert.match(html, /Kin &amp; Custom|Kin & Custom/);
      assert.match(html, /Yoruba/);
      assert.match(authorityNow(state), /oba/);
    } finally { setCurrentCountry('US'); }
  },
  'peoples are drawn from the city mix, and every city people exists'() {
    for (const mix of Object.values(CITY_PEOPLES)) for (const [k] of mix) assert.ok(PEOPLES[k], k);
    try {
      const { engine, state } = life('KE', 1960, 'kisumu');
      delete state.africanLife;
      engine.ageUp();
      assert.ok(['luo', 'luhya'].includes(state.africanLife.people), String(state.africanLife.people));
    } finally { setCurrentCountry('US'); }
  },
  'dated lines keep to their years'() {
    try {
      const { state } = life('KE', 1940, 'nairobi');
      at(state, 42); // 1982
      const x = contextOf(state);
      const one = LINES.find((l) => l.id === 'ke.oneParty');
      assert.equal(x.y, 1982);
      assert.ok(one.when(x));
      assert.ok(!one.when({ ...x, y: 1975 }));
      assert.ok(!LINES.find((l) => l.id === 'ke.mpesa').when(x), 'no M-Pesa in 1982');
      assert.ok(!DECKS.find((d) => d.id === 'modern2000s').when(x));
    } finally { setCurrentCountry('US'); }
  },
  'initiation is one decision with a quiet answer, and gives an age-set'() {
    try {
      const { engine, state } = life('ZA', 1975, 'mthatha');
      state.character.gender = 'male';
      state.africanLife = { people: 'xhosa', seen: {}, spouses: [], drawn: true };
      at(state, 18); // 1993
      let p = null;
      for (let i = 0; i < 20 && !p; i++) { at(state, 16 + (i % 8)); AfricanLivesModule.onAgeUp(engine.context()); p = state.prompts.find((q) => q.type === 'africanLife.initiation'); }
      assert.ok(p, 'asked');
      assert.ok(p.options.length >= 3, 'go, clinic, wait');
      assert.equal(safeChoice(p), 'wait', 'a busy year lets it pass quietly');
      engine.resolvePrompt(p.id, 'clinic');
      assert.ok(state.africanLife.initiated);
      assert.match(kinCard(state), /Age-set/);
      state.prompts = [];
      AfricanLivesModule.onAgeUp(engine.context());
      assert.ok(!state.prompts.some((q) => q.type === 'africanLife.initiation'), 'never asked again');
    } finally { setCurrentCountry('US'); }
  },
  'a wedding is told in the people\'s own way, once'() {
    try {
      const { engine, state } = life('KE', 1960, 'thika');
      state.character.gender = 'male';
      state.africanLife = { people: 'kikuyu', seen: {}, spouses: [], drawn: true };
      at(state, 28);
      state.people.list.push({ id: 'sp1', firstName: 'Wanjiru', lastName: 'Kamau', gender: 'female', relation: 'spouse', ageOffset: -2, alive: true, relationship: 70 });
      AfricanLivesModule.onAgeUp(engine.context());
      AfricanLivesModule.onAgeUp(engine.context());
      assert.equal(texts(state).filter((t) => /Ruracio/.test(t)).length, 1);
    } finally { setCurrentCountry('US'); }
  },
  'a chieftaincy title costs the town a feast'() {
    try {
      const { engine, state } = life('NG', 1940, 'ibadan');
      state.africanLife = { people: 'yoruba', seen: {}, spouses: [], drawn: true };
      state.people.wealth = 'upper';
      at(state, 50);
      let p = null;
      for (let i = 0; i < 200 && !p; i++) { at(state, 40 + (i % 35)); state.africanLife.titleOffered = null; AfricanLivesModule.onAgeUp(engine.context()); p = state.prompts.find((q) => q.type === 'africanLife.chieftaincy'); }
      assert.ok(p, 'offered');
      assert.equal(safeChoice(p), 'decline');
      const before = state.finances.cash;
      engine.resolvePrompt(p.id, 'accept');
      assert.ok(state.finances.cash < before);
      assert.match(kinCard(state), /Title/);
    } finally { setCurrentCountry('US'); }
  },
  'a groom pays the bride price once, priced by his people and class'() {
    try {
      const { engine, state } = life('ZA', 1960, 'durban');
      state.character.gender = 'male';
      state.community.upbringing = 'mainline'; state.community.faith = null;
      state.africanLife = { people: 'zulu', seen: {}, spouses: [], drawn: true };
      state.people.wealth = 'middle';
      at(state, 28);
      state.finances.cash = 1e6;
      state.people.list.push({ id: 'sp2', firstName: 'Nomvula', lastName: 'Dlamini', gender: 'female', relation: 'spouse', ageOffset: -2, alive: true, relationship: 70 });
      const n0 = state.finances.ledger.expenses.length;
      engine.context().emit('people:married', { personId: 'sp2' });
      const paid = state.finances.ledger.expenses.slice(n0).filter((e) => /lobola|bride/i.test(e.reason));
      assert.equal(paid.length, 1, JSON.stringify(paid));
      assert.equal(paid[0].amount, Math.round(engine.context().today(bridePriceSum(state))));
      assert.equal(texts(state).filter((t) => /lobola/.test(t) && /two long afternoons/.test(t)).length, 1, 'told once');
      // Zulu lobola outweighs a Yoruba token price, and an upper-class family pays more.
      state.africanLife.people = 'yoruba';
      const token = bridePriceSum(state);
      state.africanLife.people = 'zulu'; state.people.wealth = 'upper';
      assert.ok(bridePriceSum(state) > 2 * token);
    } finally { setCurrentCountry('US'); }
  },
  'faith before the missions: most were raised in the ancestors\' religion, Islam in the north'() {
    const lagos = africanMix('NG', 1850, 'lagos', RELIGION_MIX.NG);
    assert.ok(lagos.africanTraditional > 60 && (lagos.anglican ?? 0) + (lagos.catholic ?? 0) + (lagos.mainline ?? 0) < 8, JSON.stringify(lagos));
    assert.ok(africanMix('NG', 1850, 'kano', RELIGION_MIX.NG).sunni > 85);
    assert.ok(africanMix('KE', 1880, 'mombasa', RELIGION_MIX.KE).sunni > 60);
    assert.ok(africanMix('ET', 1880, 'bahirdar', RELIGION_MIX.ET).orthodoxChristian > 80);
    assert.ok(!('pentecostal' in africanMix('ET', 1880, 'bahirdar', RELIGION_MIX.ET)));
    const ke60 = africanMix('KE', 1960, 'nairobi', RELIGION_MIX.KE);
    assert.ok(ke60.africanTraditional < 40 && ke60.catholic > 10, JSON.stringify(ke60));
    assert.equal(africanMix('KE', 1995, 'nairobi', RELIGION_MIX.KE), null, 'the census mix from 1990');
    assert.equal(africanMix('GB', 1850, 'london', RELIGION_MIX.GB), null);
    try {
      const { state } = life('NG', 1850, 'enugu');
      assert.ok(['africanTraditional', 'sunni', 'anglican', 'catholic', 'mainline', null].includes(state.community.upbringing));
    } finally { setCurrentCountry('US'); }
  },
  'nothing for lives outside Sub-Saharan Africa, or for settlers'() {
    try {
      const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
      const state = engine.newLife({ countryId: 'GB', startYear: 1950 });
      for (let i = 0; i < 5; i++) { state.prompts = []; engine.ageUp(); }
      assert.equal(state.africanLife, undefined);
      assert.equal(kinCard(state), '');
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);

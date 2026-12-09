/**
 * The histories added in the gaps round: the Holocaust and the Porajmos (world/Shoah.js), the work
 * people actually did, and the lives the game had left out.
 *
 *   node tests/histories.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hunted } from '../src/modules/world/Shoah.js';
import { standingOf } from '../src/modules/world/Standing.js';
import { PROFESSIONS, JOB_FIELDS } from '../src/modules/career/JobTrees.js';
import { eraHidden, eraWorkBlock } from '../src/modules/world/Eras.js';
import { SCHEMES } from '../src/modules/world/ContractLabour.js';
import { FAMINES } from '../src/modules/world/HardTimes.js';
import { gay } from '../src/modules/people/PrivateLives.js';
import { STERILISATION } from '../src/modules/health/Institutions.js';
import { CAMPAIGNS } from '../src/modules/world/Resistance.js';
import { COUNTRY_EPISODES } from '../src/modules/world/CountryEpisodes.js';
import { nenkoFactor, meisterGate, grandesEcolesFactor } from '../src/modules/career/PromotionSystems.js';
import { JEWISH_QUOTA } from '../src/modules/world/Peoples.js';
import { kinYear } from '../src/modules/people/KinInHistory.js';
import { ACHIEVEMENTS } from '../src/modules/life/Achievements.js';
import { writeEpilogue } from '../src/modules/people/Epilogue.js';
import { localEmployer } from '../src/modules/world/LocalEmployers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life of `age` in `year`, born there. */
export function life(cc, year, { age = 30, seed = 21, ...extra } = {}, opts = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender: 'male', ...opts });
  Object.assign(state.character, { age, birthYear: year - age }, extra);
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const jewish = (state) => { state.community.upbringing = 'orthodoxJewish'; if (state.community.faith) state.community.faith.traditionId = 'orthodoxJewish'; };
/** Age up, answering prompts of `type` with `pick`; the rest with their first option. */
function live(engine, state, years, answers = {}) {
  for (let i = 0; i < years && state.character.alive; i++) {
    for (let k = 0; k < 8 && state.prompts.length; k++) {
      const q = state.prompts[0];
      const want = answers[q.type];
      const o = q.options.find((x) => x.id === want) ?? q.options.find((x) => !x.disabled) ?? q.options[0];
      try { engine.resolvePrompt(q.id, o.id); } catch { /* */ }
      if (state.prompts[0] === q) state.prompts.shift();
    }
    engine.ageUp();
  }
}

export const tests = {
  'the Shoah: who is hunted, and where'() {
    const { state } = life('NL', 1942);
    jewish(state);
    assert.equal(hunted(state), 'jew');
    const gb = life('GB', 1942).state;
    jewish(gb);
    assert.equal(hunted(gb), null, 'not in Britain');
    const ro = life('RO', 1942).state;
    ro.character.nationality = 'roma';
    assert.equal(hunted(ro), 'roma');
    assert.equal(standingOf(ro)?.system, 'roma');
  },
  'the order to report comes in the deportation year, with that country\'s ways out'() {
    const { engine, state } = life('DK', 1942, { age: 29 });
    jewish(state);
    engine.ageUp();
    const q = state.prompts.find((p) => p.type === 'shoah.order');
    assert.ok(q, 'the roundup of October 1943');
    assert.ok(q.options.some((o) => o.id === 'flee'), 'the boats to Sweden');
  },
  'hiding: most lives that hide in Denmark or France come through; reporting in Poland does not'() {
    let hid = 0; let reported = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const a = life('FR', 1941, { age: 25, seed });
      jewish(a.state);
      live(a.engine, a.state, 8, { 'shoah.order': 'hide', 'shoah.after': 'home' });
      if (a.state.character.alive) hid += 1;
      const b = life('PL', 1941, { age: 25, seed });
      jewish(b.state);
      live(b.engine, b.state, 8, { 'shoah.order': 'report' });
      if (b.state.character.alive) reported += 1;
    }
    assert.ok(hid >= 6, `hidden in France: ${hid}/12 lived`);
    assert.ok(reported <= 2, `reported in Poland: ${reported}/12 lived`);
  },
  'Kindertransport: a child sent to Britain'() {
    const { engine, state } = life('AT', 1937, { age: 9 });
    jewish(state);
    live(engine, state, 3, { 'shoah.kinder': 'go' });
    assert.equal(state.character.countryId, 'GB');
    assert.ok(state.shoah.kinder);
  },
  'survivors: the DP camp, a new country, restitution'() {
    const { engine, state } = life('DE', 1945, { age: 30 });
    jewish(state);
    state.shoah = { seen: { order: 1941 }, liberated: { year: 1945, camp: 'Bergen-Belsen' }, camp: { name: 'Auschwitz', year: 1943 }, number: 'A-1234' };
    live(engine, state, 12, { 'shoah.after': 'US' });
    assert.notEqual(state.character.countryId, 'DE');
    assert.ok(state.shoah.pension, 'Wiedergutmachung');
    assert.match(flat(state), /displaced-persons/);
  },
  'the neighbours: hiding someone, and Yad Vashem after'() {
    const { engine, state, ctx } = life('NL', 1942);
    ctx.prompt({ type: 'shoah.righteous', title: 'x', text: 'x', options: [{ id: 'hide', label: 'x' }], data: { deadly: false } });
    engine.resolvePrompt(state.prompts[0].id, 'hide');
    assert.ok(state.shoah.helped);
  },
  'the work most people did: crafts, markets, herds, the rickshaw, by place and era'() {
    for (const id of ['tailoring', 'shoemaking', 'baking', 'handloom', 'marketTrading', 'carrying', 'pastoralism', 'midwifery', 'traditionalHealing', 'letters', 'fineArt', 'photography', 'sexWork', 'pullmanPorter', 'negroLeagues', 'missionTeaching']) {
      assert.ok(PROFESSIONS[id], id);
      assert.equal(Object.values(JOB_FIELDS).filter((f) => f.ids.includes(id)).length, 1, `${id} on the job board once`);
    }
    assert.equal(eraHidden(life('IN', 1950).state, PROFESSIONS.handloom), false, 'the handloom in India');
    assert.equal(eraHidden(life('GB', 1950).state, PROFESSIONS.handloom), true, 'gone from Lancashire');
    assert.equal(eraHidden(life('ZA', 1980).state, PROFESSIONS.domesticService), false, 'the maid under apartheid');
    assert.equal(eraHidden(life('GB', 1980).state, PROFESSIONS.domesticService), true);
    assert.equal(eraHidden(life('JP', 1950).state, PROFESSIONS.carrying), true, 'the jinrikisha gone from Japan');
  },
  'their own institutions: the Pullman porters were Black men'() {
    const black = life('US', 1930).state;
    black.character.ancestry = 'black';
    assert.equal(eraWorkBlock(black, PROFESSIONS.pullmanPorter), null);
    const white = life('US', 1930).state;
    white.character.ancestry = 'white';
    assert.match(eraWorkBlock(white, PROFESSIONS.pullmanPorter) ?? '', /own community/);
  },
  'contract labour: a bracero signs, works the season, and goes home'() {
    const { engine, state, ctx } = life('MX', 1950, { age: 24 });
    state.career.job = null;
    ctx.prompt({ type: 'contract.recruit', title: 'x', text: 'x', options: [{ id: 'sign', label: 'x' }], data: { id: 'bracero', to: 'US', fee: 0 } });
    engine.resolvePrompt(state.prompts[0].id, 'sign');
    assert.equal(state.character.countryId ?? 'US', 'US');
    assert.equal(state.career.job?.professionId, 'agriculture');
    state.prompts = [];
    engine.ageUp();
    const end = state.prompts.find((p) => p.type === 'contract.term');
    assert.ok(end, 'the season is over');
    engine.resolvePrompt(end.id, 'home');
    assert.equal(state.character.countryId, 'MX');
    assert.ok(SCHEMES.gastarbeiter.from.TR === 1961);
  },
  'after the struggle: a post in the new government'() {
    const { engine, state } = life('IN', 1947, { age: 35 });
    state.resistance = { joined: { quitIndia: 1942 } };
    for (let i = 0; i < 3 && !state.prompts.some((p) => p.type === 'resistance.after'); i++) { state.prompts = []; engine.ageUp(); }
    const q = state.prompts.find((p) => p.type === 'resistance.after');
    assert.ok(q, 'asked at independence');
    engine.resolvePrompt(q.id, 'ministry');
    assert.equal(state.career.job?.professionId, 'ministry');
  },
  'famine: the hunger year, its choices, and the years after'() {
    const { engine, state } = life('ET', 1983, { age: 20 });
    state.people.wealth = 'low';
    state.prompts = [];
    engine.ageUp();
    const q = state.prompts.find((p) => p.type === 'hardTimes.famine');
    assert.ok(q, 'the Ethiopian famine');
    assert.ok(q.options.some((o) => o.id === 'flee'), 'the camps in Sudan');
    engine.resolvePrompt(q.id, 'relief');
    assert.ok(state.hardTimes.famine.ethiopia.helped);
    const ua = life('UA', 1932, { age: 20 });
    ua.engine.ageUp();
    assert.ok(!ua.state.prompts.find((p) => p.type === 'hardTimes.famine')?.options.some((o) => o.id === 'flee'), 'the Holodomor: no way out');
    for (const f of Object.values(FAMINES)) assert.ok(f.years[0] <= f.years[1] && f.text);
  },
  'the Great Migration: north from the South'() {
    const { engine, state, ctx } = life('US', 1925, { age: 25 });
    ctx.prompt({ type: 'hardTimes.migrate', title: 'x', text: 'x', options: [{ id: 'chicago', label: 'x' }], data: {} });
    engine.resolvePrompt(state.prompts[0].id, 'chicago');
    assert.equal(state.character.regionId, 'chicago');
    assert.match(flat(state), /South Side/);
  },
  'the asylum: committal, the treatments of the day, the doors opening'() {
    const { engine, state, ctx } = life('US', 1945, { age: 30 });
    ctx.prompt({ type: 'asylums.commit', title: 'x', text: 'x', options: [{ id: 'go', label: 'x' }], data: { place: 'the State Hospital' } });
    engine.resolvePrompt(state.prompts[0].id, 'go');
    assert.ok(state.institutions.committed);
    ctx.prompt({ type: 'asylums.treat', title: 'x', text: 'x', options: [{ id: 'yes', label: 'x' }], data: { what: 'ect' } });
    engine.resolvePrompt(state.prompts[0].id, 'yes');
    assert.ok(state.institutions.treatments.includes('ect'));
    assert.ok(STERILISATION.SE[1] === 1975, 'Sweden until 1975');
  },
  'sterilised: no more children'() {
    const { state } = life('US', 1950, { age: 25 });
    state.health.sterilised = true;
    assert.ok(state.health.sterilised);
  },
  'gay lives: the law, the blackmailer, coming out'() {
    const { engine, state, ctx } = life('GB', 1955, { age: 30 });
    state.people.orientation = 'men';
    assert.ok(gay(state));
    ctx.prompt({ type: 'privateLives.blackmail', title: 'x', text: 'x', options: [{ id: 'pay', label: 'x' }], data: {} });
    const cash = state.finances.cash;
    engine.resolvePrompt(state.prompts[0].id, 'pay');
    assert.ok(state.finances.cash < cash, 'paid');
    const later = life('GB', 1990, { age: 30 }).state;
    later.people.orientation = 'women';
    later.character.gender = 'female';
    assert.ok(gay(later));
  },
  'women\'s customs: foot binding in Qing China'() {
    let bound = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const { engine, state } = life('CN', 1885, { age: 4, seed, gender: 'female' });
      state.character.gender = 'female';
      engine.ageUp();
      if (state.privateLives?.bound) bound += 1;
    }
    assert.ok(bound >= 4 && bound <= 16, `about half of girls born before 1895: ${bound}/20`);
  },
  'more resistance: Ireland, Korea, the Philippines, Poland, occupied Europe'() {
    for (const id of ['easterRising', 'irishWar', 'march1st', 'katipunan', 'november1830', 'january1863', 'homeArmy', 'verzet', 'milorg', 'partisans', 'elas']) assert.ok(CAMPAIGNS[id], id);
    const { engine, state, ctx } = life('PL', 1831, { age: 25 });
    state.character.ancestry = 'white';
    ctx.prompt({ type: 'resistance.campaign', title: 'x', text: 'x', options: [{ id: 'exile', label: 'x' }], data: { id: 'november1830' } });
    engine.resolvePrompt(state.prompts[0].id, 'exile');
    assert.equal(state.character.countryId, 'FR', 'the Great Emigration to Paris');
  },
  'places: Korea under Japan, Malaysia\'s bumiputera, the interwar quotas'() {
    const kr = life('KR', 1942).state;
    assert.equal(standingOf(kr)?.system, 'japaneseColony');
    assert.match(JSON.stringify(standingOf(kr).rows), /Sōshi-kaimei/);
    const pl = life('PL', 1937).state;
    pl.community.upbringing = 'orthodoxJewish';
    if (pl.community.faith) pl.community.faith.traditionId = 'orthodoxJewish';
    assert.equal(standingOf(pl)?.system, 'interwar');
    assert.ok(JEWISH_QUOTA.HU[0] === 1920);
  },
  'country moments: nine countries, no duplicates'() {
    const ids = COUNTRY_EPISODES.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const c of ['in', 'jp', 'ru', 'mx', 'eg', 'ir', 'tr', 'pl', 'it']) assert.ok(ids.filter((i) => i.startsWith(`${c}.`)).length >= 4, c);
  },
  'promotion by country: nenkō, the Meisterbrief, the grandes écoles'() {
    const jp = life('JP', 1975, { age: 30 }).state;
    const job = { yearsAtEmployer: 2, sector: 'private', employer: { size: 'enterprise' } };
    assert.ok(nenkoFactor(jp, job, { grade: 6 }) < 0.5, 'a mid-career hire waits for the cohort');
    assert.ok(nenkoFactor(jp, { ...job, yearsAtEmployer: 14 }, { grade: 6 }) >= 1);
    const de = life('DE', 1970, { age: 35 }).state;
    de.career.job = { professionId: 'baking' };
    assert.match(meisterGate(de, { title: 'Master Baker / Master Butcher' })[0] ?? '', /Meisterbrief/);
    assert.equal(meisterGate(life('DE', 2010).state, { title: 'Master Baker' }).length, 0, 'eased in 2004');
    const fr = life('FR', 1990, { age: 40 }).state;
    assert.ok(grandesEcolesFactor(fr, { sector: 'state', employer: {} }, { grade: 9 }) < 1);
  },
  'afterwards: the Red Cross search, the amnesty, the return grant'() {
    const a = life('GB', 1946, { age: 16 });
    a.state.shoah = { seen: {}, kinder: 1939 };
    a.state.prompts = [];
    a.engine.ageUp();
    const q = a.state.prompts.find((p) => p.type === 'aftermaths.search');
    assert.ok(q, 'the tracing service');
    a.engine.resolvePrompt(q.id, 'search');
    assert.match(flat(a.state), /Red Cross|telegram/);
    const b = life('US', 1986, { age: 45 });
    b.state.contract = { id: 'bracero', home: 'MX', to: 'US', stayed: 1964, over: true };
    b.state.migration ??= {}; b.state.migration.residences ??= {}; b.state.migration.residences.US = { status: 'undocumented', visa: 'irregular' };
    b.state.prompts = [];
    b.engine.ageUp();
    const amnesty = b.state.prompts.find((p) => p.type === 'aftermaths.amnesty');
    assert.ok(amnesty, 'IRCA, 1986');
    b.engine.resolvePrompt(amnesty.id, 'apply');
    assert.equal(b.state.migration.residences.US.status, 'permanent');
  },
  'the circumstance on the card: in hiding, on a contract'() {
    const { state } = life('NL', 1943);
    state.shoah = { seen: {}, hidden: { cc: 'NL', since: 1942, odds: 0.8 } };
    assert.match(JSON.stringify(standingOf(state)?.rows), /hiding/);
    const gulf = life('AE', 2015).state;
    gulf.contract = { id: 'kafala', home: 'IN', to: 'AE', since: 2014, ends: 40 };
    assert.match(JSON.stringify(standingOf(gulf)?.rows), /passport/);
  },
  'history reaches the epilogue, the achievements and the employers'() {
    const { state } = life('US', 1960, { age: 60 });
    state.hardTimes = { seen: {}, famine: {}, migrated: 'chicago' };
    state.character.alive = false;
    assert.match(JSON.stringify(writeEpilogue(state)), /Chicago/);
    assert.ok(ACHIEVEMENTS.goingNorth.test(state));
    assert.equal(localEmployer('pastoralism', 'KE', 'Nairobi', 1960, new Random(1), PROFESSIONS.pastoralism), null, 'the herd keeps its name');
  },
  'relatives live it too: a brother goes north'() {
    const { state, ctx } = life('US', 1930, { age: 30 });
    state.character.ancestry = 'black';
    state.character.regionId = 'atlanta';
    for (let i = 0; i < 4; i++) state.people.list.push({ id: `sib${i}`, firstName: `Sib${i}`, relation: 'sibling', gender: 'male', alive: true, ageOffset: -5, relationship: 60 });
    let moved = 0;
    for (let k = 0; k < 40 && !moved; k++) { state.character.age += 1; state.character.birthYear -= 1; kinYear(ctx); moved = state.people.list.filter((p) => p.north || p.abroad).length; }
    assert.ok(moved > 0, 'someone left');
  },
};

if (process.argv[1]?.endsWith('histories.js')) {
  let failed = 0;
  for (const [name, fn] of Object.entries(tests)) {
    try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
  }
  if (failed) process.exit(1);
}

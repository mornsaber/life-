/**
 * Your Papers and Old Papers: work passes by era, the warrant card, the military ID and discharge
 * papers, volunteer cards, tickets of a trade, marriage and divorce, the ration book, the papers
 * of a state that is gone, and the archive derived for an old save.
 *
 *   node tests/papersledger.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, leaveJob } from '../src/modules/career/CareerEngine.js';
import { grantCredential } from '../src/modules/credentials/LicensingEngine.js';
import { setEraYear } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { syncPapers, currentPapers, oldPapers } from '../src/modules/life/Papers.js';
import { walletCard } from '../src/ui/views/TitlesView.js';
import { oldPapersCard, morePapers } from '../src/ui/views/PapersView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, age = 30, { gender = 'male', regionId = null } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender, firstName: 'Ada', lastName: 'Hale' });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.prompts = [];
  setEraYear(year);
  return { engine, state, ctx: engine.context() };
}
/** Years pass: the papers are checked each year, as the module does at each birthday. */
const pass = (state, n = 1) => { for (let i = 0; i < n; i++) { state.character.age += 1; setEraYear(state.character.birthYear + state.character.age); syncPapers(state); } };
let seed = 4;
const job = (ctx, state, prof, lvl) => hire(ctx, { professionId: prof, levelId: lvl ?? PROFESSIONS[prof].levels[0].id, employer: createEmployer(new Random(seed++), state, PROFESSIONS[prof], state.character.regionId) });
const held = (state) => Object.values(state.papers?.held ?? {});
const clean = (html) => assert.doesNotMatch(html, /NaN|undefined|\[object Object\]/, 'no NaN or undefined in the papers');
const done = () => setCurrentCountry('US');

const tests = {
  'a staff pass by era: works pass, photo badge, smartcard; stamped VOID when you leave'() {
    const { state, ctx } = life('US', 1940, 25);
    job(ctx, state, 'railroad');
    syncPapers(state);
    const pass0 = held(state).find((p) => p.kind === 'railpass');
    assert.ok(pass0, 'a railway pass');
    assert.equal(pass0.design, 'paper');
    leaveJob(ctx, 'Left');
    job(ctx, state, 'journalism');
    pass(state, 12); // 1952
    assert.ok(held(state).some((p) => p.kind === 'press' && p.design === 'card'), 'a press card of the 1950s');
    assert.ok(state.papers.old.some((p) => p.kind === 'railpass' && p.why === 'void'), 'the old pass went in the drawer');
    clean(walletCard(state));
    done();
  },
  'a private firm\'s pass: superseded by the smartcard in the 1990s'() {
    const { state, ctx } = life('GB', 1985, 30);
    const p = Object.keys(PROFESSIONS).find((id) => PROFESSIONS[id].sector === 'private' && !['railroad', 'journalism', 'coalMining', 'merchantMarine', 'docks'].includes(id) && PROFESSIONS[id].levels?.length);
    job(ctx, state, p);
    syncPapers(state);
    const w = held(state).find((x) => x.group === 'work');
    if (!w) return done(); // a small firm gives none
    assert.equal(w.design, 'badge');
    pass(state, 12);
    assert.ok(held(state).some((x) => x.line === w.line && x.design === 'smart'), 'the smartcard on a lanyard');
    assert.ok(state.papers.old.some((x) => x.key === w.key && x.why === 'superseded'));
    done();
  },
  'police: the warrant card, surrendered when you leave'() {
    const { state, ctx } = life('GB', 1990, 30);
    job(ctx, state, 'police');
    syncPapers(state);
    const w = held(state).find((x) => x.kind === 'warrant');
    assert.ok(w, 'a warrant card');
    assert.equal(w.head, 'Warrant Card');
    const html = morePapers(state);
    assert.match(html, /Warrant Card/);
    leaveJob(ctx, 'Left');
    pass(state);
    assert.ok(state.papers.old.some((x) => x.kind === 'warrant' && x.why === 'surrendered'));
    assert.match(oldPapersCard(state), /SURRENDERED/);
    done();
  },
  'the colliery\'s brass lamp check'() {
    const { state, ctx } = life('GB', 1930, 20);
    job(ctx, state, 'coalMining');
    const p = currentPapers(state).find((x) => x.kind === 'lamp');
    assert.ok(p, 'a lamp check');
    assert.equal(p.design, 'tally');
    assert.match(p.lines[0][1], /^\d{3}$/);
    done();
  },
  'a US federal employee from 2006 carries a PIV card with the agency\'s seal'() {
    const { state, ctx } = life('US', 2010, 35);
    const fed = Object.keys(PROFESSIONS).find((id) => PROFESSIONS[id].sector === 'federal' && !['federalPolice', 'federalPrisons'].includes(id));
    job(ctx, state, fed);
    const w = currentPapers(state).find((x) => x.group === 'work');
    if (w?.kind === 'workid') { assert.equal(w.design, 'piv'); assert.ok(w.seal, 'the agency seal'); }
    done();
  },
  'military: DD Form 2, then the Common Access Card, then the DD-214'() {
    const { state } = life('US', 1995, 22);
    state.military.service = { branch: 'army', track: 'enlisted', component: 'active', grade: 2, yearsOfService: 1, joinedAge: 21 };
    syncPapers(state);
    assert.ok(held(state).some((x) => x.kind === 'milid' && /DD Form 2/.test(x.head)));
    pass(state, 6); // 2001
    assert.ok(held(state).some((x) => x.kind === 'milid' && /Common Access Card/.test(x.head)));
    assert.ok(state.papers.old.some((x) => x.kind === 'milid' && x.why === 'superseded'));
    state.military.history.push({ branch: 'army', track: 'enlisted', component: 'active', rankTitle: 'Sergeant', grade: 4, startAge: 21, endAge: state.character.age, discharge: 'honorable' });
    state.military.service = null;
    pass(state);
    assert.ok(state.papers.old.some((x) => x.kind === 'discharge' && /DD Form 214/.test(x.head)));
    assert.ok(state.papers.old.some((x) => x.kind === 'milid' && x.why === 'discharged'));
    clean(oldPapersCard(state));
    done();
  },
  'a volunteer firefighter\'s card and certificates, long service at ten years'() {
    const { state, ctx } = life('US', 2000, 30);
    state.emergency.fire = { serviceName: 'Volunteer Fire Company', unit: 'Engine Company No. 3', rankIndex: 1, years: 11, joinedAge: 19, calls: 0 };
    grantCredential(ctx, 'emt', { silent: true });
    syncPapers(state);
    const mine = held(state).filter((x) => x.group === 'volunteer');
    assert.ok(mine.some((x) => x.kind === 'vol'), 'a membership card');
    assert.ok(mine.some((x) => x.kind === 'longservice' && /10 Years/.test(x.head)), 'the ten-year certificate');
    assert.ok(mine.some((x) => x.kind === 'cred' && x.cred === 'emt'), 'the EMT card under volunteer service');
    clean(morePapers(state));
    done();
  },
  'tickets of a trade, lapsed into the archive'() {
    const { state, ctx } = life('US', 2005, 30);
    grantCredential(ctx, 'journeymanElectrician', { silent: true });
    syncPapers(state);
    assert.ok(held(state).some((x) => x.cred === 'journeymanElectrician' && x.group === 'competency'));
    state.credentials.held.journeymanElectrician.status = 'expired';
    pass(state);
    assert.ok(state.papers.old.some((x) => x.cred === 'journeymanElectrician' && x.why === 'lapsed'));
    done();
  },
  'married, divorced: the certificate goes in the drawer'() {
    const { state } = life('FR', 1980, 30, { gender: 'female' });
    state.people.list.push({ id: 'sp', firstName: 'Luc', lastName: 'Morel', relation: 'spouse', since: 26, alive: true, ageOffset: 0 });
    syncPapers(state);
    assert.ok(held(state).some((x) => x.kind === 'marriage' && x.head === 'Livret de famille'));
    const sp = state.people.list.find((p) => p.id === 'sp');
    sp.relation = 'ex'; sp.endedAge = 31;
    pass(state);
    assert.ok(state.papers.old.some((x) => x.kind === 'marriage' && x.why === 'divorced'));
    done();
  },
  'the ration book in wartime Britain, put away when rationing ends'() {
    const { state } = life('GB', 1941, 30);
    syncPapers(state);
    assert.ok(held(state).some((x) => x.kind === 'ration' && /RB1/.test(x.head)));
    assert.ok(held(state).some((x) => x.kind === 'natid' && /National Registration/.test(x.head)));
    pass(state, 14); // 1955
    assert.ok(state.papers.old.some((x) => x.kind === 'ration' && x.why === 'ended' && x.to === 1954));
    assert.ok(state.papers.old.some((x) => x.kind === 'natid' && x.why === 'abolished'), 'the identity card abolished in 1952');
    done();
  },
  'an East German Personalausweis: the state that issued it is gone'() {
    const { state } = life('DE', 1985, 30, { regionId: 'leipzig' });
    syncPapers(state);
    const ddr = held(state).find((x) => x.kind === 'natid');
    assert.ok(ddr && /DDR/.test(ddr.head), `a GDR identity card (${ddr?.head})`);
    pass(state, 7); // 1992
    assert.ok(state.papers.old.some((x) => /DDR/.test(x.head) && x.why === 'gone'), 'retired when the GDR went');
    assert.ok(held(state).some((x) => x.kind === 'natid' && x.polity === 'BRD'));
    assert.match(oldPapersCard(state), /the state that issued it is gone/);
    done();
  },
  'a Soviet internal passport, superseded by Russia\'s'() {
    const { state } = life('RU', 1990, 30, { regionId: 'moscow' });
    state.era ??= { events: {} }; (state.era.events ??= {}).sovietCollapse = { year: 1991 };
    syncPapers(state);
    assert.ok(held(state).some((x) => x.kind === 'natid' && x.polity === 'SU'));
    pass(state, 8);
    assert.ok(state.papers.old.some((x) => x.polity === 'SU'));
    done();
  },
  'an old save: the archive is derived from the histories'() {
    const { state } = life('US', 1990, 50);
    state.career.history.push({ professionId: 'police', title: 'Sergeant', employerName: 'Springfield Police Department', sector: 'municipal', startAge: 22, endAge: 40, fired: false });
    state.career.history.push({ professionId: 'journalism', title: 'Reporter', employerName: 'The Courier', sector: 'private', startAge: 40, endAge: 45, fired: true });
    state.emergency.history.push({ serviceId: 'fire', unit: 'Company 2', rankTitle: 'Firefighter', startAge: 18, endAge: 30, countryId: 'US' });
    assert.equal(state.papers, undefined);
    const old = oldPapers(state);
    assert.ok(old.some((x) => x.kind === 'warrant' && x.why === 'surrendered'));
    assert.ok(old.some((x) => x.kind === 'press' && x.why === 'dismissed'));
    assert.ok(old.some((x) => x.kind === 'vol'));
    assert.ok(old.some((x) => x.kind === 'ration'), 'the war ration book of a childhood in the 1940s');
    const html = oldPapersCard(state);
    assert.match(html, /Old Papers/);
    clean(html);
    done();
  },
  'a long life: fast, capped, and clean'() {
    const { state, ctx } = life('GB', 1925, 15);
    const t0 = Date.now();
    for (let i = 0; i < 80; i++) {
      if (i % 9 === 3) { if (state.career.job) leaveJob(ctx, 'Left'); job(ctx, state, i % 2 ? 'police' : 'railroad'); }
      pass(state);
    }
    const ms = Date.now() - t0;
    assert.ok(ms < 3000, `80 years of papers in ${ms}ms`);
    assert.ok(state.papers.old.length <= 80, 'the archive is capped');
    assert.ok(state.papers.old.length > 5);
    for (const p of state.papers.old) { assert.ok(Number.isFinite(p.to), `a year for ${p.key}`); assert.ok(p.why, `a reason for ${p.key}`); }
    clean(walletCard(state));
    clean(oldPapersCard(state));
    done();
  },
  'a child holds only a birth certificate; no card before fifteen'() {
    const { state } = life('GB', 1990, 8);
    syncPapers(state);
    assert.deepEqual(held(state).map((x) => x.kind), ['birth']);
    assert.equal(walletCard(state), '');
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.error(`✘ ${name}\n  ${e.stack}`); done(); }
}
if (failed) process.exit(1);

/**
 * Your unit's year in the order of battle (Formations.js has the data and rules):
 *
 *  - War and peace: the chain above the unit is rebuilt when a war starts or ends; units raised for
 *    a war (Kitchener's service battalions, the AIF, the numbered divisions) are disbanded at the peace.
 *  - Lineage: your regiment is renamed or amalgamated in the year history did it; battle honours from
 *    your campaigns go on its colours.
 *  - Establishment: companies filled to war strength in war, kept understrength in peace.
 *  - Rank by appointment: a Commonwealth captain given a company is an acting major for the tour;
 *    an officer in a post abroad may hold local rank; a gallant officer of the brevet era a brevet.
 *  - Posting cycles: how long you stay at a station, by army and era.
 */
import { warIn } from '../world/War.js';
import { yearNow } from '../world/Eras.js';
import { releaseUnit } from '../org/MilitaryUnits.js';
import { sideRng } from '../org/Organizations.js';
import { rankOf, rankTitles } from './MilitaryEngine.js';
import { lineageById, nameIn, unitTitle, formationChain, manningFor, postingCycle, CW } from './Formations.js';

const WORLD_WAR = /^ww[12]$/;

function warAndPeace(ctx, svc, org, war) {
  const { state } = ctx;
  const rng = sideRng(state);
  const now = war?.id ?? null;
  if ((org.chainWar ?? null) === now) return false;
  if (!now && org.raised) {
    ctx.log(`With the war over, ${org.name} was disbanded: raised for the war, it ended with it. You were posted to a regular unit.`, '🏳️', 'military');
    releaseUnit(state, org.id);
    delete state.orgs.byId[org.id];
    svc.unit = null;
    return true;
  }
  org.chain = formationChain(state, svc, rng, war, lineageById(org.lineageId));
  org.chainWar = now;
  if (now && org.chain.length) ctx.log(`On mobilisation ${org.name} went to war as part of ${org.chain.slice(0, 2).map((l) => l.name).join(', ')}.`, '🗺️', 'military');
  return false;
}

function lineageYear(ctx, svc, org) {
  const y = yearNow(ctx.state);
  const id = org.lineageId ?? svc.regiment;
  const e = lineageById(id);
  if (!e) return;
  const name = nameIn(e, y);
  if (name) {
    if (org.lineName && org.lineName !== name && org.name.includes(org.lineName)) {
      ctx.log(`The regiment was renamed: ${org.lineName} became ${name}.`, '📜', 'military');
      org.name = org.name.replace(org.lineName, name);
    }
    org.lineName = name;
    return;
  }
  // Its last name has ended: amalgamated, or disbanded.
  const next = lineageById(e.into);
  if (next && nameIn(next, y)) {
    const was = org.lineName ?? e.names.at(-1)[2];
    org.lineageId = next.id;
    if (svc.regiment === e.id) svc.regiment = next.id;
    org.name = unitTitle(next, y, 1);
    org.lineName = nameIn(next, y);
    ctx.log(`${was} was amalgamated into ${org.lineName}. The old cap badge went to the regimental museum; its battle honours went onto the new regiment's colours.`, '📜', 'milestone');
  } else if (!e.into || !next) {
    if (svc.regiment === e.id) svc.regiment = null;
    org.lineageId = null;
  }
}

function establishmentYear(ctx, org, war) {
  const y = yearNow(ctx.state);
  for (const d of Object.values(org.departments)) {
    if (!d.authorised) continue;
    const target = d.authorised * manningFor(org.nation ?? 'US', y, Boolean(war), org.category, sideRng(ctx.state));
    d.headcount = Math.max(4, Math.round(d.headcount + (target - d.headcount) * 0.6));
  }
}

function appointmentYear(ctx, svc) {
  const { state } = ctx;
  const rng = sideRng(state);
  const age = state.character.age;
  const y = yearNow(state);
  const nation = svc.nation ?? 'US';
  // A Commonwealth company is commanded by a major: a captain given one is made acting major for the tour.
  if (svc.acting?.kind === 'appointment' && svc.unit?.billet !== svc.acting.billet) {
    svc.grade = svc.acting.substantive;
    delete svc.acting;
    ctx.log(`Your command tour over, your acting rank went with the post: you're a ${rankOf(svc).title} again.`, '⬇️', 'military');
  } else if (!svc.acting && CW.includes(nation) && y >= 1913 && svc.track === 'officer' && svc.grade === 2 && svc.unit?.billet === 'companyCommander' && svc.unit.commandUntil != null) {
    svc.acting = { substantive: svc.grade, since: age, kind: 'appointment', billet: 'companyCommander' };
    svc.grade = 3;
    ctx.log(`With command of the company came the rank: acting ${rankTitles(svc)[3]}, paid as one for as long as you hold the post.`, '⬆️', 'good');
  }
  // Local rank: a post abroad that needs more rank than you hold.
  if (svc.localRank && (!svc.overseas || age >= svc.localRank.until || svc.grade >= svc.localRank.grade)) {
    delete svc.localRank;
    ctx.log('Your local rank lapsed when you left the post.', '⬇️', 'military');
  } else if (!svc.localRank && CW.includes(nation) && svc.overseas && svc.track === 'officer' && svc.grade >= 2 && svc.grade <= 4 && ['staff', 'higher'].includes(svc.unit?.billet) && rng.chance(0.25)) {
    svc.localRank = { grade: svc.grade + 1, until: svc.overseas.until };
    ctx.log(`The post in ${svc.overseas.country} carries more rank than yours, so you were given the local rank of ${rankTitles(svc)[svc.grade + 1]} while you hold it. The pay stays the same.`, '🌍', 'military');
  }
  // Brevets: rank for gallantry in the field (the United States to 1869, Britain until 1952).
  const brevetEra = (nation === 'US' && y >= 1812 && y < 1870) || (CW.includes(nation) && y >= 1854 && y < 1952);
  if (svc.brevetGrade != null && svc.grade >= svc.brevetGrade) delete svc.brevetGrade;
  if (brevetEra && svc.wartime && svc.track === 'officer' && svc.grade >= 1 && svc.grade <= 4 && !(svc.brevetGrade > svc.grade)
    && state.honors.some((h) => h.source === 'military' && h.age === age && (h.prestige ?? 0) >= 25)) {
    svc.brevetGrade = svc.grade + 1;
    ctx.log(`For gallantry you were given a brevet: ${rankTitles(svc)[svc.grade + 1]} by brevet. The title and the seniority; the pay stays at your grade.`, '🎖️', 'honor');
  }
}

function postingYear(ctx, svc, org) {
  if (svc.assignment || svc.overseas || svc.commissioning || svc.topPost || svc.stationYears !== 0 || svc.cycleStation === svc.station) return;
  svc.cycleStation = svc.station;
  const c = postingCycle(svc.nation ?? 'US', svc.branch, yearNow(ctx.state));
  svc.tourLength = sideRng(ctx.state).int(c.tour[0], c.tour[1]);
  if (c.regimental && svc.regiment && !svc.regimentalNoted && org) {
    svc.regimentalNoted = true;
    ctx.log(`${org.name} moved station and you went with it: ${c.text}.`, '🚚', 'military');
  }
}

function honoursYear(ctx, svc, org) {
  const y = yearNow(ctx.state);
  org.honoursHere ??= [];
  for (const c of svc.campaigns ?? []) {
    if (c.year !== y || org.honoursHere.includes(c.name)) continue;
    org.honoursHere.push(c.name);
  }
}

export const OrderOfBattleModule = {
  id: 'orderOfBattle',
  // After the military's year (20) and the war's (20.5).
  order: 20.6,
  onAgeUp(ctx) {
    const svc = ctx.state.military?.service;
    if (!svc || (svc.component === 'reserve' && !svc.unit)) return;
    const org = svc.unit && ctx.state.orgs?.byId?.[svc.unit.orgId];
    const war = warIn(ctx.state, svc.nation ?? 'US');
    if (org?.military && !org.specialty && !org.sof) {
      if (warAndPeace(ctx, svc, org, war && (WORLD_WAR.test(war.id ?? '') || war.phase !== 'ceasefire') ? war : null)) return;
      lineageYear(ctx, svc, org);
      establishmentYear(ctx, org, war);
      honoursYear(ctx, svc, org);
    }
    appointmentYear(ctx, svc);
    postingYear(ctx, svc, org);
  },
};

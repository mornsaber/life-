/**
 * War, and what comes after service.
 *
 *   In a war       Time in grade halves and boards promote faster; casualties leave gaps that
 *                  are filled by acting rank (paid at the higher grade, confirmed if you hold it
 *                  well); heroism in a fight can bring a battlefield promotion.
 *   At the peace   Acting ranks revert. Those who joined for the war are demobilized — or stay
 *                  in a shrinking peacetime force, often back at their permanent rank. Wartime
 *                  promotions are the first to go in the drawdown.
 *   Five stars     General of the Army, Fleet Admiral, Field Marshal: only a four-star leading a
 *                  major war, and only for a long one. Five-star officers never retire.
 *   Brevet         An exceptional soldier can retire a grade above the one they held (an
 *                  honorary "tombstone" promotion: the title, not the pay).
 *   The reserve    Leaving the regulars doesn't end the obligation: the US Military Service
 *                  Obligation runs eight years from enlistment (the Individual Ready Reserve);
 *                  in Germany, Israel, Korea, Singapore, Switzerland, Finland, Russia and others
 *                  soldiers and officers pass to the reserve until an age limit, and in a war
 *                  they are called back.
 *
 * svc.wartime, svc.warPromotions, svc.acting = { substantive, since }, svc.warEnlisted, svc.fiveStar
 * state.military.liability = { nation, branch, track, specialty, rankTitle, untilAge, name } | null
 */
import { takeDischarge } from './Demobilization.js';
import { revertGrade } from './DateOfRank.js';
import { clamp } from '../../core/Random.js';
import { rankOf, rankTitles, branchOf, enlist, discharge, recallMaxAge } from './MilitaryEngine.js';
import { warIn } from '../world/War.js';
import { addHonor } from '../../core/State.js';
import { COUNTRIES } from '../world/Countries.js';
import { grantWarMedals } from './WarMedals.js';
import { colonyHere, yearNow } from '../world/Eras.js';
import { purchaseEra } from './Purchase.js';
import { charge } from '../legal/JusticeSystem.js';
import { regimeOf } from '../world/Regimes.js';

/** Five-star titles by theatre; some forces have their own marshals. */
const FIVE_STAR = {
  ground: 'Field Marshal', naval: 'Admiral of the Fleet', air: 'Marshal of the Air Force',
  US: { army: 'General of the Army', navy: 'Fleet Admiral', airforce: 'General of the Air Force', marines: 'General of the Army', spaceforce: 'General of the Space Force', coastguard: 'Fleet Admiral' },
  FR: { army: 'Maréchal de France', navy: 'Amiral de France', airforce: 'Maréchal de France' },
  RU: { army: 'Marshal of the Russian Federation', navy: 'Admiral of the Fleet', airforce: 'Marshal of the Russian Federation' },
  IN: { army: 'Field Marshal', navy: 'Admiral of the Fleet', airforce: 'Marshal of the Indian Air Force' },
};
/** Forces that have (or keep for great wars) a five-star rank; most have none at all. */
export const FIVE_STAR_NATIONS = ['US', 'GB', 'FR', 'RU', 'IN', 'PK', 'BD', 'KR', 'TH', 'EG', 'JO', 'SA', 'IQ', 'NG', 'UG', 'SL', 'LK', 'NP', 'CN', 'KP', 'VN'];
/** Where a retired chief is sometimes made an honorary five-star (the UK's honorary field marshals, India's Cariappa). */
export const FIVE_STAR_ON_RETIREMENT = ['GB', 'IN', 'PK', 'LK', 'TH'];
export function fiveStarTitle(svc) {
  const nation = FIVE_STAR[svc.nation ?? 'US'];
  return nation?.[svc.branch] ?? FIVE_STAR[branchOf(svc)?.theater ?? 'ground'] ?? 'Field Marshal';
}

/**
 * Reserve liability after leaving the regulars. `years` from enlistment (US MSO) or leaving;
 * `age` until a set age (by track); `retirees`: whether retirement also passes you to the reserve.
 */
export const LIABILITY = {
  US: { years: 8, from: 'joined', name: 'Individual Ready Reserve' },
  GB: { years: 6, from: 'left', name: 'Regular Reserve' },
  CA: { years: 5, from: 'left', name: 'Supplementary Reserve' },
  AU: { years: 5, from: 'left', name: 'Standby Reserve' },
  FR: { years: 5, from: 'left', name: 'réserve de disponibilité' },
  IT: { years: 5, from: 'left', name: 'riserva' },
  DE: { age: { enlisted: 45, officer: 65 }, retirees: true, name: 'Reserve (Reservistendienst)' },
  IL: { age: { enlisted: 40, officer: 45 }, retirees: true, name: 'reserves (miluim)' },
  KR: { years: 8, from: 'left', retirees: true, name: 'Reserve Forces (예비군)' },
  SG: { age: { enlisted: 40, officer: 50 }, retirees: true, name: 'Operationally Ready National Servicemen (NSmen)' },
  CH: { age: { enlisted: 36, officer: 50 }, retirees: true, name: 'militia reserve' },
  FI: { age: { enlisted: 50, officer: 60 }, retirees: true, name: 'reserve' },
  SE: { age: { enlisted: 47, officer: 60 }, retirees: true, name: 'reserve (krigsplacering)' },
  NO: { age: { enlisted: 44, officer: 55 }, retirees: true, name: 'reserve' },
  RU: { age: { enlisted: 50, officer: 60 }, retirees: true, name: 'reserve (zapas)' },
  UA: { age: { enlisted: 60, officer: 60 }, retirees: true, name: 'reserve' },
  TW: { years: 8, from: 'left', retirees: true, name: 'reserve' },
  GR: { age: { enlisted: 45, officer: 60 }, retirees: true, name: 'reserve' },
  TR: { age: { enlisted: 41, officer: 60 }, retirees: true, name: 'reserve (yedek)' },
  CN: { age: { enlisted: 35, officer: 55 }, retirees: true, name: 'reserve' },
  VN: { age: { enlisted: 45, officer: 60 }, retirees: true, name: 'reserve' },
  KP: { age: { enlisted: 60, officer: 60 }, retirees: true, name: 'Worker-Peasant Red Guards' },
  IR: { age: { enlisted: 50, officer: 60 }, retirees: true, name: 'reserve' },
  EG: { years: 9, from: 'left', retirees: true, name: 'reserve' },
  PL: { age: { enlisted: 55, officer: 63 }, retirees: true, name: 'passive reserve' },
};

/** What the reserve obligation will be when you leave: "Individual Ready Reserve until 26". */
export function reserveAfter(svc) {
  const rule = LIABILITY[svc.nation ?? 'US'];
  if (!rule || svc.fiveStar) return null;
  const track = svc.track === 'enlisted' ? 'enlisted' : 'officer';
  const until = rule.age ? `until ${rule.age[track]}` : rule.from === 'joined' ? `until ${svc.joinedAge - (svc.priorYears ?? 0) + rule.years}` : `for ${rule.years} years`;
  return `${rule.name} ${until}${rule.retirees ? ' (retirees too)' : ''}`;
}

/* ------------------------------------------------------------------ */
/* In a war                                                            */
/* ------------------------------------------------------------------ */

const warFor = (state, svc) => {
  const w = warIn(state, svc?.nation ?? 'US');
  return w && w.phase !== 'ceasefire' ? w : null;
};
const ACTING_TOP = { enlisted: 7, officer: 5, warrant: 3 };
const FIELD_TOP = { enlisted: 6, officer: 4, warrant: 3 };

/** A field promotion for heroism (called from a won fight). */
export function battlefieldPromotion(ctx, svc, valor) {
  const { state, rng } = ctx;
  if (!svc || !warFor(state, svc) || svc.conscript) return false;
  if (svc.grade >= (FIELD_TOP[svc.track] ?? 0) || svc.grade >= rankTitles(svc).length - 1) return false;
  if (!rng.chance(clamp(0.12 + Math.max(0, valor - 50) / 100, 0, 0.5))) return false;
  if (svc.acting) delete svc.acting;
  svc.grade += 1;
  svc.yearsInGrade = 0;
  svc.warPromotions = (svc.warPromotions ?? 0) + 1;
  const rank = rankOf(svc);
  ctx.log(`Your commander promoted you on the spot: ${rank.title}, a battlefield promotion. The new rank was pinned on in the field.`, '⭐', 'good');
  ctx.toast(`Battlefield promotion: ${rank.title}`, 'good');
  ctx.stat('happiness', 8);
  return true;
}

const CW_TEMP = ['GB', 'CA', 'AU', 'NZ', 'IN', 'ZA'];
function actingYear(ctx, svc) {
  const { state, rng } = ctx;
  const age = state.character.age;
  if (svc.acting) {
    // An acting rank that goes with a command post lasts as long as the post (Formations.js).
    if (svc.acting.kind === 'appointment') return;
    // Held well for two years: confirmed in the rank.
    if (age - svc.acting.since >= 1 && svc.eval >= 65 && rng.chance(0.65)) {
      // The Commonwealth in the world wars: acting rank became temporary rank, held for the duration.
      if (CW_TEMP.includes(svc.nation) && /^ww[12]$/.test(svc.warId ?? '') && svc.acting.kind !== 'temporary') {
        svc.acting.kind = 'temporary';
        svc.acting.since = age;
        ctx.log(`You were granted the temporary rank of ${rankTitles(svc)[svc.grade]}, for the duration of the war. Peace may take it back.`, '⬆️', 'good');
        return;
      }
      delete svc.acting;
      svc.warPromotions = (svc.warPromotions ?? 0) + 1;
      ctx.log(`You were confirmed in the rank of ${rankOf(svc).title}.`, '⬆️', 'good');
    }
    return;
  }
  if (svc.grade >= (ACTING_TOP[svc.track] ?? 0) || svc.eval < 55 || svc.conscript || !rng.chance(0.3)) return;
  // A purchase regiment fills its gaps by seniority without purchase, not acting rank (Purchase.js).
  if (svc.track === 'officer' && svc.grade < 4 && purchaseEra(ctx.state, svc)) return;
  svc.acting = { substantive: svc.grade, since: age };
  svc.grade += 1;
  ctx.log(`Casualties left a gap in the chain of command. You were made acting ${rankTitles(svc)[svc.grade]}: the job, the pay, and none of the security.`, '⬆️', 'military');
}

function fiveStarYear(ctx, svc, war) {
  const { state, rng } = ctx;
  if (svc.fiveStar || svc.track !== 'officer' || svc.grade < rankTitles(svc).length - 1 || !FIVE_STAR_NATIONS.includes(svc.nation ?? 'US')) return;
  if (war.intensity < 3 || war.years < 2 || war.fiveStar) return;
  if (!(svc.topPost || svc.post?.kind === 'command')) return;
  if (!rng.chance(0.2 + Math.max(0, war.front) / 400)) return;
  svc.fiveStar = true;
  war.fiveStar = true;
  addHonor(state, { id: 'mil.fiveStar', source: 'military', name: `Promoted ${fiveStarTitle(svc)}`, icon: '⭐', prestige: 40, precedence: 2, citation: `For the direction of ${war.operation}.` });
  ctx.log(`For leading ${war.operation}, the head of state promoted you to ${fiveStarTitle(svc)}: five stars, a rank created for the greatest wars. You will never retire: a five-star officer stays on the active list for life.`, '⭐', 'milestone');
  ctx.stat('happiness', 15);
}

/* ------------------------------------------------------------------ */
/* Losing a war                                                        */
/* ------------------------------------------------------------------ */

const DEFEAT = /defeat|surrender|occupation|capitulat/i;
const HARSH = ['totalitarian', 'dictatorship', 'junta', 'absoluteMonarchy', 'theocracy'];
/** The lost war just ended for your country, if the last one was lost. */
function defeatOf(state, operation) {
  const cc = state.character.countryId ?? 'US';
  const last = [...(state.world?.history ?? [])].reverse().find((h) => h.country === cc && (!operation || h.operation === operation));
  return last && last.endAge >= state.character.age - 1 && DEFEAT.test(last.outcome ?? '') ? last : null;
}

/**
 * After a lost war: an occupation disbands the armed forces (and cuts the old soldiers' pensions);
 * a defeat without one purges the officer corps. Those who served may be investigated for war
 * crimes, likelier the higher they rose and the worse the regime they served; a senior officer
 * of a dictatorship faces an international tribunal. The purged are barred from public office.
 */
export function defeatAftermath(ctx, entry) {
  const { state, rng } = ctx;
  const m = state.military;
  const key = `${entry.operation}:${entry.endAge}`;
  m.defeats ??= [];
  if (m.defeats.includes(key)) return;
  m.defeats.push(key);
  const svc = m.service;
  const record = svc ?? [...m.history].reverse().find((h) => h.warOp === entry.operation);
  if (!record) return;
  const cc = state.character.countryId ?? 'US';
  const r = regimeOf(cc);
  const harsh = HARSH.includes(r.kind) || Boolean(r.party);
  const occupied = /occupation|surrender|capitulat/i.test(entry.outcome ?? '');
  const officer = record.track === 'officer';
  const grade = record.grade ?? (record.rankTitle ? 0 : 0);
  const senior = officer && grade >= 5;
  const flag = officer && grade >= 7;
  const rank = svc ? rankOf(svc).title : record.rankTitle ?? 'a veteran';

  // The forces themselves.
  if (svc && occupied) {
    discharge(ctx, 'general', `The occupying powers disbanded the armed forces after ${entry.name}.`);
    ctx.log(`${entry.name} was lost and the country occupied. The victors disbanded the armed forces: you were sent home${officer ? ', your commission void' : ''}, in uniform with the insignia cut off.`, '🏳️', 'bad');
  } else if (svc && officer && (harsh || rng.chance(senior ? 0.5 : 0.2))) {
    discharge(ctx, 'general', `Dismissed in the purge of the officer corps after ${entry.name}.`);
    ctx.log(`After the defeat the new government purged the officer corps. You were dismissed as one of those who led the lost war.`, '🧹', 'bad');
  } else if (svc) {
    ctx.log('The defeat cut the forces to the bone. You kept your place, in a smaller and humbled service.', '🏳️', 'warn');
  }
  if (occupied) {
    const pension = state.retirement?.pensions?.find((p) => p.id === 'military');
    if (pension && !pension.cutByDefeat) {
      pension.annual = Math.round(pension.annual / 2);
      pension.cutByDefeat = true;
      ctx.log('The occupation authorities halved military pensions. Old soldiers queued for work like everyone else.', '💸', 'bad');
    }
  }
  // Purges of those who served the old regime.
  if (occupied && harsh && officer) {
    state.politics ??= {};
    state.politics.barredUntil = Math.max(state.politics.barredUntil ?? 0, state.character.age + (senior ? 15 : 8));
    ctx.log(`As an officer of the defeated regime you were classified in the purge and barred from public office until age ${state.politics.barredUntil}.`, '📋', 'warn');
  }
  ctx.emit('health:trauma', { amount: 6, source: 'defeat' });
  ctx.stat('happiness', -10);

  // War crimes.
  const base = flag ? 0.35 : senior ? 0.15 : officer ? 0.05 : 0.02;
  const misconduct = ((record.disciplinary ?? 0) + (record.njp?.length ?? 0)) * 0.04;
  const odds = clamp(base * (harsh ? 2 : 1) * (occupied ? 1.5 : 0.6) + misconduct, 0, 0.75);
  if (!rng.chance(odds)) return;
  const tribunal = flag && harsh ? 'an international military tribunal' : occupied ? 'a military tribunal of the occupying powers' : 'a military court';
  ctx.prompt({
    type: 'wartime.tribunal', icon: '⚖️', title: 'Investigated for War Crimes',
    text: `Investigators for ${tribunal} have your name. Orders you gave or carried out in ${entry.name} as ${rank} are under examination; witnesses are being found.`,
    options: [
      { id: 'stand', label: '⚖️ Face the tribunal', hint: 'Plead your case' },
      { id: 'testify', label: '🗣️ Testify against your superiors', hint: 'Weaker case against you; your comrades won\'t forgive it' },
      { id: 'flee', label: '🏃 Flee abroad under a false name', tone: 'danger', hint: 'The hunt may never end' },
    ],
    data: { war: entry.name, offenseId: flag && harsh ? 'crimesAgainstPeace' : 'warCrimes', tribunal, evidence: senior ? 0.7 : 0.5 },
  });
}

/** A fugitive from a war-crimes tribunal: the hunters may still find you. */
function huntedYear(ctx) {
  const { state, rng } = ctx;
  const h = state.military.hunted;
  if (!h) return;
  if (!rng.chance(0.04)) return;
  state.military.hunted = null;
  ctx.log(`After ${state.character.age - h.since} years under a false name you were found, arrested and extradited to stand trial for ${h.war}.`, '🕵️', 'bad');
  charge(ctx, { offenseId: h.offenseId, context: `${h.war}, before ${h.tribunal}`, evidence: 0.8 });
}

/** The peace: acting ranks revert, wartime soldiers go home, and the drawdown cuts back the war's promotions. */
function peace(ctx, svc) {
  const { state, rng } = ctx;
  // Everyone who served in the war gets its campaign medal, and the victory parade.
  const op = svc.warOp ?? 'the war';
  // The wars of history have their own medals (military/WarMedals.js); others a campaign medal.
  const cc = state.character.countryId ?? 'US';
  const last = [...(state.world?.history ?? [])].reverse().find((h) => h.country === cc);
  const won = /victory|favorable/i.test(last?.outcome ?? '');
  const fresh = grantWarMedals(ctx, svc, { won, op });
  if (fresh.length) ctx.log(`The war is over. You marched in the ${won ? 'victory ' : ''}parade and were awarded ${fresh.map((m) => `the ${m.name}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, '🎖️', 'honor');
  else ctx.log(`The war is over. You marched in the ${won ? 'victory ' : ''}parade.`, '🕊️', 'milestone');
  if (svc.acting) {
    svc.grade = svc.acting.substantive;
    delete svc.acting;
    ctx.log(`With the war over, your acting rank lapsed: you're a ${rankOf(svc).title} again.`, '⬇️', 'warn');
  }
  const promoted = svc.warPromotions ?? 0;
  svc.warPromotions = 0;
  if (svc.warEnlisted && svc.component === 'active' && !svc.fiveStar) {
    ctx.prompt({
      type: 'wartime.demob', icon: '🕊️', title: 'Demobilization',
      text: `The war is over and the forces are shrinking fast. You joined for the duration.${promoted ? ` You rose ${promoted} grade${promoted > 1 ? 's' : ''} in the war — the peacetime ${branchOf(svc).name} won't keep many wartime ranks.` : ''}`,
      options: [
        { id: 'demob', label: '🏠 Take your discharge', hint: 'Home, honorably, at your wartime rank' },
        { id: 'stay', label: '🎖️ Stay in the regulars', hint: promoted ? 'Likely back to your permanent rank' : 'A peacetime career' },
      ],
      data: { promoted },
    });
    return;
  }
  // Regulars promoted fast in the war: the drawdown hands some of it back.
  if (promoted && !svc.fiveStar && rng.chance(0.35)) {
    revertGrade(svc, Math.max(0, svc.grade - 1), state.character.age);
    ctx.log(`The post-war reduction in force returned you to your permanent grade: ${rankOf(svc).title}. Your war years count toward it.`, '⬇️', 'bad');
    ctx.stat('happiness', -6);
  }
}

/* ------------------------------------------------------------------ */
/* Missing in action, prisoner of war                                  */
/* ------------------------------------------------------------------ */

/** Overrun and taken: missing in action until the enemy reports you; held until an exchange or the peace. */
export function captured(ctx, svc, where) {
  const { state } = ctx;
  if (!svc || svc.pow) return;
  svc.pow = { since: state.character.age, where: where ?? 'the front', confirmed: false };
  ctx.stat('stress', 25);
  ctx.stat('happiness', -20);
  ctx.log(`Your position was overrun${where ? ` (${where})` : ''}. You were taken prisoner. At home, your family got the telegram: missing in action.`, '⛓️', 'bad');
  for (const p of (state.people?.list ?? []).filter((x) => x.alive !== false && ['spouse', 'mother', 'father'].includes(x.relation))) p.relationship = Math.min(100, (p.relationship ?? 50) + 5);
}

function release(ctx, svc, how) {
  const { state } = ctx;
  const years = state.character.age - svc.pow.since;
  const { resisted, collaborated } = svc.pow;
  delete svc.pow;
  if (collaborated) {
    svc.disciplinary = (svc.disciplinary ?? 0) + 2;
    svc.eval = Math.max(0, (svc.eval ?? 60) - 25);
    ctx.log('A board of inquiry examined your conduct in captivity. Your cooperation with the enemy is on your record.', '⚖️', 'bad');
  } else if (resisted >= 2) {
    svc.eval = Math.min(100, (svc.eval ?? 60) + 10);
    ctx.log('Fellow prisoners testified to how you held out. Your conduct in captivity was commended.', '🎖️', 'honor');
  }
  ctx.emit('health:trauma', { amount: 30 + years * 10, source: 'captivity' });
  addHonor(state, { id: `mil.pow.${state.character.age}`, source: 'military', name: 'Prisoner of War Medal', icon: '⛓️', prestige: 6, precedence: 30, citation: `Held as a prisoner of war for ${years || 'under a'} year${years === 1 ? '' : 's'}.` });
  ctx.stat('happiness', 15);
  state.military.exPow = { years, since: state.character.age, resisted: Boolean(resisted) };
  ctx.log(`${how} After ${years || 'less than a'} year${years === 1 ? '' : 's'} in captivity you came home — thinner, older, and changed.`, '🕊️', 'milestone');
}

/** Life after captivity: the nightmares, the book, the reunions. */
function exPowYear(ctx) {
  const { state, rng } = ctx;
  const x = state.military.exPow;
  if (!x || state.military.service?.pow) return;
  const since = state.character.age - x.since;
  if (since < 1) return;
  // The flashbacks fade, but never quite go.
  if (rng.chance(Math.max(0.05, 0.35 - since * 0.03))) {
    ctx.emit('health:trauma', { amount: 10, source: 'captivity' });
    ctx.log(rng.pick(['A car backfired and you were back in the camp for a long minute.', 'The nightmares came back this winter.', 'The anniversary of your capture was a hard week.']), '🌫️', 'bad');
  }
  if (!x.book && since >= 2 && rng.chance(0.15)) {
    x.book = true;
    ctx.prompt({
      type: 'wartime.powBook', icon: '📖', title: 'Your Story',
      text: 'A publisher wants your account of captivity. Speaking agencies call too.',
      options: [{ id: 'write', label: '📖 Write the book', hint: 'An advance — and reliving it' }, { id: 'speak', label: '🎤 Go on the speaking circuit' }, { id: 'no', label: '🤐 Keep it to yourself' }],
      data: {},
    });
  }
  if (!x.reunion && since >= 3 && rng.chance(0.12)) {
    x.reunion = true;
    ctx.stat('happiness', 8);
    ctx.log('You went to a reunion of the men and women who were held with you. Nobody else understands like they do.', '🤝', 'good');
  }
}

function powYear(ctx, svc, war) {
  const { state, rng } = ctx;
  const p = svc.pow;
  if (!p) return;
  ctx.stat('health', -rng.int(4, 12));
  ctx.stat('stress', 10);
  if (!p.confirmed) {
    p.confirmed = true;
    ctx.log('Through the Red Cross, the enemy confirmed you alive: your status changed from missing in action to prisoner of war. A first letter reached home.', '✉️', 'warn');
  }
  // A captivity with a known end (military/Invasion.js: the camps of a capitulation) lasts until it, war or not.
  if (p.until != null && yearNow(state) >= p.until) return release(ctx, svc, p.freed ?? 'You were released from the camp.');
  if (!war && p.until == null) return release(ctx, svc, 'With the peace, the prisoners were exchanged.');
  if (p.until == null && rng.chance(0.2)) return release(ctx, svc, 'You were freed in a prisoner exchange brokered by the Red Cross.');
  // A year in the camp: how you carry yourself is the one thing still yours.
  if (!state.prompts.some((q) => q.type === 'wartime.captivity')) {
    ctx.prompt({
      type: 'wartime.captivity', icon: '⛓️', title: 'Another Year in the Camp',
      text: 'Interrogations, hunger, and the other prisoners watching how you carry yourself.',
      options: [
        { id: 'resist', label: '🪖 Resist: name, rank and number', hint: 'Harder on you; honoured afterwards' },
        { id: 'escape', label: '🏃 Plan an escape', hint: `~${Math.round(clamp(0.15 + (state.stats.fitness - 50) / 200, 0.05, 0.45) * 100)}% — and punishment if it fails` },
        { id: 'cooperate', label: '🤝 Cooperate with the captors', hint: 'Easier now; a board of inquiry later', tone: 'danger' },
      ],
      data: {},
    });
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* The reserve after service                                           */
/* ------------------------------------------------------------------ */

function startLiability(ctx, svc, type) {
  const { state } = ctx;
  const nation = svc.nation ?? 'US';
  const rule = LIABILITY[nation];
  if (!rule || !['honorable', 'general', 'retired'].includes(type)) return;
  if (type === 'retired' && !rule.retirees) return;
  const age = state.character.age;
  const track = svc.track === 'enlisted' ? 'enlisted' : 'officer';
  const untilAge = rule.age ? rule.age[track] : rule.from === 'joined' ? svc.joinedAge - (svc.priorYears ?? 0) + rule.years : age + rule.years;
  if (untilAge <= age) return;
  const rank = rankOf(svc);
  state.military.liability = { nation, branch: svc.branch, track: svc.track, specialty: svc.specialty, rankTitle: rank.title, untilAge, name: rule.name };
  ctx.log(`${type === 'retired' ? 'Retired from the regulars, you' : 'You'} passed to the ${rule.name} as a ${rank.title}: no drills${rule.age ? ', but liable to be called up' : ', but you can be recalled'} until ${untilAge}.`, '📋', 'military');
}

function liabilityYear(ctx) {
  const { state, rng } = ctx;
  const l = state.military.liability;
  if (!l || state.military.service) return;
  const age = state.character.age;
  const war = warIn(state, l.nation);
  // In a great war liability runs on: no one is discharged from the reserve while it lasts.
  const extended = war && war.phase !== 'ceasefire' && age < recallMaxAge(state, l.nation);
  if (age >= l.untilAge && !extended) {
    state.military.liability = null;
    return ctx.log(`Your reserve liability ended: you were discharged from the ${l.name} — finally a civilian, for good.`, '📋', 'info');
  }
  const home = (state.character.countryId ?? 'US') === l.nation;
  // A limited war calls few reservists back, and older ones last.
  const recallOdds = war ? clamp((war.intensity >= 2 ? 0.08 * (war.intensity - 1) : 0.02) + (war.mobilized ? 0.2 : 0), 0, 0.6) * (age <= 35 ? 1 : age <= 45 ? 0.6 : age <= 60 ? 0.3 : 0.15) : 0;
  if (war && war.phase !== 'ceasefire' && home && !state.prompts.some((p) => p.type === 'wartime.recall') && rng.chance(recallOdds)) {
    ctx.prompt({
      type: 'wartime.recall', icon: '📨', title: 'Recalled to the Colours',
      text: `${war.operation} needs every trained hand. Your recall orders arrived: report as a ${l.rankTitle} within thirty days.`,
      options: [
        { id: 'report', label: '🪖 Report for duty' },
        { id: 'exempt', label: '📄 Apply for a hardship exemption', hint: 'Dependants, a vital job, health' },
        { id: 'ignore', label: '🙈 Ignore the orders', tone: 'danger', hint: 'A crime in wartime' },
      ],
      data: { war: war.operation },
    });
  } else if (!war && home && l.name !== 'Individual Ready Reserve' && rng.chance(0.25)) {
    ctx.log(rng.pick([`Two weeks of ${l.name} training: old kit, new faces, the same ranges.`, `Your ${l.name} muster: an eye test, a fitness check and a talk about mobilization plans.`, 'A reserve refresher exercise took a week of your leave.']), '🪖');
    ctx.stat('stress', 2);
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Module                                                              */
/* ------------------------------------------------------------------ */

/** Relatives in uniform: called up in a war, and sometimes missing or captured. */
function relativesYear(ctx) {
  const { state, rng } = ctx;
  const war = warIn(state, state.character.countryId ?? 'US');
  const kin = (state.people?.list ?? []).filter((p) => p.alive !== false && ['child', 'sibling', 'spouse'].includes(p.relation) && (state.character.age + p.ageOffset) >= 18 && (state.character.age + p.ageOffset) <= 40);
  for (const p of kin) {
    if (!war) {
      if (p.serving) {
        delete p.serving;
        if (p.pow) { delete p.pow; ctx.log(`${p.firstName} came home with the prisoner exchange at the end of the war.`, '🕊️', 'good'); }
        else ctx.log(`${p.firstName} came home from the war.`, '🏠', 'good');
      }
      continue;
    }
    if (!p.serving && war.phase !== 'ceasefire' && rng.chance(war.draft ? 0.3 : 0.08)) {
      p.serving = true;
      ctx.log(`${p.firstName} was called up for ${war.operation}.`, '🪖', 'warn');
      continue;
    }
    if (!p.serving || war.phase === 'ceasefire') continue;
    if (p.mia) {
      delete p.mia;
      const roll = rng.float(0, 1);
      if (roll < 0.3) {
        p.alive = false;
        p.diedAge = state.character.age + p.ageOffset;
        p.causeOfDeath = `Killed in action — ${war.operation}`;
        ctx.stat('happiness', -25);
        ctx.log(`The news you dreaded: ${p.firstName}, missing since last year, was confirmed killed in action.`, '🕯️', 'death');
      } else if (roll < 0.75) {
        p.pow = true;
        ctx.log(`A Red Cross letter: ${p.firstName} is alive, a prisoner of war.`, '✉️', 'warn');
      } else ctx.log(`${p.firstName} turned up alive behind friendly lines after months missing.`, '🕊️', 'good');
    } else if (!p.pow && rng.chance(0.03 * war.intensity)) {
      p.mia = true;
      ctx.stat('stress', 15);
      ctx.log(`A telegram: ${p.firstName} is missing in action.`, '📨', 'bad');
    }
  }
}

export const WartimeModule = {
  id: 'wartime',
  // After the military's year (promotions, deployments).
  order: 20.5,
  setup(engine) {
    engine.bus.on('military:discharged', ({ ctx, type, svc }) => {
      if (type === 'kia') return;
      brevet(ctx, svc, type);
      startLiability(ctx, svc, type);
    });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    const svc = state.military.service;
    if (svc) {
      // A ceasefire isn't peace: wartime rules hold until a treaty ends the war (War.js deletes it).
      const war = warIn(state, svc.nation ?? 'US');
      if (svc.pow) powYear(ctx, svc, war);
      if (war) {
        if (!svc.wartime) {
          svc.wartime = true;
          svc.warOp = war.operation;
          svc.warId = war.id;
          if (svc.joinedAge >= war.startAge - 1 && (svc.yearsOfService - (svc.priorYears ?? 0)) <= war.years + 1) svc.warEnlisted = true;
        }
        if (war.phase !== 'ceasefire') {
          actingYear(ctx, svc);
          fiveStarYear(ctx, svc, war);
        }
      } else if (svc.wartime) {
        svc.wartime = false;
        const op = svc.warOp;
        peace(ctx, svc);
        const lost = defeatOf(state, op);
        if (lost) defeatAftermath(ctx, lost);
      }
    }
    // Veterans of a lost war who had already left the service.
    for (const entry of (state.world?.history ?? []).filter((h) => h.endAge >= state.character.age - 1 && h.country === (state.character.countryId ?? 'US') && DEFEAT.test(h.outcome ?? ''))) {
      if (state.military.history.some((h) => h.warOp === entry.operation)) defeatAftermath(ctx, entry);
    }
    huntedYear(ctx);
    liabilityYear(ctx);
    relativesYear(ctx);
    exPowYear(ctx);
  },
  resolvers: {
    tribunal(ctx, data, optionId) {
      const { state, rng } = ctx;
      const context = `${data.war}, before ${data.tribunal}`;
      if (optionId === 'flee') {
        if (rng.chance(0.3)) {
          ctx.log('You were stopped at the border with false papers and handed over to the investigators.', '🚧', 'bad');
          return charge(ctx, { offenseId: data.offenseId, context, evidence: data.evidence + 0.1 });
        }
        state.military.hunted = { war: data.war, offenseId: data.offenseId, tribunal: data.tribunal, since: state.character.age };
        ctx.stat('stress', 15);
        return ctx.log('You slipped away with false papers and a new name. Every knock at the door is the one you fear.', '🏃', 'warn');
      }
      if (optionId === 'testify') {
        ctx.stat('happiness', -8);
        ctx.log('You gave evidence about the orders that came down to you. The prosecutors were grateful; your old comrades will never forgive it.', '🗣️', 'warn');
        if (rng.chance(0.5)) return ctx.log('In return the case against you was dropped.', '⚖️', 'good');
        return charge(ctx, { offenseId: 'warCrimes', context, evidence: Math.max(0.3, data.evidence - 0.25) });
      }
      return charge(ctx, { offenseId: data.offenseId, context, evidence: data.evidence });
    },
    powBook(ctx, data, optionId) {
      const { rng } = ctx;
      if (optionId === 'write') {
        ctx.earn(ctx.today(rng.int(40, 250) * 1000), 'Book advance: a prisoner-of-war memoir');
        ctx.emit('health:trauma', { amount: 8, source: 'captivity' });
        return ctx.log('Your memoir of captivity was published. Strangers write to thank you; some nights it costs you.', '📖', 'milestone');
      }
      if (optionId === 'speak') {
        ctx.earn(ctx.today(rng.int(20, 90) * 1000), 'Speaking fees');
        return ctx.log('You spoke at military academies, companies and schools about surviving captivity.', '🎤', 'good');
      }
      return ctx.log('You kept your story to yourself.', '🤐');
    },
    captivity(ctx, data, optionId) {
      const { state, rng } = ctx;
      const svc = state.military.service;
      if (!svc?.pow) return undefined;
      if (optionId === 'resist') {
        svc.pow.resisted = (svc.pow.resisted ?? 0) + 1;
        ctx.stat('health', -6);
        return ctx.log('You gave them name, rank and number, and nothing else. They made you pay for it.', '⛓️', 'bad');
      }
      if (optionId === 'cooperate') {
        svc.pow.collaborated = true;
        ctx.stat('health', 4);
        return ctx.log('You answered their questions and recorded their statement. The food got better. The other prisoners stopped talking to you.', '🤝', 'warn');
      }
      if (rng.chance(clamp(0.15 + (state.stats.fitness - 50) / 200, 0.05, 0.45))) return release(ctx, svc, 'You escaped — three nights through enemy lines to a friendly patrol.');
      ctx.stat('health', -12);
      return ctx.log('The escape failed. They caught you at the wire; a month in solitary.', '⛓️', 'bad');
    },
    demob(ctx, data, optionId) {
      const { state, rng } = ctx;
      const svc = state.military.service;
      if (!svc) return;
      svc.warEnlisted = false;
      // Your turn by points or release group (military/Demobilization.js), or home at once elsewhere.
      if (optionId === 'demob') return takeDischarge(ctx, svc) ? undefined : discharge(ctx, 'honorable', 'Demobilized at the end of the war.');
      if (data.promoted && rng.chance(0.7)) {
        revertGrade(svc, Math.max(0, svc.grade - Math.min(2, data.promoted)), state.character.age);
        return ctx.log(`You stayed in — at your permanent rank: ${rankOf(svc).title}. The wartime stripes went back in the drawer.`, '⬇️', 'warn');
      }
      return ctx.log('You stayed in the regulars, rank intact: the board judged you worth keeping.', '🎖️', 'good');
    },
    recall(ctx, data, optionId) {
      const { state, rng } = ctx;
      const l = state.military.liability;
      if (!l) return undefined;
      if (optionId === 'exempt') {
        if (rng.chance(0.4)) return ctx.log('Your exemption was granted. You stay home — for now.', '📄', 'good');
        ctx.log('Your exemption was refused. You reported as ordered.', '📄', 'warn');
      } else if (optionId === 'ignore') {
        ctx.emit('legal:offense', { offenseId: 'draftEvasion', context: 'ignoring recall orders in wartime', discovery: 0.6, evidence: 0.8 });
        return ctx.log('You ignored your recall orders. The military police have your address.', '🙈', 'bad');
      }
      if (state.career.job) ctx.emit('career:militaryLeave', { reason: `recall to the ${branchOf({ branch: l.branch, nation: l.nation === 'US' ? undefined : l.nation }).name}` });
      if (!enlist(ctx, { branch: l.branch, track: l.track, component: 'active', specialty: l.specialty })) return undefined;
      const svc = state.military.service;
      if (svc) Object.assign(svc, { warEnlisted: true, wartime: true, recalled: true, contractYearsLeft: 99 });
      state.military.liability = { ...l, recalled: true };
      return ctx.log(`You reported for duty: recalled from the ${l.name} for ${data.war}.`, '🪖', 'milestone');
    },
  },
};

/** Exceptional service: retired a grade up, by brevet (the honour, not the pay). */
function brevet(ctx, svc, type) {
  const { state, rng } = ctx;
  if (type !== 'retired' || svc.fiveStar) return;
  // A retiring chief of the defence staff (or of a service) may be made an honorary five-star.
  if (svc.topPost && svc.grade >= rankTitles(svc).length - 1 && FIVE_STAR_ON_RETIREMENT.includes(svc.nation ?? 'US') && rng.chance(0.35)) {
    const title = fiveStarTitle(svc);
    const h = state.military.history.at(-1);
    if (h) h.fiveStarHonorary = title;
    addHonor(state, { id: 'mil.fiveStarHonorary', source: 'military', name: `Honorary ${title}`, icon: '⭐', prestige: 25, precedence: 3, citation: 'Promoted on the retired list for a lifetime of service at the head of the armed forces.' });
    ctx.log(`On your retirement the head of state made you an honorary ${title}: five stars, for life.`, '⭐', 'honor');
    return;
  }
  const valour = state.honors.filter((h) => h.source === 'military' && (h.valor || /Cross|Medal of Honor|Silver Star|Victoria|Valour|Valor/.test(h.name))).length;
  const score = valour * 2 + (svc.combatTours ?? 0) + (svc.eval >= 90 ? 2 : 0) + (svc.wounds ?? 0);
  if (score < 5 || svc.grade >= rankTitles(svc).length - 1 || !rng.chance(clamp(0.2 + score * 0.05, 0, 0.7))) return;
  const title = rankTitles(svc)[svc.grade + 1];
  const h = state.military.history.at(-1);
  if (h) h.brevet = title;
  ctx.log(`For exceptional service you were advanced on the retired list to the honorary rank of ${title} (brevet). The pay stays at your old grade; the title is yours.`, '🎖️', 'honor');
}

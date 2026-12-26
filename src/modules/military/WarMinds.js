/**
 * The mind after battle: what each age called it, what its doctors did, who helped afterwards,
 * and what it did to a life. (The condition itself, and how trauma builds into it, are
 * health/HealthEngine.js and health/Conditions.js; the medical board and the veterans' marches
 * are military/AfterService.js; the modern care plan is health/MentalHealth.js.)
 *
 *   the name      in a historical life the condition carries the name of its year and country
 *                 for anyone who saw combat (military/WarMindsEras.js): nostalgia, soldier's
 *                 heart, shell shock, Kriegsneurose, combat fatigue, battle exhaustion,
 *                 post-Vietnam syndrome, PTSD. In a world whose history runs differently, the
 *                 names follow its laws (AfterService.ptsdName).
 *   at the front  once, when your nerve goes in a war, the treatment of the day: rest behind the
 *                 lines; in the Great War faradisation (electric current: the Kaufmann cure in
 *                 Germany, "torpillage" in France, Queen Square in London), Craiglockhart for
 *                 British officers and Maghull for the ranks; in the Second, forward treatment
 *                 ("proximity, immediacy, expectancy"), narcosynthesis with sodium amytal;
 *                 later the combat stress teams. Or refuse to go back, and face a court martial:
 *                 306 British and Commonwealth soldiers were shot for cowardice and desertion in
 *                 the Great War (pardoned by the Armed Forces Act 2006), some 600 French; the
 *                 Wehrmacht shot thousands in the Second. Britain abolished the death penalty for
 *                 cowardice and desertion in 1930.
 *   LMF           RAF aircrew who would not fly again were marked "Lack of Moral Fibre" (1940):
 *                 stripped of their flying badge and rank.
 *   afterwards    where to turn in the country you served (supportOf), the family, or the drink;
 *                 and in time recovery, a chronic war that never ends, the bottle, the street.
 *   dated         Da Costa's study (1871), Myers in The Lancet (1915), the "NYDN" order (1917),
 *                 the German pension ruling (1926), Patton's slapping of two soldiers (1943),
 *                 the Vet Centers (1979), DSM-III (1980), Gulf War illness (1991), the Army's
 *                 suicides passing the civilian rate (2008), moral injury (2009), the pardon (2006).
 *   civilians     the bombed cities of the world wars, and flight as a refugee from a war.
 *
 * Its own random stream. state.warMinds = { combat: { first, last, years, nation, war }, seen, cared }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { warIn } from '../world/War.js';
import { emergent } from '../industry/IndustryEngine.js';
import { getCondition, setPtsdLabel } from '../health/Conditions.js';
import { partnerOf, minorChildren, clampRel } from '../people/People.js';
import { housingStatus, endLease } from '../realestate/HousingEngine.js';
import { warMedalKey } from './WarMedals.js';
import { discharge } from './MilitaryEngine.js';
import { ptsdName } from './AfterService.js';
import { warMindName, treatEra, supportOf, bombedHere, GULF_COALITION, COMMONWEALTH } from './WarMindsEras.js';
import { THERAPIES, MEDS, ofDay } from '../health/MentalHealth.js';

const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 7451) ^ (state.character.age * 389 + 0x3b1 + salt)) >>> 0);
const ensure = (state) => (state.warMinds ??= { combat: null, seen: {}, cared: {} });
const once = (state, k) => { const w = ensure(state); if (w.seen[k]) return false; w.seen[k] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('warMinds.') || p.type === 'afterService.board');
/** A historical calendar: dated events and the names of their years (an emergent world has its own). */
export const historical = (state) => !state.industry || !emergent(state);
const ptsdOf = (state) => { const c = getCondition(state, 'ptsd'); return c && !c.remission ? c : null; };
const COMBAT_SOURCES = ['combat', 'captivity'];

/** The war you saw, or null (also read from a service record kept before this module). */
export function combatOf(state) {
  const w = state.warMinds?.combat;
  if (w) return w;
  const h = (state.military?.history ?? []).find((x) => (x.combatTours ?? 0) > 0);
  return h ? { first: null, last: null, years: h.combatTours, nation: h.nation ?? 'US', war: warMedalKey(h.warId) } : null;
}
const vietnamVet = (state) => { const c = combatOf(state); return c?.war === 'vietnamWar' || (historical(state) && c?.first != null && c.first >= 1962 && c.last <= 1975 && ['US', 'AU', 'NZ'].includes(c.nation)); };

/** What your condition is called this year, if you saw combat; null to leave it as the age's law names it. */
export function warMindLabel(state) {
  const c = combatOf(state);
  if (!c || !historical(state)) return null;
  return warMindName(yearNow(state), c.nation ?? cc(state), { vietnam: vietnamVet(state) });
}
const label = (state) => warMindLabel(state) ?? ptsdName(state);

function noteCombat(state, amount) {
  if (!(amount > 0)) return;
  const w = ensure(state);
  const y = yearNow(state);
  const svc = state.military?.service;
  const c = (w.combat ??= { first: y, last: y, years: 0, nation: svc?.nation ?? 'US', war: null });
  if (c.last !== y || !c.years) c.years += 1;
  c.last = y;
  c.war = warMedalKey(svc?.warId) ?? c.war;
}

/* ------------------------------------------------------------------ */
/* At the front                                                        */
/* ------------------------------------------------------------------ */

const ELECTRIC = ['GB', 'FR', 'DE', 'AT', 'HU', 'IT'];
const ELECTRIC_NAME = { DE: 'the Kaufmann cure', AT: 'the Kaufmann cure', HU: 'the Kaufmann cure', FR: '"torpillage", the electric torpedo', GB: 'electrical treatment at the National Hospital, Queen Square', IT: 'electric treatment at a neurological centre' };

function frontOptions(state, svc) {
  const y = yearNow(state);
  const n = svc.nation ?? 'US';
  const era = treatEra(y);
  const opts = [];
  if (era === 'surgeon') {
    opts.push({ id: 'rest', label: '🛏️ A spell in the field hospital', hint: 'Rest, food, and back to the regiment' });
    // Approximation: the surgeon's remedies (opium, tonics, digitalis for the heart) are folded into one choice.
    opts.push({ id: 'surgeon', label: '💊 The surgeon\'s remedies', hint: 'Laudanum, a tonic, something for the heart' });
  } else if (era === 'greatWar') {
    opts.push({ id: 'rest', label: '🛏️ Rest behind the lines', hint: 'Sleep, hot food, and back up the line in weeks' });
    if (ELECTRIC.includes(n)) opts.push({ id: 'electric', label: '⚡ Electrical treatment', hint: 'Quick, painful, and they send you back', tone: 'danger' });
    if (COMMONWEALTH.includes(n) && y >= 1916) opts.push({ id: 'hospital', label: svc.track === 'officer' ? '🏥 Craiglockhart War Hospital' : '🏥 Maghull military hospital', hint: 'A hospital that tries to understand' });
    else if (n === 'US' && y >= 1918) opts.push({ id: 'hospital', label: '🏥 Base Hospital 117 at La Fauche', hint: 'The Army\'s hospital for the war neuroses' });
  } else if (era === 'forward' || era === 'interwar') {
    opts.push({ id: 'rest', label: y >= 1943 ? '🍲 Forward treatment: a few days near the front' : '🛏️ Rest behind the lines', hint: y >= 1943 ? 'Sleep, hot food, and the expectation you\'ll go back' : 'Sleep, and back to your unit' });
    if (y >= 1943 && ['US', ...COMMONWEALTH].includes(n)) opts.push({ id: 'narco', label: '💉 Narcosynthesis', hint: 'Sodium amytal, and you live the battle again' });
    opts.push({ id: 'evac', label: '🚑 Evacuation to a hospital in the rear', hint: 'Out of the line, perhaps for good' });
  } else if (era === 'coldWar') {
    opts.push({ id: 'rest', label: '🍲 Three hots and a cot', hint: 'A few days at the aid station, then back' });
    // Approximation: tranquillisers (chlorpromazine) handed out near the front, in Korea and Vietnam.
    if (y >= 1955) opts.push({ id: 'pills', label: '💊 Tranquillisers from the medic', hint: 'They take the edge off' });
    opts.push({ id: 'evac', label: '🚑 Evacuation', hint: 'Out of the line' });
  } else {
    opts.push({ id: 'team', label: n === 'US' ? '🧠 The combat stress control team' : '🧠 The unit\'s mental health team', hint: 'Talk, sleep, and a plan' });
    opts.push({ id: 'chaplain', label: '🕊️ The chaplain', hint: 'Confidential, outside the chain of command' });
    opts.push({ id: 'hide', label: '🤐 Hide it', hint: 'A mental health flag can end a career' });
  }
  opts.push({ id: 'refuse', label: '✋ Refuse to go back', hint: era === 'modern' ? 'Administrative discharge' : 'A court martial', tone: 'danger' });
  return opts;
}

function front(ctx, rng) {
  const { state } = ctx;
  const svc = state.military?.service;
  const war = svc ? warIn(state, svc.nation ?? 'US') : null;
  const h = state.health;
  const c = ptsdOf(state);
  if (!svc || !war || war.phase === 'ceasefire' || !h || !(c || (h.serviceTrauma ?? 0) >= 45)) return false;
  const key = `front:${war.id ?? 'war'}`;
  if (state.warMinds.cared[key] || !rng.chance(0.55)) return false;
  state.warMinds.cared[key] = yearNow(state);
  const name = label(state).toLowerCase();
  ctx.prompt({
    type: 'warMinds.front', icon: '🌫️', title: 'When the Nerve Goes',
    text: `You shake and cannot stop. You don't sleep, and when you do, you are back there. A shell or a door slamming puts you on the floor. The medical officer writes "${name}" on the tag.`,
    options: frontOptions(state, svc),
    data: { era: treatEra(yearNow(state)) },
  });
  return true;
}

const ease = (ctx, n, trauma = 0) => {
  const c = ptsdOf(ctx.state);
  if (c) c.severity = Math.max(0, Math.min(100, c.severity - n));
  if (trauma) ctx.emit('health:trauma', { amount: trauma, source: 'treatment' });
};

/** A court martial for refusing to go back: the sentence of the country and the war. */
function courtMartial(ctx, rng) {
  const { state } = ctx;
  const svc = state.military.service;
  const n = svc.nation ?? 'US';
  const y = yearNow(state);
  const era = treatEra(y);
  // Approximation: the share shot is a rough reading of the death sentences carried out
  // (about 10% of 3,080 British death sentences in the Great War; France some 600 shot;
  // Italy some 750; Germany 48; Australia's volunteers could not be shot; the US executed none
  // for desertion in the Great War and one in the Second; the Wehrmacht some 15,000).
  let shot = 0;
  if (era === 'greatWar') shot = n === 'AU' || n === 'US' ? 0 : COMMONWEALTH.includes(n) ? 0.06 : n === 'IT' ? 0.1 : n === 'FR' ? 0.06 : ['DE', 'AT'].includes(n) ? 0.02 : 0.04;
  else if (era === 'forward' && y < 1946) shot = n === 'DE' ? 0.2 : n === 'RU' ? 0.1 : n === 'JP' ? 0.08 : 0;
  else if (era === 'surgeon') shot = 0.02;
  if (rng.chance(shot)) {
    const pardon = era !== 'greatWar' ? '' : ['GB', 'IE'].includes(n) ? ' Ninety years later, Parliament would pardon them all.' : n === 'NZ' ? ' In 2000 New Zealand\'s parliament would pardon the five it shot.' : '';
    ctx.log(`The court martial took twenty minutes. No one asked about the shaking.${pardon}`, '🕯️', 'death');
    discharge(ctx, 'dishonorable', 'Court martial: cowardice in the face of the enemy');
    return ctx.die(n === 'FR' ? 'Shot by firing squad "pour l\'exemple"' : 'Shot at dawn for "cowardice"');
  }
  ctx.stat('happiness', -10);
  ctx.emit('health:trauma', { amount: 8, source: 'court martial' });
  if (era === 'greatWar' && COMMONWEALTH.includes(n) && n !== 'AU') {
    ctx.log('Sentenced to death; commuted to ten years\' penal servitude, suspended so you could be sent back up the line. Field Punishment No. 1 first: tied to a gun wheel two hours a day.', '⚖️', 'bad');
    return;
  }
  if (n === 'RU' && era === 'forward') return ctx.log('Order No. 227: "Not one step back." You were sent to a penal battalion, to clear minefields on foot.', '⚖️', 'bad');
  const what = era === 'modern' ? 'an administrative discharge, other than honorable' : n === 'GB' && y >= 1930 ? 'detention in the glasshouse, then a discharge with no character' : 'prison, and a dishonourable discharge';
  ctx.log(`The court martial gave you ${what}. In the eyes of the service you were a coward; you knew better, and it did not help.`, '⚖️', 'bad');
  discharge(ctx, era === 'modern' ? 'oth' : 'dishonorable', 'Refused to return to combat');
}

/* ------------------------------------------------------------------ */
/* Lack of Moral Fibre                                                 */
/* ------------------------------------------------------------------ */

function lmf(ctx, rng) {
  const { state } = ctx;
  const svc = state.military?.service;
  const y = yearNow(state);
  if (!svc || svc.branch !== 'airforce' || !COMMONWEALTH.includes(svc.nation ?? 'US') || y < 1940 || y > 1945 || !historical(state)) return false;
  if ((state.health?.serviceTrauma ?? 0) < 35 || !rng.chance(0.4) || !once(state, 'lmf')) return false;
  ctx.prompt({
    type: 'warMinds.lmf', icon: '✈️', title: 'Lack of Moral Fibre',
    text: 'Bomber crews are expected to fly thirty operations; most do not live to finish them. Your hands shake on the way out to the aircraft. A man who refuses to fly is marked "LMF", Lack of Moral Fibre: his brevet stripped, his rank taken, posted to scrub floors.',
    options: [
      { id: 'fly', label: '✈️ Fly the next one', hint: 'And the one after' },
      { id: 'mo', label: '🩺 See the medical officer', hint: 'Some MOs called it a medical matter' },
      { id: 'refuse', label: '✋ Refuse to fly', hint: '"LMF" on your record for life', tone: 'danger' },
    ],
    data: {},
  });
  return true;
}

/* ------------------------------------------------------------------ */
/* Afterwards                                                          */
/* ------------------------------------------------------------------ */

function afterwards(ctx, rng) {
  const { state } = ctx;
  const c = ptsdOf(state);
  const comb = combatOf(state);
  if (!c || !comb || state.military?.service || state.legal?.incarceration || c.severity < 40) return false;
  const y = yearNow(state);
  const decade = Math.floor(y / 10);
  if (state.warMinds.cared[`help:${decade}`] || !rng.chance(0.3)) return false;
  state.warMinds.cared[`help:${decade}`] = y;
  const help = supportOf(comb.nation ?? 'US', y);
  const name = label(state).toLowerCase();
  ctx.prompt({
    type: 'warMinds.help', icon: '🎖️', title: 'The War Comes Home',
    text: `The war is years behind you, and it isn't. Nightmares, a temper you don't recognise, a way of sitting with your back to the wall. The doctors' word for it this year is "${name}".${help ? ` There is ${help[0]}: ${help[1]}.` : ' There is no one whose job it is to help.'}`,
    options: [
      ...(help ? [{ id: 'help', label: `🫂 Go to ${help[0]}`, hint: y >= 1980 ? 'Treatment that works, for many' : 'Company, and some care' }] : []),
      { id: 'family', label: '🏡 Lean on your family', hint: 'They didn\'t see it, but they see you' },
      { id: 'drink', label: y >= 1920 && ['GB', 'AU', 'NZ', 'CA'].includes(comb.nation) ? '🍺 The bar at the Legion club' : '🍺 The bottle', hint: 'It works, for a night' },
      { id: 'bury', label: '💼 Bury it in work', hint: 'Keep busy; never talk about it' },
    ],
    data: {},
  });
  return true;
}

/** Modern care through the veterans' service: trauma-focused therapy and an SSRI, where the year has them. */
function modernCare(state, c) {
  const therapy = ['trauma', 'cbt', 'talk', 'group'].find((t) => ofDay(state, THERAPIES[t])) ?? null;
  const meds = ofDay(state, MEDS.ssri) ? 'ssri' : null;
  if (!therapy && !meds) return false;
  c.care = { therapy, meds, fit: 1.1, inNetwork: true, medYears: 0 };
  c.treated = true;
  return true;
}

/** The yearly weight of it on a life: the family, the drink, the street, and what lifts. */
function outcomes(ctx, rng) {
  const { state } = ctx;
  const comb = combatOf(state);
  const w = state.warMinds;
  const c = getCondition(state, 'ptsd');
  const y = yearNow(state);
  if (!comb || !c) return;
  if (c.remission) {
    if (!w.seen.recovered) { w.seen.recovered = y; ctx.log('One morning you noticed you had slept the night through, and hadn\'t thought of it first thing. The war is a memory now, not a place you live.', '🌤️', 'good'); }
    return;
  }
  const raw = !c.treated && c.severity >= 50;
  const partner = partnerOf(state);
  if (raw && partner && rng.chance(0.5)) {
    partner.relationship = clampRel(partner.relationship - rng.int(2, 5));
    if (once(state, 'partner')) ctx.log(`${partner.firstName} says you came back a different person: the silences, the temper, the nights in the kitchen at 3 a.m.`, '💔', 'warn');
  }
  const kids = minorChildren(state);
  if (raw && kids.length && once(state, 'kids')) {
    ctx.log(`The children learned the rules without being told: don't wake ${state.character.gender === 'female' ? 'Mum' : 'Dad'} suddenly, don't ask about the war, be quiet on the bad days.`, '🧒', 'warn');
    for (const k of kids) k.relationship = clampRel((k.relationship ?? 60) - 6);
  }
  if (getCondition(state, 'alcohol') && !getCondition(state, 'alcohol').remission && once(state, 'drink')) {
    ctx.log(y < 1980 ? 'Nobody calls it anything. Every man in the club drinks like you do; it\'s what you did, after.' : 'The drink and the war feed each other: one to sleep, one to forget, one because the first two didn\'t work.', '🍺', 'warn');
  }
  if (comb.last != null && y - comb.last >= 10 && c.severity >= 50 && once(state, 'chronic')) {
    ctx.log('Ten years on, and it hasn\'t faded the way they said it would. Some men carry the war for the rest of their lives; you are one of them.', '🌫️', 'warn');
  }
  // The street: untreated, drinking, out of work and out of money.
  if (raw && getCondition(state, 'alcohol') && !state.career?.job && housingStatus(state) === 'renting' && (state.finances?.cash ?? 0) < 0 && rng.chance(0.15) && once(state, 'street')) {
    endLease(ctx, 'The rent went on drink and the landlord changed the locks. You slept in your car, then a shelter, then the park.', { fee: false });
    ctx.stat('happiness', -8);
  }
}

/* ------------------------------------------------------------------ */
/* The dated turning points (historical calendar)                      */
/* ------------------------------------------------------------------ */

function dated(ctx) {
  const { state } = ctx;
  if (!historical(state)) return false;
  const y = yearNow(state);
  const comb = combatOf(state);
  const svc = state.military?.service;
  const n = svc?.nation ?? comb?.nation ?? cc(state);
  const serving = Boolean(svc);
  const vet = Boolean(comb);
  const has = Boolean(ptsdOf(state));
  const say = (k, text, icon = '📰', tone = 'info') => { if (!once(state, k)) return false; ctx.log(text, icon, tone); return true; };
  if (vet && n === 'US' && y >= 1871 && y <= 1875 && comb.first != null && comb.first <= 1865) return say('dacosta', 'A Philadelphia doctor, Jacob Da Costa, has published his study of Union soldiers with "irritable heart": palpitations, breathlessness, chest pain with no wound to explain it. The men call it soldier\'s heart.', '🫀');
  if (serving && COMMONWEALTH.includes(n) && y === 1915 && warIn(state, n)) return say('myers', 'The Lancet has printed a paper by an army doctor on "shell shock": men who were near a shell burst and lost their sight, their speech, their memory, with no mark on them.', '📰');
  if (serving && COMMONWEALTH.includes(n) && y >= 1917 && y <= 1918 && warIn(state, n)) return say('nydn', 'An army order forbids the words "shell shock". Cases are to be labelled NYDN, "Not Yet Diagnosed (Nervous)", and no wound stripe or pension goes with it.', '📋', 'warn');
  if (vet && ['DE', 'AT'].includes(n) && y === 1926 && has) return say('rva1926', 'The Reich insurance office has ruled that a war neurosis is no war injury: the "pension neurotics" are to lose their pensions.', '📋', 'bad');
  if (serving && n === 'US' && y === 1943 && warIn(state, 'US')) return say('patton', 'Word went round the whole army: on Sicily a general slapped two soldiers in hospital tents who had battle fatigue and no wounds, calling them cowards. Eisenhower made him apologise.', '📰');
  if (vet && n === 'US' && y === 1979 && vietnamVet(state)) return say('vetcenters', 'Congress has funded Vet Centers: storefront counselling for Vietnam veterans, outside the VA hospitals, many of the counsellors veterans themselves. The rap groups won.', '🫂', 'good');
  if (vet && n === 'US' && y === 1980 && has) return say('dsm3', 'The American Psychiatric Association\'s new manual, DSM-III, names post-traumatic stress disorder. What you have is a diagnosis now, and the VA can treat and compensate it.', '📕', 'good');
  if (vet && n === 'GB' && y === 2006) return say('pardon', 'The Armed Forces Act 2006 has pardoned the 306 soldiers of the Great War shot for cowardice and desertion. Many had shell shock.', '🕊️');
  if (vet && n === 'NZ' && y === 2000) return say('pardonNZ', 'Parliament has passed the Pardon for Soldiers of the Great War Act: the five New Zealanders shot by the army are pardoned.', '🕊️');
  if (vet && n === 'US' && y === 2008) return say('suicides', 'The Army\'s suicide rate has passed the civilian rate for the first time in decades. More soldiers are dying by their own hand than in combat in some months. (In real life: the Veterans Crisis Line, 988 then press 1.)', '🕯️', 'warn');
  if (vet && comb.first != null && comb.first >= 2001 && y >= 2009 && has) return say('moral', 'Clinicians have a name for one part of it now, "moral injury": not fear, but what you did, or saw, or failed to stop, against what you believe.', '🕊️');
  if (vet && comb.first != null && comb.first >= 2001 && getCondition(state, 'tbi') && y >= 2005) return say('tbi', 'The doctors call blast injury the signature wound of these wars: the headaches, the lost words, the temper, tangled up with the war in your mind until no one can say which is which.', '🧠');
  return false;
}

/** Gulf War illness: fatigue, pain, memory and the bowels, in the veterans of 1990–91. */
function gulf(ctx, rng) {
  const { state } = ctx;
  const comb = combatOf(state);
  const w = state.warMinds;
  const y = yearNow(state);
  if (!comb) return;
  const gulfVet = comb.war === 'gulfWar' || (historical(state) && comb.first != null && comb.first <= 1991 && comb.last >= 1990 && GULF_COALITION.includes(comb.nation));
  if (!gulfVet) return;
  if (w.gwi == null && y >= 1991 && y <= 1996 && rng.chance(0.12)) {
    w.gwi = y;
    // Approximation: about a quarter to a third of American Gulf veterans reported the illness.
    ctx.log(`Since the Gulf you're tired all the time, your joints ache, your memory slips. The doctors find nothing; the papers call it ${comb.nation === 'GB' ? 'Gulf War syndrome' : 'Gulf War illness'}.`, '🏜️', 'warn');
  }
  if (w.gwi == null) return;
  if (y - w.gwi < 15) { ctx.stat('fitness', -1); ctx.stat('stress', 1); }
  if (comb.nation === 'US' && y === 1994 && once(state, 'gwi1994')) ctx.log('Congress passed the Persian Gulf War Veterans\' Benefits Act: compensation for "undiagnosed illnesses" in Gulf veterans.', '📋', 'good');
  if (comb.nation === 'US' && y === 2008 && once(state, 'gwi2008')) ctx.log('A federal committee of scientists concluded that Gulf War illness is real, and linked it to the nerve-agent pills and the pesticides.', '📰', 'info');
}

/* ------------------------------------------------------------------ */
/* Civilians                                                           */
/* ------------------------------------------------------------------ */

function civilians(ctx, rng) {
  const { state } = ctx;
  if (state.military?.service || state.character.age < 3) return;
  const y = yearNow(state);
  const war = warIn(state, cc(state));
  const what = war && war.phase !== 'ceasefire' && historical(state) ? bombedHere(war.id, cc(state), y) : null;
  if (what && rng.chance(0.4)) {
    ctx.emit('health:trauma', { amount: rng.int(6, 14), source: 'bombing' });
    if (once(state, `bombed:${war.id}`)) {
      ctx.log(`The nights of ${what}. ${war.id === 'ww2' && cc(state) === 'GB' ? 'The psychiatrists had warned the government the bombing would fill the hospitals with hysterics. It mostly did not; the nerves came later, quietly, ' : 'You learned the sound of each kind of plane and shell, and the nerves came later, quietly, '}for years after the peace.`, '💥', 'warn');
    }
  }
  const ex = state.exile;
  if (ex?.from && ex.since >= y - 1 && warIn(state, ex.from) && once(state, `refugee:${ex.since}`)) {
    ctx.emit('health:trauma', { amount: 12, source: 'flight' });
    ctx.log('You got out with what you could carry. Safe now, you still wake at every engine, and count the family in your head.', '🧳', 'warn');
  }
}

export const WarMindsModule = {
  id: 'warMinds',
  order: 28.65,
  setup(engine) {
    engine.bus.on('health:trauma', ({ ctx, amount, source }) => {
      if (COMBAT_SOURCES.includes(source) && ctx.state.military?.service) noteCombat(ctx.state, amount);
    });
  },
  init(state) {
    if (!state?.character) return;
    ensure(state);
    const l = warMindLabel(state);
    if (l) setPtsdLabel(l);
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.health) return;
    ensure(state);
    // After AfterService has named it for the age: a veteran's name is the one of the war's own words.
    const l = warMindLabel(state);
    if (l) setPtsdLabel(l);
    const rng = rngOf(state);
    gulf(ctx, rng);
    civilians(ctx, rng);
    outcomes(ctx, rng);
    if (!state.character.alive || pending(state)) return;
    lmf(ctx, rng) || front(ctx, rng) || afterwards(ctx, rng) || dated(ctx);
  },
  resolvers: {
    front(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 17);
      const svc = state.military?.service;
      const n = svc?.nation ?? 'US';
      const y = yearNow(state);
      if (!svc) return;
      switch (optionId) {
        case 'rest':
          ease(ctx, 10, -8);
          ctx.stat('stress', -6);
          return ctx.log(rng.chance(0.7) ? 'A week of sleep and hot food behind the lines, and you went back to your unit. Most men did; the shaking stayed away, mostly.' : 'Rest, and back up the line. Within a month it came back worse.', '🛏️', 'info');
        case 'surgeon':
          ease(ctx, 4);
          if (rng.chance(0.25)) ctx.emit('health:addCondition', { id: 'opioids', severity: 30 });
          return ctx.log('The surgeon gave you laudanum to sleep and a tonic for the nerves. It helped you sleep.', '💊', 'info');
        case 'electric':
          ease(ctx, 12, 10);
          ctx.stat('happiness', -8);
          return ctx.log(`${ELECTRIC_NAME[n] ?? 'Electrical treatment'}: current through the limbs that had stopped working, until the paralysis "gave way". It did, mostly from terror. You were back at the front within the month.`, '⚡', 'bad');
        case 'hospital':
          ease(ctx, n === 'US' ? 12 : 16, -10);
          ctx.stat('happiness', 4);
          if (n === 'US') return ctx.log('At the base hospital they treated it as an illness, not a disgrace: rest, work, talk, and the expectation that you would get well.', '🏥', 'good');
          return ctx.log(svc.track === 'officer' ? 'Craiglockhart, outside Edinburgh: a doctor who listened and asked about your dreams, and kept you busy, with a magazine (The Hydra), golf, and lectures. For the first time, someone wanted to know what had happened.' : 'Maghull, near Liverpool: one of the few hospitals that tried talking with the ranks instead of shocking them. You were luckier than most.', '🏥', 'good');
        case 'narco':
          ease(ctx, 12, -4);
          return ctx.log('An injection of sodium amytal, and in a doctor\'s tent you lived the battle again, shouting. Afterwards you slept fourteen hours.', '💉', 'info');
        case 'pills':
          ease(ctx, 6);
          return ctx.log('The medic had pills that made the world go soft at the edges. You went back out.', '💊', 'info');
        case 'evac':
          ease(ctx, 8, -6);
          ctx.emit('career:adjust', { performance: -6 });
          if (rng.chance(0.5)) {
            discharge(ctx, 'medical', `${label(state)}`);
            return ctx.log(`Evacuated, then discharged: "${label(state).toLowerCase()}" in your papers. ${y < 1980 ? 'At home, some people called it cowardice to your face.' : 'You went home.'}`, '🚑', 'warn');
          }
          return ctx.log('Weeks in a hospital in the rear, then a posting away from the line.', '🚑', 'info');
        case 'team':
          ease(ctx, 10, -8);
          return ctx.log('The combat stress team gave you sleep, a few sessions, and a way to talk about it. You went back to your unit, and it stayed off your record.', '🧠', 'good');
        case 'chaplain':
          ease(ctx, 6, -6);
          ctx.stat('happiness', 3);
          return ctx.log('The chaplain listened for an hour and told no one. It was the first time you\'d said it out loud.', '🕊️', 'good');
        case 'hide':
          ctx.stat('stress', 8);
          return ctx.log('You hid it. You went on the next patrol, and the one after.', '🤐', 'warn');
        case 'refuse':
          return courtMartial(ctx, rng);
        default:
          return undefined;
      }
    },
    lmf(ctx, _data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 23);
      const svc = state.military?.service;
      if (!svc) return;
      if (optionId === 'fly') {
        ctx.emit('health:trauma', { amount: 12, source: 'combat' });
        ctx.stat('stress', 8);
        return ctx.log('You flew the next one, and the one after. You never got used to it; no one did.', '✈️', 'info');
      }
      if (optionId === 'mo' && rng.chance(0.5)) {
        ease(ctx, 8, -6);
        return ctx.log('The MO called it "flying stress", a medical matter, and sent you on rest leave to a convalescent house. No letters on your record.', '🩺', 'good');
      }
      svc.eval = Math.max(0, (svc.eval ?? 50) - 30);
      svc.lmf = true;
      ctx.stat('happiness', -12);
      ctx.log(optionId === 'mo' ? 'The MO passed you to the station commander, who marked you LMF.' : 'You refused to fly. Within the week you were marked "Lack of Moral Fibre", your brevet stripped from your tunic in front of the squadron, your rank taken, and you were posted to scrub floors.', '✈️', 'bad');
    },
    help(ctx, _data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 29);
      const c = ptsdOf(state);
      const comb = combatOf(state);
      const y = yearNow(state);
      if (!c) return;
      if (optionId === 'help') {
        const help = supportOf(comb?.nation ?? 'US', y);
        if (y >= 1980 && modernCare(state, c)) {
          c.serviceConnected = c.serviceConnected || (comb?.nation ?? 'US') === cc(state);
          ctx.stat('happiness', 4);
          return ctx.log(`At ${help?.[0] ?? 'the veterans\' clinic'} they put you on ${c.care.therapy ? THERAPIES[c.care.therapy].name.toLowerCase() : 'medication'}${c.care.meds ? ' and an SSRI' : ''}. Hard work, the first months.`, '🫂', 'good');
        }
        ease(ctx, 6, -6);
        ctx.stat('happiness', 3);
        return ctx.log(`${help?.[0] ? `${help[0][0].toUpperCase()}${help[0].slice(1)}` : 'They'} found you a bed for a while, and men who had been where you had. ${y < 1946 ? 'Basket-weaving, gardening, routine: the cure of its day.' : 'It was something.'}`, '🫂', 'info');
      }
      if (optionId === 'family') {
        const p = partnerOf(state);
        if (p) p.relationship = clampRel(p.relationship + 4);
        ease(ctx, 4, -4);
        return ctx.log(p ? `You told ${p.firstName} some of it, not all. It was more than you'd told anyone.` : 'You went home to your family for a while. They didn\'t ask, and that helped and didn\'t.', '🏡', 'info');
      }
      if (optionId === 'drink') {
        ctx.stat('stress', -5);
        if (rng.chance(0.45)) ctx.emit('health:addCondition', { id: 'alcohol', severity: 35 });
        return ctx.log('The drink let you sleep. Then it was the only thing that let you sleep.', '🍺', 'warn');
      }
      ctx.stat('stress', 4);
      ctx.emit('career:adjust', { performance: 4 });
      return ctx.log('You worked twelve-hour days and never said a word about it. It kept the nights short.', '💼', 'info');
    },
  },
};

/**
 * When your own country is invaded while you serve in its forces (the invasions are
 * military/InvasionData.js): general mobilisation, leave cancelled and the reserves called up, a
 * posting abroad cut short; the campaign fought on home soil along its real lines, at a higher
 * risk than any peacetime year; and the real result.
 *
 *   Held or repelled   a defence honour, the wound stripe, combat service on the record
 *   Capitulation       prisoner of war in a named camp (a Stalag for the men, an Oflag for
 *                      officers) until the release history gave; the armistice army; escape to
 *                      fight on in exile; or home in civilian clothes to the resistance (linked to
 *                      world/Occupation.js and world/Resistance.js)
 *   The regime falls   service ends: the last evacuation, the border, the re-education camp
 *   Liberation         the re-formed army at your old rank; recognition, or the purge commission
 *   Going over         to the invader's forces or auxiliaries (the Hilfswillige and the ROA, the
 *                      INA, the foreign legions, the KPA, Crimea 2014, the Freedom of Russia Legion):
 *                      a rank and pay on the other side, a conviction in absentia at home, your
 *                      family made to pay, and after the war whatever the winner decides
 *
 * The uniformed civilians (police, fire, ambulance, prisons, civil defence) get a line of what
 * their service did in it. At most one decision a year from here, two in the year the fighting ends.
 *
 * state.invasion = { rec: { [id]: { name, from, nation, branch, track, specialty, grade, notes[], ... } },
 *   civil: { [id]: year }, defector: { id, offer, force, rank, since, nation, settled } }
 */
import { Random, clamp } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { warIn } from '../world/War.js';
import { arrive } from '../world/Migration.js';
import { postingOf, endPosting } from '../world/Posting.js';
import { CAMPAIGNS as RESISTANCE } from '../world/Resistance.js';
import { serviceOfJob } from '../publicsafety/Uniformed.js';
import { rankOf, discharge, enlist, isNonCombat, isMedical } from './MilitaryEngine.js';
import { captured } from './Wartime.js';
import { awardForAction } from './MedalEngine.js';
import { INVASIONS, CIVIL, BLITZ } from './InvasionData.js';

export const BY_ID = Object.fromEntries(INVASIONS.map((x) => [x.id, x]));
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 9173) ^ (state.character.age * 733 + 0x1a5 + salt)) >>> 0);
const ensure = (state) => (state.invasion ??= { rec: {}, civil: {} });
const home = (state) => state.character.countryId ?? 'US';
const nationOf = (svc) => svc?.nation ?? 'US';
const busy = (state) => state.prompts.some((p) => String(p.type).startsWith('invasion.'));
const note = (r, text) => { if (!r.notes.includes(text)) r.notes.push(text); };
const span = (inv) => (inv.to > inv.from ? `${inv.from}–${String(inv.to).slice(-2)}` : String(inv.from));
const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());

/** Whether this world's history brought this invasion: your forces in that war, and the invader among its Axis. */
function gateOpen(state, inv, nations) {
  const ww2 = state.era?.events?.ww2;
  if (inv.axis && ww2?.axis && !ww2.axis.includes(inv.axis)) return false;
  if (inv.gate === 'dated') return true;
  if (inv.gate === 'vietnam') return Boolean(state.era?.events?.vietnamWar);
  return nations.some((cc) => warIn(state, cc)?.id === inv.gate);
}
/** Where you are: the country you live in, and where you are posted. */
const places = (state) => [home(state), postingOf(state)?.countryId].filter(Boolean);
const inPlace = (state, inv) => (inv.where ?? inv.nations).some((cc) => places(state).includes(cc));
const serving = (state, inv) => {
  const svc = state.military?.service;
  return Boolean(svc && inv.nations.includes(nationOf(svc)) && !isNonCombat(svc.branch) && !svc.cadet);
};
const campOf = (inv, svc, track = svc?.track) => (track === 'enlisted' ? inv.pow?.men : inv.pow?.officers) ?? 'a prisoner camp';
/** The side of the war you are on (or went over to) has won, lost, or it isn't over. */
const axisWon = (state) => Boolean(state.era?.events?.ww2?.axisWon);

function recOf(state, inv, svc) {
  const s = ensure(state);
  return (s.rec[inv.id] ??= { name: inv.name, from: yearNow(state), nation: nationOf(svc), branch: svc?.branch, track: svc?.track, specialty: svc?.specialty, grade: svc?.grade ?? 0, notes: [], fights: 0, wounds: svc?.wounds ?? 0 });
}
const keepRank = (r, svc) => { if (svc) Object.assign(r, { branch: svc.branch, track: svc.track, specialty: svc.specialty, grade: svc.grade }); };

/** Your family pays for what you did (or for your surrender, under Order No. 270). */
function familyPays(ctx, text, hit = 15) {
  for (const p of ctx.state.people?.list ?? []) {
    if (p.alive === false || !['mother', 'father', 'spouse', 'sibling', 'child'].includes(p.relation)) continue;
    p.relationship = clamp((p.relationship ?? 50) - hit, 0, 100);
  }
  ctx.stat('stress', 10);
  ctx.log(text, '🏚️', 'bad');
}
/** Resisting counts in the occupation's reckoning (world/Occupation.js). */
function resisted(state, occ, by = 2) {
  if (!occ) return;
  const o = (state.occupation ??= { under: {}, freed: {}, seen: {}, st: {}, served: {}, flags: {} });
  const st = (o.st[occ] ??= { c: 0, r: 0 });
  st.r += by;
}
function honour(ctx, inv, name, citation, id = `invasion.${inv.id}`) {
  if (!name || ctx.state.honors.some((h) => h.id === id)) return;
  addHonor(ctx.state, { id, source: 'military', name, icon: '🎖️', prestige: 4, precedence: 55, citation });
  ctx.log(`You were awarded the ${name}.`, '🎖️', 'honor');
}

/* ------------------------------------------------------------------ */
/* Mobilisation                                                        */
/* ------------------------------------------------------------------ */

function mobilise(ctx, inv, svc, r) {
  const { state } = ctx;
  r.mob = yearNow(state);
  if (inv.mob) ctx.log(inv.mob, '📯', 'milestone');
  if (svc.component === 'reserve') {
    svc.component = 'active';
    svc.mobilized = true;
    if (state.career?.job) ctx.emit('career:militaryLeave', { reason: `mobilisation for ${inv.name}` });
    ctx.log('General mobilisation: your reserve unit was called up for the duration, and you reported to the depot the same day.', '📨', 'warn');
    note(r, 'Mobilised from the reserve');
  }
  // Posted abroad: recalled home, or the unit is sent straight to the front.
  const p = postingOf(state);
  if (p && !(inv.where ?? inv.nations).includes(p.countryId)) endPosting(ctx, `Recalled: your posting at ${p.place} was cut short, and you flew home to your unit.`);
  if (svc.overseas) { delete svc.overseas; svc.stationYears = 0; ctx.log('Your tour abroad was cancelled by signal: the unit went home to the front.', '🛬', 'warn'); }
  note(r, `Mobilised, ${r.mob}`);
  (svc.campaigns ??= []).push({ id: `home.${inv.id}`, name: inv.name, year: r.mob, war: inv.gate });
}

/** The reserve liability (military/Wartime.js) called up: the recall papers come at once. */
function recallLiable(ctx, inv) {
  const { state } = ctx;
  const l = state.military?.liability;
  const s = ensure(state);
  if (!l || state.military.service || !inv.nations.includes(l.nation) || s.rec[`recall.${inv.id}`]) return;
  if (state.prompts.some((p) => p.type === 'wartime.recall')) return;
  s.rec[`recall.${inv.id}`] = { name: inv.name, from: yearNow(state), notes: ['Recalled from the reserve'], recall: true };
  ctx.prompt({
    type: 'wartime.recall', icon: '📨', title: 'General Mobilisation',
    text: `${inv.mob ?? `${cap(inv.name)}.`} Your recall orders came the same day: report as a ${l.rankTitle}.`,
    options: [
      { id: 'report', label: '🪖 Report for duty' },
      { id: 'exempt', label: '📄 Apply for an exemption', hint: 'Dependants, a vital job, health' },
      { id: 'ignore', label: '🙈 Ignore the orders', tone: 'danger', hint: 'A crime in wartime' },
    ],
    data: { war: inv.name },
  });
}

/* ------------------------------------------------------------------ */
/* The fighting                                                        */
/* ------------------------------------------------------------------ */

function lineFor(inv, svc, y, rng) {
  const air = svc.branch === 'airforce' && inv.air;
  const sea = ['navy', 'coastguard'].includes(svc.branch) && inv.sea;
  const list = air || sea || (Array.isArray(inv.lines) ? inv.lines : inv.lines?.[y] ?? Object.values(inv.lines ?? {}).flat());
  return list?.length ? rng.pick(list) : inv.name;
}

const ACTS = {
  hold: { die: 0.05, wound: 0.35, capture: 1, valor: 70, success: 0.55 },
  counter: { die: 0.07, wound: 0.4, capture: 0.8, valor: 85, success: 0.45 },
  withdraw: { die: 0.03, wound: 0.22, capture: 0.6, valor: 50, success: 0.65 },
  rear: { die: 0.015, wound: 0.12, capture: 0.5, valor: 35, success: 0.75 },
};

function fightPrompt(ctx, inv, svc, y, rng) {
  const line = lineFor(inv, svc, y, rng);
  const senior = svc.track !== 'enlisted' && svc.grade >= 4;
  const d = inv.defect?.inFight ? inv.defect : null;
  ctx.prompt({
    type: 'invasion.fight', icon: '⚔️', title: cap(line),
    text: `${cap(inv.name)}, ${y}: ${inv.by} on home soil. ${senior ? 'Your command' : 'Your unit'} is on ${line}. Nobody is going home on leave, and the casualty rate is nothing like any exercise.`,
    options: [
      { id: 'hold', label: '🪖 Hold the line', hint: 'Dig in and stay: the heaviest risk', tone: 'danger' },
      { id: 'counter', label: '⚔️ Counter-attack', hint: 'Win the ground back, or lose everything', tone: 'danger' },
      { id: 'withdraw', label: '↩️ Fall back fighting, in order', hint: 'Keep the unit together for the next line' },
      { id: 'rear', label: isMedical(svc) ? '🩹 Get the wounded out' : '📦 Keep the column and the ammunition moving', hint: 'Still under fire, less of it' },
      ...(d ? [{ id: 'defect', label: `🏳️ ${d.text}`, hint: `${d.charge ?? 'Treason'} at home; your family will pay`, tone: 'danger' }] : []),
    ],
    data: { id: inv.id, line, last: y >= inv.to },
  });
}

function capture(ctx, inv, svc, r) {
  const { state } = ctx;
  const rng = rngOf(state, 7);
  const y = yearNow(state);
  if (!svc || svc.pow) return;
  // Poland, 1939: east of the Bug the Red Army took the officers.
  if (inv.soviet && svc.track !== 'enlisted' && rng.chance(inv.soviet.odds)) {
    captured(ctx, svc, inv.name);
    svc.pow.camp = 'an NKVD camp (Kozelsk, Starobelsk or Ostashkov)';
    svc.pow.until = 9999;
    r.katyn = y;
    note(r, 'Taken prisoner by the Red Army, 1939');
    return ctx.log(inv.soviet.text, '⛓️', 'bad');
  }
  captured(ctx, svc, inv.name);
  const p = inv.pow ?? {};
  const camp = campOf(inv, svc);
  let until = p.until ?? y + 1;
  if (p.filipino && nationOf(svc) === 'PH') until = p.filipino;
  else if (p.untilMen && svc.track === 'enlisted') until = rng.pick(p.untilMen);
  if (until === 9999) until = y + rng.int(1, 2);
  Object.assign(svc.pow, { camp, until, invasion: inv.id, freed: until <= y + 1 ? 'The camp gates opened: you were sent home with a discharge paper in German and a railway warrant.' : `Freed at last from ${camp}.` });
  r.pow = y;
  note(r, `Prisoner of war, ${camp}, from ${y}`);
  ctx.log(`You were marched into captivity: ${camp}.`, '⛓️', 'bad');
  if (inv.order270) familyPays(ctx, inv.order270, 10);
}

/** Held, or thrown back: the honour, the wound stripe, the record. */
function heldOutcome(ctx, inv, svc, r) {
  r.outcome = inv.result;
  if (inv.held) ctx.log(inv.held, '🛡️', 'milestone');
  if (svc && r.fights) honour(ctx, inv, inv.honour?.name, inv.honour?.citation);
  if (svc && (svc.wounds ?? 0) > r.wounds) { note(r, 'Wound stripe'); ctx.log('You wear a wound stripe on your sleeve now.', '🩸', 'info'); }
  note(r, `${cap(inv.name)}, ${span(inv)}: combat service${r.fights > 1 ? ` (${r.fights} engagements)` : ''}${inv.result === 'repelled' ? ', the invasion thrown back' : ', the line held'}`);
}

const OUT = {
  pow: (inv, svc) => ({ id: 'pow', label: '🏳️ Surrender with your unit', hint: cap(campOf(inv, svc)) }),
  armistice: (inv) => ({ id: 'armistice', label: `🎖️ ${inv.armistice.text}`, hint: 'Wear the uniform, under the armistice\'s terms' }),
  exile: (inv) => ({ id: 'exile', label: `🧭 Get out and fight on with ${inv.exile.force}`, hint: cap(inv.exile.text), tone: 'danger' }),
  resist: (inv) => ({ id: 'resist', label: `🌲 Go home in civilian clothes, to ${inv.resist.name}`, hint: 'Hide the rifle; the Gestapo and the informers', tone: 'danger' }),
  guerrilla: (inv) => ({ id: 'guerrilla', label: `⛰️ Slip away to ${inv.guerrilla.name}`, hint: 'Hunger, malaria, and the Kempeitai', tone: 'danger' }),
  evacuate: (inv) => ({ id: 'evacuate', label: '🚁 Get out, while there is a way out', hint: 'Leave everything: maybe everyone' }),
  border: (inv) => ({ id: 'border', label: '⛰️ Over the border', hint: cap(inv.border.text) }),
  camp: () => ({ id: 'camp', label: '📋 Report to the new authorities as ordered', hint: 'Ten days, they say' }),
  sea: () => ({ id: 'sea', label: '🚤 Hide, and wait for a boat', hint: 'The sea takes one boat in ten', tone: 'danger' }),
  defect: (inv) => ({ id: 'defect', label: `🏳️ ${inv.defect.text}`, hint: inv.defect.charge ? `${inv.defect.charge} at home` : 'Your life, and nothing else', tone: 'danger' }),
};

function outcomePrompt(ctx, inv, svc) {
  ctx.prompt({
    type: 'invasion.outcome', icon: inv.result === 'fallen' ? '🏚️' : '🏳️', title: inv.result === 'fallen' ? 'The End of It' : 'The Capitulation',
    text: `${inv.end ?? ''} ${svc ? `You are a ${rankOf(svc).title}, and the war you were trained for is over here.` : ''} What now?`.trim(),
    options: inv.out.map((k) => OUT[k](inv, svc)),
    data: { id: inv.id },
  });
}

/* ------------------------------------------------------------------ */
/* Going over                                                          */
/* ------------------------------------------------------------------ */

function defect(ctx, inv, d, offer = null) {
  const { state } = ctx;
  const rng = rngOf(state, 11);
  const y = yearNow(state);
  const r = recOf(state, inv, state.military.service);
  const svc = state.military.service;
  if (rng.chance(d.risk ?? 0.05)) {
    if (svc) discharge(ctx, 'kia', `Killed going over to ${d.force}`);
    return ctx.die(`Shot going over to ${d.force}`);
  }
  keepRank(r, svc);
  const track = svc?.track ?? r.track ?? 'enlisted';
  const rank = track === 'enlisted' ? d.ranks.enlisted : d.ranks.officer;
  if (svc) {
    if (svc.pow) delete svc.pow;
    state.military.deserter = { age: state.character.age, branch: svc.branch, nation: svc.nation ?? null };
    discharge(ctx, 'dishonorable', `Went over to ${d.force}.`);
  }
  ensure(state).defector = { id: inv.id, offer, force: d.force, rank, since: y, nation: r.nation, settled: false };
  r.defected = y;
  ctx.stat('happiness', -8);
  ctx.log(`You went over to ${d.force}, and serve as ${rank} now.`, '🏳️', 'bad');
  if (d.cc && d.cc !== home(state)) { try { arrive(ctx, d.cc, { visa: 'refugee', reason: `Went over to ${d.force}` }); } catch { /* */ } }
  note(r, `Went over to ${d.force} as ${rank}, ${y}`);
  if (d.charge) {
    (state.legal.record ??= []).push({ name: d.charge, age: state.character.age, sentence: `${d.sentence} yr (in absentia)`, political: true });
    note(r, `Convicted in absentia: ${d.charge}`);
    ctx.log(`At home a military court tried you in your absence: ${d.charge}, ${d.sentence} years. The sentence waits for you.`, '⚖️', 'bad');
  }
  familyPays(ctx, d.family);
}

/** After the war, by who won: repatriation and punishment, asylum, the trials, or the winner's honours. */
function settle(ctx, df, d, inv, won) {
  const { state } = ctx;
  const r = ensure(state).rec[inv.id];
  df.settled = yearNow(state);
  if (won === 'invader' && d.after !== 'won') {
    ctx.stat('happiness', 4);
    if (r) note(r, `Kept the rank in ${d.force} after the war`);
    return ctx.log(`The side you went over to won the war. ${cap(d.force)} kept you at your rank, and the new order pinned a medal on you. Some nights that is the worst of it.`, '🎖️', 'warn');
  }
  switch (d.after) {
    case 'won': if (r) note(r, 'Spared by the new regime'); return ctx.log('You kept your life. A commander who knew your village vouched for you; there was no place for you in the new order, and none left in the old one.', '🕊️', 'warn');
    case 'redFort':
      if (r) note(r, 'Cashiered after the Red Fort trials, 1946');
      return ctx.log('The first INA officers tried at the Red Fort (1945–46) were sentenced to transportation for life; protests across India had the sentences remitted. You were cashiered and released, and a year later India was free.', '⚖️', 'milestone');
    case 'stay':
      try { arrive(ctx, 'KP', { visa: 'resident', reason: 'Left in the North by the armistice' }); } catch { /* */ }
      if (r) note(r, 'Left in the North after the armistice, 1953');
      return ctx.log('The armistice of 27 July 1953 left you in the North. The prisoners who had been put into the KPA were not on the lists exchanged; your family in the South was told nothing for decades.', '🚧', 'bad');
    case 'asylum':
      try { arrive(ctx, 'US', { visa: 'refugee', reason: 'Resettled after refusing repatriation' }); } catch { /* */ }
      if (r) note(r, 'Refused repatriation; resettled abroad');
      return ctx.log('You refused to be sent back. Years in the Rafha camp in the Saudi desert, then resettlement in America.', '🧳', 'milestone');
    default: break;
  }
  // Repatriation (the Soviet returnees) or the trials (the legions): the choice of how to meet it.
  ctx.prompt({
    type: 'invasion.fate', icon: '⚖️', title: d.after === 'repatriated' ? 'Repatriation' : 'The Reckoning',
    text: d.after === 'repatriated'
      ? 'Under the Yalta agreement the Western Allies are handing Soviet citizens back, by force if they resist: at Lienz and Plattling men cut their own throats rather than go. For those who wore the German uniform there is a filtration camp, and then the Gulag or worse.'
      : `${cap(d.force)} is finished, and so is the state it served. The courts at home are trying those who wore its uniform.`,
    options: [
      { id: 'face', label: d.after === 'repatriated' ? '🚂 Go back' : '⚖️ Stand trial', hint: 'The sentence waiting for you' },
      { id: 'flee', label: d.after === 'repatriated' ? '🧳 Run: disappear among the displaced' : '🧳 Run: Spain, or Argentina', hint: 'If you are caught...', tone: 'danger' },
      { id: 'lie', label: '🎭 Say you were forced into it', hint: 'Plenty were. Plenty were not.', tone: 'danger' },
    ],
    data: { id: inv.id, after: d.after },
  });
}

function defectorYear(ctx, y) {
  const { state } = ctx;
  const df = state.invasion?.defector;
  if (!df) return;
  const inv = BY_ID[df.id];
  const d = df.offer != null ? inv?.offers?.[df.offer]?.d : inv?.defect;
  if (!d) return;
  if (df.settled) {
    // The INA's veterans were counted among the freedom fighters (the Swatantrata Sainik Samman pension, 1972).
    if (d.after === 'redFort' && y >= 1972 && home(state) === 'IN') {
      if (!df.pension) { df.pension = y; ctx.log('Twenty-five years on, the INA\'s veterans were counted as freedom fighters: a pension from the state.', '🎖️', 'milestone'); }
      ctx.earn(ctx.today(2500), 'Freedom fighter\'s pension (INA)');
    }
    return;
  }
  if (y <= df.since) return;
  const won = d.winner?.(state);
  if (d.end != null && y > d.end && won) return settle(ctx, df, d, inv, won);
  if (d.pay) ctx.earn(ctx.today(d.pay), `Pay — ${df.force}`, { wage: true });
  const rng = rngOf(state, 13);
  if (d.pay && rng.chance(0.03)) return ctx.die(`Killed in action with ${df.force}`);
  // A war still going: caught by your own side.
  if (d.end == null && d.charge && rng.chance(0.03)) {
    df.settled = y;
    state.legal.incarceration = { yearsLeft: d.sentence, total: d.sentence, facility: `a prison in ${df.nation === 'UA' ? 'Ukraine' : 'Russia'}`, kind: 'prison', served: 0, political: true };
    note(ensure(state).rec[inv.id], `Captured by your own side, ${y}; serving the sentence`);
    return ctx.log(`You were taken prisoner by the army you had left. The sentence passed in absentia was carried out: ${d.sentence} years.`, '⛓️', 'bad');
  }
  if (rng.chance(0.4)) ctx.log(`Another year as ${df.rank} in ${df.force}. The men beside you did not ask much about where you came from, and you did not tell them.`, '🏳️', 'info');
}

/* ------------------------------------------------------------------ */
/* After the fighting: captivity, exile, the resistance, liberation    */
/* ------------------------------------------------------------------ */

function afterYear(ctx, y) {
  const { state } = ctx;
  const s = ensure(state);
  const svc = state.military.service;
  const rng = rngOf(state, 17);
  for (const [id, r] of Object.entries(s.rec)) {
    const inv = BY_ID[id];
    if (!inv || r.defected) continue;
    // Katyn, spring 1940.
    if (r.katyn && y > r.katyn && svc?.pow) { discharge(ctx, 'kia', inv.soviet.death); return ctx.die(inv.soviet.death); }
    // Dying in the camps.
    if (svc?.pow?.invasion === id && inv.pow?.death && rng.chance(inv.pow.death / 3)) {
      const where = svc.pow.camp;
      discharge(ctx, 'kia', `Died in captivity, ${where}`);
      return ctx.die(`Died in captivity — ${where}`);
    }
    // Released from the camp into a country whose army no longer exists: demobilised.
    if (r.pow && !r.released && svc && !svc.pow && state.military.exPow) {
      r.released = y;
      note(r, `Released from captivity, ${y}`);
      if (inv.pow?.filtration != null) {
        ctx.log('Home, the NKVD\'s filtration camp was waiting: weeks of questions about how you were taken and what you did in the camp.', '🚧', 'bad');
        note(r, 'Screened in an NKVD filtration camp');
        if (rng.chance(inv.pow.filtration)) {
          discharge(ctx, 'dishonorable', 'Sentenced after filtration.');
          state.legal.incarceration = { yearsLeft: 6, total: 6, facility: 'a corrective labour camp of the Gulag', kind: 'prison', served: 0, political: true };
          (state.legal.record ??= []).push({ name: 'Treason to the Motherland (Article 58-1b)', age: state.character.age, sentence: '6 yr camp', political: true });
          return ctx.log('The filtration board found against you: six years in a labour camp, for having been taken alive.', '⛓️', 'bad');
        }
      } else if (inv.result === 'capitulation' && nationOf(svc) !== 'US' && (!inv.lib || y < inv.lib.year)) {
        keepRank(r, svc);
        r.demob = y;
        discharge(ctx, 'honorable', 'Demobilised on release from captivity: the army no longer existed at home.');
        return true;
      }
    }
    // The regular officers taken back into the camps (Norway 1943, the Netherlands 1942).
    const later = inv.pow?.later;
    if (later && r.released && !r.later && y >= later.year && y < later.until && (r.track ?? 'enlisted') !== 'enlisted' && !state.legal?.incarceration) {
      r.later = y;
      state.legal.incarceration = { yearsLeft: later.until - y, total: later.until - y, facility: later.camp, kind: 'prison', served: 0, political: true };
      note(r, `Interned again as an officer, ${later.camp}, ${y}`);
      return ctx.log(`The occupiers rounded up the former regular officers. You went back behind the wire: ${later.camp}.`, '⛓️', 'bad');
    }
    // The Armistice Army dissolved.
    if (svc?.armistice === id && inv.armistice?.until != null && y > inv.armistice.until) {
      keepRank(r, svc);
      r.demob = y;
      note(r, `${inv.armistice.force}, until its dissolution`);
      ctx.log(inv.armistice.dissolved, '🚩', 'warn');
      discharge(ctx, 'honorable', `${cap(inv.armistice.force)} dissolved.`);
      return true;
    }
    // Exile moves on (the Poles from France to Britain in 1940).
    const then = inv.exile?.then;
    if (svc?.exile === id && then && y >= then.year && !r.moved) {
      r.moved = y;
      try { arrive(ctx, then.cc, { visa: 'refugee', reason: 'Evacuated to fight on' }); } catch { /* */ }
      note(r, 'Evacuated from France to Britain, 1940');
      ctx.log(then.text, '🚢', 'warn');
    }
    if (svc?.guerrilla === id && inv.lib && y < inv.lib.year) {
      if (rng.chance(0.04)) { discharge(ctx, 'kia', 'Killed with the guerrillas'); return ctx.die(`Killed with the guerrillas — ${inv.name}`); }
      ctx.stat('health', -3);
      if (rng.chance(0.5)) ctx.log('Another year in the hills: raids, the radio from Australia, and the villages that fed you and paid for it.', '⛰️', 'info');
    }
    if (inv.lib && !r.lib && y >= inv.lib.year && !axisWon(state) && (r.pow || r.exile || r.resisted || r.armistice || r.demob || r.guerrilla)) {
      r.lib = y;
      if (liberation(ctx, inv, r, svc)) return true;
    }
  }
  return false;
}

function liberation(ctx, inv, r, svc) {
  const { state } = ctx;
  const rng = rngOf(state, 19);
  const L = inv.lib;
  ctx.log(L.text, '🕊️', 'milestone');
  if (svc?.exile === inv.id) {
    delete svc.exile;
    honour(ctx, inv, L.exileHonour, `For service with ${inv.exile.force}.`, `invasion.${inv.id}.exile`);
    if (L.exileStay) {
      ctx.prompt({ type: 'invasion.exileHome', icon: '🧭', title: 'Going Home?', text: `${L.exileStay} Those who went back were watched, and some were arrested.`, options: [
        { id: 'home', label: '🚂 Go home anyway', hint: 'Your family is there; so is the security police', tone: 'danger' },
        { id: 'stay', label: '🏡 Stay in Britain: the Resettlement Corps', hint: 'A new life, and a mining town or a factory' },
        { id: 'emigrate', label: '🚢 Go further: Canada', hint: 'Start again, far away' },
      ], data: { id: inv.id } });
      return true;
    }
    try { arrive(ctx, r.nation, { visa: 'resident', reason: 'Home with the army' }); } catch { /* */ }
    note(r, `Came home with ${inv.exile.force}, ${yearNow(state)}, rank kept`);
    ctx.log(`You came home with ${inv.exile.force}, at your rank: ${rankOf(svc).title}.`, '🛬', 'milestone');
  }
  if (svc?.guerrilla === inv.id) {
    delete svc.guerrilla;
    note(r, 'Guerrilla service recognised');
    honour(ctx, inv, L.resistHonour, `For the liberation: ${inv.name}.`, `invasion.${inv.id}.lib`);
    if (nationOf(svc) === 'PH' && L.guerrillaNote) ctx.log(L.guerrillaNote, '📜', 'warn');
  }
  if (svc?.armistice === inv.id && L.purge && rng.chance(L.purgeOdds ?? 0.2)) {
    note(r, 'Retired by the purge commission');
    ctx.log(L.purge, '⚖️', 'bad');
    discharge(ctx, 'general', 'Retired by the purge commission.');
    return true;
  }
  if (!state.military.service && (r.resisted || r.demob)) {
    if (r.resisted) honour(ctx, inv, L.resistHonour, `For the resistance: ${inv.resist?.name ?? inv.name}.`, `invasion.${inv.id}.lib`);
    if (r.resisted && L.purge && L.purgeOdds && rng.chance(L.purgeOdds)) {
      state.legal.incarceration = { yearsLeft: 4, total: 4, facility: 'a security-police prison', kind: 'prison', served: 0, political: true };
      note(r, 'Arrested by the new security police');
      return ctx.log(L.purge, '⛓️', 'bad');
    }
    if (L.purge) ctx.log(L.purge, '⚖️', 'info');
    if (state.character.age <= 50 && !state.legal?.incarceration) {
      ctx.prompt({ type: 'invasion.rejoin', icon: '🪖', title: 'The Re-formed Army', text: `The army is being re-formed, and it is taking back its soldiers by their old rank. ${r.resisted ? 'Your years underground count.' : ''}`.trim(), options: [
        { id: 'rejoin', label: '🪖 Rejoin at your old rank', hint: 'The war is not over everywhere' },
        { id: 'decline', label: '🏠 Stay a civilian', hint: 'You have done your part' },
      ], data: { id: inv.id } });
      return true;
    }
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* The offers that came later                                          */
/* ------------------------------------------------------------------ */

function offersYear(ctx, y) {
  const { state } = ctx;
  const s = ensure(state);
  if (s.defector || state.character.age < 18 || state.character.age > 50) return false;
  const svc = state.military.service;
  const rng = rngOf(state, 23);
  for (const [id, r] of Object.entries(s.rec)) {
    const inv = BY_ID[id];
    for (const [i, o] of (inv?.offers ?? []).entries()) {
      const key = `offer${i}`;
      if (r[key] || y < o.from || y > o.to || r.exile || r.resisted || r.guerrilla) continue;
      const fits = o.who === 'pow' ? Boolean(svc?.pow?.invasion === id) : !svc || svc.armistice === id || svc.pow?.invasion === id;
      if (!fits || (o.who !== 'pow' && !inv.nations.includes(home(state))) || state.legal?.incarceration || !rng.chance(0.35)) continue;
      r[key] = y;
      ctx.prompt({ type: 'invasion.offer', icon: '📝', title: 'The Recruiter', text: o.d.text, options: [
        { id: 'join', label: `✍️ Go over to ${o.d.force}`, hint: `${o.d.charge}; your family will pay for it`, tone: 'danger' },
        { id: 'decline', label: o.who === 'pow' ? '⛓️ Refuse, and stay in the camp' : '🙅 Refuse', hint: o.who === 'pow' ? 'The hunger, and the winter' : 'Hunger, and a note in a file' },
        o.who === 'pow' ? { id: 'feign', label: '🎭 Sign, and go over to the partisans at the first chance', hint: 'Whole units did', tone: 'danger' } : { id: 'resist', label: '🌲 Go to the underground instead', hint: 'The other war', tone: 'danger' },
      ], data: { id, offer: i } });
      return true;
    }
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Civilians in uniform                                                */
/* ------------------------------------------------------------------ */

function civilYear(ctx, inv) {
  const { state } = ctx;
  const s = ensure(state);
  if (s.civil[inv.id] || state.military?.service || state.character.age < 18) return;
  const job = serviceOfJob(state.career?.job);
  const vol = Object.entries(state.emergency ?? {}).find(([k, m]) => k !== 'history' && m && typeof m === 'object' && !m.onLeave && m.joinedAge != null);
  if (!job && !vol) return;
  s.civil[inv.id] = yearNow(state);
  const text = inv.result === 'homefront' ? BLITZ[job] ?? 'The Blitz: your civil-defence post was manned every night of the raids.' : (job ? CIVIL[job] : CIVIL.volunteer)(cap(inv.name));
  if (vol) vol[1].calls = (vol[1].calls ?? 0) + rngOf(state, 29).int(5, 20);
  ctx.stat('stress', 6);
  ctx.log(text, job === 'fire' ? '🚒' : job === 'police' ? '🚓' : job === 'ems' ? '🚑' : '🦺', 'warn');
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */

function campaignYear(ctx, inv, y) {
  const { state } = ctx;
  const svc = state.military.service;
  const r = recOf(state, inv, svc);
  if (!r.mob) mobilise(ctx, inv, svc, r);
  if (svc.pow || svc.exile || svc.armistice || svc.guerrilla || r.outcome) return false;
  if (r.fought?.[y] || busy(state)) return false;
  (r.fought ??= {})[y] = true;
  fightPrompt(ctx, inv, svc, y, rngOf(state, 3));
  return true;
}

function defectOnlyYear(ctx, inv, y) {
  const { state } = ctx;
  const s = ensure(state);
  const key = `asked.${inv.id}`;
  if (s.rec[key] || busy(state) || s.defector || !rngOf(state, 31).chance(inv.odds ?? 0.2)) return false;
  s.rec[key] = { name: inv.name, from: y, notes: [], asked: true };
  const svc = state.military.service;
  ctx.prompt({ type: 'invasion.going', icon: '🏳️', title: inv.title, text: inv.text, options: [
    { id: 'defect', label: `🏳️ ${inv.defect.text}`, hint: inv.defect.charge ? `${inv.defect.charge} at home; your family will pay` : 'A life, of a kind', tone: 'danger' },
    { id: 'pow', label: '✋ Surrender, and sit it out as a prisoner', hint: cap(campOf(inv, svc)), tone: 'danger' },
    { id: 'decline', label: '🪖 Stay with your unit', hint: 'And take your chances with the rest' },
  ], data: { id: inv.id } });
  return true;
}

function yearOf(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  defectorYear(ctx, y);
  if (!state.character.alive) return;
  if (afterYear(ctx, y) || !state.character.alive) return;
  if (!busy(state) && offersYear(ctx, y)) return;
  for (const inv of INVASIONS) {
    if (y < inv.from || y > inv.to) continue;
    const svc = state.military.service;
    const mine = serving(state, inv);
    if (!gateOpen(state, inv, mine ? [nationOf(svc)] : inv.nations.length ? inv.nations : inv.where)) continue;
    if (inv.result === 'homefront') { if (inPlace(state, inv)) civilYear(ctx, inv); continue; }
    if (!mine) {
      if (inv.result !== 'defectOnly' && inPlace(state, inv) && inv.nations.includes(home(state))) { civilYear(ctx, inv); recallLiable(ctx, inv); }
      continue;
    }
    // Serving: at home (or recalled there), or where the invasion is.
    const homeWar = (inv.where ?? inv.nations).includes(nationOf(svc));
    if (!inPlace(state, inv) && !(homeWar && home(state) === nationOf(svc))) continue;
    if (inv.result === 'defectOnly') { if (y === inv.from || inv.to - inv.from > 1) defectOnlyYear(ctx, inv, y); continue; }
    campaignYear(ctx, inv, y);
  }
}

/* ------------------------------------------------------------------ */
/* Resolvers                                                           */
/* ------------------------------------------------------------------ */

function fight(ctx, data, optionId) {
  const { state } = ctx;
  const inv = BY_ID[data.id];
  const svc = state.military.service;
  if (!inv || !svc) return undefined;
  const r = recOf(state, inv, svc);
  if (optionId === 'defect' && inv.defect) return defect(ctx, inv, inv.defect);
  const rng = rngOf(state, 5);
  const a = ACTS[optionId] ?? ACTS.withdraw;
  const title = `${data.line}, ${yearNow(state)}`;
  r.fights += 1;
  svc.combatTours = (svc.combatTours ?? 0) + 1;
  const success = rng.chance(clamp(a.success + (state.stats.fitness - 50) / 250 + ((svc.eval ?? 60) - 50) / 400, 0.05, 0.95));
  if (rng.chance(a.die * (success ? 0.6 : 1.4))) {
    ctx.log(`On ${data.line} you were killed in action. Your name is on the memorial in the square.`, '🕯️', 'death');
    awardForAction(ctx, svc, { valor: a.valor + 10, wounded: true, success, title, killed: true });
    discharge(ctx, 'kia', title);
    return ctx.die(`Killed in action — ${data.line}`);
  }
  const wounded = rng.chance(a.wound * (success ? 0.7 : 1.2));
  ctx.emit('health:trauma', { amount: success ? 24 : 36, source: 'combat' });
  ctx.stat('stress', 12);
  if (wounded) {
    svc.wounds = (svc.wounds ?? 0) + 1;
    const dmg = rng.int(12, 30);
    ctx.stat('health', -dmg);
    ctx.emit('health:injury', { conditionId: rng.pick(['backInjury', 'tbi']), severity: rng.int(30, 70), serviceConnected: true });
    ctx.log(`You were wounded on ${data.line} (−${dmg} health), patched up at a dressing station, and sent back.`, '🩸', 'bad');
  }
  ctx.log(success ? `${cap(data.line)}: your ${optionId === 'withdraw' ? 'withdrawal held together' : optionId === 'rear' ? 'column got through' : 'position held'} when others did not.` : `${cap(data.line)}: it went badly, and men you knew did not come back.`, success ? '🎯' : '🌫️', success ? 'good' : 'bad');
  awardForAction(ctx, svc, { valor: a.valor * (success ? 1 : 0.6) + rng.int(-8, 8) + (wounded ? 8 : 0), wounded, success, title });
  note(r, `Fought on ${data.line}`);
  keepRank(r, svc);
  if (!success && rng.chance(clamp((inv.encircle ?? 0.05) * a.capture * 2, 0, 0.6))) {
    ctx.log(`${cap(data.line)} was surrounded.`, '⭕', 'bad');
    capture(ctx, inv, svc, r);
  }
  if (!data.last || !state.military.service) return undefined;
  if (svc.pow) { r.outcome = inv.result; if (inv.end ?? inv.held) ctx.log(inv.end ?? inv.held, '🏳️', 'milestone'); return undefined; }
  if (['held', 'repelled'].includes(inv.result)) return heldOutcome(ctx, inv, svc, r);
  if (inv.honour) honour(ctx, inv, inv.honour.name, inv.honour.citation);
  return outcomePrompt(ctx, inv, svc);
}

function outcome(ctx, data, optionId) {
  const { state } = ctx;
  const inv = BY_ID[data.id];
  if (!inv) return undefined;
  const svc = state.military.service;
  const r = recOf(state, inv, svc);
  const rng = rngOf(state, 9);
  const y = yearNow(state);
  keepRank(r, svc);
  r.outcome = inv.result;
  switch (optionId) {
    case 'pow': return capture(ctx, inv, svc, r);
    case 'defect': return defect(ctx, inv, inv.defect);
    case 'armistice':
      if (!svc) return undefined;
      svc.armistice = inv.id;
      r.armistice = y;
      note(r, `Stayed in ${inv.armistice.force}`);
      return ctx.log(`You stayed in ${inv.armistice.force}: a uniform, a garrison in the unoccupied zone, and a loyalty owed to the Marshal.`, '🎖️', 'warn');
    case 'exile': {
      if (svc && rng.chance(0.12)) { ctx.log('You were caught on the way out.', '🚧', 'bad'); return capture(ctx, inv, svc, r); }
      try { arrive(ctx, inv.exile.cc, { visa: 'refugee', reason: `To fight on with ${inv.exile.force}` }); } catch { /* */ }
      if (svc) svc.exile = inv.id;
      r.exile = y;
      resisted(state, inv.resist?.occupation);
      note(r, `Escaped to fight on with ${inv.exile.force}, ${y}`);
      ctx.stat('stress', 10);
      return ctx.log(`You got out: ${inv.exile.text}. You serve on at your rank, in exile.`, '🧭', 'milestone');
    }
    case 'resist': {
      if (svc) discharge(ctx, 'honorable', `Went to ground at the capitulation: ${inv.resist.name}.`);
      r.resisted = y;
      resisted(state, inv.resist.occupation);
      const c = inv.resist.campaign;
      if (c && RESISTANCE[c]) { const res = (state.resistance ??= { joined: {} }); res.joined[c] = y; res.asked = { ...(res.asked ?? {}), [c]: y }; }
      note(r, `Went underground with ${inv.resist.name}, ${y}`);
      return ctx.log(`You buried the rifle in the garden, put on your brother's clothes and walked home. Within weeks someone you trusted asked if you would help: ${inv.resist.name}.`, '🌲', 'warn');
    }
    case 'guerrilla':
      if (!svc) return undefined;
      svc.guerrilla = inv.id;
      r.guerrilla = y;
      resisted(state, inv.resist?.occupation);
      note(r, `Escaped to ${inv.guerrilla.name}, ${y}`);
      return ctx.log(`You did not surrender. You went into the hills to ${inv.guerrilla.name}, still in the army's service.`, '⛰️', 'milestone');
    case 'evacuate': case 'border': {
      const where = optionId === 'evacuate' ? inv.evacuate : inv.border;
      if (svc) discharge(ctx, 'honorable', inv.ends ?? inv.end);
      try { arrive(ctx, where.cc, { visa: 'refugee', reason: inv.name }); } catch { /* */ }
      note(r, `Service ended with ${inv.name}; got out to ${where.cc === 'US' ? 'America' : where.cc === 'PK' ? 'Pakistan' : where.cc}, ${y}`);
      ctx.stat('happiness', -10);
      return ctx.log(where.text, optionId === 'evacuate' ? '🚁' : '⛰️', 'warn');
    }
    case 'camp': {
      if (svc) discharge(ctx, 'honorable', inv.ends ?? inv.end);
      const span2 = (r.track ?? 'enlisted') === 'enlisted' ? inv.camp.men : inv.camp.officers;
      const years = rng.int(span2[0], span2[1]);
      ctx.log(inv.camp.text, '📋', 'bad');
      if (years <= 0) {
        note(r, 'Political classes after the fall; sent home with a black mark');
        return ctx.log('After some weeks of political classes you were sent home, with a black mark on your family\'s papers that followed your children into school.', '📋', 'warn');
      }
      state.legal.incarceration = { yearsLeft: years, total: years, facility: inv.camp.name, kind: 'prison', served: 0, political: true };
      (state.legal.record ??= []).push({ name: 'Service in the army of the old regime (re-education)', age: state.character.age, sentence: `${years} yr camp`, political: true });
      note(r, `${cap(inv.camp.name)}, ${years} year${years === 1 ? '' : 's'}, from ${y}`);
      return undefined;
    }
    case 'sea': {
      if (svc) discharge(ctx, 'honorable', inv.ends ?? inv.end);
      if (rng.chance(inv.sea.death)) return ctx.die('Lost at sea fleeing Vietnam');
      try { arrive(ctx, inv.sea.cc, { visa: 'refugee', reason: 'Boat refugee' }); } catch { /* */ }
      note(r, `Service ended with ${inv.name}; escaped by sea`);
      return ctx.log(inv.sea.text, '🚤', 'warn');
    }
    default: return undefined;
  }
}

export const InvasionModule = {
  id: 'invasion',
  // After the military's year and the wartime rules (Wartime.js, 20.5).
  order: 20.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.prompts || !state.military) return;
    yearOf(ctx);
  },
  resolvers: {
    fight,
    outcome,
    going(ctx, data, optionId) {
      const { state } = ctx;
      const inv = BY_ID[data.id];
      const svc = state.military.service;
      if (!inv) return undefined;
      const r = recOf(state, inv, svc);
      if (optionId === 'defect') return defect(ctx, inv, inv.defect);
      if (optionId === 'pow' && svc) { note(r, `Surrendered, ${yearNow(state)}`); return capture(ctx, inv, svc, r); }
      return ctx.log('You stayed with your unit.', '🪖', 'info');
    },
    offer(ctx, data, optionId) {
      const { state } = ctx;
      const inv = BY_ID[data.id];
      const o = inv?.offers?.[data.offer];
      if (!o) return undefined;
      const r = recOf(state, inv, state.military.service);
      if (optionId === 'join') return defect(ctx, inv, o.d, data.offer);
      if (optionId === 'feign') {
        const svc = state.military.service;
        if (svc?.pow) delete svc.pow;
        if (rngOf(state, 37).chance(0.5)) {
          note(r, 'Signed up to get out of the camp, and went over to the partisans');
          if (svc) svc.eval = Math.max(0, (svc.eval ?? 60) - 10);
          return ctx.log('You signed, took the boots and the rifle, and at the first chance walked into the forest to the partisans. They believed you, just.', '🌲', 'warn');
        }
        return defect(ctx, inv, o.d, data.offer);
      }
      if (optionId === 'resist' && inv.resist) {
        r.resisted = yearNow(state);
        resisted(state, inv.resist.occupation);
        note(r, `Joined ${inv.resist.name}, ${yearNow(state)}`);
        return ctx.log(`You turned the recruiter down, and went to ${inv.resist.name} instead.`, '🌲', 'warn');
      }
      note(r, `Refused ${o.d.force}`);
      return ctx.log('You said no. Some who said yes got bread that winter.', '🙅', 'info');
    },
    fate(ctx, data, optionId) {
      const { state } = ctx;
      const inv = BY_ID[data.id];
      const df = state.invasion?.defector;
      if (!inv || !df) return undefined;
      const d = df.offer != null ? inv.offers[df.offer].d : inv.defect;
      const r = recOf(state, inv, null);
      const rng = rngOf(state, 41);
      const officer = (r.track ?? 'enlisted') !== 'enlisted';
      if (optionId === 'flee' && rng.chance(data.after === 'repatriated' ? 0.4 : 0.6)) {
        try { arrive(ctx, data.after === 'repatriated' ? 'US' : 'ES', { visa: 'refugee', reason: 'Fled the reckoning' }); } catch { /* */ }
        note(r, 'Escaped the reckoning abroad');
        return ctx.log(data.after === 'repatriated' ? 'You burned the pay book and became a displaced person with another name. Years later a ship took you to America, where you never spoke of it.' : 'You got out over the Pyrenees, and lived the rest of your life abroad under the sentence.', '🧳', 'warn');
      }
      if (optionId === 'lie' && rng.chance(0.3)) { note(r, 'Claimed to have been forced; believed'); ctx.stat('stress', 10); return ctx.log('You said you had been forced into it. They believed you, or chose to.', '🎭', 'warn'); }
      if (data.after === 'repatriated') {
        try { arrive(ctx, r.nation ?? 'RU', { visa: 'resident', reason: 'Repatriated' }); } catch { /* */ }
        if (officer && rng.chance(0.3)) return ctx.die('Executed after repatriation as a traitor');
        const years = officer ? rng.int(10, 25) : 6;
        state.legal.incarceration = { yearsLeft: years, total: years, facility: officer ? 'a corrective labour camp of the Gulag' : 'a special settlement in the north', kind: 'prison', served: 0, political: true };
        note(r, `Repatriated; ${years} years in ${officer ? 'the Gulag' : 'a special settlement'}`);
        return ctx.log(`You were handed back. The filtration camp, then ${years} years: ${officer ? 'the Gulag' : 'a special settlement in the north, with the other returnees'}.`, '🚂', 'bad');
      }
      const years = d.sentence ?? 5;
      state.legal.incarceration = { yearsLeft: years, total: years, facility: 'a prison for collaborators', kind: 'prison', served: 0, political: true };
      note(r, `Tried after the war: ${years} years, and national degradation`);
      return ctx.log(`You were tried for ${d.charge.toLowerCase()} and sentenced to ${years} years, and stripped of your civic rights.`, '⚖️', 'bad');
    },
    exileHome(ctx, data, optionId) {
      const { state } = ctx;
      const inv = BY_ID[data.id];
      const r = recOf(state, inv, state.military.service);
      const svc = state.military.service;
      if (optionId === 'home') {
        if (svc) discharge(ctx, 'honorable', 'Demobilised on return home.');
        try { arrive(ctx, r.nation, { visa: 'resident', reason: 'Home from the forces in exile' }); } catch { /* */ }
        note(r, 'Went home after the war');
        if (rngOf(state, 43).chance(0.2)) {
          state.legal.incarceration = { yearsLeft: 5, total: 5, facility: 'a security-police prison', kind: 'prison', served: 0, political: true };
          return ctx.log('You went home. Within the year the security police came for you: an officer of the forces in the West was a spy by definition.', '⛓️', 'bad');
        }
        return ctx.log('You went home to the ruins and the new government, and kept quiet about Monte Cassino.', '🚂', 'warn');
      }
      if (svc) discharge(ctx, 'honorable', 'Released through the Polish Resettlement Corps.');
      if (optionId === 'emigrate') { try { arrive(ctx, 'CA', { visa: 'refugee', reason: 'Resettled after the war' }); } catch { /* */ } }
      note(r, optionId === 'emigrate' ? 'Stayed abroad after the war: Canada' : 'Stayed in Britain after the war (Polish Resettlement Corps)');
      return ctx.log(optionId === 'emigrate' ? 'You took the boat to Canada and started again.' : 'You stayed in Britain: the Resettlement Corps, a hostel, then a factory job and a Polish club on Saturdays.', '🏡', 'info');
    },
    rejoin(ctx, data, optionId) {
      const { state } = ctx;
      const inv = BY_ID[data.id];
      const r = recOf(state, inv, null);
      if (optionId !== 'rejoin') { note(r, 'Stayed a civilian after the liberation'); return ctx.log('You stayed a civilian.', '🏠', 'info'); }
      if (!enlist(ctx, { branch: r.branch ?? 'army', track: r.track ?? 'enlisted', component: 'active', specialty: r.specialty ?? 'infantry' })) return undefined;
      const svc = state.military.service;
      if (!svc) return undefined;
      Object.assign(svc, { grade: Math.max(svc.grade, r.grade ?? 0), isNew: false, training: null, warEnlisted: true });
      note(r, `Rejoined the re-formed army at the old rank, ${yearNow(state)}`);
      return ctx.log(`You rejoined the re-formed army as a ${rankOf(svc).title}: your old rank, your years counted.`, '🪖', 'milestone');
    },
  },
};

/** The record, for the service record and the résumé: [{ name, from, notes }]. */
export function homeWarRecord(state) {
  const out = Object.entries(state.invasion?.rec ?? {}).filter(([id, r]) => BY_ID[id] && r.notes?.length).map(([, r]) => ({ name: r.name, from: r.from, notes: r.notes }));
  return out;
}

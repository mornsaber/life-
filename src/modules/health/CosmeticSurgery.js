/**
 * Cosmetic and reconstructive surgery, as it arrived and as it went wrong.
 *
 *   Procedures   each opens in the year it really reached your country (rhinoplasty in Berlin
 *                1898; facelifts in the 1920s, rare and private; silicone breast implants 1962,
 *                Cronin and Gerow in Houston; liposuction after Illouz, 1982; Botox Cosmetic in
 *                Canada 2001 and the US 2002; LASIK FDA 1999; hair plugs 1959, FUE in the 2000s;
 *                weight-loss surgery from the 1960s). Poorer countries get them with the usual
 *                medicine lag (PeriodHealth.medicineLag).
 *   Risks        real-order complication rates: infection (three times worse before antibiotics),
 *                an unhappy result, and a small but real chance of dying under anaesthetic.
 *   Abroad       medical tourism where it really happened: Rio, Tijuana, Bangkok, Seoul,
 *                Istanbul (hair), Canada (LASIK before the FDA approved it).
 *   Effects      looks, happiness (with diminishing returns, and a warning after many), weight for
 *                bariatric surgery, and performance for actors, models, musicians and creators.
 *   Moments      the agent who suggests "a little work"; the 1992 US silicone moratorium; the PIP
 *                implant scandal (2010); the textured-implant recall (2019); and for servicemen
 *                wounded in the face, Sidcup (1917) or the Guinea Pig Club at East Grinstead (1941).
 *
 * Money is written in today's US dollars and priced for the era and country (priceLevel).
 *
 * state.cosmetic = { seed, done: [{ id, age, year, where, ok }], implant: { year, where, pip, textured, removed }, temp, seen: {}, wounds }
 */
import { Random, clamp } from '../../core/Random.js';
import { yearlyCount, bumpYearly, isIncarcerated } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { eraScale } from '../economy/EraEconomy.js';
import { available, medicineLag } from './PeriodHealth.js';
import { lifestyleOf } from './Lifestyle.js';
import { systemHere } from './HealthSystems.js';

const cc = (state) => state.character?.countryId ?? 'US';
const EAST_ASIA = ['KR', 'JP', 'CN', 'TW', 'HK', 'SG', 'VN', 'TH', 'PH', 'MY'];
/** Careers where your face is the work. */
export const FACE_JOBS = ['acting', 'modelling', 'music', 'contentCreator'];

/** The year a procedure is on offer here: a country's own date, else the default plus the medicine lag. */
const opens = (dates, base) => (state, country = cc(state)) => dates[country] ?? base + medicineLag(state, country);

/**
 * cost: today's US dollars (surgeon, anaesthetist, theatre). risk: { infection, botched, death }
 * as chances per operation. gain: looks range on a good result. temp: wears off within a year.
 * Approximation: rates are rounded from modern series (ASPS/BAAPS audits, bariatric registries);
 * earlier decades are scaled up in risk() rather than tabulated year by year.
 */
export const PROCEDURES = {
  reconstructive: {
    name: 'Reconstructive surgery', icon: '🩹', surgical: true, cost: 9000, gain: [8, 18], minAge: 1,
    from: opens({ GB: 1917 }, 1920), // Gillies' Queen's Hospital, Sidcup, opened 1917; approximation elsewhere
    risk: { infection: 0.05, botched: 0.15, death: 0.0001 },
    when: (s) => (s.stats.looks ?? 50) < 40, why: 'For scars, burns or a face that was hurt',
  },
  rhinoplasty: {
    name: 'Nose job (rhinoplasty)', icon: '👃', surgical: true, cost: 7500, gain: [5, 11], minAge: 16,
    from: opens({ DE: 1898, AT: 1905, US: 1920, FR: 1920, GB: 1925 }, 1925), // Jacques Joseph, Berlin 1898
    risk: { infection: 0.01, botched: 0.1, death: 0.00002 },
  },
  facelift: {
    name: 'Facelift', icon: '🧖', surgical: true, cost: 14000, gain: [5, 10], minAge: 38,
    from: opens({ FR: 1920, DE: 1920, US: 1923 }, 1930), // private clinics in Paris, Berlin, New York; rare until the 1950s
    risk: { infection: 0.015, botched: 0.07, death: 0.00003 },
  },
  eyelids: {
    name: 'Eyelid surgery', icon: '👁️', surgical: true, cost: 5000, gain: [3, 8], minAge: 16,
    // Double-eyelid surgery: described in Japan by 1896; in Seoul after the war (approximation: 1955).
    from: opens({ JP: 1900, KR: 1955, US: 1930 }, 1935),
    risk: { infection: 0.005, botched: 0.05, death: 0.00001 },
  },
  breastAug: {
    name: 'Breast implants', icon: '🫧', surgical: true, cost: 10000, gain: [4, 9], minAge: 18, who: 'female',
    from: opens({ US: 1963 }, 1965), // first silicone implant 1962, Houston (Cronin and Gerow)
    risk: { infection: 0.02, botched: 0.08, death: 0.00003 },
  },
  liposuction: {
    name: 'Liposuction', icon: '🌀', surgical: true, cost: 7000, gain: [3, 7], minAge: 18,
    from: opens({ FR: 1978, US: 1982, IT: 1980 }, 1984), // Illouz, Paris; to the US in 1982
    risk: { infection: 0.01, botched: 0.08, death: 0.00003 },
  },
  hair: {
    name: 'Hair transplant', icon: '💇', surgical: true, cost: 10000, gain: [4, 9], minAge: 22, who: 'male',
    from: opens({ US: 1960 }, 1965), // Orentreich's punch grafts, New York, 1959
    risk: { infection: 0.01, botched: 0.12, death: 0.000005 },
  },
  bariatric: {
    name: 'Weight-loss surgery', icon: '⚖️', surgical: true, cost: 22000, gain: [3, 7], minAge: 18,
    from: opens({ US: 1967 }, 1975), // Mason's gastric bypass, Iowa 1966
    risk: { infection: 0.05, botched: 0.12, death: 0.003 },
    when: (s) => (s.health?.lifestyle?.bmi ?? 23) >= 35, why: 'Only with a BMI of 35 or more',
  },
  botox: {
    name: 'Botox', icon: '💉', cost: 1200, gain: [2, 4], minAge: 21, temp: true,
    from: opens({ CA: 2001, US: 2002, GB: 2002 }, 2003), // Health Canada 2001, FDA April 2002
    risk: { infection: 0, botched: 0.03, death: 0 },
  },
  fillers: {
    name: 'Fillers', icon: '💋', cost: 1500, gain: [2, 5], minAge: 21, temp: true,
    from: opens({ US: 1981 }, 1996), // Zyderm collagen, FDA 1981; hyaluronic acid in Europe 1996, US 2003
    risk: { infection: 0.005, botched: 0.03, death: 0 },
  },
  laser: {
    name: 'Laser resurfacing', icon: '✨', cost: 2500, gain: [2, 5], minAge: 25,
    from: opens({ US: 1995, GB: 1996 }, 1998), // CO2 laser resurfacing, mid-1990s
    risk: { infection: 0.02, botched: 0.04, death: 0 },
  },
  lasik: {
    name: 'LASIK eye surgery', icon: '👓', cost: 4500, gain: [0, 2], minAge: 18,
    from: opens({ GR: 1991, CA: 1995, US: 1999 }, 1997), // Pallikaris, Crete; FDA 1999; Canadian clinics earlier
    risk: { infection: 0.001, botched: 0.02, death: 0 },
  },
};

/** What the procedure is called, and what it is, in its day. */
export function procName(state, id) {
  const y = yearNow(state);
  const p = PROCEDURES[id];
  if (id === 'eyelids' && EAST_ASIA.includes(cc(state))) return 'Double-eyelid surgery';
  if (id === 'breastAug') return cc(state) === 'US' && y >= 1992 && y < 2006 ? 'Breast implants (saline only)' : y < 2000 ? 'Silicone breast implants' : p.name;
  if (id === 'fillers') return y < (cc(state) === 'US' ? 2003 : 1996) ? 'Collagen injections' : 'Hyaluronic fillers';
  if (id === 'hair') return y < 2002 ? 'Hair plugs' : 'Hair transplant (FUE)';
  if (id === 'bariatric') return y < 1995 ? 'Intestinal bypass' : y < 2008 ? 'Gastric bypass or band' : 'Gastric sleeve or bypass';
  return p.name;
}

/**
 * Medical tourism. from: when foreigners really began going there for it (approximations to the
 * nearest few years). factor: what it costs against a US clinic.
 */
export const DESTINATIONS = {
  BR: { name: 'Rio de Janeiro', from: 1970, factor: 0.45, for: ['rhinoplasty', 'facelift', 'breastAug', 'liposuction'] },
  MX: { name: 'Tijuana', from: 1995, factor: 0.4, for: ['rhinoplasty', 'facelift', 'breastAug', 'liposuction', 'bariatric', 'botox', 'fillers'] },
  TH: { name: 'Bangkok', from: 1997, factor: 0.35, for: ['rhinoplasty', 'facelift', 'eyelids', 'breastAug', 'liposuction', 'laser'] },
  KR: { name: 'Seoul\'s Gangnam clinics', from: 2009, factor: 0.5, for: ['rhinoplasty', 'eyelids', 'facelift', 'botox', 'fillers', 'laser'] }, // foreign-patient law, 2009
  TR: { name: 'Istanbul', from: 2010, factor: 0.25, for: ['hair', 'rhinoplasty'] },
  CA: { name: 'a clinic across the Canadian border', from: 1995, to: 1999, factor: 0.6, for: ['lasik'], only: ['US'] },
};
/** The cheapest place abroad that does this now (or null). */
export function abroadFor(state, id) {
  const y = yearNow(state);
  const home = cc(state);
  const options = Object.entries(DESTINATIONS).filter(([dc, d]) => dc !== home && d.for.includes(id) && y >= d.from && (d.to == null || y < d.to) && (!d.only || d.only.includes(home))
    && y >= PROCEDURES[id].from(state, dc));
  options.sort((a, b) => a[1].factor - b[1].factor);
  return options[0] ? { id: options[0][0], ...options[0][1] } : null;
}

/** What it costs you: at home, or abroad with the flight and hotel. */
export function costOf(state, id, where = 'home') {
  const p = PROCEDURES[id];
  if (where === 'home') {
    if (id === 'reconstructive' && systemHere(state)) return 0; // a national health service pays for repair
    return Math.round(p.cost * priceLevel(state) / 50) * 50;
  }
  const d = DESTINATIONS[where];
  return Math.round((p.cost * d.factor + 2500) * eraScale(state, 'living') / 50) * 50;
}

/** The risks of this operation now: early decades, no antibiotics, abroad, repeat work. */
export function risk(state, id, where = 'home') {
  const p = PROCEDURES[id];
  const y = yearNow(state) - medicineLag(state);
  const r = { ...p.risk };
  if (!available(state, 'antibiotics')) r.infection *= 3;
  if (p.surgical && y < 1940) r.death *= 5; // ether and chloroform, no blood bank
  else if (p.surgical && y < 1970) r.death *= 2;
  if (['rhinoplasty', 'facelift'].includes(id) && y < 1960) r.botched *= 1.8; // few surgeons, few cases
  if (id === 'hair' && y < 1995) r.botched = 0.3; // the "doll's hair" look of punch grafts
  if (id === 'liposuction' && y < 1990) r.death = 0.0002; // before the tumescent technique (Klein, 1987) was standard
  else if (id === 'liposuction' && y < 2000) r.death = 0.0001;
  if (id === 'bariatric' && y < 1985) { r.death = 0.01; r.botched = 0.3; } // jejunoileal bypass: liver failure, malnutrition
  if (id === 'breastAug' && y < 1975) r.botched *= 1.5;
  if (where !== 'home') { r.infection *= 1.5; r.botched *= 1.4; r.death *= 1.3; } // Approximation: aftercare at a distance, flying home too soon
  const age = state.character.age;
  if (p.surgical && age >= 65) r.death *= 2;
  return r;
}

/** Can you have it now? { ok, reason } */
export function canHave(state, id, where = 'home') {
  const p = PROCEDURES[id];
  if (!p) return { ok: false, reason: 'Unknown' };
  const age = state.character.age;
  if (where === 'home' && yearNow(state) < p.from(state)) return { ok: false, reason: 'Not done here yet' };
  if (where !== 'home' && abroadFor(state, id)?.id !== where) return { ok: false, reason: 'Not on offer there' };
  if (age < p.minAge) return { ok: false, reason: `From age ${p.minAge}` };
  if (p.who && state.character.gender !== p.who) return { ok: false, reason: 'Not for you' };
  if (p.when && !p.when(state)) return { ok: false, reason: p.why };
  if (isIncarcerated(state)) return { ok: false, reason: 'Not from a cell' };
  if (p.surgical && yearlyCount(state, 'cosmetic.op')) return { ok: false, reason: 'One operation a year' };
  if (!p.surgical && yearlyCount(state, `cosmetic.${id}`)) return { ok: false, reason: 'Already this year' };
  return { ok: true };
}

/** Procedures on offer now (for the view), at home or abroad. */
export function menu(state) {
  return Object.keys(PROCEDURES).map((id) => {
    const home = yearNow(state) >= PROCEDURES[id].from(state);
    const abroad = abroadFor(state, id);
    if (!home && !abroad) return null;
    const p = PROCEDURES[id];
    if (p.who && state.character.gender !== p.who) return null;
    if (p.when && !p.when(state)) return null;
    return { id, name: procName(state, id), icon: p.icon, home, abroad, check: canHave(state, id, home ? 'home' : abroad.id) };
  }).filter(Boolean);
}

function ensure(state) { return (state.cosmetic ??= { done: [], seen: {}, temp: 0 }); }
/** Its own stream, so the rest of the life rolls as it always did. */
function cosmeticRng(state) {
  const c = ensure(state);
  c.seed = ((c.seed ?? (((state.world?.seed ?? 1) * 69069 + 0xc05) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(c.seed);
}
const faceJob = (state) => (FACE_JOBS.includes(state.career?.job?.professionId) ? state.career.job : null);
const vanityCount = (c) => c.done.filter((d) => !['reconstructive', 'lasik', 'bariatric'].includes(d.id)).length;

/** Have the procedure. Returns 'ok' | 'botched' | 'infected' | 'died' | null (not done). */
export function undergo(ctx, id, where = 'home', rng = cosmeticRng(ctx.state)) {
  const { state } = ctx;
  const p = PROCEDURES[id];
  const check = canHave(state, id, where);
  if (!check.ok) { ctx.toast(check.reason, 'warn'); return null; }
  const cost = costOf(state, id, where);
  const label = `${procName(state, id)}${where !== 'home' ? ` in ${DESTINATIONS[where].name}` : ''}`;
  if (cost && !ctx.spend(cost, label, { credit: true })) { ctx.toast(`It costs ${cost.toLocaleString()}.`, 'warn'); return null; }
  bumpYearly(state, p.surgical ? 'cosmetic.op' : `cosmetic.${id}`);
  const c = ensure(state);
  const r = risk(state, id, where);
  const y = yearNow(state);
  const record = { id, age: state.character.age, year: y, where };
  c.done.push(record);
  if (rng.chance(r.death)) {
    record.ok = false;
    ctx.die(p.surgical ? `Complications of ${procName(state, id).toLowerCase()}` : 'A reaction to a cosmetic treatment');
    return 'died';
  }
  let outcome = 'ok';
  if (rng.chance(r.infection)) {
    outcome = 'infected';
    ctx.stat('health', -rng.int(4, 12));
    if (!available(state, 'antibiotics') && rng.chance(0.08)) { record.ok = false; ctx.die('Infection after surgery'); return 'died'; }
    ctx.log(`The wound became infected${available(state, 'antibiotics') ? '. A course of antibiotics and a frightening fortnight' : '. Weeks of fever, dressings and carbolic'}.`, '🦠', 'bad');
  }
  const job = faceJob(state);
  if (rng.chance(r.botched)) {
    record.ok = false;
    ctx.stat('looks', -rng.int(4, 12));
    ctx.stat('happiness', -rng.int(6, 12));
    if (job) job.performance = clamp((job.performance ?? 60) - rng.int(6, 12), 0, 100);
    if (job && (state.fame?.score ?? 0) >= 30 && y >= 1985) ctx.emit('fame:buzz', { amount: 4 });
    const what = { rhinoplasty: 'Your new nose is crooked, and you breathe worse than before.', facelift: 'The result is tight and startled; friends say you look "rested" and then change the subject.', breastAug: 'One implant hardened and rode up (capsular contracture). It will need redoing.', liposuction: 'Lumpy, uneven skin where the fat came out.', hair: y < 1995 ? 'Rows of plugs like a doll\'s hair. Everyone can tell.' : 'Patchy growth; half the grafts didn\'t take.', bariatric: y < 1985 ? 'Diarrhoea, vitamin deficiencies and a liver that doctors are watching.' : 'A leak at the join and a second operation.', botox: 'A drooping eyelid for six weeks.', fillers: 'Lumps under the skin, and a trip back to dissolve them.', laser: 'Blotchy, darker patches where the laser went.', lasik: 'Dry, gritty eyes and haloes round every streetlight.', eyelids: 'Uneven lids: one eye always looks surprised.', reconstructive: 'The grafts only partly took. Another operation, maybe two.' }[id];
    ctx.log(`${procName(state, id)}${where !== 'home' ? ` in ${DESTINATIONS[where].name}` : ''}: it went wrong. ${what}${job ? ' Casting directors noticed.' : ''}`, '😣', 'bad');
    const lb = id === 'bariatric' ? lifestyleOf(state) : null;
    if (lb) lb.bmi = Math.round(clamp(lb.bmi - rng.int(3, 8), 20, 48) * 10) / 10;
    return 'botched';
  }
  record.ok = true;
  const gain = id === 'reconstructive' && (state.stats.looks ?? 50) >= 40 ? rng.int(2, 5) : rng.int(...p.gain);
  if (p.temp) c.temp = (c.temp ?? 0) + gain;
  ctx.stat('looks', gain);
  const n = vanityCount(c);
  ctx.stat('happiness', Math.max(1, Math.round((id === 'lasik' ? 8 : 7) / (1 + Math.max(0, n - 1) * 0.5))));
  if (job) job.performance = clamp((job.performance ?? 60) + rng.int(2, 6), 0, 100);
  if (id === 'bariatric') {
    const l = lifestyleOf(state);
    if (l) l.bmi = Math.round(clamp(l.bmi - rng.int(8, 14), 20, 48) * 10) / 10;
    ctx.stat('health', rng.int(3, 8));
  }
  const ok = {
    reconstructive: 'Skin grafts and months of operations, and a face you can look at again.',
    rhinoplasty: y < 1930 ? 'A new nose, done in secret. You told everyone you\'d been abroad for your health.' : 'The swelling went down after a month. The new nose suits you.',
    facelift: y < 1960 ? 'A discreet clinic and a "rest cure". You came back ten years younger, and nobody asked aloud.' : 'Two weeks of bruising behind dark glasses, then a younger face in the mirror.',
    eyelids: EAST_ASIA.includes(cc(state)) && y >= 1990 ? 'A crease in each eyelid. Half your classmates had the same surgery.' : 'Brighter, less tired-looking eyes.',
    breastAug: cc(state) === 'US' && y >= 1992 && y < 2006 ? 'Saline implants (silicone is under an FDA moratorium). You are pleased with the result.' : 'You are pleased with the result.',
    liposuction: 'Inches gone where diet and the gym never reached.',
    hair: y < 2002 ? 'The plugs took. From a distance it is a full head of hair.' : 'Thousands of grafts, one at a time. By next summer it had grown in.',
    bariatric: 'The weight came off faster than any diet. You eat a saucer of food at a time now.',
    botox: 'The frown lines are gone until it wears off in a few months.',
    fillers: 'Fuller lips and smoother lines, for a year or so.',
    laser: 'Fresh pink skin, then fewer lines and freckles.',
    lasik: 'Ten minutes per eye and you could read the clock without glasses.',
  }[id];
  ctx.log(`${procName(state, id)}${where !== 'home' ? ` in ${DESTINATIONS[where].name}` : ''}: ${ok}`, p.icon, 'good');
  if (n >= 5 && !c.seen.chasing) {
    c.seen.chasing = state.character.age;
    ctx.stat('happiness', -4);
    ctx.log('Your surgeon gently asked whether another procedure will really make you happy. Some people chase a face that no operation gives them.', '🪞', 'warn');
  }
  if (id === 'breastAug') {
    // PIP gel was sold outside the US (approximation: one implant in ten, 2001–2010); textured shells 2000–2019.
    c.implant = { year: y, where, pip: (where !== 'home' || cc(state) !== 'US') && y >= 2001 && y <= 2010 && rng.chance(0.1), textured: y >= 2000 && y < 2019 && rng.chance(0.3) };
  }
  return outcome;
}

/** Your record, for the view. */
export const cosmeticRecord = (state) => state.cosmetic?.done ?? [];

/** Wounds in the face: Sidcup (1917–1925) or the Guinea Pig Club at East Grinstead (1941–1945). */
function woundedFace(ctx, rng) {
  const { state } = ctx;
  const svc = state.military?.service;
  const c = ensure(state);
  const wounds = svc?.wounds ?? 0;
  const before = c.wounds ?? wounds;
  c.wounds = wounds;
  if (!svc || wounds <= before || c.seen.faceWound) return;
  const nation = svc.nation ?? 'US';
  const y = yearNow(state);
  const commonwealth = ['GB', 'CA', 'AU', 'NZ'].includes(nation);
  let text = null;
  // Approximation: a quarter of wounds were to the face or burns.
  if (commonwealth && y >= 1917 && y <= 1921) text = 'The shell took part of your face. You were sent to the Queen\'s Hospital at Sidcup, where surgeons are rebuilding faces with tubes of skin. The park benches outside are painted blue, so townsfolk know who might startle them.';
  else if (commonwealth && svc.branch === 'airforce' && y >= 1941 && y <= 1945) text = 'You were burned when your aircraft went down. At the Queen Victoria Hospital in East Grinstead the surgeons rebuild airmen\'s faces and hands, and the patients call themselves the Guinea Pig Club. The town invites you into its pubs and homes as if nothing were wrong.';
  else if (nation === 'US' && y >= 1942 && y <= 1946) text = 'Your face was badly hurt. The Army sent you to Valley Forge General Hospital in Pennsylvania, one of its centres for rebuilding faces, for a year of operations.';
  if (!text || !rng.chance(0.25)) return;
  c.seen.faceWound = y;
  c.done.push({ id: 'reconstructive', age: state.character.age, year: y, where: 'military', ok: true });
  ctx.stat('looks', -rng.int(4, 10));
  ctx.stat('health', -rng.int(2, 5));
  ctx.log(text, '🩹', 'milestone');
}

export const CosmeticSurgeryModule = {
  id: 'cosmetic',
  order: 42.8,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const c = ensure(state);
    // Botox and fillers wear off.
    if (c.temp) { ctx.stat('looks', -c.temp); c.temp = 0; }
    const rng = cosmeticRng(state);
    woundedFace(ctx, rng);
    const y = yearNow(state);
    const imp = c.implant;
    if (imp && !imp.removed) {
      if (!c.seen.moratorium && cc(state) === 'US' && y === 1992 && imp.year < 1992) {
        c.seen.moratorium = y;
        ctx.log('The FDA has called a moratorium on silicone breast implants while it studies their safety. Yours stay in; the lawsuits begin.', '⚖️', 'warn');
      }
      if (!c.seen.pip && imp.pip && y >= 2010 && y <= 2012) {
        c.seen.pip = y;
        const free = ['FR'].includes(cc(state)) || (cc(state) === 'GB' && imp.where === 'home' && systemHere(state));
        ctx.prompt({
          type: 'cosmetic.pip', icon: '⚠️', title: 'Your Implants Were PIP',
          text: 'The French maker Poly Implant Prothèse filled its implants with industrial-grade silicone to save money. Yours are among them; they rupture far more often than they should.',
          options: [
            { id: 'remove', label: '🏥 Have them taken out', hint: free ? 'Paid for by the health service' : `About ${costOf(state, 'breastAug').toLocaleString()} at a private clinic` },
            { id: 'keep', label: '🤞 Keep them and hope', tone: 'danger' },
          ],
          data: { free: Boolean(free) },
        });
      }
      if (!c.seen.biocell && imp.textured && y === 2019) {
        c.seen.biocell = y;
        ctx.log('A recall: textured implants like yours have been linked to a rare lymphoma (BIA-ALCL). The advice is not to remove them unless you have symptoms.', '📢', 'warn');
      }
    }
    // The agent's suggestion.
    const job = faceJob(state);
    const age = state.character.age;
    if (job && age >= 27 && y >= 1950 && !state.prompts.some((p) => p.type === 'cosmetic.agent') && !c.done.some((d) => age - d.age < 4) && rng.chance(0.1)) {
      const id = y >= 2002 && age < 40 && canHave(state, 'botox').ok ? 'botox' : age >= 40 && canHave(state, 'facelift').ok ? 'facelift' : canHave(state, 'rhinoplasty').ok ? 'rhinoplasty' : null;
      if (!id) return;
      const who = y < 1965 && job.professionId === 'acting' ? 'The studio' : job.professionId === 'contentCreator' ? 'A sponsor' : 'Your agent';
      ctx.prompt({
        type: 'cosmetic.agent', icon: '🪞', title: 'A Little Work',
        text: `${who} thinks your ${id === 'rhinoplasty' ? 'nose photographs badly' : id === 'facelift' ? 'face is starting to show its age on camera' : 'frown lines are showing in close-ups'}. "Everyone has something done. Nobody says so."`,
        options: [
          { id: 'yes', label: `${PROCEDURES[id].icon} ${procName(state, id)}`, hint: `${costOf(state, id).toLocaleString()} · small but real risks` },
          { id: 'no', label: '🙅 My face is my face' },
        ],
        data: { id },
      });
    }
  },
  actions: {
    /** arg: 'procedure' or 'procedure:destination' */
    book(ctx, arg) {
      const [id, where = 'home'] = String(arg ?? '').split(':');
      if (!PROCEDURES[id]) return;
      undergo(ctx, id, where);
    },
  },
  resolvers: {
    agent(ctx, data, optionId) {
      if (optionId === 'yes') return void undergo(ctx, data.id);
      ctx.stat('happiness', 2);
      ctx.log('You said no. A few parts went to younger faces; you kept your own.', '🙂', 'info');
    },
    pip(ctx, data, optionId) {
      const { state } = ctx;
      const c = ensure(state);
      if (optionId === 'remove') {
        if (!data.free) ctx.spend(costOf(state, 'breastAug'), 'PIP implant removal', { allowDebt: true });
        c.implant.removed = yearNow(state);
        ctx.stat('stress', 4);
        return ctx.log('The PIP implants came out. One had already split; the surgeon said you were right not to wait.', '🏥', 'info');
      }
      if (cosmeticRng(state).chance(0.25)) {
        ctx.stat('health', -6);
        ctx.stat('looks', -4);
        return ctx.log('One of the implants ruptured. Silicone in the tissue, swollen lymph nodes, and the operation you put off.', '😣', 'bad');
      }
      ctx.log('You kept them. So far they have held.', '🤞', 'warn');
    },
  },
};

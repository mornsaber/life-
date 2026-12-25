/**
 * Medals for police, fire and ambulance service, by country and year: long service, and the
 * decorations for distinguished service that senior officers are given. Each carries its ribbon, so it
 * shows on the tunic (and as a full medal in parade dress: ui/Uniform.js).
 *
 *   Britain   the King's Police Medal (1909), widened to the King's Police and Fire Services Medal
 *             (1940); from 1954 the Queen's Police Medal and the Queen's Fire Service Medal (the King's
 *             again from 2022); the Queen's Ambulance Service Medal (2012; the King's from 2022); the
 *             Police Long Service and Good Conduct Medal (1951: 22 years, 20 from 2010) and the Fire
 *             Brigade Long Service and Good Conduct Medal (1954, 20 years)
 *   Australia the National Medal (1975, 15 years in a uniformed service); the Australian Police Medal
 *             (1986) and Australian Fire Service Medal (1988); the National Police Service Medal (2013)
 *   Canada    the Police (1983), Fire Services (1985) and Emergency Medical Services (1994) Exemplary
 *             Service Medals, after 20 years
 *   France    the médailles d'honneur of the police (1903) and of the sapeurs-pompiers (1900), for
 *             long service (the twenty years here is approximate)
 *   India     the President's Police Medal for Distinguished Service and the Police Medal for
 *             Meritorious Service (1951)
 *             Britain's Ambulance Service (Emergency Duties) Long Service and Good Conduct Medal (1996,
 *             20 years); Australia's Ambulance Service Medal (1988) and Australian Corrections Medal
 *             (2017), and the National Medal for corrective services too; Canada's Corrections
 *             Exemplary Service Medal (1984, 20 years)
 *   America   departments' own awards: a medal of valor, a meritorious service medal and the
 *             department commendation bar, one more award for each commendation (federal and state
 *             long-service medals vary too much to model; the bar's colours vary by department)
 *   (No long-service medal for Britain's prison officers is modelled: they had none of their own.)
 *
 * Order of wear: long service after the decorations and commemorative medals (precedence 70), so the
 * medal case and the tunic (ui/DressRules.js wearOrder) put them last.
 *   gallantry Britain's King's/Queen's Police Medal for Gallantry (to 1974), then the Queen's Gallantry
 *             Medal (1974); Canada's Medal of Bravery (1972); Australia's Bravery Medal (1975);
 *             India's President's Police Medal for Gallantry (1951); France's medal for courage
 *
 * Ribbon colours are approximate.
 */
import { Random } from '../../core/Random.js';
import { addHonor } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { serviceOfJob } from './Uniformed.js';
import { serviceMedal } from '../publicservice/TopPosts.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 0x3ed1)) >>> 0);
const BLUE = '#1d2a5a'; const RED = '#b3202a'; const WHITE = '#f4f4f4'; const GOLDEN = '#d4a017'; const GREEN = '#1f6b3a';
const crown = (y) => (y >= 1952 && y < 2023 ? 'Queen' : 'King');

/** Long-service medals: [country, services, from, until, years(y), name(y), ribbon]. */
const LONG = [
  ['GB', ['police'], 1951, 9999, (y) => (y >= 2010 ? 20 : 22), () => 'Police Long Service and Good Conduct Medal', [[BLUE, 2], [WHITE, 1], [BLUE, 2], [WHITE, 1], [BLUE, 2]]],
  ['GB', ['fire'], 1954, 9999, () => 20, () => 'Fire Brigade Long Service and Good Conduct Medal', [[RED, 2], [GOLDEN, 1], [RED, 2], [GOLDEN, 1], [RED, 2]]],
  ['GB', ['ems'], 1996, 9999, () => 20, () => 'Ambulance Service (Emergency Duties) Long Service and Good Conduct Medal', [[GREEN, 2], [WHITE, 1], [GOLDEN, 1], [WHITE, 1], [GREEN, 2]]],
  ['AU', ['police', 'fire', 'ems', 'corrections'], 1975, 9999, () => 15, () => 'National Medal', [[GOLDEN, 1], [BLUE, 1], [GOLDEN, 1], [BLUE, 1], [GOLDEN, 1]]],
  ['AU', ['police'], 2013, 9999, () => 15, () => 'National Police Service Medal', [[BLUE, 2], [WHITE, 1], [BLUE, 2]]],
  ['CA', ['police'], 1983, 9999, () => 20, () => 'Police Exemplary Service Medal', [[BLUE, 2], [WHITE, 1], [BLUE, 2]]],
  ['CA', ['fire'], 1985, 9999, () => 20, () => 'Fire Services Exemplary Service Medal', [[RED, 2], [GOLDEN, 1], [RED, 2]]],
  ['CA', ['corrections'], 1984, 9999, () => 20, () => 'Corrections Exemplary Service Medal', [[GREEN, 2], [GOLDEN, 1], [GREEN, 2]]],
  ['CA', ['ems'], 1994, 9999, () => 20, () => 'Emergency Medical Services Exemplary Service Medal', [[GOLDEN, 1], [BLUE, 2], [GOLDEN, 1]]],
  ['FR', ['police'], 1903, 9999, () => 20, () => 'Médaille d\'honneur de la police nationale', [[BLUE, 2], [WHITE, 1], [RED, 2]]],
  ['FR', ['fire'], 1900, 9999, () => 20, () => 'Médaille d\'honneur des sapeurs-pompiers', [[RED, 2], [BLUE, 1], [RED, 2]]],
];
/** Distinguished service, for senior officers doing well: [country, services, from, until, name(y), ribbon]. */
const DISTINGUISHED = [
  // (The Crown's police and fire medals come from publicservice/TopPosts.js serviceMedal: the same record a retiring chief gets.)
  ['GB', ['ems'], 2012, 9999, (y) => `${crown(y)}'s Ambulance Service Medal`, [[GREEN, 2], [WHITE, 1], [GREEN, 2]]],
  ['AU', ['police'], 1986, 9999, () => 'Australian Police Medal', [[BLUE, 2], [WHITE, 1], [BLUE, 2]]],
  ['AU', ['fire'], 1988, 9999, () => 'Australian Fire Service Medal', [[RED, 2], [GOLDEN, 1], [RED, 2]]],
  ['AU', ['ems'], 1988, 9999, () => 'Ambulance Service Medal', [[GREEN, 2], [WHITE, 1], [GREEN, 2]]],
  ['AU', ['corrections'], 2017, 9999, () => 'Australian Corrections Medal', [[BLUE, 2], [GOLDEN, 1], [BLUE, 2]]],
  ['IN', ['police'], 1951, 9999, () => 'President\'s Police Medal for Distinguished Service', [[BLUE, 2], [WHITE, 1], [RED, 1], [WHITE, 1], [BLUE, 2]]],
  ['US', ['police', 'fire', 'ems'], 1900, 9999, () => 'Meritorious Service Medal (department)', [[BLUE, 2], [GOLDEN, 1], [BLUE, 2]]],
];
/** Gallantry, rare and for any rank: [country, services, from, until, name(y), ribbon]. */
const GALLANTRY = [
  ['GB', ['police'], 1909, 1940, () => 'King\'s Police Medal for Gallantry', [[BLUE, 2], [WHITE, 1], [RED, 1], [WHITE, 1], [BLUE, 2]]],
  ['GB', ['police', 'fire'], 1940, 1954, () => 'King\'s Police and Fire Services Medal for Gallantry', [[BLUE, 2], [RED, 1], [BLUE, 2]]],
  ['GB', ['police', 'fire'], 1954, 1974, (y) => `${crown(y)}'s Police Medal for Gallantry`, [[BLUE, 2], [RED, 1], [BLUE, 2]]],
  ['GB', ['police', 'fire', 'ems'], 1974, 9999, (y) => `${crown(y)}'s Gallantry Medal`, [[BLUE, 2], ['#8a8f99', 1], [RED, 1], ['#8a8f99', 1], [BLUE, 2]]],
  ['AU', ['police', 'fire', 'ems'], 1975, 9999, () => 'Bravery Medal', [[RED, 1], [GOLDEN, 2], [RED, 1]]],
  ['CA', ['police', 'fire', 'ems'], 1972, 9999, () => 'Medal of Bravery', [[RED, 1], [WHITE, 1], [RED, 1]]],
  ['IN', ['police'], 1951, 9999, () => 'President\'s Police Medal for Gallantry', [[BLUE, 2], [WHITE, 1], [RED, 2]]],
  ['FR', ['police', 'fire'], 1900, 9999, () => 'Médaille pour acte de courage et de dévouement', [[RED, 1], [WHITE, 1], [BLUE, 1], [WHITE, 1], [RED, 1]]],
  ['US', ['police', 'fire', 'ems'], 1900, 9999, () => 'Medal of Valor (department)', [[BLUE, 2], [WHITE, 1], [BLUE, 2]]],
];
/** Merit, for any rank doing well (India's Police Medal for Meritorious Service). */
const MERIT = [['IN', ['police'], 1951, 9999, () => 'Police Medal for Meritorious Service', [[BLUE, 2], [WHITE, 1], [BLUE, 2]]]];

const held = (state, id) => (state.honors ?? []).some((h) => h.id === id);
const yearsIn = (state, job) => job.yearsAtEmployer ?? 0;

export const ServiceMedalsModule = {
  id: 'serviceMedals',
  order: 31.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    const service = serviceOfJob(job);
    if (!job || !['police', 'fire', 'ems', 'corrections'].includes(service)) return;
    const cc = state.character.countryId ?? 'US';
    const y = yearNow(state);
    const rng = rngOf(state);
    const give = (kind, name, ribbon, citation, prestige) => {
      const id = `svc.${kind}.${name}`;
      if (held(state, id)) return false;
      addHonor(state, { id, source: 'civil', name, icon: '🎖️', prestige, precedence: kind === 'long' ? 70 : prestige, citation, ribbon });
      ctx.log(`You were awarded the ${name}.`, '🎖️', 'milestone');
      return true;
    };
    // Long service and good conduct: a clean record for the years.
    const clean = (job.performance ?? 60) >= 40 && !(state.legal?.record ?? []).some((r) => !['infraction', 'civil'].includes(r.severity));
    for (const [c, svcs, from, until, years, name, ribbon] of LONG) {
      if (c !== cc || !svcs.includes(service) || y < from || y >= until || !clean) continue;
      if (yearsIn(state, job) >= years(y)) give('long', name(y), ribbon, `For ${years(y)} years of service and good conduct.`, 6);
    }
    // An American department's commendation bar: one award for each commendation on file (police/PoliceLife.js).
    const commends = service === 'police' && cc === 'US' ? state.police?.commendations ?? 0 : 0;
    if (commends > 0) {
      const bar = (state.honors ?? []).find((h) => h.id === 'svc.commendation');
      if (bar) bar.awards = commends;
      // Approximation: each department chooses its own colours.
      else addHonor(state, { id: 'svc.commendation', source: 'civil', name: 'Department Commendation', icon: '📜', prestige: 3, precedence: 50, awards: commends, citation: 'For excellent police duty.', ribbon: [['#2e6b3a', 2], [WHITE, 1], ['#2e6b3a', 2]] });
    }
    // Distinguished service at the top; merit lower down.
    const senior = (job.grade ?? 0) >= 7 || job.track === 'mgmt';
    if (senior && (job.performance ?? 0) >= 70 && rng.chance(0.06)) {
      // Australia's and Canada's own medals replaced the Crown's (Australia's from 1986 and 1988).
      const own = DISTINGUISHED.find(([c, svcs, from, until]) => c === cc && svcs.includes(service) && y >= from && y < until);
      const crownMedal = own ? null : serviceMedal(y, service, cc);
      if (crownMedal && !held(state, crownMedal.id)) {
        addHonor(state, { ...crownMedal, source: 'civil', icon: '🏅', prestige: 14, precedence: 45, citation: 'For distinguished service.' });
        ctx.log(`You were awarded the ${crownMedal.name}.`, '🏅', 'milestone');
      } else if (own) give('dist', own[4](y), own[5], 'For distinguished service.', 14);
    }
    if ((job.performance ?? 0) >= 85 && rng.chance(0.01)) {
      const g = GALLANTRY.find(([c, svcs, from, until]) => c === cc && svcs.includes(service) && y >= from && y < until);
      if (g) give('gallantry', g[4](y), g[5], 'For gallantry.', 16);
    }
    if ((job.performance ?? 0) >= 80 && rng.chance(0.04)) {
      const m = MERIT.find(([c, svcs, from, until]) => c === cc && svcs.includes(service) && y >= from && y < until);
      if (m) give('merit', m[4](y), m[5], 'For meritorious service.', 9);
    }
  },
};

export const _test = { LONG, DISTINGUISHED, GALLANTRY };

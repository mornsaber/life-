/**
 * Life on a posting abroad, as a foreigner there: the host country's seasons and festivals, the
 * rules of being a guest (a status-of-forces agreement for the forces, diplomatic status for an
 * embassy), and the family that came with you or stayed at home. Short notes, never prompts.
 *
 * And what a posting keeps you out of: a jury summons at home waits until you're back (service
 * members and officials abroad are excused). Host-country citizens' duties (its vote, its
 * conscription, its juries) already need its citizenship, which a posting never gives.
 */
import { Random } from '../../core/Random.js';
import { postingOf } from './Posting.js';
import { COUNTRIES, FOREIGN_CITIES } from './Countries.js';
import { yearNow } from './Eras.js';

const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6113) ^ (state.character.age * 1597 + 0x7a51)) >>> 0);

/** Prompts that need you at home, put off while you're posted abroad. */
const AWAY = new Set(['civil.jury']);

/** The host's year, as a guest sees it: [country, from, until, text]. */
const SEASONS = [
  ['JP', 1800, 9999, 'Obon in August: lanterns, bon-odori in the square, and the town emptied for the family graves.'],
  ['JP', 1970, 9999, 'Cherry blossom season: blue tarps under the trees and a hanami party that went on past dark.'],
  ['KR', 1800, 9999, 'Chuseok: the whole country on the road to its hometowns, and rice cakes from a neighbour.'],
  ['DE', 1810, 9999, 'Oktoberfest and the Christmas markets: Glühwein in the cold and a carved ornament to send home.'],
  ['IT', 1800, 9999, 'Ferragosto in August: the city shut, everyone at the sea.'],
  ['GB', 1800, 9999, 'Bonfire Night and a damp November; the pub learned your order.'],
  ['ES', 1800, 9999, 'Semana Santa processions, and dinner at ten.'],
  ['PH', 1800, 9999, 'Christmas from September: parols in every window and simbang gabi at dawn.'],
  ['BH', 1932, 9999, 'Ramadan: the city asleep by day and alive after the iftar cannon.'],
  ['KW', 1946, 9999, 'Ramadan: no eating in public by day, and the malls full at midnight.'],
  ['IQ', 1920, 9999, 'Ramadan, and the Eid after it; your interpreter brought sweets.'],
  ['AF', 1900, 9999, 'Nowruz in March: the first day of spring, and kites over the hills.'],
  ['DJ', 1900, 9999, 'Heat like a furnace from June; khat at the afternoon chew.'],
  ['CN', 1800, 9999, 'Spring Festival: firecrackers all night, and red envelopes for the children.'],
  ['FR', 1880, 9999, 'Le quatorze juillet: the parade, the bal des pompiers and fireworks.'],
  ['AU', 1900, 9999, 'Anzac Day at dawn, and a sausage sizzle after.'],
  ['VN', 1800, 9999, 'Tết: the whole country home for the new year, and peach blossom in the markets.'],
  ['LB', 1943, 9999, 'Beirut in summer: the corniche at night, and the mountains on a Sunday.'],
  ['HT', 1804, 9999, 'Kanaval before Lent: rara bands in the streets.'],
  ['NI', 1800, 9999, 'La Purísima in December: "¿Quién causa tanta alegría?" at every door.'],
];

/** Being a guest there: by kind of posting. */
function guestNote(state, p, y) {
  const cc = p.countryId;
  if (state.military?.service && ['deployment', 'tour', 'exercise'].includes(p.kind)) {
    // Status-of-forces agreements: NATO's (1951), Japan's (1960; the 1952 Administrative Agreement before it), Korea's (1967).
    if (cc === 'JP' && y >= 1952) return y >= 1960 ? 'Off base you lived under the status-of-forces agreement: Japanese law, a curfew after one more incident in town, and a liberty card.' : 'Off base you lived under the Administrative Agreement: an occupier turned guest.';
    if (cc === 'KR' && y >= 1967) return 'Off post, the status-of-forces agreement and a curfew: the ville outside the gate, and a ration card for the PX.';
    if (['DE', 'IT', 'GB', 'ES', 'BE', 'NL', 'TR'].includes(cc) && y >= 1953) return 'The NATO status-of-forces agreement: base housing or a rented flat in town, the PX, and the local police for anything off base.';
    return y >= 1970 ? 'Life inside the wire: the chow hall, the gym, the phone queue home.' : y >= 1917 ? 'Life on the base: mail call, the canteen and the town on a pass.' : 'Barracks, drill and the town on a pass.';
  }
  if (['mission', 'intl', 'secondment'].includes(p.kind)) return y >= 1961 ? 'Diplomatic plates, a residence permit from the foreign ministry, and receptions where everyone knew everyone.' : 'A legation life: calls left on the other legations, and the club on Saturdays.';
  if (p.kind === 'tour') return 'An expatriate\'s life: the foreigners\' quarter, and a local café that kept your newspaper.';
  return null;
}

export const OverseasTourModule = {
  id: 'overseasTour',
  order: 1.55,
  setup(engine) {
    // A jury summons at home doesn't reach you on a posting.
    (engine.promptFilters ??= []).push((state, spec) => !AWAY.has(spec.type) || !postingOf(state));
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    const p = postingOf(state);
    // Just arrived: the posting's own message has said so. At sea, no shore to speak of.
    if (!p?.countryId || p.atSea || p.since === state.character.age) return;
    const rng = rngOf(state);
    if (!rng.chance(0.45)) return;
    const y = yearNow(state);
    const town = FOREIGN_CITIES[p.regionId]?.name?.split(',')[0] ?? COUNTRIES[p.countryId]?.name ?? p.place;
    const seasons = SEASONS.filter(([cc, a, b]) => cc === p.countryId && y >= a && y < b);
    const notes = [...seasons.map((s) => s[3]), guestNote(state, p, y)].filter(Boolean);
    if (p.accompanied && state.people?.list?.some((x) => x.alive && x.relation === 'child' && (x.age ?? 99) < 18)) notes.push(`The children picked up the language faster than you did, and made friends all over ${town}.`);
    else if (!p.accompanied && state.people?.list?.some((x) => x.alive && x.relation === 'spouse')) notes.push('An unaccompanied tour: letters, calls at odd hours, and a calendar on the wall counting down.');
    if (!notes.length) return;
    ctx.log(`${COUNTRIES[p.countryId]?.flag ?? '🌍'} ${town}: ${rng.pick(notes)}`, '📍', 'info');
  },
};

/**
 * The institutions a sick or different person could be sent to, and what was done there in the
 * name of medicine: the lunatic asylum and its treatments (insulin coma, electroshock, the
 * lobotomy, then chlorpromazine and the doors opening), the eugenics laws and the sterilisations,
 * Aktion T4, the TB sanatorium, the leprosy colony, the polio ward and the iron lung.
 *
 * state.institutions = { committed: { since, place, released }, treatments: [], sanatorium, colony, seen: {} }
 * state.health.sterilised: no more children (people/Bonds.js, PeopleEngine.js).
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { activeConditions } from './Conditions.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7307) ^ (state.character.age * 401 + 0xa5 + salt)) >>> 0);
const ensure = (state) => (state.institutions ??= { treatments: [], seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('asylums.'));
const worst = (state, ids) => activeConditions(state).filter((c) => ids.includes(c.id)).sort((a, b) => b.severity - a.severity)[0] ?? null;

/** Eugenic sterilisation laws: [from, to] by country (the US: the states that had them, from Indiana 1907). */
export const STERILISATION = { US: [1907, 1974], DE: [1934, 1945], SE: [1935, 1975], NO: [1934, 1977], DK: [1929, 1967], FI: [1935, 1970], CA: [1928, 1972], CH: [1928, 1985], JP: [1948, 1996], CZ: [1971, 1991], SK: [1971, 1991], PE: [1996, 2000] };
const ASYLUM = { US: 'the State Hospital', GB: 'the County Lunatic Asylum', IE: 'the District Lunatic Asylum', DE: 'the Heil- und Pflegeanstalt', FR: 'the asile d\'aliénés', AU: 'the Hospital for the Insane', CA: 'the Provincial Mental Hospital', NZ: 'the Mental Hospital', RU: 'the psychiatric hospital', IN: 'the Lunatic Asylum', JP: 'the psychiatric hospital' };
const LEPROSY = { US: 'Carville, Louisiana', IN: 'a leprosy asylum', JP: 'Nagashima Aiseien', PH: 'Culion island', NO: 'the leprosy hospital in Bergen', ZA: 'Robben Island', KR: 'Sorokdo', CN: 'a leprosy village', BR: 'a colônia', HI: 'Kalaupapa' };

function committal(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = worst(state, ['depression', 'ptsd']);
  if (!c || c.severity < 80 || s.committed || y >= 1975 || state.character.age < 16 || !rng.chance(0.25)) return false;
  const place = ASYLUM[cc(state)] ?? 'the asylum';
  ctx.prompt({
    type: 'asylums.commit', icon: '🏚️', title: 'The Asylum', text: `The doctor and your family have signed the papers: two signatures are enough to have you committed to ${place}. ${y < 1930 ? 'People who go in there often never come out.' : 'They say the new treatments work wonders.'}`,
    options: [
      { id: 'go', label: '🚪 Go quietly', hint: 'Maybe they can help' },
      { id: 'refuse', label: '✋ Fight the committal', hint: 'A lawyer, a hearing, if you can find one', tone: 'danger' },
    ],
    data: { place },
  });
  return true;
}

function inside(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const m = s.committed;
  const y = yearNow(state);
  if (!m || m.released) return false;
  const c = worst(state, ['depression', 'ptsd']);
  // The treatments of the day, offered (or done).
  const offer = y >= 1936 && y < 1960 && !s.treatments.includes('lobotomy') && rng.chance(0.25) ? 'lobotomy'
    : y >= 1938 && !s.treatments.includes('ect') && rng.chance(0.4) ? 'ect'
      : y >= 1933 && y < 1960 && !s.treatments.includes('insulin') && rng.chance(0.3) ? 'insulin' : null;
  if (offer && !pending(state)) {
    ctx.prompt({
      type: 'asylums.treat', icon: '💉', title: { lobotomy: 'The Lobotomy', ect: 'Electroshock', insulin: 'Insulin Coma' }[offer],
      text: { lobotomy: 'The superintendent has a visiting surgeon this week. A "leucotomy": a small operation, he says, and the agitation will stop.', ect: 'Electroconvulsive therapy: electrodes at the temples, a seizure, a rubber bit between your teeth. A course of twelve.', insulin: 'Insulin to put you into a coma, morning after morning, then glucose to bring you back. The "deep insulin" ward has the best reputation in the hospital.' }[offer],
      options: [{ id: 'yes', label: '✍️ Consent', hint: 'Or they may not ask' }, { id: 'no', label: '✋ Refuse', hint: 'If refusing is allowed' }],
      data: { what: offer },
    });
    return true;
  }
  // Chlorpromazine (1954), and then the doors opening.
  const out = (y >= 1955 && rng.chance(0.35)) || (c && c.severity < 50 && rng.chance(0.4)) || (y >= 1965 && rng.chance(0.5));
  if (out) {
    m.released = y;
    ctx.log(y >= 1955 ? 'The new pills (Largactil, Thorazine) quieted the wards, and then the hospitals started sending people home. You were discharged with a prescription and a bus ticket.' : 'You were discharged, "recovered". The years inside had taken your job and most of your friends.', '🚪', 'warn');
    return true;
  }
  ctx.stat('happiness', -5);
  if (rng.chance(0.3)) ctx.log(rng.pick(['The ward: eighty beds, the smell of carbolic, the night attendant\'s keys.', 'You worked in the asylum laundry. They called it occupational therapy.', 'A visitor came once. Your file says "no improvement".']), '🏚️', 'warn');
  // Aktion T4: the murder of patients in German asylums, 1939–41 (and after, in secret).
  if (cc(state) === 'DE' && y >= 1939 && y <= 1945 && rng.chance(0.35)) { ctx.die('Murdered in Aktion T4'); return true; }
  return true;
}

function sterilisation(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const law = STERILISATION[cc(state)];
  const y = yearNow(state);
  if (!law || y < law[0] || y >= law[1] || state.health?.sterilised || s.seen.sterilised) return false;
  // The asylum's patients first; then, in Czechoslovakia, Roma women; in Peru, Quechua women; in the US, Black and Native women on welfare.
  const targeted = s.committed && !s.committed.released ? 0.3
    : ['CZ', 'SK'].includes(cc(state)) && state.character.nationality === 'roma' && state.character.gender === 'female' ? 0.15
      : cc(state) === 'PE' && state.character.ancestry === 'native' && state.character.gender === 'female' ? 0.1
        : cc(state) === 'US' && y >= 1960 && ['black', 'native', 'indigenous'].includes(state.character.ancestry) && state.character.gender === 'female' && (state.finances?.lastYear?.gross ?? 0) < 15000 ? 0.04 : 0;
  if (!targeted || state.character.age < 15 || state.character.age > 40 || !rng.chance(targeted)) return false;
  s.seen.sterilised = y;
  (state.health ??= {}).sterilised = true;
  ctx.stat('happiness', -15);
  ctx.log(s.committed ? 'Under the sterilisation law, the board ordered you sterilised before release. Nobody asked you.' : 'After the birth the doctor had you sign a paper you couldn\'t read. You found out years later what it was: you had been sterilised.', '🏥', 'bad');
  return true;
}

function sanatorium(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const tb = activeConditions(state).find((c) => c.id === 'tuberculosis');
  if (!tb || y < 1880 || y >= 1955 || s.sanatorium) return false;
  s.sanatorium = { year: y };
  ctx.log(rng.pick(['The sanatorium in the mountains: beds on the open veranda in all weathers, milk and eggs, rest cure, and the weekly weigh-in.', 'Eighteen months at the county sanatorium. Some patients went home; the ones in the end ward did not.']), '🏔️', 'warn');
  ctx.stat('happiness', -6);
  tb.severity = Math.max(0, tb.severity - 10);
  if (state.career?.job && rng.chance(0.5)) ctx.emit('career:resign', { reason: 'Sent to a sanatorium' });
  return true;
}

function leprosy(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const place = LEPROSY[cc(state)];
  // Rare: a few in ten thousand where it was endemic, before dapsone (the 1940s) and multidrug therapy (1982).
  if (!place || s.colony || y >= 1982 || !rng.chance(['IN', 'BR', 'CN', 'PH', 'KR'].includes(cc(state)) ? 0.0015 : 0.0003)) return false;
  s.colony = { year: y, place };
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Isolated with leprosy' });
  ctx.stat('happiness', -25);
  ctx.log(`A pale patch on your arm that you couldn't feel. Hansen's disease. The law sent you to ${place}: a new name, sometimes, so the family wasn't shamed. ${y >= 1945 ? 'The new sulfone drugs stopped it; the law kept you there anyway.' : 'There was no cure.'}`, '🏝️', 'bad');
  return true;
}

/** Polio itself is health/PeriodHealth.js; this is living after it: the iron lung, the calipers, the steps. */
function polio(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const p = activeConditions(state).find((c) => c.id === 'polioParalysis');
  if (!p || s.seen.polio) return false;
  s.seen.polio = y;
  ctx.log(y >= 1928 && y < 1960 && rng.chance(0.3) ? 'Weeks in an iron lung, a tank breathing for you and a mirror to see the ward. You came out with a brace on one leg.' : 'You walked with calipers after the polio. Every building had steps.', '🦽', 'bad');
  if (y < 1990 && rng.chance(0.5)) ctx.log(y < 1970 ? 'The school for "crippled children" was across town. Most employers didn\'t write back.' : 'The disability rights marches came too late for the schools, but not for the buses.', '♿', 'warn');
  return true;
}

export const AsylumsModule = {
  id: 'asylums',
  order: 30.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (inside(ctx, rng)) { sterilisation(ctx, rng); return; }
    if (committal(ctx, rng) || sterilisation(ctx, rng) || sanatorium(ctx, rng) || leprosy(ctx, rng)) return;
    polio(ctx, rng);
  },
  resolvers: {
    commit(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const rng = rngOf(state, 1);
      if (optionId === 'refuse' && rng.chance(0.35)) return ctx.log('The magistrate wasn\'t satisfied with the certificates. You went home, and the family didn\'t speak of it again.', '⚖️', 'good');
      s.committed = { since: yearNow(state), place: data.place };
      if (state.career?.job) ctx.emit('career:resign', { reason: 'Committed to an asylum' });
      return ctx.log(`You were committed to ${data.place}.`, '🏚️', 'bad');
    },
    treat(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const rng = rngOf(state, 2);
      // Before the 1960s "refuse" was often not an option.
      if (optionId === 'no' && (yearNow(state) >= 1960 || rng.chance(0.5))) return ctx.log('You refused, and they wrote "uncooperative" in your file.', '✋', 'warn');
      s.treatments.push(data.what);
      const c = worst(state, ['depression', 'ptsd']);
      if (data.what === 'lobotomy') {
        if (rng.chance(0.05)) return ctx.die('Died after a lobotomy');
        ctx.stat('smarts', -20);
        ctx.stat('happiness', -5);
        if (c) c.severity = Math.max(20, c.severity - 30);
        return ctx.log('After the operation you were quiet. Calm, the doctors wrote. Your sister said you were not there any more.', '🧠', 'bad');
      }
      if (c) c.severity = Math.max(10, c.severity - (data.what === 'ect' ? 25 : 10));
      return ctx.log(data.what === 'ect' ? 'The course of shocks. You lost months of memory, and the darkness lifted for a while.' : 'Weeks of insulin comas. You put on weight and felt nothing much.', '💉', 'warn');
    },
  },
};

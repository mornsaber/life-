/**
 * Death and remembrance, deeper: what happens around a death in the family after the funeral
 * choice (people/LoveAndLoss.js) and the mourning of the day (people/LoveCustoms.js).
 *
 *   At a death   one line, the most telling for the time and place: a funeral in a pandemic (the
 *                influenza 1918–19, Covid 2020–21); a war grave (no repatriation for the British
 *                Empire from 1915, the Imperial War Graves Commission 1917; America's and France's
 *                dead brought home if the family asked); the trade (laying out at home, embalming
 *                in America after the Civil War, the funeral home, Mitford 1963, the FTC Funeral
 *                Rule 1984); the ground (the churchyards closed by the Burial Acts of 1852–53, the
 *                garden cemeteries, leased graves in continental Europe, Singapore's 15-year rule);
 *                the post-mortem likeness of a child; grief groups (Cruse, the Compassionate
 *                Friends); the hospice; a relative's Facebook page memorialised.
 *   Donation     the hospital may ask for a relative's organs (from 1970); you may carry a
 *                donor card (US 1968, Britain 1971, Japan 1997) or be presumed a donor under an
 *                opt-out law (France 1976, Spain 1979, Austria 1982, England 2020…).
 *   Executor     when your last parent dies, proving the will: the church courts in England until
 *                1858, then the Probate Registry; letters testamentary in America; the notaire.
 *   Each year    the anniversaries of your dead, by faith and country: yahrzeit, All Saints'
 *                candles in Poland, chrysanthemums at Toussaint, Undas, Radonitsa, seongmyo at
 *                Chuseok, ohigan, pitru paksha. (Día de Muertos, Qingming and Obon are elsewhere.)
 *   Digital      from 2015 a legacy contact for your accounts; at your death they're memorialised,
 *                or lost.
 *
 * state.remembrance = { seen: {}, dead: [{ name, rel, year }], donor: bool|null, legacy: name|null, executor }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { living } from './People.js';
import { cc, ANGLO, WESTERN, faithGroup } from './LoveCustoms.js';
import { causeKind } from './Obituary.js';
import { vary } from '../../core/Variants.js';

/** Wordings taken in turn (core/Variants.js), so a life does not hear the same one twice running. */
const ALL_SOULS = [
  (v) => `On All Souls' Day the priest read out the names of the parish dead; ${v.name}'s among them.`,
  (v) => `On All Souls' Day you lit a candle for ${v.name} and heard the name read at Mass.`,
  (v) => `All Souls': a Mass for the parish dead, ${v.name} among them, and flowers on the grave after.`,
  (v) => `In November, the month of the dead, you had a Mass said for ${v.name}.`,
  { t: (v) => `On the Day of the Dead you took chrysanthemums to ${v.name}'s grave and lit a lamp.`, in: ['IT', 'ES', 'PT'] },
];
// Approximation: grave visits at Eid, and on Thursdays, are custom in some lands, frowned on in others.
const ZIYARA = [
  (v) => `After the Eid prayers you visited ${v.name}'s grave, read al-Fatiha and scattered rose water.`,
  (v) => `On the morning of Eid you stood at ${v.name}'s grave and read al-Fatiha.`,
  (v) => `After the Eid prayers the family went out to the cemetery to pray for ${v.name}.`,
  (v) => `At Eid you tidied ${v.name}'s grave, watered the plants on it, and prayed.`,
  (v) => `A Thursday visit to ${v.name}'s grave: al-Fatiha, and a few words for the soul.`,
];

const rm = (state) => (state.remembrance ??= { seen: {}, dead: [], donor: null, legacy: null });
const once = (state, id) => { const s = rm(state).seen; if (s[id]) return false; s[id] = true; return true; };
const sideRng = (state, salt) => new Random((((state.world?.seed ?? 1) * 104729 + state.character.age * 389 + salt) >>> 0));
const CLOSE = ['spouse', 'child', 'mother', 'father', 'sibling'];
const REL = { spouse: (p) => (p.gender === 'female' ? 'wife' : 'husband'), child: (p) => (p.gender === 'female' ? 'daughter' : 'son'), mother: () => 'mother', father: () => 'father', sibling: (p) => (p.gender === 'female' ? 'sister' : 'brother') };
const relWord = (p) => REL[p.relation]?.(p) ?? 'relative';
const EMPIRE = ['GB', 'CA', 'AU', 'NZ', 'IN', 'ZA', 'IE'];
const LEASED = ['DE', 'AT', 'CH', 'NL', 'BE', 'FR', 'ES', 'IT', 'PT', 'DK', 'SE', 'NO', 'FI'];

/** Presumed consent: the year the opt-out law came in. Approximation: one date per country (GB is England's; Wales went first in 2015, Scotland 2021). */
// Approximation: Singapore's HOTA (1987) covered only non-Muslims until 2008.
export const OPT_OUT_FROM = { FR: 1976, ES: 1979, AT: 1982, BE: 1986, SG: 1987, PT: 1993, AR: 2005, CL: 2010, CO: 2017, GB: 2020, NL: 2020 };
/** Opt-in donor cards: the US Uniform Anatomical Gift Act (1968), Britain's kidney donor card (1971), Japan's Organ Transplant Law (1997). Approximation: 1980 elsewhere in the West. */
export function donorCardFrom(state) {
  const c = cc(state);
  if (c === 'US') return 1968;
  if (c === 'GB') return 1971;
  if (c === 'JP') return 1997;
  if (WESTERN.includes(c) || ['IL', 'KR', 'TW', 'SG', 'AR', 'BR', 'CL', 'MX'].includes(c)) return 1980;
  return null;
}
export const optOut = (state, y = yearNow(state)) => OPT_OUT_FROM[cc(state)] != null && y >= OPT_OUT_FROM[cc(state)];
/** Where a hospital might ask a family for organs. Approximation: brain-death criteria (Harvard 1968) and transplant units spread through the 1970s. */
const transplantsHere = (state, y) => (WESTERN.includes(cc(state)) && y >= 1970) || (donorCardFrom(state) != null && y >= Math.max(1985, donorCardFrom(state))) || (OPT_OUT_FROM[cc(state)] != null && y >= OPT_OUT_FROM[cc(state)]);

/* ------------------------------------------------------------------ at a death */

/** The one line for this death, or null. Pure enough to test: picks by priority, marks it seen. */
export function deathLine(state, person, cause, y = yearNow(state)) {
  const c = cc(state);
  const f = faithGroup(state);
  const n = person.firstName;
  const rel = relWord(person);
  const kind = causeKind(cause, y);
  const age = person.diedAge ?? 50;
  // A funeral in a pandemic, whatever the cause.
  if (y >= 1918 && y <= 1919 && (ANGLO.includes(c) || WESTERN.includes(c))) {
    return { icon: '😷', text: `The board of health had banned public funerals while the influenza raged: ${n} was buried with only the family at the graveside, and no wake.` }; // Approximation: city bans varied (most American cities, some British towns).
  }
  if (y >= 2020 && y <= 2021) {
    if (c === 'IT' && y === 2020) return { icon: '😷', text: `Funerals were forbidden under the lockdown. A priest blessed ${n}'s coffin at the cemetery gate; you watched from the car.` };
    if (c === 'GB') return { icon: '😷', text: `Only thirty mourners were allowed at ${n}'s funeral${y === 2020 ? ' (in the first lockdown, only the closest family)' : ''}. The rest of the family watched the livestream, and nobody could hug.` };
    if (c === 'IN' && y === 2021) return { icon: '🔥', text: `The crematoria were full; ${n} was cremated on a pyre built in a car park, one of dozens that evening.` };
    return { icon: '😷', text: `A handful of you at ${n}'s funeral, masked and apart; the rest watched on a laptop. You promised a proper gathering "when this is over".` };
  }
  // A war grave.
  if (kind === 'war') {
    const he = person.gender === 'female' ? 'her' : 'his';
    if (EMPIRE.includes(c) && y >= 1915 && y <= 1981 && !(c === 'IE' && y >= 1922) && !(c === 'IN' && y >= 1948)) {
      return { icon: '🪦', text: `${n} was not brought home: the Empire buried its dead where they fell. ${y >= 1917 ? `The ${y >= 1960 ? 'Commonwealth' : 'Imperial'} War Graves Commission wrote to ask what words you wanted at the foot of the headstone, the same white stone for a private as for a general.` : `${he[0].toUpperCase()}${he.slice(1)} comrades marked the grave with a wooden cross.`}` };
    }
    if (c === 'US' && y >= 1917 && y <= 1953) return { icon: '🇺🇸', text: `The War Department asked whether ${n} should be brought home or lie overseas with ${he} comrades in an American military cemetery. You chose home, and the coffin came back under the flag.` };
    if (c === 'US' && y > 1953) return { icon: '🇺🇸', text: `${n} came home in a flag-draped coffin. At the graveside the flag was folded thirteen times and handed to you.` };
    if (c === 'FR' && y >= 1914 && y <= 1919) return { icon: '🪦', text: `${n} lies under a white cross in a military cemetery near the front. From 1920 the state would bring the dead home at its expense, if families asked.` };
    return null;
  }
  // A child, photographed as if asleep.
  if (person.relation === 'child' && WESTERN.includes(c) && y >= 1845 && y < 1915 && once(state, 'postMortem')) {
    return { icon: '📷', text: `A photographer came to make a likeness of ${n}, laid out in a best dress as if asleep. It is the only picture of ${n} you will ever have.` };
  }
  // The trade.
  if (WESTERN.includes(c) && y < 1880 && once(state, 'layingOut')) return { icon: '🕯️', text: `The women of the family washed and laid out ${n} in the front room; the carpenter measured for the coffin, and the neighbours sat up with the body.` };
  if (c === 'US' && y >= 1865 && y < 1900 && once(state, 'embalming')) return { icon: '⚗️', text: `The undertaker embalmed ${n}, as had become the fashion since the war and President Lincoln's funeral train, so the family from out of state could see the face.` };
  if (c === 'US' && y >= 1920 && y < 1963 && once(state, 'funeralHome')) return { icon: '🏛️', text: `${n} was laid out not at home but at the funeral home on Main Street: the director did everything, and the parlour at home became "the living room".` };
  if (c === 'US' && y >= 1963 && y < 1984 && once(state, 'mitford')) return { icon: '📕', text: `Everyone had read Jessica Mitford's The American Way of Death. You still couldn't make the funeral director say what anything cost until he'd sold you a mahogany casket.` };
  if (c === 'US' && y >= 1984 && once(state, 'funeralRule')) return { icon: '📋', text: `The funeral director handed you an itemized price list, as the FTC's Funeral Rule requires, and you crossed off what you didn't want. Embalming, it turns out, is rarely required by law.` };
  if (c === 'GB' && y >= 1949 && y < 1987 && once(state, 'deathGrant')) return { icon: '💷', text: `The National Insurance death grant came, never raised enough to pay for much more than the flowers.` };
  // Approximation: ~2 million yen was a typical 1990s–2000s funeral bill.
  if (c === 'JP' && y >= 1990 && once(state, 'jpFuneral')) return { icon: '🏮', text: y >= 2010 ? `${n}'s was a kazokusō, a small family funeral, as most are now; the grand funeral with the whole company in black has gone.` : `The funeral company arranged everything, two million yen of it; colleagues came in black and left envelopes of condolence money (kōden).` };
  // The ground.
  if (c === 'GB' && y >= 1853 && y < 1900 && once(state, 'burialActs')) return { icon: '⛪', text: `The old churchyard is closed to burials under the Burial Acts; ${n} was buried in the new cemetery on the edge of town, the chapel split in two, Church and Dissenters.` };
  if (['GB', 'US', 'FR'].includes(c) && y >= 1835 && y < 1900 && ['middle', 'upper'].includes(state.people?.wealth) && once(state, 'gardenCemetery')) {
    const where = { GB: 'Kensal Green', US: 'a rural cemetery after the model of Mount Auburn', FR: 'Père Lachaise' }[c];
    return { icon: '🌳', text: `${n} lies in ${where}: lawns, winding paths and stone angels, where families come to walk on Sundays.` };
  }
  if (LEASED.includes(c) && y >= 1950 && once(state, 'leasedGrave')) return { icon: '🪦', text: `The grave is leased, not bought: twenty or thirty years, and then, unless the family renews it, the stone comes down and the plot is reused.` }; // Approximation: terms vary by country and town.
  if (c === 'SG' && y >= 1998 && once(state, 'sg15')) return { icon: '🪦', text: `In land-short Singapore a grave is only for fifteen years; after that ${n} will be exhumed and cremated, so most families choose cremation now.` };
  // Grief and care.
  if (c === 'GB' && person.relation === 'child' && y >= 1970 && once(state, 'tcf')) return { icon: '🤝', text: `Someone gave you the number of the Compassionate Friends, the parents who have lost a child. You rang it at three in the morning.` };
  if (c === 'US' && person.relation === 'child' && y >= 1978 && once(state, 'tcf')) return { icon: '🤝', text: `A chapter of the Compassionate Friends meets in a church basement on Tuesdays: parents who have lost a child. You went.` };
  if (c === 'GB' && person.relation === 'spouse' && y >= 1960 && once(state, 'cruse')) return { icon: '🤝', text: `A volunteer from Cruse came to sit with you. ${y >= 1970 ? 'She talked about "stages of grief"; you didn\'t feel you were in any of them.' : 'It helped more than you expected.'}` };
  if (kind === 'cancer' && ((c === 'GB' && y >= 1967) || (c === 'US' && y >= 1974)) && age >= 40 && once(state, 'hospice')) return { icon: '🏡', text: `${n} spent the last weeks in a hospice: no more treatment, only care, the pain managed, and you allowed to stay all night.` };
  // A life online.
  if (y >= 2010 && once(state, 'memorialised')) return { icon: '💬', text: `You posted the news on Facebook${y >= 2015 ? ' and asked for the page to be memorialised' : ''}. Two hundred condolences in an hour; people still write on ${n}'s wall.` };
  if (f === 'catholic' && y >= 1870 && once(state, 'memorialCard')) return { icon: '✝️', text: `You had memorial cards printed with ${n}'s photograph and a prayer, and handed them out at the funeral Mass.` };
  return null;
}

function onDied(ctx, person, cause) {
  const { state } = ctx;
  if (!person || !CLOSE.includes(person.relation) || !state.character.alive || state.character.age < 12 || state.royal) return;
  const y = yearNow(state);
  const R = rm(state);
  R.dead.push({ name: person.firstName, rel: relWord(person), year: y });
  if (R.dead.length > 8) R.dead.shift();
  const line = deathLine(state, person, cause, y);
  if (line) ctx.log(line.text, line.icon, 'info');
  // The hospital asks for the organs: a sudden death of someone not old.
  const kind = causeKind(cause, y);
  if (state.character.age >= 18 && ['accident', 'sudden', 'violent'].includes(kind) && (person.diedAge ?? 99) <= 70 && transplantsHere(state, y) && sideRng(state, 0x0d0).chance(0.5)) {
    ctx.prompt({
      type: 'remembrance.organs', icon: '🫀', title: 'The Transplant Coordinator',
      text: `In a quiet room at the hospital a nurse asks whether your ${relWord(person)} ${person.firstName} would have wanted to be an organ donor.${optOut(state, y) ? ' The law presumes consent, but the doctors won\'t go ahead against the family\'s wishes.' : ''}`,
      options: [{ id: 'yes', label: '🫀 Yes, let them give' }, { id: 'no', label: '🙅 No, not this' }],
      data: { name: person.firstName },
    });
  }
  // The executor: the last parent's will.
  if (['mother', 'father'].includes(person.relation) && state.character.age >= 21 && !living(state).some((p) => ['mother', 'father'].includes(p.relation)) && !R.executor) {
    R.executor = y;
    const text = executorText(state, y);
    if (text) { ctx.log(text, '📜', 'info'); ctx.stat('stress', 2); }
  }
}

function executorText(state, y) {
  const c = cc(state);
  if (c === 'GB') return y < 1858 ? 'You were named executor. The will had to be proved in the church courts (the Prerogative Court of Canterbury, for an estate of any size), at a proctor\'s fees.' : 'You were named executor: the grant of probate from the Probate Registry, the notice to creditors in the Gazette, a year of letters before the estate was wound up.';
  if (['US', 'CA', 'AU', 'NZ', 'IE'].includes(c)) return `You were named executor: the will filed at the ${c === 'US' ? 'probate court, letters testamentary' : 'probate office, the grant'}, the creditors notified, the house to clear, and a year before it was settled.`;
  if (['FR', 'BE', 'LU', 'ES', 'IT', 'PT', 'DE', 'AT', 'CH', 'NL'].includes(c)) return 'The notary read the will to the family in his office, drew up the inventory and the deed of succession; the children\'s reserved shares were fixed by law whatever the will said.';
  return null;
}

/* ------------------------------------------------------------------ each year */

/** This year's remembrance of the dead, by faith and country (null if none applies). */
export function anniversaryLine(state, y = yearNow(state)) {
  const c = cc(state);
  const f = faithGroup(state);
  const d = rm(state).dead.filter((x) => y - x.year >= 1 && y - x.year <= 40).at(-1);
  if (!d) return null;
  const who = `your ${d.rel} ${d.name}`;
  if (f === 'jewish' || f === 'orthodoxJewish') return y - d.year === 1 ? { id: 'stone', icon: '🪨', text: `Nearly a year on, the stone setting for ${who}: the headstone unveiled, a few psalms, and a pebble left on top by each of you.` } : { id: 'yahrzeit', icon: '🕯️', text: `On ${d.name}'s yahrzeit you lit the candle that burns for a whole day, and said Kaddish with the minyan.` };
  if (c === 'PL' && f === 'catholic') return { id: 'zaduszki', icon: '🕯️', text: `On All Saints' Day you drove across the country with everyone else to light candles on ${d.name}'s grave; at dusk the cemetery glowed red.` };
  if (c === 'FR') return { id: 'toussaint', icon: '🌼', text: `At Toussaint you took chrysanthemums to ${d.name}'s grave, like every family in France.` };
  if (c === 'PH') return { id: 'undas', icon: '🕯️', text: `For Undas the family camped overnight at ${d.name}'s tomb, with candles, food and a radio.` };
  if (c === 'IE' && f === 'catholic' && y >= 1900) return { id: 'cemeterySunday', icon: '⛪', text: `Cemetery Sunday: the grave weeded and washed, the priest blessing the graves, and ${d.name}'s name read out.` };
  if (f === 'catholic' && c !== 'MX') return { id: 'allSouls', icon: '⛪', text: `On All Souls' Day the priest read out the names of the parish dead; ${d.name}'s among them.`, pool: ALL_SOULS, vars: { name: d.name } };
  if (f === 'orthodox' && ['RU', 'UA', 'BY'].includes(c)) return { id: 'radonitsa', icon: '🥚', text: `At Radonitsa, after Easter, you took painted eggs and vodka to ${d.name}'s grave, and ate there with the dead${y >= 1920 && y < 1990 ? ', as the Soviets never quite stopped people doing' : ''}.` };
  if (f === 'orthodox') return { id: 'psycho', icon: '🌾', text: `On the Saturday of Souls you took koliva to church for ${who}.` };
  if (c === 'KR') return { id: 'seongmyo', icon: '🌾', text: `Before Chuseok you cut the grass on ${d.name}'s grave mound (beolcho), and on the day bowed there with food and rice wine.` };
  if (c === 'JP') return { id: 'higan', icon: '🌸', text: `At the equinox (ohigan) you washed ${d.name}'s grave stone and left flowers and incense.` };
  if (f === 'hindu') return { id: 'shraddha', icon: '🍚', text: `In the fortnight of the ancestors (pitru paksha) you offered rice balls (pinda) to ${d.name}, and fed the crows and a Brahmin.` };
  if (f === 'muslim') return { id: 'ziyara', icon: '🌿', text: `After the Eid prayers you visited ${d.name}'s grave, read al-Fatiha and scattered rose water.`, pool: ZIYARA, vars: { name: d.name } }; // Approximation: grave visits at Eid are custom in some lands, frowned on in others.
  if (y >= 2010) return { id: 'facebook', icon: '💬', text: `Facebook reminded you of ${d.name}'s birthday again. You wrote on the page anyway.` };
  if (ANGLO.includes(c)) return { id: 'flowers', icon: '💐', text: `On the anniversary you put flowers on ${d.name}'s grave${c === 'US' && y < 1971 ? ' on Decoration Day' : ''}.` };
  return null;
}

function yearly(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const age = state.character.age;
  const R = rm(state);
  const rng = sideRng(state, 0x7e1);
  // Anniversaries: at most one line a year, each kind no more than every five years.
  const a = anniversaryLine(state, y);
  if (a && (a.id === 'stone' || y - (R.seen[`a.${a.id}`] ?? -99) >= 5) && rng.chance(0.35)) {
    R.seen[`a.${a.id}`] = y;
    return void ctx.log(a.pool ? vary(state, `anniv.${a.id}`, a.pool, a.vars) : a.text, a.icon, 'info');
  }
  // Organ donation: presumed, or a donor card.
  if (age >= 18 && R.donor == null) {
    if (optOut(state, y)) {
      R.donor = true;
      return void ctx.log(cc(state) === 'GB' ? 'The law has changed: unless you opt out, you are now presumed to be an organ donor (Wales went first, in 2015).' : 'Under the law here, unless you register an objection, you are presumed to be an organ donor.', '🫀', 'info');
    }
    const from = donorCardFrom(state);
    if (from != null && y >= from && rng.chance(0.15)) {
      R.donor = false;
      return void ctx.prompt({
        type: 'remembrance.donor', icon: '🫀', title: 'Organ Donation',
        text: cc(state) === 'US' && y >= 1980 ? 'The form for your driver\'s license has a box: "I wish to be an organ donor."' : y >= 1994 && cc(state) === 'GB' ? 'A leaflet with your new driving licence: join the NHS Organ Donor Register.' : 'At the doctor\'s there is a rack of donor cards: sign one, and carry it in your wallet.',
        options: [{ id: 'yes', label: '🫀 Sign up' }, { id: 'no', label: '🙅 Not for me' }],
      });
    }
  }
  // A digital legacy, once.
  if (y >= 2015 && age >= 50 && R.legacy == null && rng.chance(0.2) && once(state, 'digital')) {
    const heir = living(state).find((p) => ['spouse', 'child'].includes(p.relation));
    if (heir) {
      return void ctx.prompt({
        type: 'remembrance.digital', icon: '💾', title: 'After You, Online',
        text: `Twenty years of photographs, email and passwords. You could name ${heir.firstName} your legacy contact, to look after your accounts when you've gone.`,
        options: [{ id: 'yes', label: `💾 Name ${heir.firstName}` }, { id: 'no', label: '🤷 Never mind' }],
        data: { name: heir.firstName },
      });
    }
  }
}

/* ------------------------------------------------------------------ your own end */

function atEnd(ctx) {
  const { state } = ctx;
  const R = state.remembrance;
  if (!R) return;
  const y = yearNow(state);
  const kind = causeKind(state.character.causeOfDeath ?? '', y);
  if (R.donor && state.character.age <= 75 && ['accident', 'sudden', 'violent'].includes(kind) && transplantsHere(state, y) && !R.donated) {
    R.donated = 2 + sideRng(state, 0xd0e).int(0, 3);
    ctx.log(`You were an organ donor. ${R.donated} strangers live because of you.`, '🫀', 'good');
  }
  if (y >= 2015 && R.legacy) ctx.log(`${R.legacy} memorialised your profile. People still write on your birthday.`, '💬', 'info');
  else if (y >= 2015 && R.legacy === false) ctx.log('Nobody had your passwords. The photographs are locked in your accounts for good.', '🔒', 'info');
}

export const RemembranceModule = {
  id: 'remembrance',
  order: 7.8,
  setup(engine) {
    engine.bus.on('people:died', ({ ctx, person, cause }) => { if (ctx) onDied(ctx, person, cause); });
    engine.bus.on('life:ended', ({ ctx }) => { if (ctx) atEnd(ctx); });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.people || state.character.age < 12 || state.legal?.incarceration || state.royal) return;
    yearly(ctx);
  },
  resolvers: {
    organs(ctx, data, optionId) {
      if (optionId !== 'yes') return void ctx.log(`You couldn't bear it. The nurse nodded and said many families feel the same.`, '🕊️');
      ctx.stat('happiness', 2);
      ctx.log(`${data.name}'s kidneys, liver and heart went to strangers. Months later a letter came through the coordinator, from one of them: "I think of your family every day."`, '🫀', 'good');
    },
    donor(ctx, data, optionId) {
      rm(ctx.state).donor = optionId === 'yes';
      ctx.log(optionId === 'yes' ? 'You signed up as an organ donor, and told your family, which matters more.' : 'You left the box empty.', '🫀');
    },
    digital(ctx, data, optionId) {
      rm(ctx.state).legacy = optionId === 'yes' ? data.name : false;
      if (optionId === 'yes') ctx.log(`${data.name} is your legacy contact now.`, '💾');
    },
  },
};

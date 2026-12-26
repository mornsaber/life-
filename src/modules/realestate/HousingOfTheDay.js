/**
 * Renting and buying in their day (names of homes and slum clearance: HomesOfTheDay.js).
 *
 *   Lodgers      a room in someone's house, board included, was how most single people lived
 *                before the 1960s; and a householder who took one in had a little rent coming in.
 *   Rent control Britain's Rent Acts (rents frozen from 1915, decontrolled 1957, "fair rents" and
 *                protected tenancies 1965–88), New York's rent control (1943), France's 1948 law,
 *                Germany's tenant protection: a controlled rent can't be put up (in real terms it
 *                falls), and the tenant can't easily be put out.
 *   New towns    Britain, 1946–75: families on the council list offered a house in Stevenage,
 *                Harlow, Crawley, Basildon, later Milton Keynes.
 *   Mortgages    in America after the war a conventional loan wanted 20% down; the 5% loan came
 *                with mortgage insurance from the 1980s.
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { RENT_CONTROL } from './HousingEngine.js';
import { REGIONS } from '../life/Regions.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 4409) ^ (state.character.age * 263 + 0x77d)) >>> 0);
const BRIT = ['GB', 'IE'];
const owned = (h) => h.properties.some((p) => p.use === 'primary');

/** Is a private tenancy here protected by rent control this year? */
export function rentControlled(state) {
  const y = yearNow(state);
  if (y >= PRESENT) return false;
  const c = cc(state);
  if (c === 'GB' || c === 'IE') return (y >= 1915 && y < 1957) || (c === 'GB' && y >= 1965 && y < 1989);
  if (c === 'FR') return y >= 1948 && y < 1986;
  // Berlin's Mietendeckel froze rents from February 2020 until the Constitutional Court struck it down in April 2021.
  if (c === 'DE') return (y >= 1917 && y < 1960) || (y === 2020 && state.character.regionId === 'berlin');
  // Wartime federal rent control (Emergency Price Control Act, 1942). Approximation: every city, to 1947.
  if (c === 'US') return (y >= 1942 && y < 1948) || (y >= 1943 && /new york/i.test(REGIONS[state.character.regionId]?.name ?? ''));
  return false;
}
RENT_CONTROL.fn = (state, rental, renewed) => {
  if (!rentControlled(state) || !rental || rental.posted) return renewed;
  // Frozen in money terms: in real terms (the game's money) a controlled rent falls a little each year.
  return Math.min(renewed, Math.round(rental.rent * 0.98));
};

export const NEW_TOWNS = [['Stevenage', 1946], ['Harlow', 1947], ['Crawley', 1947], ['Basildon', 1949], ['Corby', 1950], ['Skelmersdale', 1961], ['Runcorn', 1964], ['Redditch', 1964], ['Milton Keynes', 1967], ['Telford', 1968]];

export const HousingOfTheDayModule = {
  id: 'housingDay',
  order: 31.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    const h = state.housing;
    if (!h || state.character.age < 18) return;
    const y = yearNow(state);
    const rng = sideRng(state);
    const d = (state.housingDay ??= {});
    // Rent control: said once, when it first protects you.
    if (h.rental && !h.rental.posted && rentControlled(state) && !d.controlNoted) {
      d.controlNoted = y;
      ctx.log(cc(state) === 'US' ? (y < 1948 ? 'Wartime rent control: the Office of Price Administration has frozen your rent, and the landlord can\'t put you out to let it dearer.' : 'Your apartment is rent-controlled: the landlord can\'t raise the rent beyond the city\'s allowance.') : BRIT.includes(cc(state)) ? 'Your tenancy is protected by the Rent Acts: the landlord can\'t put the rent up, or easily put you out.' : 'Your lease is protected by the rent laws: the rent is fixed, and you can\'t easily be put out.', '📜', 'info');
    }
    // A lodger's rent.
    if (d.lodger) {
      const owns = h.properties.some((p) => p.use === 'primary');
      if (!owns && !(h.rental && h.rental.tier === 'house')) { d.lodger = null; ctx.log('With no spare room any more, your lodger found other digs.', '🧳', 'info'); }
      else {
        ctx.earn(d.lodger.rent, `Rent from your lodger, ${d.lodger.name}`);
        ctx.stat('stress', 1);
        if (rng.chance(0.15)) { ctx.log(rng.pick([`${d.lodger.name} left owing two weeks' rent and a suitcase.`, `${d.lodger.name} got married and moved out, with a wedding cake for the household.`, `${d.lodger.name} took a job in another town.`]), '🧳', 'info'); d.lodger = null; }
      }
    }
    // Britain's new towns: the council offers a house.
    if (BRIT.includes(cc(state)) && cc(state) === 'GB' && y >= 1946 && y < 1976 && h.rental && ['roommates', 'apartment'].includes(h.rental.tier) && !d.newTownOffered && rng.chance(0.06)) {
      const towns = NEW_TOWNS.filter(([, from]) => y >= from);
      const [town] = rng.pick(towns);
      d.newTownOffered = y;
      ctx.prompt({
        type: 'housingDay.newTown', icon: '🏘️', title: `A House in ${town}`,
        text: `You've reached the top of the council list. The council offers you a new house in ${town} New Town: a garden front and back, an indoor bathroom, factories hiring, and a long way from everyone you know.`,
        options: [{ id: 'go', label: `🏘️ Take the house in ${town}`, hint: 'Cheap rent, clean air, a new start' }, { id: 'stay', label: '🏙️ Stay where you are', hint: 'Your street, your people' }],
        data: { town },
      });
    }
    // Elsewhere: the moments housing changed.
    const r = h.rental;
    // The Soviet communal flat, and the waiting list for one of your own.
    if (['RU', 'UA', 'BY'].includes(cc(state)) && y >= 1925 && y < 1991 && h.rental && !owned(h) && !d.kommunalka && rng.chance(0.25)) {
      d.kommunalka = y;
      ctx.log(y < 1960 ? 'Your family has one room in a kommunalka: six families, one kitchen with six stoves, one bathroom and a rota on the wall.' : 'You are on the waiting list for a flat of your own: ten years, they say, unless your factory builds one.', '🚪', 'info');
    }
    if (['RU', 'UA', 'BY'].includes(cc(state)) && y >= 1957 && y < 1991 && d.kommunalka && y - d.kommunalka >= 3 && h.rental && !d.ownFlat && rng.chance(0.12)) {
      d.ownFlat = y;
      ctx.log('The keys at last: a two-room flat of your own in a new five-storey block, a khrushchyovka at the end of the bus line.', '🔑', 'good');
      ctx.stat('happiness', 5);
    }
    // Japan's danchi: the new concrete estates of the boom years.
    if (cc(state) === 'JP' && y >= 1956 && y < 1975 && h.rental && ['apartment', 'roommates', 'subsidized'].includes(h.rental.tier) && !owned(h) && !d.danchi && rng.chance(0.15)) {
      d.danchi = y;
      ctx.log('You won the lottery for a flat in a danchi: steel doors, a flush toilet, a dining-kitchen with a table instead of a low table on tatami. Everyone wants one.', '🏢', 'good');
      ctx.stat('happiness', 3);
    }
    // Bombay's chawls.
    if (cc(state) === 'IN' && y >= 1900 && y < 1990 && /bombay|mumbai/i.test(String(state.character.regionId ?? '') + (REGIONS[state.character.regionId]?.name ?? '')) && h.rental && ['roommates', 'apartment'].includes(h.rental.tier) && !d.chawl && rng.chance(0.15)) {
      d.chawl = y;
      ctx.log('You live in a chawl: one room off a long open gallery, a tap and a toilet shared along the corridor, and every festival celebrated together.', '🏘️', 'info');
    }
    if (cc(state) === 'FR' && y === 1954 && !owned(h) && !d.abbePierre) {
      d.abbePierre = true;
      ctx.log('The coldest winter in memory: people are freezing in the streets of Paris, and the Abbé Pierre\'s appeal on the radio fills the churches with blankets. Next year the government promises the HLM.', '❄️', 'info');
    }
    if (cc(state) === 'SG' && y >= 1968 && r?.tier === 'subsidized' && !d.hdbOffered && rng.chance(0.25)) {
      d.hdbOffered = true;
      ctx.prompt({
        type: 'housingDay.hdbBuy', icon: '🏢', title: 'Buy Your HDB Flat',
        text: 'Under the Home Ownership for the People scheme you can buy the HDB flat you rent, paying for it from your CPF savings: a 99-year lease, and a stake in the country.',
        options: [{ id: 'buy', label: '🏢 Buy the flat with your CPF', hint: 'Your rent stops; the flat is yours' }, { id: 'rent', label: '🧾 Keep renting' }],
      });
    }
  },
  actions: {
    /** Take in a lodger (or let them go). */
    lodger(ctx) {
      const { state } = ctx;
      const h = state.housing;
      const d = (state.housingDay ??= {});
      if (d.lodger) { const n = d.lodger.name; d.lodger = null; return ctx.log(`You gave ${n} notice; the spare room is yours again.`, '🧳', 'info'); }
      const owns = h.properties.some((p) => p.use === 'primary');
      if (!owns && !(h.rental && h.rental.tier === 'house')) return ctx.toast('You need a house with a spare room', 'warn');
      const rng = sideRng(state);
      const name = rng.pick(['Mr Price', 'Miss Holloway', 'young Kowalski', 'Mrs Abernethy', 'Mr Okafor', 'the student, Patel']);
      d.lodger = { name, rent: Math.round(2400 * ((REGIONS[state.character.regionId]?.col ?? 1))) };
      ctx.log(`You took in a lodger, ${name}: a room, breakfast and the evening meal, and rent on Fridays.`, '🧳', 'good');
    },
  },
  resolvers: {
    hdbBuy(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'buy') return ctx.log('You kept renting from the HDB.', '🧾', 'info');
      const r = state.housing.rental;
      if (r) r.rent = Math.round(r.rent * 0.35);
      state.housingDay.hdbOwner = true;
      ctx.stat('happiness', 4);
      ctx.log('You bought your HDB flat with your CPF savings. The monthly deduction is less than the rent was.', '🏢', 'good');
    },
    newTown(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'go') return ctx.log('You stayed put. Half the street went to the new towns that decade.', '🏙️', 'info');
      const r = state.housing.rental;
      if (r) { r.tier = 'subsidized'; r.rent = Math.round(r.rent * 0.7); r.newTown = data.town; }
      ctx.stat('health', 3);
      ctx.stat('happiness', 2);
      ctx.log(`You moved into a new council house in ${data.town}: a garden, a bathroom with hot water, and mud everywhere while they finished the next street.`, '🏘️', 'good');
    },
  },
};

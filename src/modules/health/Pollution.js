/**
 * Pollution and industrial disaster, lived by the people next door to it and the people sent in.
 * (The Great Smog of 1952, the Chernobyl radio, 3.11 and the firms' own scandals are elsewhere:
 * world/LivingHistory.js, RegionalEpisodes.js, CountryEpisodes.js, world/NamedFirms.js. This is
 * the rest, and the long tail.)
 *
 *   Smog         the killer fogs and smog seasons where they hung: Donora 1948, Los Angeles
 *                (1943–1970s), Tokyo's photochemical smog (1970), Mexico City (late 1980s–90s),
 *                Beijing's "airpocalypse" (2013), Delhi's winters (2016–). Asthma comes of it.
 *   Disasters    Seveso (1976) for Milan and its hinterland; Chernobyl (1986) in Kyiv and Gomel,
 *                the call-up of the liquidators across the Union (1986–89) and the Chernobyl
 *                laws that paid them (1991); the thyroid cancers in those who were children;
 *                the Exxon Valdez (1989) for Alaska's fishermen and the clean-up crews, and
 *                the punitive damages that took until 2009; Tokyo's water and the Fukushima
 *                plant's workers (2011).
 *   The news     Minamata (from 1956) and Japan's "pollution Diet" (1970); Love Canal (1978)
 *                and Superfund (1980); Bhopal (1984) and its settlement (1989).
 *   Exposure     leaded petrol from 1923 until it was banned, country by country; asbestos
 *                towns and the "third wave" of disease in the people who stripped it out of old
 *                buildings, until each country's ban. Mesothelioma itself is
 *                career/WorkingConditions.js, fed by state.conditions.asbestos.
 *
 * state.pollution = { seen: { id: year }, lead, liquidator, valdez, childAt: { id: age } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';

const cc = (state) => state.character.countryId ?? 'US';
const region = (state) => state.character.regionId;
const age = (state) => state.character.age;
const job = (state) => state.career?.job?.professionId ?? null;
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 2654435761) ^ (state.character.age * 7333 + 0x9011 + salt)) >>> 0);
const ensure = (state) => (state.pollution ??= { seen: {} });
const once = (state, id) => { const p = ensure(state); if (p.seen[id] != null) return false; p.seen[id] = yearNow(state); return true; };
const record = (state, id, text, icon) => (state.lived ??= []).push({ id: `pollution.${id}`, year: yearNow(state), text, icon });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('pollution.'));

export const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'EE', 'LV', 'LT'];
const FIRE = ['fire', 'fireCivilian', 'stateFire', 'privateFire', 'airportFire'];

/**
 * The year leaded petrol was gone from the pumps (sale for road vehicles banned or ended).
 * Approximation: where the phase-out ran over years, the year it was complete.
 */
export const LEAD_BAN = {
  JP: 1986, CA: 1990, BR: 1991, KR: 1993, AT: 1993, SE: 1995, US: 1996, NZ: 1996, DE: 1996, DK: 1994, FI: 1994, NO: 1997, MX: 1997, NL: 1998, AR: 1998,
  GB: 2000, FR: 2000, IT: 2002, ES: 2001, IE: 2000, BE: 2000, PT: 2000, GR: 2002, PL: 2001, CZ: 2001, HU: 1999, CH: 2000, CN: 2000, IN: 2000, AU: 2002,
  RU: 2003, UA: 2003, TR: 2006, ZA: 2006, NG: 2006, KE: 2006, EG: 2006, IL: 1999, SG: 1998, TH: 1996, PH: 2000, ID: 2006, CL: 2001, CO: 1991, PE: 2004, VN: 2001, PK: 2001,
};
/** The year a country banned asbestos outright (all types). The US: the EPA ban of 1989 was struck down in 1991; chrysotile was finally banned in 2024. */
export const ASBESTOS_BAN = {
  IS: 1983, NO: 1984, SE: 1986, DK: 1986, CH: 1990, AT: 1990, NL: 1991, IT: 1992, FI: 1992, DE: 1993, FR: 1997, PL: 1997, BE: 1998, GB: 1999, IE: 2000,
  CL: 2001, ES: 2002, AU: 2003, AR: 2003, PT: 2005, GR: 2005, CZ: 2005, HU: 2005, JP: 2006, ZA: 2008, KR: 2009, TR: 2010, IL: 2011, NZ: 2016, BR: 2017, CA: 2018, US: 2024,
};
export const leadBanned = (state) => yearNow(state) >= (LEAD_BAN[cc(state)] ?? 2006);
const URBAN = (state) => !['rural', 'smalltown', 'gunnison', 'elko', 'appalachia', 'amarillo'].includes(region(state));

/** The smogs: where, when, how often it hits you in a bad year, and what it was like. */
const SMOGS = [
  { id: 'donora', where: ['pittsburgh'], years: [1948, 1948], odds: 0.25, icon: '🏭', text: 'Late October: a temperature inversion pins the zinc works\' fumes over the Monongahela valley for five days. In Donora twenty people die; half the town is ill.' },
  { id: 'la', where: ['losangeles'], years: [1943, 1975], odds: 0.12, icon: '🌇', text: 'Smog: brown air over the basin, eyes streaming, the mountains gone for weeks. The schools keep children in at break on alert days.' },
  { id: 'tokyo', where: ['tokyo', 'osaka', 'yokosuka'], years: [1965, 1975], odds: 0.12, icon: '🌫️', text: 'Photochemical smog warnings: in July 1970 schoolgirls collapsed on a sports field in Suginami. Factories are ordered to cut back on warning days.' },
  { id: 'cdmx', where: ['cdmx'], years: [1986, 1999], odds: 0.15, icon: '🌫️', text: 'The most polluted air in the world, the papers say: birds falling from the sky, Hoy No Circula keeping your car off the road one day a week.' },
  { id: 'beijing', where: ['beijing'], years: [2013, 2017], odds: 0.2, icon: '😷', text: 'January\'s "airpocalypse": the air-quality index goes off the top of the scale. Masks, air purifiers, the children kept home.' },
  { id: 'delhi', where: ['delhi'], years: [2016, 2030], odds: 0.18, icon: '😷', text: 'November in Delhi: crop fires, traffic and Diwali smoke. The schools close and the air is worse than smoking two packs a day.' },
];

/** Chernobyl: Kyiv children went away in May 1986; Gomel was among the worst-contaminated places in Europe. */
const CHERNOBYL_NEAR = { kyiv: 0.001, gomel: 0.004, minsk: 0.0008 };

function smog(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const s = SMOGS.find((x) => x.where.includes(region(state)) && y >= x.years[0] && y <= x.years[1]);
  if (!s || !rng.chance(s.odds)) return false;
  if (once(state, `smog.${s.id}`)) { ctx.log(s.text, s.icon, 'warn'); record(state, `smog.${s.id}`, s.text, s.icon); }
  ctx.stat('health', -2);
  // Children and the old take it in the lungs.
  if ((age(state) < 12 || age(state) > 60) && rng.chance(0.15)) ctx.emit('health:addCondition', { ctx, id: 'asthma', severity: 30 });
  return true;
}

function seveso(ctx, rng) {
  const { state } = ctx;
  if (cc(state) !== 'IT' || yearNow(state) !== 1976 || age(state) < 14) return false;
  const near = region(state) === 'milan' ? 0.25 : job(state) === 'chemicalEng' ? 0.15 : 0;
  if (!near || !rng.chance(near) || !once(state, 'seveso')) return false;
  ctx.prompt({ type: 'pollution.seveso', icon: '☁️', title: 'Seveso', text: 'Saturday, 10 July: a safety valve blew at the ICMESA chemical works at Meda, in the Brianza north of Milan. A white cloud drifted over Seveso. Days later the rabbits are dying, children have burns on their skin, and the word is dioxin. The worst-hit zone is being fenced off.', options: [
    { id: 'leave', label: '🚗 Take the family to relatives away from the Brianza', hint: 'A summer away; the house sits empty' },
    { id: 'stay', label: '🏠 Wash everything, keep the windows shut, stay' },
    { id: 'help', label: '🩺 Help at the clinics checking the children', hint: 'Doctors, nurses and volunteers needed' },
  ] });
  return true;
}

function chernobyl(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = ensure(state);
  // The children of 1986 near the reactor: thyroid cancer from the early 1990s.
  if (p.childAt?.chernobyl != null && y >= 1990 && y <= 2010 && !p.seen.thyroid && rng.chance(p.childAt.chernobylRisk ?? 0)) {
    p.seen.thyroid = y;
    ctx.emit('health:injury', { ctx, conditionId: 'cancer', severity: 30 });
    ctx.log('A lump in your neck: thyroid cancer, like so many who were children near Chernobyl in 1986. It is one of the more curable cancers, and the surgeons in Minsk and Kyiv have seen hundreds.', '☢️', 'bad');
    return true;
  }
  if (p.liquidator && y >= 1991 && !p.seen.chernobylLaw && once(state, 'chernobylLaw')) {
    ctx.log(`The Chernobyl law of 1991 gave liquidators like you a certificate: an earlier pension, free travel, priority for a flat ${cc(state) === 'RU' ? 'and the right to keep fighting the social-security office for it' : 'and a smaller sum each year as the money ran short'}.`, '📜', 'info');
    return false;
  }
  if (p.liquidator && y >= 1996 && !p.seen.liqHealth && rng.chance(0.03)) {
    p.seen.liqHealth = y;
    ctx.emit('health:addCondition', { ctx, id: 'heartDisease', severity: 35 });
    ctx.log('Ten years on, the liquidators\' reunions are thinner each spring. Your own heart is giving trouble now.', '☢️', 'bad');
  }
  if (y !== 1986) return false;
  const near = CHERNOBYL_NEAR[region(state)];
  if (near != null && age(state) < 18) p.childAt = { chernobyl: age(state), chernobylRisk: near * (age(state) < 6 ? 2 : 1) };
  if (region(state) === 'kyiv' && age(state) >= 18 && once(state, 'kyiv86')) {
    ctx.prompt({ type: 'pollution.kyiv', icon: '☢️', title: 'May 1986 in Kyiv', text: 'The power station at Chernobyl, a hundred kilometres north, caught fire on 26 April. The newspapers said almost nothing; the May Day parade on the Khreshchatyk went ahead in the sunshine. Now the schools are sending children away to summer camps early, and the queue for train tickets south goes round the station.', options: [
      { id: 'away', label: '🚆 Get the children on a train to the south', hint: 'Relatives in Crimea or Odesa' },
      { id: 'parade', label: '🎈 March in the May Day parade, as asked' },
      { id: 'iodine', label: '💊 Iodine, wet floors, the windows shut', hint: 'What the rumours say to do' },
    ] });
    return true;
  }
  return false;
}

/** The call-up for the clean-up: soldiers and reservists, firemen, miners and nuclear men, 1986–89. */
function liquidator(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = ensure(state);
  if (!SOVIET.includes(cc(state)) || y < 1986 || y > 1989 || p.liquidator || p.seen.liqAsked || state.character.gender === 'female' || age(state) < 18 || age(state) > 50 || state.legal?.incarceration) return false;
  const w = state.military?.service ? 0.3 : FIRE.includes(job(state)) ? 0.25 : ['nuclearEng', 'coalMining'].includes(job(state)) ? 0.2 : y === 1986 && age(state) <= 45 ? 0.015 : 0;
  if (!w || !rng.chance(w)) return false;
  p.seen.liqAsked = y;
  ctx.prompt({ type: 'pollution.liquidator', icon: '☢️', title: 'The Special Assembly', text: job(state) === 'coalMining' ? 'The trust needs miners at Chernobyl: a tunnel under the broken reactor, dug by hand in the heat, to stop it sinking into the water table. Double pay, they say, and the Motherland will remember.' : 'Call-up papers from the military commissariat: "special assembly", six months, destination not stated. Everyone knows what it means. They call the men who go "liquidators".', options: [
    { id: 'go', label: '🫡 Go', hint: 'Radiation, and a certificate for life' },
    { id: 'dodge', label: '🩺 Find a doctor who will write you off sick', hint: 'It costs; if it fails, you go anyway', tone: 'danger' },
  ] });
  return true;
}

function exxonValdez(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = ensure(state);
  // The fishermen's punitive damages: $5 billion in 1994, cut to $507.5 million by the Supreme Court in 2008, paid out in 2009.
  if (p.valdez === 'fisher' && y === 2009 && once(state, 'valdezPaid')) {
    ctx.earn(ctx.today(15000), 'Exxon Valdez punitive damages');
    ctx.log('Twenty years after the spill, the punitive damages came: a jury gave five billion in 1994, the appeals and the Supreme Court whittled it to a tenth. Thousands of the fishermen had died waiting.', '⚖️', 'info');
    return false;
  }
  if (cc(state) !== 'US' || y !== 1989 || age(state) < 16 || !['kodiak', 'anchorage', 'fairbanks'].includes(region(state)) || !once(state, 'valdez')) return false;
  const fisher = job(state) === 'fishing';
  ctx.prompt({ type: 'pollution.valdez', icon: '🛢️', title: 'The Exxon Valdez', text: `Good Friday, 24 March: a tanker ran onto Bligh Reef in Prince William Sound. Eleven million gallons of crude are spreading down the coast, ${region(state) === 'kodiak' ? 'and in May it reaches Kodiak\'s beaches' : 'over the herring grounds and the salmon runs'}. ${fisher ? 'The fishery is closed; your season is gone.' : 'Exxon\'s contractors are hiring anyone who can hold a hose.'}`, data: { fisher }, options: [
    { id: 'cleanup', label: '🧽 Sign on with the clean-up crews', hint: '$16.69 an hour; hot water and oily rocks all summer' },
    ...(fisher ? [{ id: 'boat', label: '🚤 Charter your boat to the clean-up', hint: 'Exxon pays well for boats' }] : []),
    { id: 'away', label: '🙅 Stay out of it' },
  ] });
  return true;
}

function fukushima(ctx, rng) {
  const { state } = ctx;
  if (cc(state) !== 'JP' || yearNow(state) !== 2011 || age(state) < 18) return false;
  if (job(state) === 'nuclearEng' && once(state, 'fukushimaWorker')) {
    ctx.prompt({ type: 'pollution.fukushimaWork', icon: '☢️', title: 'Fukushima Daiichi', text: 'Three reactors have melted down. TEPCO and its contractors need engineers on site: twelve-hour shifts in full protective suits, sleeping on the floor of the J-Village sports centre, the dose meter on your chest.', options: [
      { id: 'go', label: '🦺 Go to the plant', hint: 'A dose limit raised to 250 millisieverts' },
      { id: 'no', label: '🏢 Work the problem from the head office' },
    ] });
    return true;
  }
  if (region(state) === 'tokyo' && once(state, 'tokyoWater')) {
    const kids = (state.people?.list ?? []).some((x) => x.alive && x.relation === 'child' && (x.age ?? 99) < 3);
    ctx.log(`23 March: radioactive iodine in Tokyo's tap water, above the limit for infants. Bottled water vanished from the shops in an hour${kids ? '; you queued at the ward office for the bottles handed out to families with babies' : ''}. Rolling blackouts, the Yamanote line dark, and Geiger counters for sale on every corner.`, '💧', 'warn');
    record(state, 'tokyoWater', 'Tokyo\'s water and the rolling blackouts after the Fukushima meltdowns.', '💧');
    ctx.stat('stress', 5);
  }
  return false;
}

/** The great pollution stories in the news at home, with something to do about them. */
const NEWS = [
  { id: 'minamata', cc: ['JP'], years: [1968, 1973], icon: '🐟', title: 'Minamata Disease', text: 'The government has finally said it: the "strange disease" of Minamata, the cats dancing into the sea, the children born twisted, came from the mercury Chisso poured into the bay. The patients are suing; some are sitting in at the company\'s Tokyo headquarters.', after: 'In 1973 the Kumamoto court found Chisso liable. Thousands of others waited for recognition until the settlements of 1995 and 2009.' },
  { id: 'loveCanal', cc: ['US'], years: [1978, 1980], icon: '🛢️', title: 'Love Canal', text: 'Niagara Falls, New York: a school and a neighbourhood built on 21,000 tons of buried chemical waste. Black sludge in the basements, miscarriages up and down the street. The mothers have taken two EPA men hostage, politely, to get the government to move them out.', after: 'In 1980 Congress passed Superfund to clean up the country\'s toxic dumps. There were hundreds more.' },
  { id: 'bhopal', cc: ['IN'], years: [1984, 1985], icon: '☠️', title: 'Bhopal', text: 'In the night of 2–3 December gas leaked from Union Carbide\'s pesticide plant in Bhopal: methyl isocyanate drifting through the slums while people slept. Thousands dead by morning; the hospitals are full of the blinded and the choking.', after: 'In 1989 the Supreme Court approved a settlement of $470 million: a few hundred dollars for each of the injured. The site was never properly cleaned.' },
];

function news(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const n = NEWS.find((x) => x.cc.includes(cc(state)) && y >= x.years[0] && y <= x.years[1] && ensure(state).seen[`news.${x.id}`] == null);
  if (!n || age(state) < 16 || !rng.chance(0.6)) return false;
  once(state, `news.${n.id}`);
  ctx.prompt({ type: 'pollution.news', icon: n.icon, title: n.title, text: n.text, data: { id: n.id }, options: [
    { id: 'act', label: '✊ Join the campaign for the victims', hint: 'Meetings, petitions, a march' },
    { id: 'give', label: `💝 Give to the relief fund ($${ctx.today(100).toLocaleString()})` },
    { id: 'read', label: '📰 Read about it and move on' },
  ] });
  return true;
}

/** Leaded petrol in the city air, from the 1920s to the ban. */
function lead(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const p = ensure(state);
  if (age(state) <= 6 && y >= 1945 && !leadBanned(state) && URBAN(state) && !p.lead && rng.chance(0.3)) {
    p.lead = y;
    // Approximation: a whole cohort's few IQ points, as the later studies put it, as a small hit.
    ctx.stat('smarts', -2);
  }
  if (p.lead && leadBanned(state) && age(state) >= 14 && once(state, 'leadBan')) ctx.log(`Leaded petrol is gone from the pumps. Children growing up now will have a fraction of the lead in their blood that you had: the studies say it cost your generation a few IQ points${y >= 1990 ? ', and maybe some of the crime wave' : ''}.`, '⛽', 'info');
  return false;
}

/** The asbestos towns, the people who ripped it out, and the ban. */
const ASBESTOS_TOWNS = { rural: [1920, 1990, 'the vermiculite mine near Libby has been dusting the town with tremolite asbestos for decades'], turin: [1907, 1986, 'the Eternit works at Casale Monferrato'], valdor: [1900, 1990, 'the asbestos mines of the Quebec Eastern Townships'] };
const RENOVATORS = ['plumbing', 'trades', 'carpentry', 'construction'];

function asbestos(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const ban = ASBESTOS_BAN[cc(state)];
  const c = (state.conditions ??= { seen: {}, asbestos: 0, dust: 0, injuries: 0 });
  const town = ASBESTOS_TOWNS[region(state)];
  // Approximation: the asbestos town is the nearest region the game has.
  if (town && y >= town[0] && y < town[1] && rng.chance(0.3)) {
    c.asbestos = (c.asbestos ?? 0) + 1;
    if (once(state, 'asbestosTown')) ctx.log(`The dust on the windowsills: ${town[2]}. Nobody here thinks of it as poison yet.`, '🏭', 'warn');
  }
  // The third wave: the people who renovate what was built with it.
  if (RENOVATORS.includes(job(state)) && y >= 1985 && y < (ban ?? 2100) + 15 && rng.chance(0.4)) {
    c.asbestos = (c.asbestos ?? 0) + 1;
    if (once(state, 'thirdWave')) ctx.log('Old lagging, ceiling tiles, the cement sheet on the garage roof: you rip it out with a dust mask, if that. Asbestos is turning up in the lungs of the people who renovate old buildings.', '🧱', 'warn');
  }
  if (ban && y >= ban && age(state) >= 18 && once(state, 'asbestosBan')) ctx.log(cc(state) === 'US' ? 'The EPA has banned chrysotile, the last asbestos still used in America, thirty-five years after its first ban was struck down in court.' : `Asbestos is banned outright here from ${ban}.${(c.asbestos ?? 0) > 3 ? ' Too late for the dust already in your lungs.' : ''}`, '🚫', 'info');
  return false;
}

export const PollutionModule = {
  id: 'pollution',
  order: 30.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    lead(ctx, rng);
    asbestos(ctx, rng);
    if (chernobyl(ctx, rng) || liquidator(ctx, rng) || seveso(ctx, rng) || exxonValdez(ctx, rng) || fukushima(ctx, rng)) return;
    if (news(ctx, rng)) return;
    smog(ctx, rng);
  },
  resolvers: {
    seveso(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 1);
      if (optionId === 'leave') { ctx.spend(ctx.today(1500), 'A summer away from Seveso', { allowDebt: true }); ctx.stat('stress', 4); ctx.log('You spent the summer with relatives in the hills. The fences went up round Zone A; seven hundred people never went back to their houses.', '🚗', 'info'); }
      else if (optionId === 'help') { ctx.stat('happiness', 3); ctx.stat('stress', 5); ctx.log('You helped at the clinics: children with chloracne, pregnant women terrified of what the dioxin would do. The law let them have abortions that summer, and the Church fought it.', '🩺', 'good'); }
      else { ctx.stat('health', -4); if (rng.chance(0.2)) ctx.log('The children came out in chloracne, the black-headed rash of dioxin. It faded over the years.', '☁️', 'bad'); else ctx.log('You scrubbed the house and kept the windows shut. Nobody would tell you whether it was enough.', '☁️', 'warn'); }
      record(state, 'seveso', 'The Seveso dioxin cloud (1976). Europe\'s rules for chemical plants are named after your town.', '☁️');
    },
    kyiv(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'away') { ctx.spend(ctx.today(400), 'Train tickets south', { allowDebt: true }); ctx.log('You got the children onto a train to relatives in the south, and washed the balcony every day until they came back in the autumn.', '🚆', 'info'); }
      else if (optionId === 'parade') { ctx.stat('health', -2); ctx.log('You marched past the tribune with your banner and a child on your shoulders. Years later you learned the radiation in the city that day.', '🎈', 'warn'); }
      else ctx.log('Iodine drops in milk, wet rags on the doorstep, the windows taped. You did what the rumours said.', '💊', 'info');
      record(state, 'kyiv86', 'Kyiv in May 1986, after Chernobyl.', '☢️');
    },
    liquidator(ctx, data, optionId) {
      const { state } = ctx;
      const p = ensure(state);
      const rng = rngOf(state, 2);
      if (optionId === 'dodge') {
        ctx.spend(ctx.today(800), 'A doctor\'s note', { allowDebt: true });
        if (rng.chance(0.4)) return ctx.log('The doctor found a heart murmur nobody had heard before. You stayed home, and didn\'t talk about it.', '🩺', 'warn');
        ctx.log('The commissariat didn\'t believe the note. You went anyway.', '🩺', 'bad');
      }
      p.liquidator = yearNow(state);
      ctx.stat('health', -6);
      ctx.stat('stress', 8);
      ctx.log(rng.pick(['Forty-second shifts on the roof of the reactor building, shovelling graphite into the hole. The dosimeters were collected and never shown to you.', 'Months in the thirty-kilometre zone: washing down villages, burying topsoil, shooting the dogs left behind. Vodka, they said, flushed out the radiation.', 'You poured concrete for the sarcophagus. Your dose card said a round number; everyone\'s did.']), '☢️', 'bad');
      record(state, 'liquidator', 'A liquidator at Chernobyl.', '☢️');
      return undefined;
    },
    valdez(ctx, data, optionId) {
      const { state } = ctx;
      const p = ensure(state);
      if (data.fisher) p.valdez = 'fisher';
      if (optionId === 'cleanup') { ctx.earn(ctx.today(30000), 'Exxon Valdez clean-up wages'); ctx.stat('health', -3); ctx.log('All summer on the beaches with high-pressure hot water hoses, oil in your hair and on your skin. The cough the crews called the "Valdez crud" lasted into the winter.', '🧽', 'warn'); }
      else if (optionId === 'boat') { ctx.earn(ctx.today(60000), 'Boat chartered to the Exxon Valdez clean-up'); ctx.log('Exxon chartered your boat for the summer at rates you had never seen. They called the skippers who got rich "spillionaires"; the herring never came back.', '🚤', 'info'); }
      else ctx.log('You stayed out of it. The otters and the seabirds washed up for months.', '🦦', 'info');
      if (data.fisher) ctx.spend(ctx.today(20000), 'A fishing season lost to the spill', { allowDebt: true });
      record(state, 'valdez', 'The Exxon Valdez spill (1989).', '🛢️');
    },
    fukushimaWork(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'go') { ctx.stat('health', -4); ctx.stat('stress', 10); ctx.stat('happiness', 3); ctx.log('Weeks at the plant: water pumped into the wrecked reactors, the tanks filling with contaminated water faster than you could build them. The papers called you the Fukushima Fifty, though there were hundreds.', '🦺', 'warn'); record(state, 'fukushimaWork', 'Worked at the wrecked Fukushima Daiichi plant (2011).', '☢️'); }
      else ctx.log('You worked eighteen-hour days at head office, on the phone to the plant.', '🏢', 'info');
    },
    news(ctx, data, optionId) {
      const { state } = ctx;
      const n = NEWS.find((x) => x.id === data.id);
      if (optionId === 'act') {
        ctx.stat('happiness', 2);
        const a = state.civic?.activism;
        if (a) a.influence = Math.min(100, (a.influence ?? 0) + 4);
        (state.green ??= {}).aware = true;
        ctx.log(`You joined the campaign: meetings in a church hall, a petition, a march. ${n?.after ?? ''}`, '✊', 'good');
      } else if (optionId === 'give') { if (ctx.spend(ctx.today(100), `Relief fund — ${n?.title ?? 'pollution victims'}`)) ctx.log(`You gave to the fund. ${n?.after ?? ''}`, '💝', 'good'); }
      else ctx.log(n?.after ?? 'You read about it.', '📰', 'info');
    },
  },
};

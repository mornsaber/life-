/**
 * Race relations beyond the United States, after the law changed (Standing.js has the colour bar
 * and the protection acts before it; this module follows the decades after).
 *
 *   Britain    the Commonwealth Immigrants Act (1962), Smethwick (1964), the Race Relations Acts
 *              (1965, 1968, 1976), "Rivers of Blood" (20 April 1968), Lewisham (1977), Southall
 *              (1979), the New Cross fire and the Day of Action (1981), Brixton and Scarman (1981),
 *              the "sus" law's repeal (1981), Broadwater Farm (1985), Stephen Lawrence (1993) and
 *              Macpherson's "institutional racism" (1999), the northern riots (2001), Colston (2020).
 *   Australia  the Day of Mourning (1938), the Freedom Ride (1965), the 1967 referendum, the
 *              pastoral award's equal wages (1968), the Tent Embassy (1972), the Racial
 *              Discrimination Act (1975), the Northern Territory land rights act (1976), the
 *              deaths-in-custody royal commission (1987–91), Bringing Them Home (1997), the bridge
 *              walk (2000), Queensland's stolen-wages offer (2002), the Apology (2008), the Voice
 *              referendum (2023). (Wave Hill: RemoteLife.js. Mabo: law/BigCases.js.)
 *   New Zealand  the Land March and the Waitangi Tribunal (1975), Bastion Point (1977–78), kōhanga
 *              reo (1982), the Tribunal's reach back to 1840 (1985), te reo official (1987), the
 *              Waikato-Tainui settlement (1995), the foreshore hīkoi (2004), the Treaty hīkoi (2024).
 *              (The Springbok tour: RegionalEpisodes.)
 *   India and Nepal  caste after 1950: the Atrocities Act (1989), a Dalit President (1997),
 *              Khairlanji (2006), manual scavenging, Bhima Koregaon (2018), Nepal's untouchability
 *              act (2011). (Mandal: CountryEpisodes.)
 *   Japan      the Burakumin: the Emancipation Edict (1871), the Suiheisha (1922), the Dōwa special
 *              measures (1969–2002), the buraku address lists (1975), the 2016 act; the detective's
 *              marriage check.
 *   The Roma   forced settlement (Czechoslovakia, 1958), the World Romani Congress (1971), West
 *              Germany's recognition of the genocide (1982), the Matiční Street wall (1999), D.H. v
 *              Czech Republic (2007), Italy's "nomad emergency" (2008), the Hungarian killings
 *              (2008–09), France's camp clearances (2010).
 *
 * Its own random stream. state.raceRelations = { seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { groupHere, africanDescent, birthCountry, casteOf, nationalityOf } from '../people/Ancestry.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6277) ^ (state.character.age * 683 + 0x5c3 + salt)) >>> 0);
const ensure = (state) => (state.raceRelations ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('raceRelations.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };

/** Black or Asian in Britain (the Commonwealth's children and theirs). */
export function britishMinority(state) {
  const g = groupHere(state);
  if (africanDescent(state) || ['black', 'indian', 'chinese', 'mixed'].includes(g)) return true;
  return g === 'native' && birthCountry(state) !== 'GB' && !['IE', 'US', 'CA', 'AU', 'NZ'].includes(birthCountry(state));
}

function britain(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'GB' || a < 12) return false;
  const me = britishMinority(state);
  if (y === 1968 && (me || rng.chance(0.4)) && once(state, 'riversOfBlood')) {
    ctx.log('20 April, Birmingham: Enoch Powell told a Conservative meeting that he saw "the River Tiber foaming with much blood". Heath sacked him the next day; a thousand London dockers marched for him.', '🗞️', me ? 'bad' : 'info');
    if (me) ctx.stat('stress', 8);
    return true;
  }
  if (y === 1993 && (me || rng.chance(0.3)) && once(state, 'lawrence')) { ctx.log('22 April: Stephen Lawrence, eighteen, was stabbed to death at a bus stop in Eltham by a gang of white youths. Nobody was convicted. His parents would not let it rest.', '🕯️', 'bad'); return true; }
  if (y === 1999 && (me || rng.chance(0.3)) && once(state, 'macpherson')) { ctx.log('February: the Macpherson report into the Lawrence investigation found the Metropolitan Police "institutionally racist".', '📄', me ? 'good' : 'info'); return true; }
  if (!me) return false;
  if (y === 1962 && once(state, 'cia1962')) { ctx.log('The Commonwealth Immigrants Act: from July, your cousins need an employment voucher to come. Everyone you know is sending for family before the door shuts.', '🛂', 'warn'); return true; }
  if (y === 1964 && once(state, 'smethwick')) { ctx.log('Smethwick: the Conservative candidate took the seat from Labour\'s shadow foreign secretary with a campaign about who you\'d have for a neighbour, and a slogan the papers printed in full.', '🗳️', 'bad'); return true; }
  if (y === 1965 && once(state, 'rra1965')) { ctx.log('The Race Relations Act: no more colour bar in pubs, hotels and dance halls. Nothing about jobs, or the landlady\'s card.', '⚖️', 'info'); return true; }
  if (y === 1968 && once(state, 'rra1968')) { ctx.log('The second Race Relations Act reaches housing and employment. The Race Relations Board can investigate; it cannot do much more.', '⚖️', 'good'); return true; }
  if (y === 1976 && once(state, 'rra1976')) { ctx.log('The Race Relations Act 1976: indirect discrimination outlawed, and a Commission for Racial Equality with teeth. You can take an employer to a tribunal.', '⚖️', 'good'); ctx.stat('happiness', 3); return true; }
  if (y === 1977 && once(state, 'lewisham')) { ctx.log('13 August, Lewisham: the National Front marched through New Cross, and thousands turned out to stop them. Riot shields were used on the mainland for the first time.', '✊', 'info'); return true; }
  if (y === 1979 && once(state, 'southall')) { ctx.log('23 April, Southall: police broke up a protest against a National Front election meeting. Blair Peach, a teacher from New Zealand, died from a blow to the head.', '🕯️', 'bad'); ctx.stat('stress', 5); return true; }
  if (y === 1981 && a >= 15 && a <= 40 && once(state, 'brixton') && !pending(state)) {
    ctx.prompt({ type: 'raceRelations.brixton', icon: '🔥', title: '1981', text: 'January: thirteen young Black people died in a house fire at a party in New Cross, and the police and the papers shrugged; in March twenty thousand marched on the Black People\'s Day of Action. Now, in April, Operation Swamp has stopped a thousand people on "sus" in Brixton in five days, and the streets are burning.', options: [
      { id: 'street', label: '🔥 Out on the street', hint: 'Enough' },
      { id: 'home', label: '🏠 Stay indoors', hint: 'And watch it on the news' },
    ], data: {} });
    return true;
  }
  if (y === 1985 && once(state, 'broadwater')) { ctx.log('Autumn: Cherry Groce shot by police in her Brixton home; Cynthia Jarrett dead of a heart attack during a search at Broadwater Farm. Both nights the estates rose.', '🔥', 'bad'); return true; }
  if (y === 2001 && once(state, 'northern2001')) { ctx.log('The summer of Oldham, Burnley and Bradford: young British Asians and the police, after months of the BNP. The report talked of "parallel lives".', '🔥', 'warn'); return true; }
  if (y === 2020 && once(state, 'colston')) { ctx.log('7 June, Bristol: Black Lives Matter marchers pulled down the statue of the slave trader Edward Colston and rolled it into the harbour.', '🗿', 'info'); return true; }
  // The years after the law, before the culture.
  if (y >= 1965 && rng.chance(0.05) && once(state, `gb${Math.floor(y / 6)}`)) {
    ctx.stat('happiness', -3);
    ctx.log(rng.pick(y < 1982
      ? ['Stopped on "sus", suspected of loitering with intent, on your way home from work. Again.', 'The National Front had sprayed its initials on the bus shelter at the end of your road.', 'Skinheads were out on the way home from the mill. You went the long way.']
      : y < 2000
        ? ['The police stopped your car to ask whose it was.', 'At the job centre they suggested you might be "happier" somewhere else.', 'Someone put dog mess through the letterbox, and the council said it was a neighbour dispute.']
        : ['Two CVs, the same but for the name; only one got an interview, the researchers found. You had suspected as much.', 'A stop and search at the station: the third this year.', 'A taxi driver asked where you were "really" from.']), '🚫', 'warn');
    return true;
  }
  return false;
}

function australia(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'AU' || a < 12) return false;
  const first = groupHere(state) === 'indigenous';
  const stolen = Boolean(state.standing?.seen?.removed);
  // Everyone's votes.
  if (y === 1967 && a >= 21 && once(state, 'ref1967') && !pending(state)) {
    ctx.prompt({ type: 'raceRelations.vote', icon: '🗳️', title: '27 May 1967', text: first ? 'The referendum: count Aboriginal people in the census, and let Canberra make laws for them. You can vote now (since 1962). You will be counted after.' : 'The referendum: strike out the words that leave Aboriginal people out of the census and out of Canberra\'s laws. Every party says vote Yes.', options: [
      { id: 'yes', label: '✅ Yes', hint: '90.8% did' }, { id: 'no', label: '❌ No', hint: '9.2% did' },
    ], data: { ref: 1967 } });
    return true;
  }
  if (y === 2023 && a >= 18 && once(state, 'voice') && !pending(state)) {
    ctx.prompt({ type: 'raceRelations.vote', icon: '🗳️', title: '14 October 2023', text: 'The Voice referendum: put an Aboriginal and Torres Strait Islander Voice to Parliament into the Constitution, as the Uluru Statement from the Heart asked.', options: [
      { id: 'yes', label: '✅ Yes', hint: '39.9% did' }, { id: 'no', label: '❌ No', hint: '60.1% did' },
    ], data: { ref: 2023 } });
    return true;
  }
  if (y === 2008 && (first || rng.chance(0.5)) && once(state, 'apology')) {
    ctx.log('13 February: the Prime Minister stood in Parliament and said sorry to the Stolen Generations, "for the pain, suffering and hurt". People wept in Martin Place in front of the big screens.', '🕊️', first ? 'milestone' : 'info');
    if (first) ctx.stat('happiness', stolen ? 12 : 6);
    return true;
  }
  if (y === 2000 && rng.chance(first ? 0.8 : 0.3) && once(state, 'bridge')) { ctx.log('28 May: you walked across the Sydney Harbour Bridge with a quarter of a million others, for reconciliation. A plane wrote "Sorry" in the sky.', '🌉', 'good'); return true; }
  if (!first) return false;
  if (y === 1938 && once(state, 'mourning')) { ctx.log('26 January, the 150th anniversary of the First Fleet: while Sydney celebrated, Aboriginal men and women met at the Australian Hall for a Day of Mourning and Protest.', '🖤', 'info'); return true; }
  if (y === 1965 && once(state, 'freedomRide')) { ctx.log('A bus of Sydney University students, Charles Perkins among them, toured the country towns: the Moree baths that barred Aboriginal children, the Walgett RSL. The papers covered it, and the towns had to answer.', '🚌', 'good'); return true; }
  if (y === 1968 && state.career?.job && once(state, 'pastoral')) {
    ctx.log('December: the pastoral award\'s equal wages came in, two years after the Arbitration Commission decided it. On many stations the boss paid them for a month, then sent the Aboriginal stockmen and their families off the run.', '🐄', 'warn');
    return true;
  }
  if (y === 1972 && once(state, 'tentEmbassy')) { ctx.log('26 January: four young men put a beach umbrella on the lawn of Parliament House and called it the Aboriginal Embassy. It\'s still there.', '⛱️', 'info'); return true; }
  if (y === 1975 && once(state, 'rda')) { ctx.log('The Racial Discrimination Act: the pub, the cinema and the real-estate agent can be taken to court now.', '⚖️', 'good'); return true; }
  if (y === 1976 && once(state, 'landRights')) { ctx.log('The Aboriginal Land Rights (Northern Territory) Act: land claims, and land councils to make them.', '🏞️', 'good'); return true; }
  if (y === 1991 && once(state, 'rciadic')) { ctx.log('The Royal Commission into Aboriginal Deaths in Custody reported: 99 deaths, 339 recommendations. The deaths went on.', '📄', 'warn'); return true; }
  if (y === 1997 && once(state, 'btmh')) { ctx.log(stolen ? 'Bringing Them Home: the Human Rights Commission\'s report on the children taken. You read the testimony and found your own story in it, told by strangers.' : 'Bringing Them Home: the report on the Stolen Generations. Between one in three and one in ten children were taken. Every family you know has someone.', '📕', 'warn'); return true; }
  if (y === 2002 && a >= 45 && once(state, 'stolenWages')) {
    // Approximation: Queensland's 2002 offer was A$2,000 or A$4,000 a person; ~US$3,900 in today's money.
    ctx.earn(ctx.today(3900), 'Queensland stolen-wages offer');
    ctx.log('The Queensland government offered a few thousand dollars for wages it had held "in trust" for a lifetime, if you signed away the right to sue.', '💷', 'warn');
    return true;
  }
  return false;
}

function aotearoa(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'NZ' || groupHere(state) !== 'indigenous' || a < 12) return false;
  if (y === 1975 && a >= 14 && once(state, 'landMarch') && !pending(state)) {
    ctx.prompt({ type: 'raceRelations.landMarch', icon: '🚶', title: 'Te Hīkoi', text: 'Dame Whina Cooper, seventy-nine, is walking from Te Hāpua at the top of the North Island to Parliament: "Not one more acre of Māori land." A month on the road, sleeping on the marae.', options: [
      { id: 'walk', label: '🚶 Walk with them', hint: 'A thousand kilometres' }, { id: 'no', label: '🏠 Cheer them through town', hint: 'And go back to work' },
    ], data: {} });
    return true;
  }
  if (y === 1977 && once(state, 'bastion')) { ctx.log('Ngāti Whātua have occupied Takaparawhau, Bastion Point, to stop the Crown selling it for houses. They will hold it 507 days, until 222 people are arrested in May 1978.', '⛺', 'info'); return true; }
  if (y === 1982 && state.people?.list?.some((p) => p.relation === 'child' && p.alive !== false) && once(state, 'kohanga')) { ctx.log('The first kōhanga reo, a language nest, opened at Wainuiomata: kuia teaching the little ones in te reo. Your grandchildren\'s generation will be the first in decades to grow up in it.', '🪺', 'good'); return true; }
  if (y === 1985 && once(state, 'tribunal1985')) { ctx.log('The Waitangi Tribunal may now hear claims going back to 1840. Your iwi has started on its claim; the elders say it will take a generation.', '📜', 'good'); return true; }
  if (y === 1987 && once(state, 'reo')) { ctx.log('The Māori Language Act: te reo Māori is an official language of New Zealand.', '🗣️', 'good'); ctx.stat('happiness', 4); return true; }
  if (y === 1995 && once(state, 'tainui')) { ctx.log('The Queen signed the Waikato Raupatu Claims Settlement Act herself: an apology for the invasion of 1863, and $170 million in land and money.', '👑', 'info'); return true; }
  if (y === 2004 && once(state, 'foreshore')) { ctx.log('5 May: the hīkoi against the Foreshore and Seabed Bill reached Parliament, tens of thousands strong. The bill passed. The Māori Party was born of it.', '🌊', 'warn'); return true; }
  if (y === 2024 && once(state, 'treatyHikoi')) { ctx.log('19 November: the hīkoi mō te Tiriti against the Treaty Principles Bill filled Parliament grounds, some 42,000 people. The bill was voted down the next year.', '🚶', 'info'); return true; }
  if (y >= 1950 && y < 1975 && rng.chance(0.04) && once(state, `urban${Math.floor(y / 8)}`)) { ctx.log(rng.pick(['The housing department "pepper-potted" your family into a Pākehā street, one Māori household to a block.', 'The landlord on the phone said the flat was free; at the door, that it was taken.', 'At the pub in town, the lounge bar was "full".']), '🏘️', 'warn'); return true; }
  return false;
}

function caste(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const k = casteOf(state);
  if (!['IN', 'NP'].includes(c) || k !== 'dalit' || a < 14 || y < 1950) return false;
  if (c === 'NP' && y === 2011 && once(state, 'np2011')) { ctx.log('Nepal\'s Caste-based Discrimination and Untouchability Act: refusing you water, a temple or a room is now a crime.', '⚖️', 'good'); return true; }
  if (c !== 'IN') return false;
  if (y === 1989 && once(state, 'atrocities')) { ctx.log('The Scheduled Castes and Tribes (Prevention of Atrocities) Act: special courts for crimes against you because of who you are. The police station still has to register the complaint.', '⚖️', 'good'); return true; }
  if (y === 1997 && once(state, 'narayanan')) { ctx.log('K. R. Narayanan, born a Dalit in a thatched hut in Travancore, was sworn in as President of India.', '🇮🇳', 'good'); ctx.stat('happiness', 4); return true; }
  if (y === 2006 && once(state, 'khairlanji')) { ctx.log('September, Khairlanji: a Dalit mother and three of her children were murdered by a mob of their neighbours over a land dispute. The protests spread across Maharashtra.', '🕯️', 'bad'); ctx.stat('stress', 6); return true; }
  if (y === 2018 && once(state, 'koregaon')) { ctx.log('1 January: the bicentenary of the battle of Bhima Koregaon, where Mahar soldiers beat the Peshwa\'s army. Stones were thrown at the Dalit pilgrims; a man died.', '🪨', 'bad'); return true; }
  if (state.people?.wealth === 'low' && !state.career?.job && rng.chance(0.06) && once(state, `scavenge${Math.floor(y / 10)}`)) {
    ctx.stat('health', -5);
    ctx.log(y >= 1993 ? 'The municipality still sends your community down the sewers without masks, though manual scavenging has been banned since 1993.' : 'Your mother cleaned the dry latrines of the upper-caste lane with a broom and a basket, as her mother had.', '🧹', 'bad');
    return true;
  }
  return false;
}

function buraku(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (cc(state) !== 'JP' || nationalityOf(state) !== 'buraku' || a < 12) return false;
  if (y === 1871 && once(state, 'kaihorei')) { ctx.log('The Emancipation Edict: the outcast statuses are abolished, and you are "new commoners". Next year the new family registers marked you as such.', '📜', 'good'); return true; }
  if (y === 1873 && rng.chance(0.4) && once(state, 'mimasaka')) { ctx.stat('stress', 8); ctx.log('In Mimasaka, peasants rioting against conscription and the edict burned buraku homes and killed those who would not "go back" to their old place.', '🔥', 'bad'); return true; }
  if (y === 1922 && a >= 15 && once(state, 'suiheisha') && !pending(state)) {
    ctx.prompt({ type: 'raceRelations.suiheisha', icon: '🔥', title: 'The Levellers', text: '3 March, Okazaki Hall in Kyoto: the National Levellers\' Association, the Suiheisha, is founded by burakumin themselves. "Let there be warmth in human society, let there be light in all human beings."', options: [
      { id: 'join', label: '✊ Join', hint: 'Denounce discrimination, openly' }, { id: 'no', label: '🤫 Keep your head down', hint: 'Pass, if you can' },
    ], data: {} });
    return true;
  }
  if (y === 1969 && once(state, 'dowa')) { ctx.log('The Special Measures Law for Dōwa Projects: roads, sewers, public housing and scholarships for the buraku districts, for the next thirty-three years.', '🏗️', 'good'); return true; }
  if (y === 1975 && once(state, 'chimei')) { ctx.log('It came out that a "Buraku Chimei Sōkan", a list of every buraku district\'s address, had been sold to some of Japan\'s largest companies to screen job applicants. Yours was in it.', '📒', 'bad'); ctx.stat('stress', 6); return true; }
  if (y === 2016 && once(state, 'act2016')) { ctx.log('The Act on the Promotion of the Elimination of Buraku Discrimination: the first law to name it, with no penalties.', '📜', 'info'); return true; }
  if (y >= 1900 && a >= 20 && a <= 40 && rng.chance(0.06) && once(state, `koshinjo${Math.floor(y / 10)}`)) {
    ctx.stat('happiness', -6);
    ctx.log(rng.pick(['Your fiancé\'s parents hired a detective agency to check your family. The engagement ended a week later, without a reason given.', 'The interviewer asked for your honseki, your registered domicile, and the interview ended soon after.']), '🔍', 'bad');
    return true;
  }
  return false;
}

function roma(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (nationalityOf(state) !== 'roma' || a < 12) return false;
  if (['CZ', 'SK'].includes(c) && y === 1958 && once(state, 'settle1958')) { ctx.log('Law 74/1958 "on the permanent settlement of nomadic persons": the police took the wagons\' wheels and the horses, and wrote everyone down. Travelling is now a crime.', '🐴', 'bad'); ctx.stat('happiness', -6); return true; }
  if (y === 1971 && once(state, 'congress')) { ctx.log('8 April, near London: the first World Romani Congress chose a flag, blue and green with a red wheel, and "Gelem, Gelem" for an anthem.', '🎶', 'good'); return true; }
  if (c === 'DE' && y === 1982 && once(state, 'de1982')) { ctx.log('Chancellor Schmidt formally recognised the Nazi genocide of the Sinti and Roma as a crime of race. Your grandparents had waited thirty-seven years to hear it.', '🕯️', 'info'); return true; }
  if (c === 'CZ' && y === 1999 && once(state, 'maticni')) { ctx.log('Ústí nad Labem built a wall down Matiční Street to separate the Roma flats from the neighbours\' houses. After an outcry, it came down six weeks later.', '🧱', 'bad'); return true; }
  if (c === 'CZ' && y === 2007 && once(state, 'dh')) { ctx.log('November: the European Court of Human Rights, in D.H. v Czech Republic, ruled that sending Roma children to "special schools" was discrimination.', '⚖️', 'good'); return true; }
  if (c === 'IT' && y === 2008 && once(state, 'it2008')) { ctx.log('The government declared a "nomad emergency": the camps were raided, and everyone in them fingerprinted, children too.', '🖐️', 'bad'); return true; }
  if (c === 'HU' && y === 2009 && once(state, 'hu2009')) { ctx.stat('stress', 10); ctx.log('February, Tatárszentgyörgy: a father and his five-year-old son shot as they ran from their burning house. A gang of four had been killing Roma across Hungary for a year.', '🕯️', 'bad'); return true; }
  if (c === 'FR' && y === 2010 && once(state, 'fr2010')) { ctx.log('August: the government ordered "illegal camps" cleared, and Roma from Romania and Bulgaria were put on charter flights home with €300 each.', '✈️', 'bad'); return true; }
  if (y >= 1945 && rng.chance(0.06) && once(state, `roma${Math.floor(y / 6)}`)) {
    ctx.stat('happiness', -4);
    ctx.log(rng.pick(['The bouncer looked at your face and said it was a private party.', 'In the shop, a guard followed you up and down the aisles.', 'The school put your children in the "Roma class", at the back of the building.', 'The job was filled, the woman said on the phone, after she heard your surname.']), '🚫', 'warn');
    return true;
  }
  return false;
}

export const RaceRelationsModule = {
  id: 'raceRelations',
  order: 14.9,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    void (britain(ctx, rng) || australia(ctx, rng) || aotearoa(ctx, rng) || caste(ctx, rng) || buraku(ctx, rng) || roma(ctx, rng));
  },
  resolvers: {
    brixton(ctx, data, optionId) {
      if (optionId !== 'street') return ctx.log('You stayed in and watched it on the news. In November Lord Scarman blamed "racial disadvantage", and the sus law was already gone.', '📺', 'info');
      const rng = rngOf(ctx.state, 1);
      if (rng.chance(0.25)) ctx.emit('legal:offense', { offenseId: 'disorderly', context: 'Brixton, April 1981', caught: true, evidence: 0.5 });
      ctx.stat('stress', 8);
      return ctx.log('Three nights. Bricks, petrol, police with dustbin lids for shields. In November Lord Scarman\'s report said what you could have told him.', '🔥', 'warn');
    },
    vote(ctx, data, optionId) {
      const yes = optionId === 'yes';
      if (data.ref === 1967) return ctx.log(yes ? 'You voted Yes, with 90.77 per cent of Australia. Every state agreed.' : 'You voted No. Nine Australians in ten did not.', '🗳️', 'info');
      return ctx.log(yes ? 'You voted Yes. Every state voted No; nationally, 60 per cent.' : 'You voted No, with 60 per cent of the country and every state.', '🗳️', 'info');
    },
    landMarch(ctx, data, optionId) {
      if (optionId !== 'walk') return ctx.log('You stood at the roadside as they came through, and gave them a feed.', '🍲', 'info');
      ctx.stat('fitness', 4); ctx.stat('happiness', 6);
      return ctx.log('Five thousand of you reached Parliament on 13 October. The same month, the Treaty of Waitangi Act set up the Waitangi Tribunal.', '🚶', 'good');
    },
    suiheisha(ctx, data, optionId) {
      if (optionId !== 'join') return ctx.log('You kept your head down, and your address to yourself.', '🤫', 'info');
      ctx.stat('happiness', 4);
      return ctx.log('You joined. You went with the branch to demand an apology from a schoolteacher who had used "eta" in class, and got it.', '✊', 'good');
    },
  },
};

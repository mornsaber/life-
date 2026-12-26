/**
 * Terrorism as ordinary people lived it: the news on the day, the city you lived in, the job you
 * did, and the rules that stayed afterwards. Told from the citizen's side and the victims'; the
 * perpetrators are not named and nothing says how anything was done.
 *
 *   The day     the attacks of record, on their dates, for the country they struck (and 9/11 for
 *               everyone): Wall Street 1920, Munich 1972, Guildford and Birmingham, Dublin and
 *               Monaghan (1974), the German Autumn (1977), Moro (1978), Bologna (1980), Air India
 *               182 (1985), Hipercor and Enniskillen (1987), Lockerbie (1988), the World Trade
 *               Center (1993), AMIA (1994), Oklahoma City and the Tokyo subway (1995), Omagh and
 *               the Nairobi embassy (1998), September 11th (2001), Bali (2002), Madrid (2004),
 *               Beslan (2004), 7/7 (2005), Mumbai (1993, 2006, 2008), Oslo and Utøya (2011), Boston
 *               (2013), Paris (2015), Brussels (2016), Manchester (2017), Christchurch (2019), and
 *               more. One plain line each, in the life log and on the Era timeline (state.lived).
 *   Nearby      a small chance, for someone who lived in the city that day, of being close: the
 *               shock goes to the health system's trauma, and an injury (concussion, a broken
 *               bone, the ringing that does not stop) is treated and billed like any other.
 *               Afterwards, one prompt: talk to someone, or keep it to yourself.
 *   The job     pilots and cabin crew laid off after 9/11; air traffic controllers bringing every
 *               plane down; reporters, medics and nurses on the major-incident day; the RUC man
 *               checking under his car; British soldiers' tours of Northern Ireland; the Basque
 *               councillor's bodyguard; French soldiers on Opération Sentinelle.
 *   Afterwards  the rules: screening every airline passenger (US, 1973), the station bins taken
 *               away (London 1991, Tokyo 1995), the Patriot Act and the TSA (2001), the liquids
 *               rule (2006), body scanners (2010), shoes back on (US, 2025), Martyn's Law (2025);
 *               and the background hum of the years: the Belfast security gates, Irish travellers
 *               stopped at Holyhead, the café guard in Jerusalem, Colombo's checkpoints.
 *
 * (Already told elsewhere, and not repeated here: the Troubles' street scenes, internment, Bloody
 * Sunday and the Agreement vote in ColonialSociety.js and Referendums.js; the Years of Lead
 * prompt and Kobe in CountryEpisodes.js; the NYPD/FDNY, Tokyo and Mumbai responders' days in
 * CityScandals.js; the Guildford Four's release in LawOfTheDay.js; the Lockerbie trial in
 * FamousTrials.js.)
 *
 * Its own random stream. state.terrorYears = { seen: {}, near: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { birthCountry } from '../people/Ancestry.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7417) ^ (state.character.age * 1033 + 0x7e5 + salt)) >>> 0);
const ensure = (state) => (state.terrorYears ??= { seen: {}, near: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('terrorYears.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const record = (state, id, text, icon) => (state.lived ??= []).push({ id: `terror.${id}`, year: yearNow(state), text, icon });
const job = (state) => state.career?.job?.professionId ?? null;
const region = (state) => state.character.regionId;
/** West Germany before 1990: the RAF's targets and the Federal Republic's laws (Approximation: Berlin counted as West Berlin). */
const EAST = ['DE-SN', 'DE-TH', 'DE-ST', 'DE-MV', 'DE-BB'];
const westGerman = (state) => cc(state) === 'DE' && !EAST.includes(stateIdOf(state));

const AIR = ['aviation', 'flightAttendant', 'charterAviation'];
const PRESS = ['journalism', 'photography'];
const MEDIC = ['ems', 'privateEms', 'nursing', 'medical', 'travelNursing', 'physicianAssistant'];
const POLICE = ['police', 'statePolice', 'federalPolice', 'transitPolice', 'gendarmerie', 'airportPolice'];
const FIRE = ['fire', 'airportFire'];
const EU2006 = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'LU', 'DK', 'SE', 'FI', 'AT', 'GR', 'PL', 'CZ', 'SK', 'HU', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT'];

/**
 * The attacks of record. y: year; cc: countries told the news ('*' = the world);
 * text: the national line; cities: { regionId: chance of being nearby }; near: what that was like;
 * hurt: chance an injury came with it; jobs: [[profession ids, line, stress]];
 * covered: regions whose police/fire/EMS already have the day in CityScandals.js.
 */
const E = (id, y, ccs, icon, text, more = {}) => ({ id, y, cc: ccs, icon, text, ...more });
export const ATTACKS = [
  E('wallStreet', 1920, ['US'], '💥', '16 September: a horse-drawn wagon exploded on Wall Street at noon, outside the House of Morgan. Thirty-eight people killed, mostly clerks and messengers at lunch. No one was ever charged; the Stock Exchange opened the next morning.',
    { cities: { nyc: 0.01 }, near: 'You were downtown at noon when the blast came along Wall Street. The pockmarks are still in the stone of number 23.' }),
  E('munich', 1972, ['DE', 'IL'], '🕯️', (s) => (cc(s) === 'IL' ? 'September, Munich: eleven of Israel\'s Olympic team, athletes, coaches and a referee, were taken hostage in the village and killed. The Games paused for a memorial and went on.' : 'September: the Olympic village in Munich. Eleven members of the Israeli team were taken hostage and killed, and a West German policeman with them, at Fürstenfeldbruck airfield. The "cheerful Games" stopped for a day of mourning, and then went on.'),
    { where: (s) => cc(s) === 'IL' || westGerman(s), jobs: [[PRESS, 'You were in Munich for the Games and filed from the village fence for two days.', 8]] }),
  E('belfastFriday', 1972, ['GB'], '💥', 'Bloody Friday, 21 July: some twenty bombs in Belfast in seventy-five minutes. Nine people killed at Oxford Street bus station and on the Cavehill Road.',
    { where: (s) => stateIdOf(s) === 'GB-NIR', cities: { belfast: 0.02 }, hurt: 0.3, near: 'You were in town that Friday afternoon. You spent an hour running from one warning to the next, and you saw Oxford Street.' }),
  E('dublinMonaghan', 1974, ['IE'], '🕯️', '17 May, the Friday rush hour: three car bombs in Dublin and one in Monaghan. Thirty-three killed, the worst day of the Troubles. No one has ever been convicted.',
    { cities: { dublin: 0.01 }, hurt: 0.3, near: 'You were on Talbot Street minutes before the first one went off, and turned back when you heard it.' }),
  E('pubBombs', 1974, ['GB'], '🍺', (s) => (region(s) === 'birmingham' ? 'Thursday 21 November: bombs in the Mulberry Bush and the Tavern in the Town, two city-centre pubs. Twenty-one people killed, most of them young. Irish families in Birmingham were spat at in the street; the Prevention of Terrorism Act was passed eight days later.' : 'October in Guildford, November in Birmingham: IRA bombs in pubs full of young people. Twenty-six killed between them. Parliament passed the Prevention of Terrorism Act within days; the wrong people were convicted for both, and freed only in 1989 and 1991.'),
    { cities: { birmingham: 0.02 }, hurt: 0.3, near: 'You had been in the Tavern in the Town that night and left before eight. Friends who stayed were badly hurt.' }),
  E('germanAutumn', 1977, ['DE'], '📋', 'The German Autumn: the Attorney General shot in April, a banker in July, and in September the employers\' president Hanns Martin Schleyer kidnapped in Cologne, his driver and three police guards killed. In October a hijacked Lufthansa jet was stormed by GSG 9 at Mogadishu; Schleyer was found dead in a car in Mulhouse. The wanted posters hung in every post office.',
    { where: westGerman, jobs: [[POLICE, 'Roadblocks on every Autobahn exit for weeks, and the wanted poster taped to the dashboard. You stopped a thousand cars that autumn.', 10], [PRESS, 'The government asked the newsrooms for a news blackout during the kidnapping, and the editors agreed. You sat on what you knew.', 6]] }),
  E('moro', 1978, ['IT'], '🕯️', '16 March, Via Fani in Rome: the Red Brigades kidnapped Aldo Moro, the Christian Democrat leader, and killed his five bodyguards. For fifty-five days the country waited. On 9 May his body was found in a red Renault 4 in Via Caetani, halfway between the two party headquarters.',
    { jobs: [[POLICE, 'Fifty-five days of searches, raids and roadblocks. Five of your colleagues had died in Via Fani.', 12]] }),
  E('bologna', 1980, ['IT'], '🕰️', '2 August, 10:25: a bomb in the second-class waiting room of Bologna station on the first Saturday of the holidays. Eighty-five killed, two hundred wounded. The station clock was left stopped at 10:25. Neo-fascists of the NAR were convicted years later.',
    { cities: { parma: 0.005, modena: 0.005 }, hurt: 0.4, near: 'You were changing trains at Bologna that morning, on the platform when the waiting room came down. The bus drivers turned the number 37 into an ambulance.' }),
  E('oktoberfest', 1980, ['DE'], '🍺', '26 September: a bomb at the main entrance of the Oktoberfest. Twelve visitors and the bomber killed, more than two hundred wounded. It was called the work of a lone man for forty years; in 2020 the prosecutors called it a far-right attack.',
    { where: westGerman, cities: { munich: 0.01 }, hurt: 0.35, near: 'You were walking out of the Wiesn at twenty past ten when the bomb went off at the gate.' }),
  E('brighton', 1984, ['GB'], '🏨', '12 October: an IRA bomb in the Grand Hotel, Brighton, during the Conservative conference. Five killed. Mrs Thatcher was in her suite and gave her speech the next morning.',
    { jobs: [[PRESS, 'You were at the conference, and spent the night on the seafront phoning copy from a call box.', 6]] }),
  E('airIndia', 1985, ['CA', 'IN'], '✈️', '23 June: Air India Flight 182, Montreal–London–Delhi, broke up off the coast of Ireland. Three hundred and twenty-nine people killed, most of them Canadians. Canada\'s worst mass murder, and for years it was treated as somebody else\'s tragedy.'),
  E('hipercor', 1987, ['ES'], '🛒', '19 June: an ETA car bomb in the car park of the Hipercor supermarket in Barcelona, on a Friday afternoon. Twenty-one shoppers killed, children among them.',
    { cities: { barcelona: 0.01 }, hurt: 0.4, near: 'You were doing the Friday shop at Hipercor when the smoke came up from the car park below.' }),
  E('enniskillen', 1987, ['GB', 'IE'], '🌺', 'Remembrance Sunday, Enniskillen: a bomb at the war memorial as people gathered for the two minutes\' silence. Eleven killed. A father who lost his daughter said he bore the bombers no ill will, and the island listened.',
    { where: (s) => cc(s) === 'IE' || stateIdOf(s) === 'GB-NIR', cities: { enniskillen: 0.04 }, hurt: 0.35, near: 'You were at the Cenotaph with the poppy wreaths. The gable wall of the Reading Rooms came down on the crowd.' }),
  E('lockerbie', 1988, ['GB', 'US'], '✈️', (s) => (cc(s) === 'US' ? 'Four days before Christmas, Pan Am 103 from Heathrow to New York was blown up over Lockerbie, Scotland. Two hundred and seventy killed, among them 35 Syracuse University students flying home from a term abroad.' : '21 December: Pan Am 103 came down on Lockerbie in the dark. Two hundred and fifty-nine on the plane and eleven people in Sherwood Crescent. The town\'s women washed and folded the victims\' clothes so that they could go home to their families.'),
    { cities: { dumfries: 0.06 }, near: 'You were one of the volunteers in the town hall at Lockerbie, the long weeks of searching the hills and washing clothes for families you would never meet.', hurt: 0 }),
  E('wtc93', 1993, ['US'], '🏢', '26 February: a truck bomb in the garage under the World Trade Center. Six killed, a thousand hurt, and fifty thousand people walked down the smoke-filled stairs in the dark.',
    { cities: { nyc: 0.02 }, hurt: 0.15, near: 'You walked down sixty floors in the dark with your hand on the shoulder of the man in front.' }),
  E('bombay93', 1993, ['IN'], '💥', '12 March: thirteen bombs across Bombay in two hours: the Stock Exchange, the Air India building, markets and hotels. Two hundred and fifty-seven killed, weeks after the riots.',
    { cities: { mumbai: 0.02 }, hurt: 0.35, near: 'You were near the Stock Exchange at lunchtime when the first one went off.' }),
  E('amia', 1994, ['AR'], '🕯️', '18 July: a car bomb destroyed the AMIA, the Jewish community centre in Buenos Aires. Eighty-five killed. Every Monday since, people stand in the street outside asking for justice; nobody has been convicted.'),
  E('sarin', 1995, ['JP'], '☣️', '20 March, rush hour: Aum Shinrikyo released sarin on five Tokyo subway trains. Thirteen killed and thousands sickened. In May the police raided the cult\'s compound at the foot of Fuji and found its leader in a hidden room.',
    { cities: { tokyo: 0.02 }, hurt: 0, near: 'You were on the Hibiya line that morning. Your eyes stung and the world went dark at the edges; you were one of the thousands taken to St Luke\'s.', covered: ['tokyo'], harm: 'sarin' }),
  E('oklahomaCity', 1995, ['US'], '🕯️', '19 April, 9:02 a.m.: a truck bomb destroyed the Alfred P. Murrah Federal Building in Oklahoma City. One hundred and sixty-eight killed, nineteen of them children in the day-care centre on the second floor. The bomber was an American army veteran.',
    { jobs: [[FIRE, 'The department sent you to Oklahoma City with the urban search-and-rescue team. Sixteen days on the pile.', 15]] }),
  E('docklands', 1996, ['GB'], '🏙️', 'February: the IRA ended its ceasefire with a bomb at South Quay, by Canary Wharf: two newsagents killed. In June the biggest bomb ever set off in Britain wrecked Manchester\'s Arndale Centre on a Saturday morning; the police got eighty thousand people out and no one died.',
    { cities: { manchester: 0.03 }, hurt: 0.25, near: 'You were shopping in Manchester that Saturday when the police moved everyone back. The blast blew in every window in the street behind you.' }),
  E('atlanta96', 1996, ['US'], '🎆', '27 July: a pipe bomb in Centennial Olympic Park during a late-night concert. One woman killed and a cameraman died of a heart attack; more than a hundred hurt. The security guard who found it was named a suspect by the papers and wrongly hounded for months.',
    { cities: { atlanta: 0.02 }, hurt: 0.3, near: 'You were in Centennial Park for the concert when the bang came.' }),
  E('luxor', 1997, ['EG'], '🏛️', '17 November: gunmen at the temple of Hatshepsut at Deir el-Bahari. Sixty-two killed, most of them tourists. The tour buses stopped coming for a year; the hotels on the Corniche let their staff go.',
    { jobs: [[['hospitality', 'cruise'], 'The tourists stopped coming. Your hotel cut its staff by half and you were on short time for a year.', 8]] }),
  E('omagh', 1998, ['GB', 'IE'], '🕯️', '15 August, a Saturday afternoon in Omagh: a car bomb in the main street, four months after the Agreement. Twenty-nine killed, and unborn twins, Protestant and Catholic, Irish, Spanish and British. The worst single atrocity of the Troubles; the peace held.',
    { where: (s) => cc(s) === 'IE' || stateIdOf(s) === 'GB-NIR', cities: { omagh: 0.05 }, hurt: 0.4, near: 'You were in Market Street, moved down the hill by the police after a warning that named the wrong place.' }),
  E('nairobi98', 1998, ['KE'], '🏢', '7 August: a truck bomb at the United States embassy in Nairobi, at the busiest corner of the city. Two hundred and thirteen killed, nearly all of them Kenyans: the secretarial college next door, the passers-by on Haile Selassie Avenue.',
    { cities: { nairobi: 0.02 }, hurt: 0.4, near: 'You were on the bus on Haile Selassie Avenue when the windows came in.' }),
  E('moscow99', 1999, ['RU'], '🏚️', 'September: apartment blocks blown up at night in Moscow, Buynaksk and Volgodonsk. Nearly three hundred killed in their beds. Residents\' committees sat up on watch in the stairwells, and a second war in Chechnya began.',
    { cities: { moscow: 0.01 }, near: 'Your building was evacuated at three in the morning when a neighbour saw sacks in the basement. You stood in the courtyard in your coat till dawn.', hurt: 0 }),
  E('sept11', 2001, ['US'], '🕯️', (s) => (s.character.age < 13 ? 'Tuesday, 11 September: the teachers wheeled in a television and then sent everyone home. Two towers in New York, the Pentagon, a field in Pennsylvania. You remember the grown-ups\' faces.' : 'Tuesday, 11 September: two planes into the World Trade Center, one into the Pentagon, one into a field near Shanksville. 2,977 killed. Every plane in the country was ordered down; for days the sky was empty and the flags came out on every porch.'),
    { cities: { nyc: 0.04, dc: 0.01, stafford: 0.01 }, hurt: 0.12, covered: ['nyc'], harm: 'dust', near: (s) => (region(s) === 'nyc' ? 'You were below Canal Street when the second plane came in, and walked home over the bridge covered in grey dust with thousands of others.' : 'You were near the Pentagon that morning. You saw the smoke over the river and helped carry people to the triage on the lawn.'),
      jobs: [[PRESS, 'You covered it for weeks: the pile, the missing posters on every wall, the funerals.', 14], [MEDIC, 'Your hospital cleared its emergency department and waited for the wounded who mostly never came.', 10]] }),
  E('sept11World', 2001, ['*'], '📺', (s) => {
    const c = cc(s);
    if (c === 'GB') return 'September 11th: you watched the towers fall on the television at teatime. Sixty-seven of the dead were British; on the 14th the country stood for three minutes\' silence, and the band of the Coldstream Guards played the American anthem at Buckingham Palace.';
    if (['FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'IE', 'PL', 'SE', 'DK', 'NO', 'AT', 'PT', 'GR', 'FI', 'CZ', 'HU'].includes(c)) return 'September 11th: the afternoon news stopped for the pictures from New York. On the 14th all of Europe stood for three minutes\' silence. "We are all Americans," said Le Monde.';
    if (c === 'CA') return 'September 11th: the American airspace closed and more than two hundred planes came down in Canada. In Gander, Newfoundland, a town of ten thousand took in nearly seven thousand stranded passengers for days.';
    if (['AU', 'NZ', 'JP', 'KR', 'CN', 'IN', 'SG', 'ID', 'PH'].includes(c)) return 'September 11th: it was night where you were when the pictures came from New York. You watched until the second tower fell, and nobody slept much.';
    return 'September 11th: the pictures from New York were on every television in the world that evening. You remember where you were.';
  }, { where: (s) => cc(s) !== 'US' }),
  E('bali', 2002, ['AU', 'ID', 'NZ', 'GB'], '🌴', (s) => (cc(s) === 'ID' ? '12 October: bombs at Paddy\'s Pub and the Sari Club in Kuta. Two hundred and two killed, Indonesians and foreigners. The tourists left Bali overnight, and the island that lived on them went hungry.' : '12 October: bombs in two crowded nightclubs in Kuta, Bali. Two hundred and two killed, eighty-eight of them Australians: footy teams on their end-of-season trips, young couples, backpackers. Australia\'s September 11th, the papers said.'),
    { cities: { denpasar: 0.02, ubud: 0.005 }, hurt: 0.4, near: 'You were in Kuta that Saturday night, two streets from the Sari Club. You carried the burned to the hospital in the back of a bemo.', jobs: [[['hospitality', 'cruise', 'retail', 'culinary'], 'The tourists stopped coming. The hotel kept you on at half pay, then not at all.', 10]] }),
  E('nordOst', 2002, ['RU'], '🎭', 'October: gunmen took the audience of the musical Nord-Ost hostage in a Moscow theatre. After three days the special forces pumped in a gas and stormed it; about 130 hostages died, most of them from the gas.',
    { cities: { moscow: 0.005 }, hurt: 0, near: 'Your neighbour had tickets for the Wednesday performance. You waited with her family outside the cordon for three nights.' }),
  E('madrid04', 2004, ['ES'], '🚆', '11 March, 7:40 a.m.: ten bombs on four commuter trains into Atocha. One hundred and ninety-three killed, the worst attack in Europe since Lockerbie. The government blamed ETA; it was jihadists inspired by al-Qaeda, and three days later the government lost the election. Eleven million marched in the rain.',
    { cities: { madrid: 0.04 }, hurt: 0.35, near: 'You were on the platform at El Pozo when the train came in torn open. You took off your coat for a girl lying on the tracks.' }),
  E('beslan', 2004, ['RU'], '🎈', '1 September, the first day of school, Beslan in North Ossetia: gunmen took more than eleven hundred children, parents and teachers hostage in the school gym. On the third day it ended in fire and explosions; more than 330 killed, 186 of them children.'),
  E('london05', 2005, ['GB'], '🚇', '7 July, the morning after London won the Olympics: bombs on three Tube trains and a bus in Tavistock Square. Fifty-two killed, more than seven hundred hurt. The next morning London went to work on the Tube anyway.',
    { cities: { london: 0.03 }, hurt: 0.3, near: 'You were in the next carriage on the Piccadilly line out of King\'s Cross. You walked down the tunnel in the dark to Russell Square.', jobs: [[MEDIC, 'Major incident declared. Your hospital ran the plan it had practised for twenty years, and it worked.', 12]] }),
  E('mumbaiTrains', 2006, ['IN'], '🚆', '11 July, the evening rush: seven bombs on first-class compartments of Mumbai\'s Western line trains in eleven minutes. Two hundred and nine killed. The next morning the trains were full again.',
    { cities: { mumbai: 0.03 }, hurt: 0.35, near: 'You were on the 6:20 out of Churchgate, two compartments back from the one that went up at Matunga Road.' }),
  E('mumbai08', 2008, ['IN'], '🕯️', 'November: three days of gunmen in Mumbai: the Chhatrapati Shivaji terminus, the Leopold Cafe, the Taj and the Oberoi, the Jewish centre at Nariman House. One hundred and sixty-six killed. You watched the Taj\'s dome burn on live television.',
    { cities: { mumbai: 0.02 }, hurt: 0.3, covered: ['mumbai'], near: 'You were at CST station that night when the shooting started, and hid in a ticket office until dawn.' }),
  E('norway11', 2011, ['NO'], '🌹', '22 July: a bomb in the government quarter in Oslo, then a gunman on the island of Utøya at the Labour youth summer camp. Seventy-seven killed, most of them teenagers. Norway answered with roses: a sea of them in the streets of Oslo.',
    { cities: { oslo: 0.02 }, hurt: 0.3, near: 'You worked two streets from the government quarter. The windows of your office came in at 3:25.' }),
  E('boston13', 2013, ['US'], '🏃', '15 April, Marathon Monday: two bombs near the finish line on Boylston Street. Three killed, hundreds hurt, seventeen people lost legs. Four days later the city was told to shelter in place while the police searched Watertown.',
    { cities: { boston: 0.04 }, hurt: 0.35, near: 'You were on Boylston Street cheering the runners in. A stranger tied a belt around your leg.', harm: 'blast' }),
  E('westgate', 2013, ['KE'], '🛍️', 'September: gunmen in the Westgate mall in Nairobi on a Saturday, a children\'s cooking competition on the roof. Sixty-seven killed over four days of siege.',
    { cities: { nairobi: 0.01 }, hurt: 0.2, near: 'You were in the Nakumatt at Westgate when the shooting started, and lay behind the shelves for four hours.' }),
  E('chibok', 2014, ['NG'], '🎒', 'April: 276 schoolgirls taken from their dormitory at Chibok in Borno State. "Bring Back Our Girls" went round the world; some came home years later, some never.'),
  E('peshawar', 2014, ['PK'], '🎒', '16 December: gunmen in the Army Public School in Peshawar. One hundred and forty-nine killed, 132 of them children. The country lifted its moratorium on the death penalty that week.',
    { cities: { peshawar: 0.02 }, hurt: 0, near: 'Your nephew\'s class was in the auditorium. You waited at the gate all day, and he came out.' }),
  E('paris15', 2015, ['FR'], '🕯️', 'January: Charlie Hebdo\'s cartoonists shot at their editorial meeting, a policewoman in Montrouge, four shoppers in the Hyper Cacher. "Je suis Charlie": nearly four million marched on the 11th. And then 13 November: the Stade de France, the café terraces of the 10th and 11th, the Bataclan. One hundred and thirty killed. A state of emergency for two years.',
    { cities: { paris: 0.04 }, hurt: 0.3, near: 'You were on a terrace in the 11th that Friday night. You lay on the floor of a stranger\'s flat until two, and texted everyone you knew that you were alive.', jobs: [[MEDIC, 'The "plan blanc" was triggered across every Paris hospital that night. You worked until the next afternoon.', 14]] }),
  E('ankara15', 2015, ['TR'], '🕊️', '10 October: two bombs at a peace rally outside Ankara station. More than a hundred killed, the deadliest attack in the republic\'s history.',
    { cities: { ankara: 0.02 }, hurt: 0.35, near: 'You were at the rally with your union\'s banner when the first bomb went off fifty metres away.' }),
  E('brussels16', 2016, ['BE'], '✈️', '22 March: bombs in the departure hall at Zaventem and on a metro train at Maalbeek, under the EU quarter. Thirty-two killed. Soldiers stayed in the stations for years.',
    { cities: { brussels: 0.03 }, hurt: 0.3, near: 'You were on the train behind at Maalbeek. You walked out along the tunnel with your scarf over your face.' }),
  E('nice16', 2016, ['FR'], '🎆', '14 July, Bastille Day: a truck drove through the crowd on the Promenade des Anglais in Nice after the fireworks. Eighty-six killed.'),
  E('berlin16', 2016, ['DE'], '🎄', '19 December: a lorry drove into the Christmas market at the Breitscheidplatz in Berlin. Twelve killed. The market reopened three days later behind concrete blocks; every Christmas market has them now.',
    { cities: { berlin: 0.01 }, hurt: 0.3, near: 'You were having a Glühwein by the Gedächtniskirche when the lorry came through the stalls.' }),
  E('manchester17', 2017, ['GB'], '🐝', '22 May: a bomb in the foyer of the Manchester Arena as the crowd came out of a pop concert. Twenty-two killed, most of them young, the youngest eight. Then Westminster Bridge in March and London Bridge in June. Manchester took the worker bee as its sign.',
    { cities: { manchester: 0.02, london: 0.005 }, hurt: 0.3, near: (s) => (region(s) === 'manchester' ? 'You were in the Arena foyer to collect your daughter when the bomb went off. She was all right; you held her for an hour.' : 'You were on London Bridge that Saturday night when the van came over the pavement.') }),
  E('barcelona17', 2017, ['ES'], '🌹', '17 August: a van down the middle of Las Ramblas. Thirteen killed there, sixteen in all. "No tinc por": I am not afraid.',
    { cities: { barcelona: 0.02 }, hurt: 0.3, near: 'You were at the Liceu end of the Ramblas and ran into a shop when the screaming started.' }),
  E('pittsburgh18', 2018, ['US'], '🕯️', '27 October, the Sabbath: a gunman at the Tree of Life synagogue in Squirrel Hill. Eleven worshippers killed, the deadliest attack on Jews in American history.',
    { cities: { pittsburgh: 0.01 }, hurt: 0, near: 'You lived three blocks from Tree of Life. You stood in the rain at the vigil on Murray Avenue the next night.' }),
  E('christchurch', 2019, ['NZ'], '🕌', '15 March, Friday prayers: a gunman at the Al Noor mosque and the Linwood Islamic Centre in Christchurch. Fifty-one worshippers killed. The Prime Minister wore a headscarf to meet the families, and within a month Parliament banned military-style semi-automatic weapons, 119 votes to 1.',
    { cities: { christchurch: 0.02 }, hurt: 0, near: 'You were in Hagley Park when the sirens went past, and the schools locked down with your children inside until evening.' }),
  E('easter19', 2019, ['LK'], '⛪', '21 April, Easter Sunday: bombs in three churches and three hotels in Colombo, Negombo and Batticaloa. Two hundred and sixty-nine killed. Ten years after the war, the checkpoints came back.',
    { cities: { colombo: 0.02 }, hurt: 0.3, near: 'You were at Easter breakfast at the hotel when the bomb went off in the restaurant downstairs.' }),
  E('israel23', 2023, ['IL'], '🕯️', 'Saturday 7 October, Simchat Torah: Hamas gunmen crossed from Gaza into the kibbutzim, the towns and a music festival. Some 1,200 killed, the deadliest day for Jews since the Holocaust, and 251 taken hostage. The reserve call-up came that morning.'),
  E('crocus', 2024, ['RU'], '🎸', '22 March: gunmen at the Crocus City Hall concert venue outside Moscow, and the building set alight. About 145 killed.'),
];

/** The rules that came afterwards, and stayed. Logged once for anyone 14 or over. */
const S = (id, y, ccs, icon, text) => ({ id, y, cc: ccs, icon, text });
/** Approximation: the station bins went in stages through the 1990s; Japan's, Europe's and the venues' changes likewise. */
export const SECURITY = [
  S('screen73', 1973, ['US'], '🛂', 'From 5 January every airline passenger in America walks through a metal detector and has their bag searched, after a wave of hijackings to Cuba.'),
  S('pta74', 1974, ['IE'], '⛴️', 'Britain\'s new Prevention of Terrorism Act: Irish people crossing on the ferry can be stopped at Holyhead or Stranraer and held for a week without charge.'),
  S('binsGone', 1991, ['GB'], '🗑️', 'After the IRA bomb in a litter bin at Victoria station in February, the bins have gone from the railway stations. You carry your rubbish to the next street, or home.'),
  S('ringOfSteel', 1993, ['GB'], '🚧', 'After the Bishopsgate bomb, the City of London has a "ring of steel": checkpoints on every road in, cameras reading every number plate.'),
  S('binsTokyo', 1995, ['JP'], '🗑️', 'After the sarin attack the rubbish bins have gone from the subway platforms. You take your can home in your bag.'),
  S('vigipirate', 1995, ['FR'], '🪖', 'Plan Vigipirate after the summer\'s bombs on the RER: soldiers with rifles in the Métro, the bins sealed, your bag searched at the door of the department store.'),
  S('patriot', 2001, ['US'], '🛂', 'October, the Patriot Act; November, the Transportation Security Administration. Federal screeners at every airport, no more walking your family to the gate, and the long line at the checkpoint.'),
  S('dhs', 2003, ['US'], '🎨', 'The Department of Homeland Security opens its doors, and the colour-coded threat level is on the news every night: yellow, orange, now and then red.'),
  S('liquids', 2006, ['US', 'GB', 'CA'], '🧴', (s) => `August: after a plot against transatlantic flights, no liquids through airport security at all. Then the rules: ${cc(s) === 'US' ? 'the 3-1-1, small bottles in one quart-size bag, out of your case at the X-ray. And shoes off, everyone.' : '100 ml bottles in a clear plastic bag, out of your case at the X-ray.'}`),
  S('liquidsEU', 2006, [...EU2006.filter((c) => c !== 'GB'), 'CH', 'NO'], '🧴', 'November: new European rules at every airport. Liquids in bottles of 100 ml or less, in a clear plastic bag, out of your case at the X-ray.'),
  S('liquidsWorld', 2007, ['AU', 'NZ', 'JP', 'KR', 'SG'], '🧴', 'The liquids rule has reached your airports too: 100 ml bottles, a clear plastic bag, and the tray at the X-ray.'),
  S('scanners', 2010, ['US', 'GB'], '🙌', 'After a man tried to blow up a plane over Detroit with explosives in his underwear on Christmas Day, the full-body scanners have arrived at the airport: hands above your head, and a wait.'),
  S('sentinelle', 2015, ['FR'], '🪖', 'Opération Sentinelle: ten thousand soldiers in the streets, outside synagogues, schools and the stations. Bag checks at every shop and cinema door.'),
  S('concrete', 2017, ['DE', 'GB', 'FR', 'ES', 'BE', 'NL', 'SE'], '🧱', 'Concrete blocks and bollards at the Christmas market, the festival gates, the bridges. Nobody remarks on them any more.'),
  S('martyn', 2025, ['GB'], '🏟️', 'Martyn\'s Law, named for one of the Manchester Arena dead: theatres, stadiums and big venues must have a plan for an attack and train their staff in it.'),
  S('shoes', 2025, ['US'], '👟', 'July: after nearly twenty years, the TSA stops making everyone take their shoes off at the checkpoint.'),
];

/** The background of the years: one line now and then, for those living it. */
const BG = (id, from, to, when, odds, lines, icon = '🚧') => ({ id, from, to, when, odds, lines, icon });
export const BACKGROUND = [
  BG('belfastGates', 1972, 1994, (s) => stateIdOf(s) === 'GB-NIR', 0.18, ['The city centre is behind steel gates: a woman searcher pats you down and goes through your bag before you can get to the shops.', 'A bomb scare cleared the shopping centre again on Saturday. You stood in the drizzle with your bags for an hour.', 'An army checkpoint on the way home: the torch in your face, the licence, "Where are you going?". Twenty minutes, and home.', 'The car outside the pub has been there too long. Somebody calls it in; the whole street waits behind the tape for the bomb disposal robot.']),
  BG('irishInBritain', 1974, 1994, (s) => cc(s) === 'GB' && birthCountry(s) === 'IE', 0.12, ['Stopped at Holyhead under the Prevention of Terrorism Act: two hours in a room with your bag emptied on the table, and the ferry gone. "Purpose of your visit?" You live here.', 'After another bomb on the news the talk in the canteen stops when you come in. You keep your accent down.'], '⛴️'),
  BG('londonScares', 1973, 1997, (s) => region(s) === 'london', 0.1, ['A suspect package on the Underground: the station is closed and you walk to the next one.', 'A coded warning to the Samaritans; the police clear Oxford Street. You go home early.', '"Unattended bags will be removed and may be destroyed," says the man on the tannoy, every five minutes.'], '🎒'),
  BG('yearsOfLead', 1970, 1984, (s) => cc(s) === 'IT' && ['rome', 'milan', 'turin'].includes(region(s)), 0.08, ['Another manager kneecapped outside his house this morning. The firm changes everyone\'s parking places.', 'A carabinieri roadblock on the way to work: submachine guns, documents, the boot opened.'], '🚔'),
  BG('basque', 1978, 2010, (s) => stateIdOf(s) === 'ES-PV', 0.1, ['A letter demanding the "revolutionary tax" came to the firm. The owner paid, or said he didn\'t.', 'You look under the car before you get in, like everyone who works for the town hall.', 'Another funeral, and a silent protest in the square: fifteen minutes with a blue ribbon. The other side whistles from the balconies.'], '🎗️'),
  BG('intifada', 2001, 2004, (s) => cc(s) === 'IL', 0.25, ['A guard at the door of every café now, with a metal-detector wand. You tip him.', 'You don\'t take the bus any more; you take a taxi, or walk, or sit at the back near the door.', 'A bus bombing on the radio. You ring everyone you love before you can breathe.'], '🚌'),
  BG('colombo', 1984, 2009, (s) => cc(s) === 'LK' && ['colombo', 'kandy'].includes(region(s)), 0.12, ['Checkpoints every few hundred metres: your identity card, your bag, the bus emptied at the barrier.', 'The office closes early: a bomb in the Fort. You walk home.'], '🪪'),
  BG('pakistan', 2007, 2015, (s) => cc(s) === 'PK' && ['islamabad', 'lahore', 'peshawar', 'karachi', 'rawalpindi'].includes(region(s)), 0.15, ['Blast walls around the hotels, sandbags at the school gate, and a guard checking under every car with a mirror.', 'Another bombing on the news. You send the children to school a different way.'], '🧱'),
];

/** The job, in the years it took. */
const J = (id, from, to, when, odds, text, stress, icon) => ({ id, from, to, when, odds, text, stress, icon });
export const JOB_YEARS = [
  J('ruc', 1970, 2001, (s) => POLICE.includes(job(s)) && stateIdOf(s) === 'GB-NIR', 0.25, (rng) => rng.pick(['Every morning you get down on the drive with a mirror on a stick and look under the car before you start it.', 'You never tell anyone at the bar what you do. Your children are told to say you work for the council.', 'Another officer was shot off duty this year. The Federation collected for the widow.']), 8, '🚓'),
  J('niTour', 1970, 2007, (s) => cc(s) === 'GB' && Boolean(s.military?.service) && s.military.service.component !== 'reserve', 0.22, (rng) => rng.pick(['A tour of Northern Ireland: foot patrols in South Armagh, everyone looking at the hedges, the helicopter for every move.', 'Four months in Belfast on Operation Banner: vehicle checkpoints, the Saracen, and abuse from both sides of the road.', 'A tour in the province. A lad from your company was killed by a bomb in a culvert.']), 10, '🪖'),
  J('basqueEscort', 1990, 2011, (s) => stateIdOf(s) === 'ES-PV' && ['municipalAdmin', 'legislativeStaff', 'journalism', 'judiciary', 'prosecution'].includes(job(s)), 0.3, () => 'You go nowhere without your escolta now: a bodyguard at the café, at the school gate, outside the shop while you buy bread.', 8, '🕶️'),
  J('guardiaCivil', 1975, 2010, (s) => cc(s) === 'ES' && ['gendarmerie', 'police', 'federalPolice'].includes(job(s)) && stateIdOf(s) === 'ES-PV', 0.25, () => 'Posted to the Basque Country: the barracks behind blast walls, your family told not to say where you work.', 10, '🚔'),
  J('sentinelleDuty', 2015, 2022, (s) => cc(s) === 'FR' && Boolean(s.military?.service), 0.4, () => 'Six weeks on Opération Sentinelle: twelve-hour shifts in body armour outside the Gare du Nord, tourists asking for selfies.', 4, '🪖'),
  J('temperer', 2017, 2017, (s) => cc(s) === 'GB' && Boolean(s.military?.service), 0.5, () => 'Operation Temperer, after Manchester: for a few days you stood guard at Downing Street and Buckingham Palace so the armed police could go back to the streets.', 3, '🪖'),
];

/** One injury, through the health system like any other (no deaths here). */
function harm(ctx, rng, ev) {
  if (ev.harm === 'sarin') { ctx.stat('health', -6); return 'Your eyes and chest took weeks to come right.'; }
  if (ev.harm === 'dust' && region(ctx.state) === 'nyc') { ctx.emit('health:addCondition', { id: 'asthma', severity: rng.int(15, 35) }); return 'The cough you came home with never quite went away.'; }
  const what = rng.pick(['concussion', 'brokenBone', 'hearing']);
  if (what === 'hearing') { ctx.emit('health:injury', { conditionId: 'hearingLoss', severity: rng.int(20, 45) }); return 'Your ears rang for a week. One of them still does.'; }
  ctx.emit('health:acute', { id: what });
  return what === 'brokenBone' ? 'You were treated for a broken arm and cuts from the glass.' : 'You were treated for concussion and cuts from the glass.';
}

function nearby(ctx, rng, ev) {
  const { state } = ctx;
  const odds = ev.cities?.[region(state)];
  if (!odds || state.character.age < 6 || !rng.chance(odds)) return false;
  const text = typeof ev.near === 'function' ? ev.near(state) : ev.near;
  ctx.emit('health:trauma', { amount: rng.int(14, 26), source: 'attack' });
  ctx.stat('stress', 12);
  ctx.stat('happiness', -8);
  let extra = '';
  if (rng.chance(ev.hurt ?? 0.2) || ev.harm === 'sarin' || (ev.harm === 'dust' && rng.chance(0.5))) extra = ` ${harm(ctx, rng, ev)}`;
  ctx.log(`${text}${extra}`, '🫂', 'bad');
  record(state, `${ev.id}.near`, text, '🫂');
  ensure(state).near[ev.id] = region(state);
  if (state.character.age >= 16) {
    ctx.prompt({ type: 'terrorYears.after', icon: '🫂', title: 'Afterwards', text: 'The nights are the worst: the noise, the faces. The doctor gave you a leaflet about help for people who were there.', data: { id: ev.id }, options: [
      { id: 'talk', label: '🗣️ Talk to someone', hint: 'A counsellor, a group of others who were there' },
      { id: 'help', label: '🤝 Help the families', hint: 'The memorial fund, the vigils' },
      { id: 'quiet', label: '🤐 Keep it to yourself', hint: 'Get back to normal' },
    ] });
  }
  return true;
}

/** The job on the day: reporters, medics, crews; airline layoffs after 9/11. */
function onTheJob(ctx, rng, ev) {
  const { state } = ctx;
  const pid = job(state);
  if (!pid) return false;
  if (ev.id === 'sept11' && ['US', 'CA'].includes(cc(state))) {
    if (pid === 'airTrafficControl') { ctx.stat('stress', 14); ctx.log('At 9:45 the order came to land everything. You and your crew brought every plane in your sector down in under three hours; the screens were empty by lunchtime and you sat and stared at them.', '📡', 'warn'); return true; }
    if (AIR.includes(pid)) {
      ctx.stat('stress', 10);
      if (rng.chance(0.2)) { ctx.emit('career:resign', { reason: 'Furloughed after September 11' }); ctx.log('The airlines cut a hundred thousand jobs that autumn. Your furlough letter came in October; recall was "subject to demand".', '✈️', 'bad'); return true; }
      ctx.log('Your airline cut its schedule by a fifth and asked for pay cuts. You took the cut and kept the job, and the cockpit door got a lock.', '✈️', 'warn');
      return true;
    }
    if (pid === 'tsa') { ctx.log('The airport screeners are being federalised: a uniform, a background check, and a new badge from the TSA by next November.', '🛂', 'info'); return true; }
  }
  if ((ev.covered ?? []).includes(region(state)) && [...POLICE, ...FIRE, 'ems'].includes(pid)) return false;
  for (const [ids, text, stress] of ev.jobs ?? []) {
    if (!ids.includes(pid)) continue;
    // Reporters are sent; medics and crews only if they were in the city.
    const inCity = PRESS.includes(pid) || !ev.cities || ev.cities[region(state)] || ['munich', 'moro', 'germanAutumn', 'oklahomaCity', 'luxor', 'bali', 'brighton'].includes(ev.id);
    if (!inCity) continue;
    ctx.stat('stress', stress);
    if (stress >= 10) ctx.emit('health:trauma', { amount: Math.round(stress / 2), source: 'work' });
    ctx.log(text, '🧰', 'warn');
    return true;
  }
  return false;
}

function attacks(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  let told = 0;
  for (const ev of ATTACKS) {
    if (ev.y !== y || (!ev.cc.includes('*') && !ev.cc.includes(c)) || (ev.where && !ev.where(state))) continue;
    if (state.character.age < 8 || !once(state, ev.id)) continue;
    const text = typeof ev.text === 'function' ? ev.text(state) : ev.text;
    ctx.stat('stress', 3);
    ctx.log(text, ev.icon, 'warn');
    record(state, ev.id, text, ev.icon);
    told++;
    if (!nearby(ctx, rng, ev)) onTheJob(ctx, rng, ev);
    if (pending(state)) return true;
  }
  if (y === 2001 && c === 'US' && state.character.age >= 16 && ensure(state).seen.sept11 === 2001 && !ensure(state).near.sept11 && once(state, 'after911')) {
    ctx.prompt({ type: 'terrorYears.after911', icon: '🇺🇸', title: 'After September 11', text: 'The lines at the blood banks go round the block. The flags are out, the churches are full, and nobody wants to fly to Thanksgiving.', options: [
      { id: 'blood', label: '🩸 Give blood', hint: 'The line is four hours long' },
      { id: 'vigil', label: '🕯️ Go to the candlelight vigil' },
      { id: 'fly', label: '✈️ Fly home for Thanksgiving anyway', hint: 'Empty planes, and the new rules' },
    ] });
    return true;
  }
  return told > 0;
}

function security(ctx) {
  const { state } = ctx;
  if (state.character.age < 14) return false;
  const y = yearNow(state);
  // A busy year can push it to the next one or two.
  const s = SECURITY.find((x) => y >= x.y && y <= x.y + 2 && x.cc.includes(cc(state)) && !ensure(state).seen[x.id]);
  if (!s || !once(state, s.id)) return false;
  ctx.log(typeof s.text === 'function' ? s.text(state) : s.text, s.icon, 'info');
  return true;
}

function background(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (state.character.age < 12) return false;
  for (const b of BACKGROUND) {
    if (y < b.from || y > b.to || !b.when(state) || !rng.chance(b.odds) || !once(state, `${b.id}${Math.floor(y / 4)}`)) continue;
    ctx.stat('stress', 3);
    ctx.log(rng.pick(b.lines), b.icon, 'info');
    return true;
  }
  for (const j of JOB_YEARS) {
    if (y < j.from || y > j.to || !j.when(state) || !rng.chance(j.odds) || !once(state, `${j.id}${Math.floor(y / 3)}`)) continue;
    ctx.stat('stress', j.stress);
    ctx.log(j.text(rng), j.icon, 'warn');
    return true;
  }
  // The 9/11 dust, years later.
  const near = ensure(state).near.sept11;
  if (near === 'nyc' && y === 2011 && once(state, 'zadroga')) {
    ctx.log('The Zadroga Act has set up the World Trade Center Health Program. You were there that morning, so you are eligible: a yearly check of your lungs, for life.', '🫁', 'info');
    ctx.emit('health:checkup', {});
    return true;
  }
  return false;
}

export const TerrorYearsModule = {
  id: 'terrorYears',
  order: 14.95,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    const told = attacks(ctx, rng);
    if (pending(state)) return;
    // One more line at most: the new rules, or the background of the years.
    void (security(ctx) || (!told && background(ctx, rng)));
  },
  resolvers: {
    after(ctx, data, optionId) {
      if (optionId === 'talk') {
        ctx.emit('health:trauma', { amount: -12, source: 'counselling' });
        ctx.stat('stress', -6);
        return ctx.log('You went to the group on Tuesday evenings, with others who had been there. It did not make it not have happened; it helped.', '🗣️', 'good');
      }
      if (optionId === 'help') {
        ctx.emit('health:trauma', { amount: -5, source: 'helping' });
        ctx.stat('happiness', 4);
        ctx.spend(Math.min(ctx.state.finances.cash, ctx.today(150)), 'The memorial fund', { allowDebt: false });
        return ctx.log('You collected for the memorial fund and went to every vigil. You came to know the families by name.', '🤝', 'good');
      }
      ctx.stat('stress', 6);
      return ctx.log('You went back to work on Monday and said you were fine. For years a bang in the street put you on the floor.', '🤐', 'warn');
    },
    after911(ctx, data, optionId) {
      if (optionId === 'blood') { ctx.stat('happiness', 4); return ctx.log('Four hours in line with half the town to give a pint. Most of it was never needed: there were so few wounded.', '🩸', 'good'); }
      if (optionId === 'vigil') { ctx.stat('happiness', 2); return ctx.log('A thousand candles on the courthouse lawn, and "God Bless America". You held a stranger\'s hand.', '🕯️', 'info'); }
      ctx.stat('stress', 3);
      return ctx.log('You flew home for Thanksgiving. The plane was half empty, the line at security was two hours, and the National Guard stood at the checkpoint with rifles.', '✈️', 'info');
    },
  },
};

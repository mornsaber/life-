/**
 * Epidemics as they were lived, by year and country: what the town did when the cholera came, the
 * Spanish flu's closed theatres and masks, the polio summers and the 1955 vaccine, the end of
 * smallpox, the AIDS years, SARS, swine flu, Ebola, and COVID-19's lockdowns by country.
 *
 * The odds of catching and dying of each are health/PeriodHealth.js (EPIDEMICS, hivEra); the choice
 * of how the household meets one is world/LivingHistory.js; this module is the story around them.
 * Real public events only; people in them are fictional or unnamed.
 *
 * state.outbreaks = { seed, seen: { [id]: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { epidemicsNow } from './PeriodHealth.js';

const cc = (state) => state.character?.countryId ?? 'US';
const region = (state) => state.character?.regionId ?? '';
const RICH_WEST = ['US', 'CA', 'GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'CH', 'AT', 'IT', 'ES', 'PT', 'DK', 'SE', 'NO', 'FI', 'AU', 'NZ', 'IL'];
const SOUTH_AFRICA = ['ZA', 'BW', 'ZW', 'LS', 'SZ', 'NA', 'ZM', 'MW', 'MZ'];
const epi = (state, id) => epidemicsNow(state).some((e) => e.id === id);

/**
 * COVID-19: the first lockdown where you live (2020). [name, what it was]. Countries not listed
 * get the generic words in economy/Shocks.js.
 */
export const LOCKDOWNS = {
  CN: ['the Wuhan cordon', 'On 23 January Wuhan was sealed: no trains, no planes, no cars out, for 76 days. Then the whole country stayed home over the New Year, and "zero-COVID" began: a code on your phone, a test at every gate.'],
  IT: ['the lockdown (il lockdown)', 'On 9 March all Italy was shut, the first country in Europe: you needed a signed self-declaration (autocertificazione) to leave the house. People sang from the balconies.'],
  ES: ['the state of alarm', 'From 14 March, the estado de alarma: out only for food, medicine or work. Children were not allowed outside at all until 26 April. At eight every evening everyone clapped from the windows.'],
  FR: ['le confinement', 'From 17 March, le confinement: a signed attestation to go out, one hour of exercise within a kilometre of home.'],
  GB: ['the lockdown', 'On 23 March: "You must stay at home." One walk a day, shopping for essentials, and on Thursday evenings the whole street on its doorsteps, clapping for carers.'],
  IE: ['the lockdown', 'From 27 March: stay home, exercise within two kilometres. The pubs closed for longer than anywhere in Europe.'],
  DE: ['the Kontaktsperre', 'From 22 March, the Kontaktsperre: no more than two people together in public unless they live together. Bavaria went further and needed a reason to leave home.'],
  US: ['stay-at-home orders', 'No national lockdown: it was state by state. California was first, on 19 March; within weeks most Americans were under a stay-at-home order of some kind, and the arguments about them never stopped.'],
  CA: ['the lockdown', 'Province by province: schools and businesses shut in March, the border with the United States closed to non-essential travel.'],
  IN: ['the national lockdown', 'On the evening of 24 March, four hours\' notice: the whole country locked down for 21 days. Trains stopped, and millions of migrant workers set off to walk home to their villages.'],
  NZ: ['Alert Level 4', 'From 25 March, Alert Level 4: stay in your "bubble", the team of five million. The virus was eliminated for months at a time.'],
  AU: ['the lockdown', 'The state borders closed, and the country to the world. Melbourne spent 262 days in lockdown over two years: a curfew, and five kilometres from home.'],
  SE: ['the recommendations', 'Sweden did not lock down. The Public Health Agency asked people to keep their distance and work from home; schools for the under-16s stayed open, and the world argued about it.'],
  JP: ['the state of emergency', 'From 7 April, a state of emergency: requests, not orders. Avoid the "three Cs" (closed spaces, crowds, close contact), and nearly everyone did.'],
  KR: ['test, trace, treat', 'No lockdown: drive-through testing, contact tracing from phone and card records, and texts telling you where the last case had been.'],
  TW: ['the border closure', 'No lockdown: the border shut early, masks were rationed by ID card, and life went on almost normally until May 2021.'],
  SG: ['the circuit breaker', 'From 7 April, the "circuit breaker": schools and most workplaces closed, and the dormitories of the migrant workers sealed with the virus inside.'],
  MY: ['the Movement Control Order', 'From 18 March, the Movement Control Order: one person per household out for groceries, roadblocks on the highways.'],
  PH: ['the enhanced community quarantine', 'From mid-March all of Luzon under "enhanced community quarantine": one quarantine pass per household, checkpoints, and one of the longest lockdowns in the world.'],
  ZA: ['Level 5', 'From 27 March, Level 5 lockdown: the army on the streets, and no alcohol or cigarettes sold at all.'],
  KE: ['the curfew', 'From 27 March a dusk-to-dawn curfew, enforced hard by the police; Nairobi was cordoned off.'],
  NG: ['the lockdown', 'From 30 March Lagos, Ogun and Abuja were locked down. For people who ate from what they earned that day, staying in meant not eating.'],
  PE: ['the quarantine', 'From 16 March one of the strictest quarantines in the world: men out on some days, women on others. It did not stop Peru having the highest death rate of any country.'],
  AR: ['the ASPO', 'From 20 March, the "preventive and compulsory social isolation" (ASPO). In Buenos Aires it lasted into November.'],
  MX: ['the Jornada Nacional de Sana Distancia', 'From 23 March, the Jornada Nacional de Sana Distancia: schools shut and "quédate en casa", but no one was forced to.'],
  BR: ['the quarantines', 'No national lockdown: the president called it "a little flu", and the governors and mayors closed what they could.'],
  CO: ['the national quarantine', 'From 25 March, a national quarantine; in the cities, out on certain days by the last digit of your ID number.'],
  CL: ['the dynamic quarantines', 'Quarantine comuna by comuna, switched on and off by the numbers; a permit from the police website to go out.'],
  GR: ['the lockdown', 'From 23 March, to leave home you texted 13033 with a number for your reason.'],
  TR: ['the curfews', 'Weekend curfews in the cities, and from 21 March everyone over 65 was banned from going out at all.'],
  RU: ['the "non-working days"', 'From 30 March, paid "non-working days" across the country; Moscow residents needed a digital pass to travel.'],
  NL: ['the intelligent lockdown', 'An "intelligent lockdown": schools, cafés and gyms shut, but no curfew until 2021, when it set off riots.'],
  BE: ['the lockdown', 'From 18 March, a full lockdown. You could choose one other household to be your "cuddle contacts" (knuffelcontact).'],
  DK: ['the shutdown', 'On 11 March, among the first in Europe, the prime minister closed schools and the public sector; then the border.'],
  NO: ['the shutdown', 'From 12 March schools and kindergartens shut, and you were banned from going to your own cabin in another municipality.'],
  AT: ['the lockdown', 'From 16 March: leave home only for work, shopping, helping others or a walk.'],
  CH: ['the extraordinary situation', 'From 16 March, the "extraordinary situation": shops, restaurants and schools shut; no gatherings of more than five.'],
  PT: ['the state of emergency', 'From 18 March, a state of emergency: the first since the revolution.'],
  PL: ['the lockdown', 'From late March: no more than two people together, and under-18s only outside with an adult. The forests were closed.'],
  VN: ['the quarantine camps', 'The border shut in February; every contact of a case went into a state quarantine camp. In 2021 Ho Chi Minh City was locked down with the army delivering food.'],
  IL: ['the closures', 'Three national lockdowns in a year, then in December 2020 the fastest vaccination campaign in the world.'],
  IR: ['the restrictions', 'One of the first great outbreaks outside China; Shia shrines closed for the first time anyone could remember, but there was never a full lockdown.'],
  PK: ['the smart lockdowns', '"Smart lockdowns": street by street, wherever the cases were.'],
};
export const lockdownText = (state) => LOCKDOWNS[cc(state)]?.[1] ?? null;

/** [id, applies(state, y, age), text, icon, tone]. Once each, in order. */
const MOMENTS = [
  // ---------------------------------------------------------------- cholera
  ['cholera1832', (s, y, a) => epi(s, 'cholera1832') && a >= 8, (s) => (cc(s) === 'US' ? 'The cholera reached New York in July. Everyone who could afford a carriage left the city; the rest drank the water and prayed.' : cc(s) === 'FR' ? 'The cholera reached Paris in the spring. Eighteen thousand died, and the poor said the rich were poisoning the wells.' : cc(s) === 'GB' ? 'The "cholera morbus" has come. The Board of Health posts notices, the churches pray, and the carts go round at night.' : 'The cholera has come. People are dead by evening who were well at breakfast.'), '💧', 'warn'],
  ['cholera1849', (s, y, a) => epi(s, 'cholera1849') && a >= 8, (s) => (cc(s) === 'US' ? 'The cholera is back. President Taylor has called a national day of fasting and prayer; St. Louis has lost a tenth of its people.' : 'The cholera is back. The doctors argue whether it travels in bad air or in the water.'), '💧', 'warn'],
  ['cholera1854', (s, y, a) => epi(s, 'cholera1854') && a >= 8, (s) => (region(s) === 'london' && yearNow(s) === 1854 ? 'Cholera in Soho: hundreds dead in ten days around Broad Street. A doctor named Snow persuaded the parish to take the handle off the pump. The outbreak, already waning, ended.' : cc(s) === 'DK' ? 'The cholera reached Copenhagen in the summer of 1853. Nearly five thousand died behind the city walls.' : 'The cholera has come again.'), '💧', 'warn'],
  ['cholera1892', (s, y, a) => epi(s, 'cholera1892') && a >= 8, (s) => (cc(s) === 'RU' ? 'Cholera along the Volga. In Astrakhan and Saratov crowds attacked the doctors and burned the cholera barracks.' : region(s) === 'hamburg' ? 'Cholera in Hamburg: eight thousand dead in ten weeks. The city drank the Elbe unfiltered; across the street, Prussian Altona filtered its water through sand, and was spared.' : 'Cholera in Hamburg. The newspapers print the death lists daily.'), '💧', 'warn'],
  ['cholera1991', (s, y, a) => epi(s, 'cholera1991') && a >= 8, (s) => (cc(s) === 'PE' ? 'Cholera, for the first time in a century in the Americas: it began in Chimbote in January. The government warns against ceviche; the clinics hand out packets of rehydration salts.' : 'The cholera from Peru has crossed the border. Boil the water.'), '💧', 'warn'],
  ['cholera2008', (s, y, a) => epi(s, 'cholera2008') && a >= 8, 'Cholera in Harare: the water works have no chemicals and the hospitals have no staff. Nearly a hundred thousand fall ill.', '💧', 'warn'],
  ['cholera2010', (s, y, a) => epi(s, 'cholera2010') && a >= 8, 'Cholera, ten months after the earthquake. It began on the Artibonite river below a UN peacekeepers\' base; the UN would take years to admit it.', '💧', 'warn'],
  ['cholera2016', (s, y, a) => epi(s, 'cholera2016') && a >= 8, 'Cholera in the middle of the war: the largest outbreak ever recorded, more than two million cases.', '💧', 'warn'],
  // ---------------------------------------------------------------- the Spanish flu
  ['flu1918', (s, y, a) => y === 1918 && a >= 6 && epi(s, 'spanishFlu'), (s) => ({
    US: region(s) === 'philadelphia' ? 'Two hundred thousand turned out for the Liberty Loan parade on 28 September. Within ten days the city morgue was full and the dead lay on porches.' : region(s) === 'sf' ? 'San Francisco has made masks the law. A policeman will fine you five dollars without one.' : 'The influenza: schools, churches, theatres and saloons closed by order, and coffins in short supply.',
    GB: 'The "Spanish Lady": schools shut, the cinemas sprayed between showings, and the Armistice crowds spreading it further.',
    ES: 'The newspapers call it "el soldado de Nápoles". Abroad they call it Spanish flu, only because Spain is neutral and its press is free to report it.',
    IN: 'The "Bombay fever" came off the troopships. The rivers are choked with bodies that there is no wood to burn; the monsoon has failed as well.',
    WS: 'The steamer Talune docked at Apia in November with the influenza aboard, and nobody stopped it. One Samoan in five is dead.',
    ZA: '"Black October": the flu came up the railway from the ports to the mines. Whole villages have no one fit to bury the dead.',
    NZ: 'The flu came in November. Māori are dying at seven times the rate of Pākehā.',
    AU: 'The ships are held in quarantine; so far the flu has been kept out.',
  })[cc(s)] ?? 'The influenza: the young and strong die fastest, turning blue in a day. Schools and churches are shut.', '🤧', 'warn'],
  ['flu1918au', (s, y, a) => y === 1919 && cc(s) === 'AU' && a >= 6, 'The flu got past the quarantine in January. The states closed their borders to each other, and masks are compulsory in New South Wales.', '😷', 'warn'],
  ['samoaSpared', (s, y, a) => y === 1918 && cc(s) === 'AS' && a >= 8, 'The governor has shut the harbour to every ship. Across the water in Apia they are dying by the thousand; here, no one.', '⚓', 'good'],
  // ---------------------------------------------------------------- polio
  ['polio1916', (s, y, a) => y === 1916 && cc(s) === 'US' && (region(s) === 'nyc' || a < 16), 'The polio summer: two thousand children dead in New York alone. Quarantine placards on the doors, and children under sixteen kept out of the cinemas.', '🦽', 'warn'],
  ['dimes', (s, y, a) => y === 1938 && cc(s) === 'US' && a >= 6, 'The March of Dimes: send a dime to the White House to fight infantile paralysis. Two and a half million dimes arrived in the post.', '🪙', 'info'],
  ['polioSummer', (s, y, a) => y >= 1946 && y <= 1954 && ['US', 'CA', 'GB', 'AU', 'NZ', 'DK', 'SE'].includes(cc(s)) && a >= 3 && a <= 14, 'A polio summer: the swimming pool is closed, you aren\'t allowed to the cinema, and your mother takes your temperature at every headache.', '🏊', 'warn'],
  ['polioPioneer', (s, y, a) => y === 1954 && cc(s) === 'US' && a >= 6 && a <= 9, 'You were a Polio Pioneer: one of 1.8 million schoolchildren in the trial of Dr Salk\'s vaccine. Three shots, a lollipop and a card. Nobody told you whether yours was the real thing.', '💉', 'milestone'],
  ['salk1955', (s, y, a) => y === 1955 && cc(s) === 'US' && a >= 6, 'On 12 April it was announced: the polio vaccine is "safe, effective and potent". Church bells rang. Then the Cutter Laboratories batch gave polio to children who were vaccinated with it.', '🔔', 'milestone'],
  ['sabinGB', (s, y, a) => y === 1962 && cc(s) === 'GB' && a < 18, 'The new polio vaccine comes on a sugar lump. You lined up at school for it.', '🍬', 'good'],
  ['japan1961', (s, y, a) => y === 1961 && cc(s) === 'JP' && a >= 16, 'Mothers marched on the Ministry of Health, and the government flew in millions of doses of Soviet and Canadian oral vaccine. The polio stopped almost at once.', '💉', 'milestone'],
  ['pulsePolio', (s, y, a) => y === 1995 && cc(s) === 'IN' && a >= 16, 'Pulse Polio: on one Sunday every child under five in India is to get two drops. The last case will come in 2011.', '💧', 'info'],
  ['kanoBoycott', (s, y, a) => y === 2003 && cc(s) === 'NG' && a >= 16, 'In Kano, Zamfara and Kaduna the vaccinators have been turned away: rumours say the polio drops make girls infertile. Polio spreads back into a dozen countries.', '🚫', 'warn'],
  ['africaPolioFree', (s, y, a) => y === 2020 && ['NG', 'KE', 'ZA', 'GH', 'ET', 'CD', 'UG', 'TZ'].includes(cc(s)) && a >= 16, 'Africa is certified free of wild polio.', '🎉', 'milestone'],
  // ---------------------------------------------------------------- smallpox
  ['leicester', (s, y, a) => y === 1885 && cc(s) === 'GB' && a >= 16, 'In Leicester a hundred thousand march against compulsory vaccination, and burn an effigy of Jenner.', '📢', 'info'],
  ['jacobson', (s, y, a) => y === 1905 && cc(s) === 'US' && a >= 18, 'The Supreme Court rules in Jacobson v. Massachusetts: a state may make you be vaccinated against smallpox, or pay the five-dollar fine.', '⚖️', 'info'],
  ['nyc1947', (s, y, a) => y === 1947 && cc(s) === 'US' && region(s) === 'nyc' && a >= 3, 'Smallpox in New York: a man off the bus from Mexico. In four weeks six million New Yorkers lined up to be vaccinated.', '💉', 'warn'],
  ['bihar1974', (s, y, a) => y === 1974 && cc(s) === 'IN' && a >= 8, 'Smallpox in Bihar, the worst year in decades. The search teams go door to door with a picture card: have you seen a child with this rash? There is a reward.', '🔍', 'warn'],
  ['smallpoxGone', (s, y, a) => y === 1980 && a >= 10, 'On 8 May the World Health Organization declared smallpox eradicated: the first disease ever ended by people. Your vaccination scar is the last of its kind.', '🎉', 'milestone'],
  // ---------------------------------------------------------------- tuberculosis
  ['massXray', (s, y, a) => y >= 1946 && y <= 1958 && ['GB', 'AU', 'NZ', 'CA', 'DK', 'SE', 'NO'].includes(cc(s)) && a >= 15, 'The mass X-ray van parked outside work: a chest film in thirty seconds, looking for TB before you know you have it.', '🩻', 'info'],
  ['christmasSeals', (s, y, a) => y >= 1920 && y <= 1950 && cc(s) === 'US' && a >= 7 && a <= 12, 'You sold Christmas Seals door to door for the tuberculosis association.', '📮', 'info'],
  ['tbReturns', (s, y, a) => y === 1992 && cc(s) === 'US' && region(s) === 'nyc' && a >= 16, 'Tuberculosis is back in New York, in the shelters and the jails, and some of it no longer answers to the drugs.', '🫁', 'warn'],
  // ---------------------------------------------------------------- HIV and AIDS
  ['aids1982', (s, y, a) => y === 1982 && RICH_WEST.includes(cc(s)) && a >= 16, 'The papers have a new word for the pneumonia and cancers killing young gay men: AIDS.', '📰', 'warn'],
  ['aidsTest', (s, y, a) => y === 1985 && RICH_WEST.includes(cc(s)) && a >= 18, 'A blood test for the AIDS virus. A film star has died of it, and suddenly everyone is talking about it.', '🩸', 'info'],
  ['dontDie', (s, y, a) => y === 1987 && cc(s) === 'GB' && a >= 14, '"AIDS: Don\'t Die of Ignorance." A leaflet through every letterbox in the country, and a tombstone on the television.', '🪦', 'info'],
  ['quilt', (s, y, a) => y === 1987 && cc(s) === 'US' && a >= 16, 'AZT, the first drug for AIDS, at ten thousand dollars a year. In October the AIDS quilt was laid out on the Mall: nearly two thousand panels, one for each name.', '🧵', 'info'],
  ['aidsFriends', (s, y, a, rng) => y >= 1984 && y <= 1995 && RICH_WEST.includes(cc(s)) && a >= 18 && a <= 50 && s.character.gender === 'male' && s.people?.orientation === 'men' && rng.chance(0.25), 'Another funeral this month. Half your address book is crossed out.', '🎗️', 'bad'],
  ['lazarus', (s, y, a) => y === 1996 && RICH_WEST.includes(cc(s)) && a >= 18, 'The drug cocktails work: men who had given away their furniture are getting up out of bed. They call it the Lazarus effect.', '💊', 'milestone'],
  ['cubaSanatoria', (s, y, a) => y === 1986 && cc(s) === 'CU' && a >= 16, 'Everyone who tests positive for HIV is being sent to a sanatorium outside Havana, by law.', '🏥', 'warn'],
  ['thaiCondoms', (s, y, a) => y === 1991 && cc(s) === 'TH' && a >= 16, 'The 100% Condom Programme: every brothel must use them. New infections will fall by more than four-fifths.', '🛡️', 'info'],
  ['ugandaABC', (s, y, a) => y === 1988 && cc(s) === 'UG' && a >= 14, '"Zero grazing": the government talks openly about AIDS on the radio. Uganda will be the first African country to turn its epidemic back.', '📻', 'info'],
  ['funerals', (s, y, a) => y === 2000 && SOUTH_AFRICA.includes(cc(s)) && a >= 14, 'Funerals every Saturday. The coffin-makers can\'t keep up, and the grandmothers are raising the children.', '⚰️', 'bad'],
  ['tac', (s, y, a) => y === 2002 && cc(s) === 'ZA' && a >= 16, 'The Treatment Action Campaign won in the Constitutional Court: the government must give nevirapine to pregnant mothers. The health minister will go on recommending garlic and beetroot.', '⚖️', 'milestone'],
  ['arvs', (s, y, a) => y === 2004 && [...SOUTH_AFRICA, 'UG', 'KE', 'TZ', 'NG', 'ET', 'RW'].includes(cc(s)) && a >= 16, 'The free antiretroviral clinics have opened, paid for by the Global Fund and PEPFAR. A positive test is no longer a death sentence.', '💊', 'milestone'],
  ['prep', (s, y, a) => y === 2012 && cc(s) === 'US' && a >= 18, 'A daily pill to prevent HIV (PrEP) has been approved.', '💊', 'info'],
  // ---------------------------------------------------------------- SARS, swine flu, Ebola
  ['sarsCN', (s, y, a) => y === 2003 && cc(s) === 'CN' && a >= 10, (s) => (region(s) === 'beijing' ? 'SARS in Beijing: after weeks of denials the mayor was sacked, the schools shut, and a 1,000-bed hospital went up at Xiaotangshan in a week.' : 'SARS: temperature checks at every station, and the cities emptying of migrant workers.'), '😷', 'warn'],
  ['sarsTW', (s, y, a) => y === 2003 && cc(s) === 'TW' && a >= 10, 'SARS: Heping Hospital in Taipei was sealed with staff and patients locked inside.', '😷', 'warn'],
  ['sarsCA', (s, y, a) => y === 2003 && cc(s) === 'CA' && region(s) === 'toronto' && a >= 10, 'SARS in Toronto: the WHO told the world not to visit, and the Rolling Stones played a concert to bring the tourists back.', '😷', 'warn'],
  ['swineMX', (s, y, a) => y === 2009 && cc(s) === 'MX' && a >= 8, 'Swine flu: Mexico City shut down for five days, restaurants, schools, football matches without crowds, masks in the Metro.', '🐖', 'warn'],
  ['swineEG', (s, y, a) => y === 2009 && cc(s) === 'EG' && a >= 14, 'The government ordered every pig in Egypt slaughtered against the swine flu, though no pig had it.', '🐖', 'info'],
  ['swine', (s, y, a) => y === 2009 && !['MX', 'EG'].includes(cc(s)) && RICH_WEST.includes(cc(s)) && a >= 12, 'Swine flu: a pandemic, the WHO says in June. Hand gel at every door, and by winter a vaccine.', '🐖', 'info'],
  ['ebolaNG', (s, y, a) => y === 2014 && cc(s) === 'NG' && region(s) === 'lagos' && a >= 12, 'Ebola landed at Lagos airport in July. The doctors traced every contact, and by October it was over: twenty cases.', '🦠', 'warn'],
  ['ebolaUS', (s, y, a) => y === 2014 && cc(s) === 'US' && region(s) === 'dallas' && a >= 12, 'The first case of Ebola diagnosed in America, at a Dallas hospital; two of his nurses caught it too.', '🦠', 'warn'],
  ['ebolaES', (s, y, a) => y === 2014 && cc(s) === 'ES' && region(s) === 'madrid' && a >= 12, 'A nurse in Madrid caught Ebola from a repatriated missionary: the first infection outside Africa. They put down her dog.', '🦠', 'warn'],
  // ---------------------------------------------------------------- COVID-19
  ['covid2020', (s, y, a) => y === 2020 && a >= 6 && !s.world?.pandemic?.lockdownAsked, (s) => lockdownText(s) ?? 'The schools, shops and offices closed. You may leave home for food, medicine and exercise.', '🦠', 'warn'],
  ['covidIN2021', (s, y, a) => y === 2021 && cc(s) === 'IN' && a >= 12, 'The second wave: no oxygen in Delhi\'s hospitals, families queuing with empty cylinders, and pyres burning in car parks.', '🔥', 'bad'],
  ['covidMel2021', (s, y, a) => y === 2021 && cc(s) === 'AU' && region(s) === 'melbourne' && a >= 6, 'Lockdown six. Melbourne passes 262 days in lockdown: the longest of any city in the world.', '🏠', 'warn'],
  ['covidJP2021', (s, y, a) => y === 2021 && cc(s) === 'JP' && a >= 10, 'The Olympics, a year late, without spectators.', '🏟️', 'info'],
  ['covidSH2022', (s, y, a) => y === 2022 && cc(s) === 'CN' && a >= 6, (s) => (region(s) === 'shanghai' ? 'Shanghai sealed for two months: food by group-buying in the stairwell, and loudspeaker drones overhead. In December zero-COVID ended overnight.' : 'Zero-COVID dragged on: whole districts sealed for one case, until December, when it ended overnight and everyone caught it at once.'), '🏙️', 'warn'],
  ['covidNZ2022', (s, y, a) => y === 2022 && cc(s) === 'NZ' && a >= 10, 'The border reopened. Omicron arrived, but by then nearly everyone was vaccinated.', '✈️', 'info'],
];

/** Its own stream, so the rest of the life rolls as it always did. */
function rngOf(state) {
  const o = (state.outbreaks ??= { seen: {} });
  o.seed = ((o.seed ?? (((state.world?.seed ?? 1) * 69069 + 7919) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(o.seed);
}

export const OutbreaksModule = {
  id: 'outbreaks',
  order: 42.6,
  init(state) { state.outbreaks ??= { seen: {} }; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const y = yearNow(state);
    if (y > 2022) return;
    const rng = rngOf(state);
    const age = state.character.age;
    const seen = state.outbreaks.seen;
    let told = 0;
    for (const [id, when, text, icon, tone] of MOMENTS) {
      if (told >= 2) break;
      if (seen[id] != null || !when(state, y, age, rng)) continue;
      seen[id] = y;
      told += 1;
      ctx.log(typeof text === 'function' ? text(state) : text, icon, tone);
    }
  },
};
export const outbreakMoments = () => MOMENTS.map((m) => m[0]);

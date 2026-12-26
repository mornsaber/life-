/**
 * Childhood by era: what ChildhoodAtHome (chores, wartime, the polio summers), SchoolDays (the
 * cane, school milk, the 1939 evacuation), Screens (radio serials, consoles), Collecting (the
 * cards and crazes) and world/ChildLabour (the legal working ages) don't already tell.
 *
 *   Toys          the toy of the decade, by country: Meccano (1901), the teddy bear, Lincoln Logs,
 *                 Dinky Toys, Monopoly, the Slinky, Lego (1958), Barbie (1959) and Sindy, Action
 *                 Man, the Rubik's Cube, Star Wars figures, the Game Boy, the Tamagotchi.
 *   Programmes    children's radio and television here: Children's Hour (BBC, 1922–64), Howdy
 *                 Doody, Blue Peter (1958), Sandmännchen (1959, East and West), Sesame Street (1969)
 *                 and its foreign versions, Carosello, Doraemon, Xuxa, Bluey.
 *   The street    newsboys (and the New York newsboys' strike of 1899), Barnardo's homes, the
 *                 sciuscià of post-war Naples, the meninos de rua and the Candelária killings (1993).
 *   Labour laws   the news of the Factory Acts (1833, 1844), Keating–Owen (1916) and its striking
 *                 down (1918), and the Fair Labor Standards Act (1938).
 *   Evacuation    beyond Britain's 1939 exodus: the Basque children (1937), CORB and the City of
 *                 Benares (1940), Finland's war children sent to Sweden (1939–45).
 *   Discipline    the slipper or the belt at home, until the law here banned it (Sweden first, 1979);
 *                 the UN Convention on the Rights of the Child (1989).
 *   Freedom       the "door-key children" of the war, the latchkey kids of the 1970s–90s, the faces
 *                 on the milk cartons (1984), and the supervised childhood after; as a parent, whether
 *                 to let a child walk to school alone.
 *
 * state.childhoodEra = { seen: { [id]: year } }   child.walkAlone = 'yes' | 'no'
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { minorChildren, ageOf, byId, parentsOf } from './People.js';

const cc = (state) => state.character.countryId ?? 'US';
const region = (state) => String(state.character.regionId ?? '');
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 7349) ^ (state.character.age * 433 + 0x5c1)) >>> 0);
const poorish = (state) => state.people?.wealth !== 'upper';
const WEST = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'FR', 'DE', 'AT', 'NL', 'BE', 'SE', 'NO', 'DK', 'FI', 'IT', 'CH', 'ES', 'PT'];
const ANGLO = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];
const EMPIRE = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'];
const NORDIC = ['SE', 'NO', 'DK', 'FI'];
const SOVIET = ['RU', 'UA', 'BY'];
const any = () => true;
const inList = (list) => (c) => list.includes(c);

/** Toys: [id, from, until (exclusive), where(c, y), text]. One of the two newest that fit is the toy of your childhood. */
export const TOYS = [
  ['hoop', 1800, 1915, inList(WEST), 'Your best toy is a wooden hoop and a stick to bowl it with, down the lane and back.'],
  // Hornby patented "Mechanics Made Easy" in 1901 (the idea dated from about 1898); it became Meccano in 1907.
  ['meccano', 1901, 1965, inList(EMPIRE.concat(['FR', 'NL', 'BE'])), 'A Meccano set for Christmas: green and red girders, nuts and bolts, and a crane that actually lifts.'],
  ['teddy', 1903, 1930, inList(WEST), 'A teddy bear, the new craze, named for President Roosevelt. Yours has boot-button eyes and goes everywhere with you.'],
  ['marklin', 1891, 1939, inList(['DE', 'AT', 'CH']), 'A Märklin clockwork train, wound with a key, round and round a circle of tinplate track under the tree.'],
  ['lincolnLogs', 1918, 1950, inList(['US']), 'A tin of Lincoln Logs: you build a log cabin on the parlour rug and a fort to defend it.'],
  ['hornbyTrain', 1920, 1960, inList(['GB', 'IE', 'AU', 'NZ']), 'A Hornby clockwork train set: a tank engine, three coaches, and a station you made yourself from a shoebox.'],
  ['yoyo', 1929, 1940, inList(['US', 'CA', 'GB']), 'A Duncan yo-yo: everyone at school can walk the dog, and the man from the company is holding a contest at the drugstore.'],
  ['dinky', 1934, 1965, inList(EMPIRE.concat(['FR'])), 'Dinky Toys: die-cast lorries and racing cars, lined up on the windowsill in order of merit.'],
  ['monopoly', 1935, 1960, inList(['US', 'GB', 'CA', 'AU', 'NZ', 'IE']), 'Monopoly on a wet Sunday: three hours, one bankruptcy, and your brother not speaking to you.'],
  ['slinky', 1945, 1960, inList(['US', 'CA']), 'A Slinky: down the stairs, step by step, again and again.'],
  ['hulaHoop', 1958, 1961, inList(WEST.concat(['JP'])), 'The hula hoop craze: everyone in the playground has one, and nobody can do it for long.'],
  // Lego's stud-and-tube brick was patented in 1958. Approximation: the years it reached each market.
  ['lego', 1958, PRESENT + 1, (c, y) => (NORDIC.includes(c) || c === 'DE' ? y >= 1958 : ['GB', 'IE', 'NL', 'BE', 'FR', 'CH', 'AT', 'IT'].includes(c) ? y >= 1960 : ['US', 'CA', 'AU', 'NZ'].includes(c) ? y >= 1962 : ['JP', 'KR', 'SG'].includes(c) ? y >= 1980 : y >= 1995), 'A box of Lego: you build a house, then a spaceship out of the house, and step on a brick in the night.'],
  ['barbie', 1959, PRESENT + 1, (c, y) => (c === 'US' ? y >= 1959 : ['CA', 'AU', 'NZ', 'DE', 'FR', 'IT', 'NL', 'BE', 'ES', 'SE', 'JP'].includes(c) ? y >= 1962 : ['MX', 'BR', 'AR'].includes(c) ? y >= 1970 : false), 'A Barbie doll, with more clothes than you have, and a pink car on your birthday list.'],
  ['sindy', 1963, 1985, inList(['GB', 'IE']), 'A Sindy doll, "the doll you love to dress", and the endless argument over whether she is better than Barbie.'],
  ['gijoe', 1964, 1980, inList(['US']), 'A G.I. Joe, "America\'s movable fighting man", with a footlocker of kit and a jeep.'],
  ['actionMan', 1966, 1984, inList(['GB', 'IE', 'AU', 'NZ']), 'An Action Man with gripping hands and eagle eyes: a lever at the back of his head makes them move.'],
  ['spaceHopper', 1969, 1980, inList(['GB', 'IE']), 'A Space Hopper: an orange rubber ball with horns and a grinning face, and you bounce it to the end of the road.'],
  ['rubik', 1980, 1983, inList(WEST.concat(['HU', 'JP', 'PL', 'CZ'])), 'The Rubik\'s Cube: you can do one side. A boy at school says he can do it in a minute, and nobody believes him.'],
  ['rubikHU', 1977, 1980, inList(['HU']), 'The Bűvös kocka, the Magic Cube, from a Budapest professor: everyone in Hungary is twisting one.'],
  ['starWars', 1978, 1986, inList(ANGLO), 'Star Wars figures: you have Luke, two stormtroopers and a Jawa, and you\'re saving up for the Millennium Falcon.'],
  ['cabbagePatch', 1983, 1986, inList(['US', 'CA']), 'A Cabbage Patch Kid, with adoption papers: your mother queued outside the store for three hours, and the people around her fought.'],
  ['nuPogodi', 1984, 1992, inList(SOVIET), 'An Elektronika "Nu, pogodi!" game: the wolf catching eggs in a basket, faster and faster, beeping under the desk at school.'],
  ['gameboy', 1989, 2003, (c, y) => (c === 'JP' || c === 'US' ? y >= 1989 : WEST.includes(c) ? y >= 1990 : false), 'A Game Boy and Tetris: in the car, under the covers with a torch, until the batteries run out.'],
  ['tamagotchi', 1996, 1999, (c, y) => (c === 'JP' ? y >= 1996 : WEST.concat(['KR', 'SG']).includes(c) ? y >= 1997 : false), 'A Tamagotchi: you feed it, clean up after it, and the school has banned them because they beep in class. Yours died over the weekend.'],
  ['spinner', 2017, 2018, inList(WEST.concat(['JP', 'KR', 'CN', 'IN', 'BR', 'MX'])), 'A fidget spinner: for one summer the whole school spins them, and then nobody does.'],
];

/** Children's programmes here: [id, from, until (exclusive), set ('wireless' | 'television'), text]. */
export const PROGRAMMES = {
  GB: [['childrensHour', 1922, 1964, 'wireless', 'Children\'s Hour on the BBC at five o\'clock: Toytown, and Uncle Mac signing off, "Goodnight children… everywhere."'],
    ['watchWithMother', 1952, 1974, 'television', 'Watch with Mother after lunch: Andy Pandy, then Bill and Ben the Flowerpot Men, and you say "flobbadob" for a month.'],
    ['bluePeter', 1958, PRESENT + 1, 'television', 'Blue Peter: something made with sticky-back plastic and a washing-up bottle, and you write in for a badge.'],
    ['playSchool', 1964, 1989, 'television', 'Play School: through the round window, the square window or the arched window? You always guess.'],
    ['grangeHill', 1978, 2008, 'television', 'Grange Hill at five: a school worse than yours, and Zammo saying no to drugs.'],
    ['teletubbies', 1997, 2002, 'television', 'Teletubbies: "again, again!" You know all four by name, and so, unwillingly, do your parents.'],
    ['cbeebies', 2002, PRESENT + 1, 'television', 'CBeebies in the morning: In the Night Garden at bedtime, and Mr Tumble signing as he talks.']],
  IE: [['wanderly', 1967, 1983, 'television', 'Wanderly Wagon on RTÉ: the wagon flying off on another adventure, and Judge the dog.'],
    ['bosco', 1979, 1988, 'television', 'Bosco, the little red-haired puppet in the box, on RTÉ before tea.']],
  US: [['letsPretend', 1934, 1955, 'wireless', 'Let\'s Pretend on Saturday mornings: a fairy tale on the radio, acted out by children.'],
    ['howdyDoody', 1948, 1961, 'television', '"Say, kids, what time is it?" It\'s Howdy Doody Time, and you wish you were in the Peanut Gallery.'],
    ['kangaroo', 1955, 1985, 'television', 'Captain Kangaroo in the morning, before school: Mr. Green Jeans, and the ping-pong balls falling on the Captain\'s head.'],
    ['rogers', 1968, 2002, 'television', 'Mister Rogers changes into his cardigan and sneakers and tells you that you are special, just as you are.'],
    ['sesameUS', 1969, PRESENT + 1, 'television', 'Sesame Street: today is brought to you by the letter C, and Big Bird\'s friend is invisible to the grown-ups.'],
    ['saturdayCartoons', 1966, 1992, 'television', 'Saturday morning cartoons: up at seven, a bowl of sugary cereal on the carpet, and nobody else awake.']],
  CA: [['friendlyGiant', 1958, 1985, 'television', 'The Friendly Giant on CBC: "Look up, way up!" and a chair by the fire for you.'],
    ['dressup', 1967, 1997, 'television', 'Mr. Dressup on CBC: the Tickle Trunk, and Casey and Finnegan in the tree house.']],
  AU: [['squiggle', 1959, 2000, 'television', 'Mr Squiggle on the ABC: you send in a squiggle, and he turns it into a picture upside down.'],
    ['playSchoolAU', 1966, PRESENT + 1, 'television', 'Play School on the ABC: Big Ted and Little Ted, Jemima, and the windows.'],
    ['bluey', 2018, PRESENT + 1, 'television', 'Bluey: a family of Queensland dogs, and your parents laugh at it more than you do.']],
  DE: [['sandmannW', 1959, 1992, 'television', 'Das Sandmännchen before bed: a little film, a sprinkle of sand, and then it\'s time.'],
    ['maus', 1971, PRESENT + 1, 'television', 'Die Sendung mit der Maus on Sunday morning: how they put the stripes in toothpaste, and the orange mouse blinking.'],
    ['sesameDE', 1973, PRESENT + 1, 'television', 'Sesamstraße, with Samson the bear and Tiffy, the pink bird.']],
  DD: [['sandmannE', 1959, 1991, 'television', 'Unser Sandmännchen at ten to seven on the DFF: he arrives in a helicopter or a rocket, and then it\'s bed.']],
  FR: [['bonneNuit', 1962, 1974, 'television', 'Bonne nuit les petits: Nounours comes down on his cloud with Pimprenelle and Nicolas, and then it\'s bed.'],
    ['ileEnfants', 1974, 1983, 'television', 'L\'Île aux enfants: Casimir, the orange dinosaur, and his gloubi-boulga.'],
    ['recreA2', 1978, 1989, 'television', 'Récré A2 with Dorothée: Candy, Goldorak, and the Japanese cartoons the newspapers worry about.']],
  NL: [['sesameNL', 1976, PRESENT + 1, 'television', 'Sesamstraat, with Pino the blue bird and Tommie the dog.']],
  IT: [['carosello', 1957, 1977, 'television', 'Carosello at a quarter to nine: ten minutes of little advertising stories, and then "dopo Carosello, tutti a letto".'],
    ['alberoAzzurro', 1990, PRESENT + 1, 'television', 'L\'Albero Azzurro on Rai, and Dodò the bird in his tree.']],
  ES: [['barrioSesamo', 1979, 2001, 'television', 'Barrio Sésamo, with Espinete the giant hedgehog.'],
    ['bolaCristal', 1984, 1989, 'television', 'La bola de cristal on Saturday mornings: Alaska, the Electroduendes, and jokes your parents don\'t get.']],
  SE: [['bolibompa', 1987, PRESENT + 1, 'television', 'Bolibompa on SVT before bed, and the green dragon.']],
  PL: [['dobranocka', 1962, PRESENT + 1, 'television', 'Dobranocka at seven: Bolek and Lolek, or Miś Uszatek the teddy bear with the floppy ear, and then bed.']],
  RU: [['spokoynoy', 1964, PRESENT + 1, 'television', 'Spokoynoy nochi, malyshi! — Good night, little ones — with Khryusha the piglet and Stepashka the hare.'],
    ['nuPogodiTV', 1969, 1992, 'television', '"Nu, pogodi!" — the wolf chasing the hare again, and the whole country knows his catchphrase.']],
  JP: [['okaasan', 1959, PRESENT + 1, 'television', 'Okaasan to Issho on NHK: singing and exercises with the onee-san, every morning.'],
    ['atom', 1963, 1967, 'television', 'Tetsuwan Atomu, Astro Boy, on Fuji TV: the boy robot with jets in his feet.'],
    ['doraemon', 1979, PRESENT + 1, 'television', 'Doraemon on TV Asahi: the robot cat from the future, and the gadget from his pocket that always goes wrong.']],
  KR: [['pororo', 2003, PRESENT + 1, 'television', 'Pororo the Little Penguin on EBS: you sing the song everywhere, and your parents call him "President Pororo".']],
  MX: [['plazaSesamo', 1972, PRESENT + 1, 'television', 'Plaza Sésamo, with Abelardo the green parrot.'],
    ['chavo', 1973, 1981, 'television', 'El Chavo del Ocho: the boy in the barrel, and "fue sin querer queriendo". The whole continent watches it.']],
  BR: [['vilaSesamo', 1972, 1978, 'television', 'Vila Sésamo on TV Globo and TV Cultura.'],
    ['picapau', 1977, 1987, 'television', 'O Sítio do Picapau Amarelo on Globo: Emília the rag doll, and the Cuca.'],
    ['xuxa', 1986, 1993, 'television', 'Xou da Xuxa every morning: the Paquitas, the spaceship, and Xuxa blowing kisses to the baixinhos.']],
  IN: [['malgudi', 1986, 1988, 'television', 'Malgudi Days on Doordarshan: Swami and his friends, and the flute tune.'],
    ['jungleBook', 1993, 1996, 'television', '"Jungle jungle baat chali hai": The Jungle Book cartoon on Doordarshan on Sunday mornings.'],
    ['shaktimaan', 1997, 2006, 'television', 'Shaktimaan on Doordarshan: the superhero spins, and children across the country jump off roofs copying him.']],
};
PROGRAMMES.AR = PROGRAMMES.UY = PROGRAMMES.CL = PROGRAMMES.CO = PROGRAMMES.PE = PROGRAMMES.MX.filter(([id]) => id === 'chavo');

/** The year smacking a child at home became unlawful: the first ban was Sweden's, 1979. */
export const SMACKING_BAN = {
  SE: 1979, FI: 1983, NO: 1987, AT: 1989, CY: 1994, DK: 1997, LV: 1998, HR: 1999, BG: 2000, DE: 2000, IL: 2000, IS: 2003,
  UA: 2004, RO: 2004, HU: 2005, GR: 2006, NL: 2007, NZ: 2007, PT: 2007, UY: 2007, ES: 2007, VE: 2007, CR: 2008, LU: 2008,
  PL: 2010, KE: 2010, TN: 2010, AL: 2010, BR: 2014, AR: 2014, BO: 2014, IE: 2015, PE: 2015, SI: 2016, MN: 2016, LT: 2017,
  NP: 2018, FR: 2019, ZA: 2019, JP: 2020, KR: 2021, CO: 2021, MX: 2021,
  // Approximation: only Scotland (2020) and Wales (2022) banned it in Britain; England has not.
};
const smackingBan = (state) => SMACKING_BAN[cc(state)] ?? (cc(state) === 'GB' && /scot|glasgow|edinburgh|aberdeen|dundee/i.test(region(state)) ? 2020 : cc(state) === 'GB' && /wales|cardiff|swansea/i.test(region(state)) ? 2022 : null);
const HAND = { GB: 'the slipper', IE: 'the wooden spoon', AU: 'the wooden spoon', NZ: 'the wooden spoon', US: 'the belt', CA: 'the belt', DE: 'a slap', FR: 'a slap', SE: 'the birch switch', IT: 'a slap' };

/** Child moments: [id, from age, to age, when(state, y, c), text, icon, stats, kind]. Dated ones always come. */
export const MOMENTS = [
  // The street.
  ['newsboy', 9, 14, (s, y, c) => c === 'US' && y >= 1850 && y < 1925 && poorish(s), '"Extra! Extra!" You sell papers on the corner before and after school: you buy them by the hundred and keep the pennies you make, if the older boys don\'t take your corner.', '📰', { fitness: 1, stress: 2 }],
  ['newsiesStrike', 9, 15, (s, y, c) => c === 'US' && y === 1899 && region(s) === 'nyc' && poorish(s), 'The newsboys are on strike against Hearst\'s Journal and Pulitzer\'s World, which won\'t take back the price rise on a bundle. You joined the crowd at the Brooklyn Bridge and tore up the scab papers. After two weeks the papers agreed to buy back the unsold ones.', '✊', { happiness: 2, stress: 3 }, 'dated'],
  ['streetGB', 8, 13, (s, y, c) => ['GB', 'IE'].includes(c) && y >= 1840 && y < 1905 && poorish(s) && s.flags?.poorStart, 'You sell matches and run errands in the street, and sleep some nights under the arches. A man from Dr Barnardo\'s home talks to the boys there: "No destitute child ever refused admission."', '🕯️', { health: -2, stress: 4 }],
  ['sciuscia', 8, 14, (s, y, c) => c === 'IT' && y >= 1944 && y <= 1948 && poorish(s), 'You shine the boots of American soldiers in the street — "sciuscià", they call you — for cigarettes, chocolate and a few lire.', '👞', { stress: 2 }],
  ['meninos', 9, 15, (s, y, c) => c === 'BR' && y >= 1985 && y < 2005 && s.flags?.poorStart, 'Some of the boys from your street live downtown now, sleeping in doorways and sniffing glue. The police and the shopkeepers hate them.', '🏚️', { stress: 3 }],
  // Evacuation beyond Britain's 1939 exodus (SchoolDays, LivingHistory).
  ['basque', 5, 15, (s, y, c) => c === 'ES' && y === 1937 && region(s) === 'bilbao', 'After Guernica, the Basque children are being sent abroad: four thousand sailed for Southampton on the Habana, others to France, Belgium and the Soviet Union. You watched them go from the quay with labels round their necks.', '🚢', { stress: 6 }, 'dated'],
  ['corb', 5, 15, (s, y, c) => c === 'GB' && y === 1940 && poorish(s), 'Your parents put your name down for the government\'s scheme to send children overseas. Then the City of Benares was torpedoed in September, and seventy-seven of the ninety children aboard drowned. The scheme was stopped, and you stayed.', '🌊', { stress: 4 }],
  ['warChild', 3, 11, (s, y, c) => c === 'FI' && y >= 1941 && y <= 1944 && poorish(s), 'You were put on a train to Sweden with a name tag round your neck: one of the seventy thousand Finnish war children. A Swedish family; a language you didn\'t know. When you come home, you will have forgotten your Finnish.', '🏷️', { stress: 8, health: 2, happiness: -4 }],
  ['doorKey', 6, 12, (s, y, c) => c === 'US' && y >= 1942 && y <= 1945, 'Your mother works the swing shift at the war plant. The house key hangs round your neck on a string, and the newspapers call children like you "door-key children".', '🔑', { stress: 2 }],
  // Discipline at home.
  ['smacked', 5, 11, (s, y, c) => !(smackingBan(s) && smackingBan(s) <= y) && (WEST.includes(c) || Boolean(HAND[c])), (s) => `When you misbehave it's ${HAND[cc(s)] ?? 'a smack'}, as it was for your parents; nobody thinks anything of it.`, '✋', { stress: 2 }],
  // Freedom and supervision.
  ['latchkey', 8, 13, (s, y, c) => ANGLO.includes(c) && y >= 1972 && y < 2000 && parentsOf(s).some((p) => p.relation === 'mother' && p.alive), 'Your mother works, so you let yourself in after school with the key on a string: the television, a bowl of cereal, and a phone call to say you\'re home. The newspapers call you a latchkey kid.', '🔑', { stress: 1, smarts: 1 }],
  ['milkCarton', 5, 12, (s, y, c) => c === 'US' && y >= 1984 && y < 1991, 'There\'s a missing child\'s face on the side of the milk carton at breakfast. Your mother says never to talk to strangers, and never to get into a car.', '🥛', { stress: 3 }],
  ['charley', 4, 9, (s, y, c) => ['GB', 'IE'].includes(c) && y >= 1973 && y < 1990, '"Charley says": the cartoon cat on the television between programmes, telling you never to go off with strangers.', '🐈', { stress: 1 }],
  ['roaming', 7, 11, (s, y, c) => WEST.includes(c) && y >= 1900 && y < 1975, 'On a Saturday you\'re gone from breakfast till tea: the woods, the railway line, the river. Nobody knows where you are, and nobody asks.', '🚲', { happiness: 2, fitness: 2 }],
  ['supervised', 7, 11, (s, y, c) => WEST.concat(['KR', 'SG']).includes(c) && y >= 2005, 'You have never walked anywhere on your own: you are driven to school, to playdates and to football, and the phone in your pocket shows your mother where you are.', '📍', { fitness: -1 }],
  ['hajimete', 5, 7, (s, y, c) => c === 'JP' && y >= 1991, 'Your first errand alone: across the road to the shop with a purse and a list, like the children on "Hajimete no Otsukai".', '🛍️', { happiness: 2 }],
];

/** News of the year, for anyone old enough to hear it: [id, when(state, y, c, age), text, icon]. */
export const NEWS = [
  ['factory1833', (s, y, c, a) => c === 'GB' && y === 1833 && a >= 7, 'Parliament has passed the Factory Act: no child under nine in the textile mills, nine hours a day at most for those under thirteen, and four inspectors to see to it.', '⚖️'],
  ['factory1844', (s, y, c, a) => c === 'GB' && y === 1844 && a >= 7, 'The new Factory Act: children of eight to thirteen may work only six and a half hours in the mill, and must spend part of each day at school — the "half-timers".', '⚖️'],
  ['childrensCharter', (s, y, c, a) => ['GB', 'IE'].includes(c) && y === 1908 && a >= 10, 'The Children Act, "the Children\'s Charter": juvenile courts, no children in prisons, and no selling cigarettes to children under sixteen.', '⚖️'],
  ['keatingOwen', (s, y, c, a) => c === 'US' && y === 1916 && a >= 8, 'Congress passed the Keating–Owen Act: no goods made by children under fourteen may cross state lines.', '⚖️'],
  ['dagenhart', (s, y, c, a) => c === 'US' && y === 1918 && a >= 8, 'In Hammer v. Dagenhart the Supreme Court struck down the child labor law: Congress, it says, has no such power. The mills hire children again.', '⚖️'],
  ['flsa', (s, y, c, a) => c === 'US' && y === 1938 && a >= 8, 'The Fair Labor Standards Act: a minimum wage, and no child under sixteen in a factory or mine, under fourteen in most other work. This time the Court lets it stand.', '⚖️'],
  ['geneva1924', (s, y, c, a) => y === 1924 && a >= 14 && WEST.includes(c), 'The League of Nations adopted the Geneva Declaration of the Rights of the Child, written by Eglantyne Jebb of Save the Children.', '📜'],
  ['swedenBan', (s, y, c, a) => c === 'SE' && y === 1979, 'Sweden has become the first country in the world to forbid parents to smack their children. The government sent a leaflet to every home with children, and printed the law on milk cartons.', '🥛'],
  ['ban', (s, y, c, a) => c !== 'SE' && smackingBan(s) === y && (a <= 16 || minorChildren(s).length > 0), 'Smacking a child is now against the law here, even for a parent. Some say it was about time; others say it\'s none of the government\'s business.', '⚖️'],
  ['uncrc', (s, y, c, a) => y === 1989 && a >= 8, (s) => `On 20 November the United Nations adopted the Convention on the Rights of the Child: the right to a name, to school, to be heard and to be safe from harm.${cc(s) === 'US' ? ' The United States will sign it in 1995, but never ratify it.' : ''}`, '📜'],
  ['candelaria', (s, y, c, a) => c === 'BR' && y === 1993 && a >= 10, 'In July men opened fire on children sleeping outside the Candelária church in Rio; eight died. Some of the killers were policemen.', '🕯️'],
  ['skenazy', (s, y, c, a) => c === 'US' && y === 2008 && minorChildren(s).length > 0, 'A New York columnist let her nine-year-old ride the subway home alone and wrote about it. Half the country called her "America\'s worst mom"; the other half started talking about "free-range kids".', '📰'],
  ['utahFreeRange', (s, y, c, a) => c === 'US' && y === 2018 && minorChildren(s).length > 0 && REGIONS[region(s)]?.state === 'UT', 'Utah passed the first "free-range parenting" law: letting a child walk to school or play in the park alone is not neglect.', '⚖️'],
];

const once = (state, id) => {
  const seen = (state.childhoodEra ??= { seen: {} }).seen;
  if (seen[id]) return false;
  seen[id] = yearNow(state);
  return true;
};
const owns = (state, set, y) => (state.homeGadgets?.owned ? Boolean(state.homeGadgets.owned[set]) : y >= (set === 'wireless' ? 1930 : 1960));

/** The toys of the day here and now, newest first. */
export function toysFor(state, y = yearNow(state)) {
  const c = cc(state);
  return TOYS.filter(([, from, until, where]) => y >= from && y < until && where(c, y)).sort((a, b) => b[1] - a[1]);
}
/** The children's programme you'd have had here and now, if any. */
export function programmeFor(state, y = yearNow(state)) {
  const c = cc(state);
  const fits = (PROGRAMMES[c] ?? []).filter(([, from, until, set]) => y >= from && y < until && owns(state, set, y));
  return fits.at(-1) ?? null;
}

export function childhoodByEraTick(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  if (y > PRESENT) return;
  const c = cc(state);
  const rng = sideRng(state);
  for (const [id, when, text, icon] of NEWS) {
    if (state.childhoodEra?.seen?.[id] || !when(state, y, c, age) || !once(state, id)) continue;
    ctx.log(typeof text === 'function' ? text(state) : text, icon, 'info');
  }
  if (age >= 3 && age <= 16) {
    // The toy of your childhood, at seven; and the programme, at five and again at ten.
    const toys = age === 7 || age === 10 ? toysFor(state, y).slice(0, 2) : [];
    const toy = toys.length ? rng.pick(toys) : null;
    if (toy && once(state, `toy.${toy[0]}`)) ctx.log(toy[4], '🧸', 'info');
    const show = (age === 5 || age === 10) && programmeFor(state, y);
    if (show && once(state, `tv.${show[0]}`)) { ctx.log(show[4], show[3] === 'wireless' ? '📻' : '📺', 'info'); ctx.stat('happiness', 1); }
    const fits = MOMENTS.filter(([id, a, b, when]) => !state.childhoodEra?.seen?.[id] && age >= a && age <= b && when(state, y, c));
    const pick = fits.find((m) => m[7] === 'dated') ?? (fits.length && rng.chance(0.35) ? rng.pick(fits) : null);
    if (pick && once(state, pick[0])) {
      const [, , , , text, icon, stats] = pick;
      ctx.log(typeof text === 'function' ? text(state) : text, icon, 'info');
      for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
    }
  }
  // As a parent: walking to school alone, once for each child.
  if (y >= 1985 && WEST.concat(['JP', 'KR']).includes(c)) {
    const kid = minorChildren(state).find((k) => k.custody !== 'ex' && !k.walkAlone && ageOf(state, k) === 9);
    if (kid) {
      kid.walkAlone = 'asked';
      ctx.prompt({ type: 'childhoodEra.walk', icon: '🚸', title: 'Walking to School Alone', text: `${kid.firstName} is nine and wants to walk to school alone${y >= 2005 ? '. Hardly any of the other children do' : ''}.`, data: { childId: kid.id }, options: [
        { id: 'yes', label: '🚶 Let them go alone', hint: 'Independence; a little worry' },
        { id: 'no', label: '🚗 Take them yourself', hint: 'Safe, and the time it takes' },
      ] });
    }
  }
}

export const ChildhoodByEraResolvers = {
  walk(ctx, data, optionId) {
    const { state, rng } = ctx;
    const kid = byId(state, data.childId);
    if (!kid) return;
    kid.walkAlone = optionId;
    const p = kid.parenting;
    if (optionId === 'no') {
      if (p) p.wellbeing = Math.max(0, p.wellbeing - 1);
      return ctx.log(`You walk ${kid.firstName} to the school gate every morning.`, '🚗', 'info');
    }
    if (p) p.wellbeing = Math.min(100, p.wellbeing + 4);
    kid.relationship = Math.min(100, (kid.relationship ?? 60) + 2);
    // Maryland's investigation of the Meitiv family (2014–15) was the best-known such case.
    if (cc(state) === 'US' && yearNow(state) >= 2008 && rng.chance(0.08)) {
      ctx.stat('stress', 6);
      return ctx.log(`A neighbour saw ${kid.firstName} walking alone and called the police. A social worker came to the house; the case was closed, but you were furious for weeks.`, '🚓', 'warn');
    }
    ctx.stat('stress', 1);
    ctx.log(`${kid.firstName} walks to school alone now, and comes home very pleased with themselves.`, '🚶', 'good');
  },
};

export const ChildhoodByEraModule = { id: 'childhoodEra', order: 9.31, onAgeUp: childhoodByEraTick, resolvers: ChildhoodByEraResolvers };

/**
 * Ways to meet someone, by era, country, class, faith and sex: pure tables and helpers (the
 * yearly life and the prompts are people/Courtship.js; the buttons are ui/views/CourtshipRow.js).
 * The one-line "how people court here" and the random courting moments stay in
 * people/LoveCustoms.js and people/LoveAndLoss.js; this file is what YOU can choose to do.
 *
 *   Society     the London Season and presentation at court (to 1958), the debutante cotillion,
 *               calling with cards in the parlour, walking out (the British working class), the
 *               monkey parade, bundling (rural New England), the paseo and the passeggiata.
 *   Arranged    the shadchan, the omiai and its nakōdo, the Chinese matchmaker and the eight
 *               characters, the work-unit introducer, the People's Park marriage market, the
 *               Indian matrimonial columns and marriage bureaux, the Irish matchmaker and the
 *               Lisdoonvarna season, a family introduction (rishta, khitba).
 *   Modern      the dance hall, the cinema, the car and the 1920s "dating" revolution, the sock
 *               hop and going steady, lonely hearts, computer dating (Operation Match 1965,
 *               Dateline 1966), video dating (1980s), Match.com (1995), speed dating (1998),
 *               the apps (Grindr 2009, Tinder 2012), international marriage agencies (1990s),
 *               the House of Culture dance and the "Znakomstva" columns under the bloc.
 *
 * The race laws are legal/Rights.js (mixedMarriageBan); this file only reads them.
 */
import { yearNow } from '../world/Eras.js';
import { REGIONS } from '../life/Regions.js';
import { mixedMarriageBan } from '../legal/Rights.js';
import { cc, ANGLO, WESTERN, SOUTH_ASIA, faithGroup, appsFrom } from './LoveCustoms.js';

const LATIN = ['ES', 'MX', 'AR', 'CO', 'PE', 'VE', 'CL', 'EC', 'BO', 'PY', 'UY', 'CR', 'GT', 'HN', 'NI', 'SV', 'PA', 'DO', 'CU', 'PR'];
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'LT', 'LV', 'EE'];
const BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG'];
const AGENCY_MEN = ['US', 'GB', 'AU', 'CA', 'NZ', 'DE'];
const AGENCY_WOMEN = ['RU', 'UA', 'BY', 'PH', 'TH', 'CO'];
const MUSLIMISH = ['PK', 'BD', 'EG', 'SA', 'IR', 'IQ', 'MA', 'DZ', 'AF', 'SY', 'JO', 'YE', 'AE', 'KW', 'QA', 'BH', 'OM', 'LY', 'TN', 'SD'];

const rural = (state) => {
  const r = REGIONS[state.character?.regionId];
  return Boolean(r && (r.type === 'Rural' || r.id === 'rural' || r.type === 'Small town' || r.id === 'smalltown'));
};

/** Who you'd meet: 'male' | 'female' | null (either). */
export function wantGender(state) {
  const o = state.people?.orientation;
  if (o === 'men') return 'male';
  if (o === 'women') return 'female';
  if (o === 'everyone') return null;
  return state.character.gender === 'male' ? 'female' : 'male';
}

/** The facts each way is gated on. */
export function facts(state) {
  const g = wantGender(state);
  return {
    y: yearNow(state), c: cc(state), f: faithGroup(state), age: state.character.age,
    female: state.character.gender === 'female', wealth: state.people?.wealth ?? 'middle', rural: rural(state),
    sameSex: g === state.character.gender, either: g == null,
  };
}

const pictures = (c) => (c === 'US' || c === 'CA' ? 'the movies' : 'the pictures');

/**
 * Each way: when(facts) → bool; rank (higher: more of its time and place, shown first);
 * arranged (one match found by others, who may go straight to an engagement); cost in today's
 * dollars; odds that anyone at all comes of it; straight (default true): only for a man and a
 * woman; gay: only for two men or two women; group (default true under a race law): you meet
 * only your own people.
 */
export const WAYS = [
  /* ---------------------------------------------------------------- society */
  {
    id: 'season', icon: '👗', rank: 9, minAge: 17, maxAge: 23,
    when: (x) => x.wealth === 'upper' && ((x.c === 'GB' && x.y < 1959) || (x.c === 'US' && x.y >= 1880 && x.y < 1975)),
    label: (x) => (x.c === 'GB' ? (x.female ? 'Come out for the Season' : 'Do the Season') : (x.female ? 'Make your debut' : 'Escort a debutante')),
    cost: (x) => (x.female ? 15000 : 1500),
    // Presentation of debutantes at court ended in 1958.
    text: (x) => (x.c === 'GB'
      ? (x.female ? `Presented at court in ostrich feathers${x.y >= 1901 ? ' to the King and Queen' : ' to the Queen'}, then three months of balls, Ascot and Henley, every partner vetted by your mother.` : 'Three months of London balls, Ascot and Henley; the mothers keep a list of eligible young men, and you\'re on it.')
      : (x.female ? 'A white gown, a bouquet and a bow at the cotillion; the society pages print your name.' : 'You\'re on the list of "acceptable young men" for the debutante balls this winter.')),
    odds: 0.85,
  },
  {
    id: 'calling', icon: '🎩', rank: 8, minAge: 17, maxAge: 30,
    when: (x) => ANGLO.includes(x.c) && x.y >= 1820 && x.y < 1915 && x.wealth !== 'low',
    label: (x) => (x.female ? 'Be "at home" to callers' : 'Leave your card'),
    text: (x) => (x.female ? 'On your mother\'s at-home afternoon, the young men who have been introduced may call: a quarter of an hour in the parlour, your mother present.' : `You've been introduced at church; you leave your card${x.y >= 1880 ? ' on the hall table' : ''} and wait for her mother to let you call, chaperoned.`),
    odds: (x) => (x.female ? 0.7 : 0.8),
  },
  {
    id: 'walkingOut', icon: '🚶', rank: 7, minAge: 16, maxAge: 30,
    when: (x) => ['GB', 'IE', 'AU', 'NZ'].includes(x.c) && x.y < 1940 && x.wealth !== 'upper',
    label: () => 'Walk out on a Sunday',
    // The "monkey parade": young people promenading in their best on a Sunday evening (c. 1880–1914).
    text: (x) => (x.y >= 1880 && x.y < 1915 && !x.rural ? 'Sunday evening on the high street, the "monkey parade": the girls arm in arm one way, the lads the other, in their best, until somebody speaks.' : 'Walking out: arm in arm after chapel or church on a Sunday, where everyone can see, which is the point.'),
    odds: 0.8,
  },
  {
    // Approximation: bundling (a courting couple sharing a bed, clothed, a board between them) was dying out by the 1820s–30s.
    id: 'bundling', icon: '🛏️', rank: 9, minAge: 16, maxAge: 28,
    when: (x) => x.c === 'US' && x.y < 1830 && x.rural,
    label: () => 'Ask to bundle',
    text: (x) => (x.female ? 'A young man walked miles to court you, and the farm is cold: your parents allow him to bundle, in your bed, fully dressed, a board between you, a stocking tied over your ankles.' : 'You walked six miles to court her, and it\'s too far to walk back tonight: her parents may let you bundle, fully dressed, a board down the middle of the bed.'),
    odds: 0.75,
  },
  {
    // Approximation: the courting function of the paseo and the passeggiata faded through the 1970s.
    id: 'paseo', icon: '🌹', rank: 7, minAge: 15, maxAge: 28,
    when: (x) => (LATIN.includes(x.c) || x.c === 'IT') && x.y < 1976,
    label: (x) => (x.c === 'IT' ? 'Join the passeggiata' : 'Walk the paseo'),
    text: (x) => (x.c === 'IT' ? 'The evening passeggiata along the corso: the whole town out in its best, the girls with their mothers, the boys at the café tables, looks exchanged on every lap.' : `The ${x.c === 'ES' ? 'paseo' : 'vuelta in the plaza'} after dark: the girls walking one way round, the young men the other, ${x.c === 'ES' ? 'a carabina' : 'a chaperone'} never far behind.`),
    odds: 0.8,
  },
  {
    id: 'church', icon: '⛪', rank: 3, minAge: 16, maxAge: 40,
    when: (x) => WESTERN.includes(x.c) && x.y < 1965 && ['protestant', 'catholic'].includes(x.f),
    label: (x) => (x.f === 'catholic' ? 'The parish social' : 'The church social'),
    text: (x) => `A ${x.y < 1900 ? 'harvest supper' : 'church social'} in the hall: tea, a raffle, and a chance to be introduced properly.`,
    odds: 0.7,
  },

  /* ---------------------------------------------------------------- arranged */
  {
    id: 'shadchan', icon: '✡️', rank: 10, minAge: 18, maxAge: 35, arranged: true,
    when: (x) => x.f === 'orthodoxJewish' || (x.f === 'jewish' && x.y < 1940),
    label: () => 'Go to the shadchan',
    text: (x) => `The shadchan, the matchmaker, knows every family; a fee${x.y < 1940 ? ' is paid if the match is made' : ' is paid at the wedding'}. Your parents have asked around.`,
    match: (p) => `${p.firstName} ${p.lastName}, ${p.age}, from a good family. A first meeting${p.age > 0 ? ' in a hotel lobby, the parents close by' : ''}?`,
    cost: 800, odds: 1,
  },
  {
    id: 'omiai', icon: '🎎', rank: 9, minAge: 20, maxAge: 38, arranged: true,
    when: (x) => x.c === 'JP',
    label: (x) => (x.y >= 1990 ? 'Join a marriage agency' : 'Ask for an omiai'),
    rankFor: (x) => (x.y < 1970 ? 9 : 4),
    // Kekkon sōdanjo: marriage-consultation agencies; arranged meetings were a tenth of marriages by the 1990s.
    text: (x) => (x.y >= 1990 ? 'A kekkon sōdanjo, a marriage agency: a résumé, a formal photograph, and introductions at hotel lounges.' : `${x.y < 1946 ? 'Your parents have engaged' : 'An aunt agrees to act as'} the nakōdo, the go-between: photographs and résumés are exchanged between the families.`),
    match: (p, x) => `${p.firstName} ${p.lastName}, ${p.age}. ${x.y < 1946 ? 'The families have all but settled it; the omiai is for you to see each other once.' : 'A formal lunch at a hotel, both mothers present.'}`,
    cost: (x) => (x.y >= 1990 ? 3000 : 400), odds: 1,
  },
  {
    // The Marriage Law of 1950 banned arranged and mercenary marriages in the People's Republic.
    id: 'meipo', icon: '🧧', rank: 10, minAge: 16, maxAge: 30, arranged: true,
    when: (x) => (x.c === 'CN' && x.y < 1950) || (['TW', 'HK', 'MO', 'SG'].includes(x.c) && x.y < 1980),
    label: () => 'Send for the matchmaker',
    text: () => 'The matchmaker carries the red cards with the eight characters of your birth to the other family; a fortune-teller compares them.',
    match: (p) => `${p.firstName} ${p.lastName}, ${p.age}. The eight characters agree; the families are content.`,
    cost: 300, odds: 1,
  },
  {
    // Approximation: introductions by colleagues and the work unit (danwei), whose permission you needed to marry, c. 1950–90.
    id: 'introducer', icon: '🏭', rank: 8, minAge: 20, maxAge: 35,
    when: (x) => x.c === 'CN' && x.y >= 1950 && x.y < 1991,
    label: () => 'Ask for an introduction at work',
    text: (x) => `A colleague offers to be your introducer (jieshaoren). ${x.y < 1980 ? 'Class background matters: a "bad" family label will put people off.' : 'You\'ll still need the work unit\'s letter to marry.'}`,
    odds: 0.85,
  },
  {
    // Approximation: the parents' marriage market in Shanghai's People's Park, from about 2004–05.
    id: 'parkMarket', icon: '🌳', rank: 4, minAge: 25, maxAge: 40,
    when: (x) => x.c === 'CN' && x.y >= 2005,
    label: () => 'Let your parents go to the marriage market',
    text: () => 'Your mother pins a sheet to an umbrella in People\'s Park: your age, height, salary, education, whether you own a flat. Other parents read it and haggle.',
    odds: 0.7,
  },
  {
    // Approximation: matrimonial advertisements in Indian newspapers from the early 1900s.
    id: 'matrimonial', icon: '📰', rank: 9, minAge: 19, maxAge: 32, arranged: true,
    when: (x) => SOUTH_ASIA.includes(x.c) && ['hindu', 'sikh', 'muslim'].includes(x.f) && x.y >= 1905,
    label: (x) => (x.y >= 1997 ? 'A matrimonial profile' : 'The matrimonial columns'),
    text: (x) => `Your parents write your biodata: height, complexion, education, ${x.f === 'hindu' ? 'caste and gotra' : 'family'}${x.y >= 1997 ? ', on a matrimonial website and' : ''} in the Sunday paper's matrimonial columns, "${x.female ? 'Wanted: suitable groom' : 'Wanted: suitable bride'} for…"`,
    match: (p, x) => `${p.firstName} ${p.lastName}, ${p.age}, from the same community.${x.f === 'hindu' ? ' The astrologer says the horoscopes match.' : ''} A meeting at your parents' house, over tea?`,
    cost: 50, odds: 1,
  },
  {
    // Approximation: marriage bureaux in the big cities from about 1950.
    id: 'bureau', icon: '🗂️', rank: 7, minAge: 20, maxAge: 40, arranged: true,
    when: (x) => ['IN', 'PK', 'BD'].includes(x.c) && x.y >= 1950 && !x.rural,
    label: (x) => (x.c === 'PK' ? 'Call the rishta aunty' : 'Register at a marriage bureau'),
    text: (x) => (x.c === 'PK' ? 'The rishta aunty brings families together for a fee, and has opinions about your weight.' : 'A marriage bureau keeps files of families, photographs and horoscopes, and charges a registration fee.'),
    match: (p) => `${p.firstName} ${p.lastName}, ${p.age}. A suitable family. Meet?`,
    cost: 300, odds: 1,
  },
  {
    // Rural Irish matchmaking: the "match" between families, the girl's dowry (her "fortune") against the farm.
    id: 'irishMatch', icon: '🍀', rank: 9, minAge: 20, maxAge: 45, arranged: true,
    when: (x) => x.c === 'IE' && x.f === 'catholic' && x.y < 1966 && x.rural,
    label: () => 'Send for the matchmaker',
    text: (x) => (x.female ? 'The matchmaker sits by the fire with your father, weighing your fortune against the other farm.' : 'The matchmaker sits by the fire with your father, weighing the farm against the girl\'s fortune.'),
    match: (p) => `${p.firstName} ${p.lastName}, ${p.age}, from over the parish. The fathers have walked the land. Make the match?`,
    cost: 200, odds: 1,
  },
  {
    // Approximation: Lisdoonvarna's September spa season was the matchmaking season from the later 1800s.
    id: 'lisdoonvarna', icon: '🎻', rank: 6, minAge: 24, maxAge: 60,
    when: (x) => x.c === 'IE' && x.y >= 1870,
    label: () => 'Go to Lisdoonvarna in September',
    text: (x) => `After the harvest, ${x.y >= 1990 ? 'the matchmaking festival' : 'the spa season'} at Lisdoonvarna in Clare: bachelor farmers, the matchmaker in the hotel bar, dancing until morning.`,
    odds: 0.65,
  },
  {
    id: 'family', icon: '🫖', rank: 8, minAge: 18, maxAge: 35, arranged: true,
    when: (x) => x.f === 'muslim' && (MUSLIMISH.includes(x.c) || x.y < 1990),
    label: () => 'Let your family make introductions',
    text: (x) => `${x.female ? 'A family comes to ask for your hand' : 'Your mother makes enquiries among the families she knows'}: a ${x.c === 'PK' || x.c === 'BD' ? 'rishta' : 'khitba'}, tea in the best room, a relative always present.`,
    match: (p) => `${p.firstName} ${p.lastName}, ${p.age}, from a respectable family. Agree to meet properly?`,
    odds: 1,
  },

  /* ---------------------------------------------------------------- the modern ways */
  {
    // Ireland: the parish-hall dance licensed by the Public Dance Halls Act 1935.
    id: 'danceHall', icon: '🕺', rank: 6, minAge: 16, maxAge: 35,
    when: (x) => ((['GB', 'IE', 'AU', 'NZ'].includes(x.c) && x.y >= 1919) || (x.c === 'US' && x.y >= 1910) || (WESTERN.includes(x.c) && x.y >= 1919)) && x.y < 1966 && !(x.female && x.wealth === 'upper' && x.y < 1939),
    label: (x) => (x.female && x.y < 1966 ? 'Wait to be asked to dance' : 'Go to the dance hall'),
    text: (x) => (x.c === 'IE' && x.y >= 1935 ? 'The parish hall dance: men down one wall, women down the other, the priest at the door.' : x.c === 'US' ? 'The dance hall downtown, a big band on the stand.' : 'Saturday night at the palais: the big band, the glitter ball, the last waltz and walking someone home.'),
    odds: (x) => (x.female ? 0.75 : 0.65),
  },
  {
    id: 'pictures', icon: '🎞️', rank: 5, minAge: 15, maxAge: 40,
    when: (x) => (WESTERN.includes(x.c) || x.c === 'JP') && x.y >= 1912 && x.y < 1970,
    label: (x) => (x.female && x.y < 1966 ? `Hope to be asked to ${pictures(x.c)}` : `Ask someone to ${pictures(x.c)}`),
    text: (x) => `Two seats in the back row at ${pictures(x.c)}, ${x.y < 1928 ? 'the piano playing along' : 'a newsreel first'}, and holding hands in the dark.`,
    odds: (x) => (x.female && x.y < 1966 ? 0.6 : 0.7),
  },
  {
    // The 1920s "dating" revolution: out of the parlour and into the car, beyond the mother's reach.
    id: 'drive', icon: '🚗', rank: 6, minAge: 16, maxAge: 35,
    when: (x) => x.c === 'US' && x.y >= 1920 && x.y < 1966,
    label: (x) => (x.female ? 'Say yes to a drive' : 'Take a date out in the car'),
    text: (x) => `${x.y < 1930 ? 'Calling is for your grandmother: now a fellow takes a girl out, in his car, away from the parlour.' : 'A drive-in, a malted at the soda fountain, then parking on lovers\' lane.'} ${x.female ? 'He pays; that is the deal.' : 'You pay; that is the deal.'}`,
    cost: (x) => (x.female ? 0 : 60), odds: 0.7,
  },
  {
    id: 'sockHop', icon: '🎶', rank: 7, minAge: 15, maxAge: 22,
    when: (x) => x.c === 'US' && x.y >= 1940 && x.y < 1966,
    label: (x) => (x.age >= 18 ? 'The campus mixer' : 'The sock hop'),
    text: (x) => (x.age >= 18 ? 'A college mixer: punch, a record player, and a lot of nerve.' : 'The sock hop in the school gym, shoes off, the jukebox playing.'),
    odds: 0.7,
  },
  {
    // From John Houghton's 1690s advertisements through the Matrimonial News (1870) and the personal columns.
    id: 'lonelyHearts', icon: '✉️', rank: 3, minAge: 21, maxAge: 70, gayFrom: 1970,
    when: (x) => (ANGLO.includes(x.c) || (WESTERN.includes(x.c) && x.y >= 1870)) && x.y < 2006,
    label: (x) => (x.y < 1900 ? 'A matrimonial advertisement' : x.y < 1965 ? 'A lonely-hearts letter' : 'A personal ad'),
    text: (x) => (x.y < 1900 ? `${x.c === 'GB' && x.y >= 1870 ? 'The Matrimonial News' : 'The newspaper'} prints advertisements from "respectable persons" seeking a partner, replies to a box number.`
      : x.y < 1965 ? 'Twenty-five words in the lonely-hearts column, replies to a box number at the paper.' : `Twenty-five words in the personals: "${x.female ? 'F' : 'M'}, ${x.age}, GSOH, WLTM…"`),
    cost: 30, odds: 0.6,
  },
  {
    id: 'computer', icon: '🖥️', rank: 5, minAge: 18, maxAge: 50,
    when: (x) => ((x.c === 'US' && x.y >= 1965) || (x.c === 'GB' && x.y >= 1966)) && x.y < 1996,
    label: () => 'Try computer dating',
    text: (x) => `${x.c === 'US' && x.y < 1970 ? 'Operation Match' : x.c === 'GB' && x.y < 1980 ? 'Dateline' : 'A computer dating agency'}: a questionnaire of a hundred questions, fed to a mainframe; the matches come by post.`,
    cost: 60, odds: 0.75,
  },
  {
    // Approximation: video dating agencies flourished in America and Britain c. 1980–95.
    id: 'video', icon: '📼', rank: 5, minAge: 25, maxAge: 60,
    when: (x) => ['US', 'GB'].includes(x.c) && x.y >= 1980 && x.y < 1996 && x.wealth !== 'low',
    label: () => 'Join a video dating agency',
    text: () => 'You record a five-minute video about yourself in a little studio, and watch other members\' tapes in a booth.',
    cost: 1200, odds: 0.75,
  },
  {
    id: 'website', icon: '💻', rank: 4, minAge: 18, maxAge: 75, gayFrom: 1995,
    when: (x) => ((x.c === 'US' && x.y >= 1995) || (WESTERN.includes(x.c) && x.y >= 1997)),
    label: (x) => (x.c === 'US' && x.y < 2005 ? 'Sign up for Match.com' : 'Join a dating website'),
    text: (x) => `A profile, a photo ${x.y < 2002 ? 'you had to scan' : 'from a holiday'}, and a monthly subscription; the messages come in.`,
    cost: 30, odds: 0.75,
  },
  {
    // Speed dating: first held in Beverly Hills in December 1998; Britain and the dominions from about 2001 (approximation).
    id: 'speed', icon: '⏱️', rank: 4, minAge: 21, maxAge: 55, gayFrom: 2005,
    when: (x) => ((x.c === 'US' && x.y >= 1999) || (['GB', 'IE', 'AU', 'CA', 'NZ'].includes(x.c) && x.y >= 2001)),
    label: () => 'Try speed dating',
    text: () => 'Seven minutes each, a bell, move along; tick the ones you\'d see again.',
    cost: 40, odds: 0.7,
  },
  {
    id: 'apps', icon: '📱', rank: 6, minAge: 18, maxAge: 70, gayFrom: 2009,
    when: (x, state) => x.y >= appsFrom(state, x.sameSex),
    label: (x) => (x.sameSex && x.y < 2014 ? 'Grindr' : 'The apps'),
    text: (x) => (x.sameSex && x.y < 2014 ? 'A grid of headless torsos, distance in metres.' : 'Swipe, match, message, meet for a drink.'),
    odds: 0.75,
  },
  {
    // International marriage agencies ("mail-order brides"), 1990s–2000s. The US International Marriage Broker Regulation Act (2005) made agencies disclose a man's criminal record to her.
    id: 'agency', icon: '💌', rank: 2, minAge: 30, maxAge: 70,
    when: (x) => !x.female && AGENCY_MEN.includes(x.c) && x.y >= 1993 && x.y < 2016,
    label: () => 'Write to an international marriage agency',
    text: (x) => `A catalogue of women abroad, letters translated at so much a page, and a "romance tour" if you pay for it.${x.c === 'US' && x.y >= 2006 ? ' Since 2005 the agency must give her your criminal record before you write.' : ''}`,
    cost: 3000, odds: 0.6, foreign: ['RU', 'UA', 'PH', 'TH', 'CO'],
  },
  {
    id: 'agencyAbroad', icon: '💌', rank: 2, minAge: 20, maxAge: 45,
    when: (x) => x.female && AGENCY_WOMEN.includes(x.c) && x.y >= 1992 && x.y < 2016,
    label: () => 'Put your photo with a marriage agency',
    text: () => 'An agency puts your photograph in a catalogue for men in America and Western Europe. Some are kind; the agency won\'t say which.',
    cost: 100, odds: 0.6, foreign: ['US', 'GB', 'DE', 'AU'],
  },
  {
    id: 'houseOfCulture', icon: '🪗', rank: 6, minAge: 16, maxAge: 35,
    when: (x) => (SOVIET.includes(x.c) && x.y >= 1925 && x.y < 1992) || (BLOC.includes(x.c) && x.y >= 1948 && x.y < 1990),
    label: () => 'The dance at the House of Culture',
    text: (x) => `The Saturday dance at the ${SOVIET.includes(x.c) ? 'House of Culture (Dom Kultury)' : 'works club'}: a brass band, then ${x.y < 1960 ? 'a gramophone' : 'a beat group the Komsomol has approved'}; or meet someone on the factory trip to the countryside.`,
    odds: 0.7,
  },
  {
    // Approximation: "Znakomstva" (acquaintance) advertisements appeared in Soviet papers under glasnost from about 1987.
    id: 'znakomstva', icon: '📃', rank: 5, minAge: 20, maxAge: 60,
    when: (x) => ['RU', 'UA', 'BY'].includes(x.c) && x.y >= 1987 && x.y < 2006,
    label: () => 'An advertisement under "Znakomstva"',
    text: (x) => `${x.y < 1992 ? 'Under glasnost the papers have started printing acquaintance columns' : 'The acquaintance columns in the free sheets'}: "${x.female ? 'Woman' : 'Man'}, ${x.age}, with own flat, seeks…"`,
    cost: 10, odds: 0.6,
  },
  {
    id: 'bars', icon: '🍸', rank: 5, minAge: 18, maxAge: 70, gay: true,
    when: (x) => WESTERN.includes(x.c) && x.y >= 1920,
    label: (x) => (x.y < 1970 ? 'A discreet bar' : 'The gay bars'),
    text: (x) => (x.y < 1970 ? 'A bar with no sign, a doorman who looks you over, and a light that flashes if the police come in.' : 'The bars on the scene: a jukebox, a pool table, everyone who knows.'),
    odds: 0.7,
  },
  {
    id: 'friends', icon: '🫂', rank: 0, minAge: 16, maxAge: 120, gayFrom: 0,
    when: () => true,
    label: (x) => (x.y >= 1950 ? 'Through friends and work' : 'Through friends and family'),
    text: (x) => (x.y >= 1950 ? 'A friend\'s party, someone new at work, a cousin\'s wedding.' : 'A cousin\'s wedding, a neighbour\'s daughter, a friend of your brother\'s.'),
    odds: 0.65,
  },
];
export const WAY = Object.fromEntries(WAYS.map((w) => [w.id, w]));

const val = (v, x) => (typeof v === 'function' ? v(x) : v);
/** Whether this way can bring you who you want: a man and a woman, or two men or two women. */
function suits(w, x) {
  if (w.gay) return x.sameSex || x.either;
  if (!x.sameSex || x.either) return true;
  return w.gayFrom != null && x.y >= w.gayFrom;
}

/** The ways open to you now, most of their time and place first. At most `max`; "friends" always last. */
export function meetWays(state, max = 4) {
  const x = facts(state);
  const open = WAYS.filter((w) => w.id !== 'friends' && x.age >= w.minAge && x.age <= w.maxAge && suits(w, x) && w.when(x, state));
  open.sort((a, b) => (b.rankFor?.(x) ?? b.rank) - (a.rankFor?.(x) ?? a.rank));
  return [...open.slice(0, max - 1), WAY.friends].map((w) => ({
    id: w.id, icon: w.icon, label: w.label(x), text: w.text(x), cost: val(w.cost ?? 0, x), odds: val(w.odds, x), arranged: Boolean(w.arranged),
  }));
}

/** Whether you'd only meet your own people here (a race law; venues segregated with it). */
export const ownGroupOnly = (state) => Boolean(mixedMarriageBan(state));

/** A line for the card under the buttons, or null. */
export function meetNote(state) {
  const ban = mixedMarriageBan(state);
  if (ban) return `Under ${ban.name}, the dances, cinemas and churches are for your own people; marrying across the line is a crime (until ${ban.until}).`;
  const x = facts(state);
  if (x.female && x.y < 1920 && ANGLO.includes(x.c)) return 'A respectable young woman waits to be asked; she may refuse, but not propose.';
  return null;
}

/* ---------------------------------------------------------------- proposals, rings and breach of promise */

/** How you got engaged: a line for the log. */
export function proposalCustom(state, arranged) {
  const x = facts(state);
  const leap = x.female && x.y % 4 === 0 && (x.y % 100 !== 0 || x.y % 400 === 0) && WESTERN.includes(x.c);
  if (x.f === 'orthodoxJewish' || (x.f === 'jewish' && arranged)) return 'The vort: the families drink a l\'chaim and the engagement is announced; a plate is broken at the tena\'im.';
  if (x.f === 'hindu' || x.f === 'sikh') return 'The roka and the sagai: the families exchange sweets and gifts, rings are put on, and the date is fixed by the priest.';
  if (x.f === 'muslim') return 'The families agree; at the engagement (mangni or khutuba) the fatiha is read and rings and sweets exchanged.';
  if (x.c === 'JP') return 'The yuinō: the families exchange betrothal gifts, kelp, dried squid and an envelope of money, set out on lacquer stands.';
  if (['CN', 'TW', 'HK', 'MO', 'SG'].includes(x.c)) return x.c === 'CN' && x.y >= 1950 && x.y < 1980 ? 'No ceremony: the work unit gives its permission, and you register.' : 'The betrothal gifts go to the bride\'s family on a lucky day, with cakes for the relatives.';
  if (leap) return 'It\'s a leap year, and by old custom a woman may propose: you asked, and he said yes.';
  if (ANGLO.includes(x.c) && x.y < 1960) return x.female ? 'He asked your father first, then went down on one knee.' : 'You asked her father for permission first, then went down on one knee.';
  return 'Down on one knee, and a yes.';
}

/**
 * The ring you can offer when you propose: three choices, [none, modest, fine], each { id, label,
 * text, cost } (cost in today's dollars, the man's to pay), or null where a ring isn't the custom
 * (an arranged match, the faiths with betrothal customs of their own, most of the world).
 *
 * The diamond was a rich family's ring until De Beers and N. W. Ayer's American campaign of 1938
 * ("A Diamond Is Forever", 1947) made the solitaire every bride's; it became the norm in Britain
 * and western Europe after the war, and in Japan with the 1968 campaign that set "three months'
 * salary" (America's was "two months'" in the 1980s). Before it: a plain gold ring, a lover's
 * knot or a regard ring, a man's own signet, or a love token for those with no money for gold.
 * Across the Germanic north a couple wore a pair of plain gold bands, moved to the other hand
 * at the wedding.
 */
const BANDS = ['DE', 'AT', 'CH', 'NL', 'NO', 'DK', 'SE', 'FI', 'IS'];
export function ringOptions(state, arranged = false) {
  const x = facts(state);
  if (['hindu', 'sikh', 'muslim', 'orthodoxJewish'].includes(x.f) || arranged) return null;
  const rich = x.wealth === 'upper';
  const poor = x.wealth === 'low';
  const t = (id, label, text, cost) => ({ id, label, text, cost });
  if (x.c === 'JP') {
    if (x.y < 1968) return null;
    return [t('none', 'No ring', 'No ring: the yuinō gifts are enough.', 0), t('modest', 'A small diamond', 'A small diamond ring, what you could manage.', 2500),
      t('fine', 'Three months\' salary', 'A diamond ring, "three months\' salary" as the advertisements say.', rich ? 12000 : 6000)];
  }
  if (!WESTERN.includes(x.c)) return null;
  const diamonds = x.y >= (x.c === 'US' ? 1938 : 1947);
  if (BANDS.includes(x.c) && (!diamonds || x.y < 1990)) {
    return [t('none', 'No rings yet', 'No rings yet: your word, and the families\' handshake.', 0),
      t('modest', 'A pair of gold bands', 'A pair of plain gold bands, one for each of you, worn on the engagement hand until the wedding.', poor ? 500 : 900),
      t('fine', diamonds ? 'Gold bands and a diamond' : 'Heavy gold bands', diamonds ? 'Gold bands for you both, and for her a diamond as well.' : 'Heavy gold bands, engraved inside with your names and the date.', diamonds ? (rich ? 9000 : 4000) : (rich ? 4000 : 1800))];
  }
  if (diamonds) {
    const pitch = x.y < 1947 ? 'as the jewellers\' new advertising says every engagement needs' : x.y < 1980 ? 'A Diamond Is Forever, says the advertising' : 'the advertisements say two months\' salary';
    return [t('none', 'No ring for now', 'No ring for now: your word, and a ring when you can afford one.', 0),
      t('modest', poor ? 'A chip of a diamond' : 'A small diamond', poor ? 'A thin band with a chip of a diamond, bought on the jeweller\'s instalment plan.' : 'A small diamond on a gold band.', poor ? 1200 : 2500),
      t('fine', 'A diamond solitaire', `A diamond solitaire: ${pitch}.`, rich ? 15000 : poor ? 4000 : 6500)];
  }
  const victorian = x.y < 1900;
  const none = poor ? t('none', 'A love token', 'A love token instead of a ring: a coin worn smooth and engraved with your initials.', 0)
    : t('none', 'A keepsake', victorian ? 'A keepsake, not a ring: a locket with a lock of your hair.' : 'No ring: a keepsake, and your word.', 0);
  const modest = rich ? t('modest', 'Your signet', 'Your own signet ring, off your finger and onto hers, until a proper one is made.', 0)
    : t('modest', victorian ? 'A gold ring' : 'A plain gold ring', victorian ? 'A gold ring: a lover\'s knot, or a regard ring, its stones spelling REGARD.' : 'A plain gold ring, or one with a small stone.', poor ? 300 : 800);
  const fine = rich && x.y >= 1880 ? t('fine', 'A diamond ring', 'A diamond ring, the stones from the new mines at Kimberley.', 8000)
    : rich ? t('fine', 'Pearls and gold', x.y >= 1840 ? 'A gold ring set with pearls, or a serpent ring like the one Prince Albert gave the Queen.' : 'A gold ring set with pearls.', 4000)
      : t('fine', 'A ring with a stone', victorian ? 'A ring with a stone: a garnet, a turquoise or a seed pearl.' : 'A ring with a sapphire or a small diamond; big diamonds are for the rich.', poor ? 900 : 2000);
  return [none, modest, fine];
}

/** Whether a proposal to this partner comes with the ring choice: a man asking a woman, where a ring is the custom. */
export const proposesWithRing = (state, p) => state.character.gender === 'male' && p?.gender === 'female' && Boolean(ringOptions(state));

/**
 * The year a suit for breach of promise to marry ended here. UK: the Law Reform (Miscellaneous
 * Provisions) Act 1970; Ireland: the Family Law Act 1981; Australia: the Marriage Act 1976
 * amendments; New Zealand: Domestic Actions Act 1975. Approximation for America: the "heart
 * balm" acts began in Indiana and New York in 1935, and most states had followed by the 1940s;
 * Canada varied by province (Ontario 1978).
 */
export const BREACH_UNTIL = { GB: 1971, IE: 1982, AU: 1976, NZ: 1976, CA: 1978, US: 1935 };
export const breachSuitOpen = (state) => { const u = BREACH_UNTIL[cc(state)]; return Boolean(u) && yearNow(state) < u; };

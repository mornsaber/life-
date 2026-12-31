/**
 * The early years, nought to five: what the baby can't choose. ChildhoodAtHome, ChildhoodByEra and
 * LifeStages begin at about three (chores, the toy of the decade, the first day at nursery, the
 * tantrum); PeriodHealth rolls the diseases and the vaccines quietly. This file tells the first
 * years as their day had them, by era, country, faith and the family's means:
 *
 *   The rite      christening (the mother often still lying in, and churched after), Orthodox
 *                 baptism by immersion at forty days (in secret under Soviet rule), infant
 *                 dedication, the Latter-day Saint baby blessing, the brit milah on the eighth day
 *                 and the girl's naming at the Torah, the adhan in the ear and the aqiqah on the
 *                 seventh, the Hindu namakarana and mundan, the Sikh naam karan, the Japanese
 *                 oshichiya and omiyamairi, the Chinese full month, the Korean hundred days, the
 *                 Yoruba isomoloruko and the Akan outdooring, the Soviet and East German civil
 *                 naming ceremonies.
 *   Feeding       the wet nurse (Paris babies sent to the Morvan, the Russian kormilitsa in her
 *                 kokoshnik), condensed milk and the long-tube bottle, formula (SMA 1919, Similac
 *                 1920s; Britain's National Dried Milk, 1940–76), the low point of breastfeeding
 *                 about 1970 and its return; the formula companies' "milk nurses" and the Nestlé
 *                 boycott (1977); weaning foods by country. Swaddling where it lasted.
 *   The dangers   how many babies here die before one, from childMortality; the vaccines as
 *                 they came here (smallpox, the 1940 diphtheria campaign, Salk 1955, Sabin on a
 *                 sugar lump, measles 1963/1968, BCG, India's Pulse Polio 1995, the WHO's
 *                 Expanded Programme 1974); the injuries of the day (the open range before
 *                 Britain's 1908 fireguard law, aspirin before child-proof caps in 1970, the
 *                 front seat before the child-seat laws, kerosene in a soda bottle).
 *   Who minds you the nanny (Norland-trained from 1892), the ayah, the amah, the nyanya; the older
 *                 sister kept home from school; the grandmother; the child-minder with Godfrey's
 *                 Cordial; the crèche (Paris, 1844), the kindergarten (Froebel, 1837; banned in
 *                 Prussia 1851–60; America from 1856), Montessori (1907), the nursery school
 *                 (Deptford, 1914), the Soviet yasli, the Lanham Act nurseries (1943–46), the
 *                 playgroup (1961), Head Start (1965), the anganwadi (1975), the Swedish förskola.
 *   Firsts        temperament (Thomas and Chess's easy, slow-to-warm-up and difficult children,
 *                 1956); the baby toy and the picture book of the day.
 *   Memory        the earliest memory, kept and given back decades later.
 *
 * Two small choices, each once: the first-birthday grab (Korea's doljabi, China's zhuazhou) and a
 * favourite toy. Both have a quiet answer for a busy year.
 *
 * state.earlyYears = { seen: { [id]: age }, temperament, facts: { [k]: text }, memory, recalled, vaxTold: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { childMortality, healthTier } from '../health/PeriodHealth.js';
import { TRADITIONS } from '../community/Religions.js';
import { siblingsOf } from './Siblinghood.js';
import { ageOf } from './People.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 5741) ^ ((state.character.age ?? 0) * 2971 + 0x7e3 + salt)) >>> 0);
const wealth = (state) => state.people?.wealth ?? 'middle';
const upper = (state) => wealth(state) === 'upper';
const low = (state) => wealth(state) === 'low';
const birthYear = (state) => state.character.birthYear ?? yearNow(state) - state.character.age;
const boy = (state) => state.character.gender === 'male';

const ANGLO = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];
const WEST = [...ANGLO, 'FR', 'DE', 'AT', 'NL', 'BE', 'SE', 'NO', 'DK', 'FI', 'IT', 'CH', 'ES', 'PT'];
const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'KZ', 'UZ', 'EE', 'LV', 'LT'];
const EAST_BLOC = ['PL', 'CZ', 'HU', 'RO', 'BG'];
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];
const AFRICA = ['NG', 'GH', 'KE', 'TZ', 'UG', 'ET', 'ZA', 'SN', 'CI', 'ZM', 'ZW', 'MW', 'CM'];
const LATAM = ['MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'VE', 'UY', 'CU'];
const MUSLIM_LANDS = ['EG', 'PK', 'BD', 'ID', 'MY', 'TR', 'IR', 'IQ', 'SA', 'MA', 'DZ', 'TN', 'SY', 'JO', 'SN', 'AF'];
const sovietRule = (c, y) => (SOVIET.includes(c) && y >= 1922 && y < 1989) || (EAST_BLOC.includes(c) && y >= 1948 && y < 1989);

const once = (state, id) => {
  const seen = (state.earlyYears ??= { seen: {}, facts: {}, vaxTold: {} }).seen;
  if (seen[id] != null) return false;
  seen[id] = state.character.age;
  return true;
};
const fact = (state, k, v) => { (state.earlyYears.facts ??= {})[k] = v; };
/** Keep the earliest memory: the first one offered after the age of two (childhood amnesia hides the rest). */
const remember = (state, id, text) => { const e = state.earlyYears; if (!e.memory && state.character.age >= 2) e.memory = { id, text, age: state.character.age }; };

/* ------------------------------------------------------------ The rite ------------------------------------------------------------ */

/** Which tradition the baby was born into: the upbringing, or the country's way when there is none. */
function faithGroup(state) {
  const t = state.community?.upbringing ?? state.community?.faith?.traditionId ?? null;
  return { id: t, group: t ? TRADITIONS[t]?.group ?? null : null };
}

/** The naming or welcoming rite you had, told at one, in the past tense. [text, icon, short] or null. */
export function riteFor(state) {
  const c = cc(state);
  const y = birthYear(state);
  const { id, group } = faithGroup(state);
  const secretly = sovietRule(c, y);
  if (group === 'Jewish') {
    if (boy(state)) {
      return secretly
        ? ['On your eighth day a mohel came to the flat after dark, with the curtains drawn: a brit milah the state would have punished, your grandfather holding you on his knee as the sandek.', '✡️', 'A secret brit milah']
        : ['On your eighth day came the brit milah: the mohel, Elijah\'s empty chair, your grandfather as sandek holding you on a cushion, a drop of wine on your lips, and then herring and cake for everyone.', '✡️', 'Brit milah on the eighth day'];
    }
    return ['reformJewish', 'conservativeJewish'].includes(id) && y >= 1973
      ? ['Your parents held a simchat bat for you, a welcoming for a daughter, newly done in their circle: blessings, your Hebrew name, and the grandparents moved despite themselves.', '✡️', 'A simchat bat']
      : ['You were named in the synagogue on the first Sabbath: your father was called up to the Torah and your Hebrew name said aloud, and your mother\'s family brought the kiddush.', '✡️', 'Named at the Torah'];
  }
  if (group === 'Muslim' || (!group && MUSLIM_LANDS.includes(c))) {
    return ['Your father whispered the call to prayer into your right ear the hour you were born, and an aunt rubbed a chewed date on your gums. On the seventh day came the aqiqah: your head shaved, the hair weighed and its weight in silver given to the poor, and ' + (boy(state) ? 'two sheep' : 'a sheep') + ' killed for the feast.', '☪️', 'Aqiqah on the seventh day'];
  }
  if (group === 'Hindu' || (!group && ['IN', 'NP'].includes(c))) {
    return ['On the twelfth day came the namakarana: the priest drew up your horoscope, your father whispered your name into your ear, and your aunt rocked the cradle while the women sang. At six months, the first rice (annaprashana), from a silver spoon.', '🕉️', 'Namakarana and first rice'];
  }
  if (group === 'Sikh') {
    return ['At the gurdwara the Guru Granth Sahib was opened at random, and the first letter of the hymn gave your name its initial. ' + (boy(state) ? 'Singh' : 'Kaur') + ' came after it, as for everyone, and karah prashad was handed round.', '🪯', 'Naam karan at the gurdwara'];
  }
  if (c === 'JP') {
    return ['On the seventh night your name was written in brush on a sheet of paper and hung by the family altar (oshichiya), and at a month old your grandmother carried you to the shrine in a kimono for your first visit to the gods (omiyamairi).', '⛩️', 'Oshichiya and omiyamairi'];
  }
  if (c === 'KR') {
    return ['On your hundredth day, when a baby who had lived so long was thought likely to live, the family hung up the straw rope from the door and handed out white rice cakes to a hundred neighbours, for luck.', '🍚', 'The hundred days (baegil)'];
  }
  if (['CN', 'TW', 'HK', 'SG'].includes(c) || group === 'Folk') {
    // Approximation: the full-month feast was discouraged as "feudal" in the cities of the 1960s and 70s, but kept quietly in the family.
    return [c === 'CN' && y >= 1966 && y <= 1976
      ? 'At a month old you had a quiet full-month: no banquet in those years, but red-dyed eggs for the neighbours, and a milk name only the family uses.'
      : 'At a month old came your full-month feast: red-dyed eggs and ginger sent to the relatives, your first haircut, and a milk name only the family uses.', '🥚', 'The full-month feast'];
  }
  if (c === 'NG') return ['On the eighth day came your naming ceremony: an elder touched your lips with water, honey, salt, kola and pepper, one for each thing life would give you, and the family gave you more names than you will ever use.', '🍯', 'The naming on the eighth day'];
  if (c === 'GH') return ['On the eighth day you were brought outdoors for the first time, your outdooring: drops of water and then of schnapps on your tongue, so you will know truth from falsehood, and your day name, for the day of the week you were born.', '🌅', 'The outdooring'];
  if (secretly && (group === 'Christian' || !group)) {
    if (SOVIET.includes(c) && y >= 1960) return ['Officially you were named at the register office, with a band, a speech and a medal for your mother. Unofficially, your grandmother took you on the bus to a village church and had you baptised, and nobody told your father\'s work.', '☦️', 'A civil naming and a secret baptism'];
    return ['Your grandmother had you baptised quietly at a church out of town, where nobody from your parents\' work would see.', '☦️', 'A quiet baptism'];
  }
  if (id === 'orthodoxChristian' || (!group && ['GR', 'RU', 'UA', 'RS', 'BG', 'RO', 'GE', 'CY'].includes(c))) {
    return ['At forty days you were baptised: three times under the water in the font, then anointed with chrism, and named for the saint whose day you will keep instead of your birthday.', '☦️', 'Baptism at forty days'];
  }
  if (['evangelical', 'baptist', 'pentecostal', 'ifb', 'apostolic', 'churchPlant'].includes(id)) {
    return ['No baptism for babies in your parents\' church: you were dedicated instead, held up at the front while the pastor prayed over you, and baptism can wait until you choose it.', '✝️', 'A dedication'];
  }
  if (id === 'lds') return ['At a month old your father, in a circle of men from the ward, held you and gave you your name and a blessing in sacrament meeting.', '🕍', 'A baby blessing'];
  if (id === 'catholic' || id === 'tradCatholic' || (!group && ['IE', 'IT', 'ES', 'PT', 'PL', 'MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'PH', 'BE', 'AT'].includes(c))) {
    return [y < 1965
      ? 'You were baptised within the week, in case you died without it: your godparents made the promises for you, and your mother wasn\'t there, still lying in until she could be churched.'
      : 'You were baptised in the family christening gown, your godparents promising for you, and you screamed at the cold water as every baby does.', '⛪', 'Baptism'];
  }
  if (group === 'Christian') {
    return [y < 1960 ? 'You were christened at the font in the gown your father wore before you, with three godparents, and the top tier of your parents\' wedding cake was kept for the christening tea.' : 'You were christened at the font in a long white gown, and the photographs of it are better than any of you since.', '⛪', 'Christening'];
  }
  if (group === 'Buddhist' || ['TH', 'LK', 'MM', 'KH', 'LA'].includes(c)) return ['Your parents asked the monk at the temple for a name: he chose an auspicious one from the day and hour of your birth, and tied a white thread round your wrist.', '☸️', 'A name from the monk'];
  if (['KE', 'TZ', 'UG'].includes(c)) return ['You were named for a grandparent, as is the custom, and given a second name for the time and the weather of your birth.', '🌦️', 'Named for a grandparent'];
  if (WEST.includes(c) && y >= 1950) return ['No christening for you: your parents were having none of it, and a grandmother sulked about it for a year.', '🍼', 'No christening'];
  return null;
}

/* ------------------------------------------------------------ Feeding ------------------------------------------------------------ */

/** How you were fed as a baby: [text, short]. */
export function feedingFor(state) {
  const c = cc(state);
  const y = birthYear(state);
  const tier = healthTier(c);
  if (upper(state) && y < 1900) {
    if (c === 'FR') return ['A nourrice sur lieu from the Morvan lived in, in her ribboned bonnet, and nursed you while her own baby was left behind in the village.', 'A live-in wet nurse'];
    if (SOVIET.includes(c) || c === 'PL') return ['A kormilitsa, a peasant wet nurse in a red sarafan and a beaded kokoshnik, nursed you in the nursery while her own baby was left in the village.', 'A wet nurse'];
    if (ANGLO.includes(c) || ['DE', 'AT', 'IT', 'ES', 'BR'].includes(c)) return [c === 'BR' && y < 1888 ? 'You were nursed by an ama de leite, an enslaved woman whose own baby was nursed by someone else, or not at all.' : 'A wet nurse was engaged through an advertisement, a young woman with a baby of her own put out to a minder so that she could feed you.', 'A wet nurse'];
  }
  // Most babies of working Paris were put out to nurse in the provinces; the Loi Roussel (1874) tried to regulate it.
  if (c === 'FR' && y < 1914 && !upper(state)) return ['Like most babies of working Paris, you were sent by the wet-nurse bureau to a nourrice in the country for your first year, and came back a stranger to your mother.', 'A wet nurse in the country'];
  if (WEST.includes(c) && y >= 1860 && y < 1920 && !upper(state)) {
    return ['You were brought up on the bottle: condensed milk from a tin, from a glass bottle with a long rubber tube that the doctors called a murder bottle because it could never be got clean.', 'Condensed milk and the bottle'];
  }
  if (c === 'GB' && y >= 1940 && y < 1976) return ['You were raised on National Dried Milk, the tins from the clinic, with cod liver oil and orange juice from the welfare foods, and weighed every week on the clinic scales.', 'National Dried Milk'];
  if (tier === 'rich' && y >= 1945 && y < 1980) return ['You were bottle-fed on formula by the clock, every four hours and not before, as the doctors advised then, and fed mashed food from a jar at three months.', 'Formula, by the clock'];
  if (tier !== 'rich' && y >= 1965 && y < 1985 && !low(state)) return ['A "milk nurse" from the formula company came round the maternity ward with free tins, and your mother, proud to afford it, put you on the bottle.', 'Formula from the ward'];
  if (tier === 'rich' && y >= 1980) return ['Your mother breastfed you, as the health visitor said ("breast is best"), and then a cup of mashed food at six months.', 'Breastfed'];
  if (SOUTH_ASIA.includes(c)) return ['Your mother nursed you until you were nearly two, and you were weaned on khichdi, rice and lentils cooked soft, from your grandmother\'s fingers.', 'Breastfed, then khichdi'];
  if (['CN', 'TW', 'HK', 'SG', 'VN'].includes(c)) return ['Your mother nursed you, and you were weaned on rice congee and egg yolk.', 'Breastfed, then congee'];
  if (c === 'JP') return ['Your mother nursed you, and you were weaned on okayu, rice gruel, from a tiny lacquer bowl.', 'Breastfed, then rice gruel'];
  if (AFRICA.includes(c)) return [`Your mother nursed you, carried on her back wherever she worked, and you were weaned on ${c === 'NG' ? 'ogi, fermented maize pap' : ['KE', 'TZ', 'UG'].includes(c) ? 'uji, millet porridge' : 'maize porridge'}.`, 'Breastfed, carried on her back'];
  if (SOVIET.includes(c)) return ['Your mother nursed you, and you were weaned on semolina kasha.', 'Breastfed, then kasha'];
  if (LATAM.includes(c)) return ['Your mother nursed you, and your grandmother wanted you fed on atole and broth from the first month.', 'Breastfed'];
  if (MUSLIM_LANDS.includes(c)) return ['Your mother nursed you for the two full years the Quran speaks of, and you were weaned on rice cooked soft in broth.', 'Breastfed two years'];
  if (WEST.includes(c) && y < 1860) return ['Your mother nursed you, and from a few months you were fed pap, bread boiled in water and milk, from a little pewter pap boat.', 'Breastfed, then pap'];
  // Approximation: Gerber's strained foods from 1928 in America; Glaxo's Farex cereal in the 1930s in Britain and the dominions.
  if (c === 'US' && y >= 1928) return ['Your mother nursed you for a few months, and then it was Gerber strained peas from a little glass jar.', 'Breastfed, then jars'];
  if (['GB', 'AU', 'NZ', 'IE'].includes(c) && y >= 1934) return ['Your mother nursed you, and then weaned you on Farex and rusks.', 'Breastfed, then Farex'];
  return ['Your mother nursed you herself, and you were weaned on bread soaked in milk.', 'Breastfed'];
}

/** Swaddling where it lasted: Russia and Eastern Europe, Turkey, China, the American revival. */
function swaddleFor(state) {
  const c = cc(state);
  const y = birthYear(state);
  if ([...SOVIET, ...EAST_BLOC].includes(c) && y < 1995) return 'For the first months you were swaddled tight as a parcel, arms and all, so that your legs would grow straight.';
  if (c === 'TR' && y < 1990) return 'You were bound in a kundak, a tight swaddle, with salt rubbed on your skin against sweating.';
  if (c === 'CN' && y < 1980) return 'You were wrapped tight in a quilted bundle tied with a cord, your legs held straight.';
  if (['IT', 'ES', 'PT'].includes(c) && y < 1910 && !upper(state)) return 'You were bound in swaddling bands from neck to toe, as babies here still were, and hung on a peg while your mother worked.';
  if (['US', 'GB', 'AU', 'CA'].includes(c) && y >= 2002) return 'The midwife taught your parents to swaddle you, which was back in fashion: arms in, tight, a burrito.';
  return null;
}

/* ------------------------------------------------------------ Danger ------------------------------------------------------------ */

/** How many babies born here this year die before one: "one in N". */
export function infantOdds(state) {
  const r = childMortality(state, 0);
  return Math.max(2, Math.round(1 / Math.max(0.002, r)));
}
function mortalityLine(state) {
  const n = infantOdds(state);
  const c = cc(state);
  if (n <= 8) return `Your first summer was the dangerous one: one baby in ${n} here dies before its first birthday, of the summer diarrhoea, fevers and convulsions. Your mother kept you in the shade and boiled everything, and you lived.`;
  if (n <= 20) return `One baby in ${n} here still dies before the age of one. Your mother lost count of the nights she sat up with you through a fever${healthTier(c) === 'poor' ? ', with the healer\'s charm tied to your wrist' : ''}.`;
  if (n <= 60) return `One baby in ${n} here dies before the age of one; the clinic weighs you every month, and every gain is written in a little book.`;
  return null;
}

/** A vaccine given, as it came here: [text, icon] or null for none worth telling. */
export function vaccineLine(state, id) {
  const c = cc(state);
  const y = yearNow(state);
  const poor = healthTier(c) === 'poor';
  if (id === 'smallpox') {
    if (['US', 'GB'].includes(c) && y >= 1972) return null;
    if (c === 'GB' && y >= 1853 && y < 1948) return ['The public vaccinator scratched cowpox into your arm, as the law of 1853 required within three months of birth: it blistered, scabbed, and left four little scars you will show people all your life.', '💉'];
    if (SOUTH_ASIA.includes(c) && y < 1950) return ['The vaccinator came to the village with his lancet, and your grandmother made an offering to Shitala Mata, the goddess of the pox, just in case. A scar on your arm marks it still.', '💉'];
    // Arm-to-arm vaccination (lymph from another baby's blister) gave way to calf lymph in the 1890s (Britain's glycerinated calf lymph, 1898).
    if (y < 1898 && WEST.includes(c)) return ['The vaccinator took lymph from the blister on another baby\'s arm and scratched it into yours, arm to arm, as it was done then.', '💉'];
    if (['DE', 'AT'].includes(c) && y >= 1874) return ['You were vaccinated against smallpox before your first birthday, as the Reich vaccination law of 1874 required, and the certificate went in the family papers.', '💉'];
    if (c === 'US' && y >= 1900) return ['You were vaccinated against smallpox, because no school here will take a child without the scar.', '💉'];
    if (c === 'JP') return ['You had your shutō, the smallpox vaccination, at the ward office, and cried at the scratch.', '💉'];
    if (poor) return ['The vaccinator came round with his lancet and his register, and scratched the smallpox vaccine into your arm on the doorstep.', '💉'];
    return ['You were vaccinated against smallpox: a scratch on the upper arm, a blister, and the round scar everyone of your generation has.', '💉'];
  }
  if (id === 'diphtheria') {
    if (state.periodHealth?.vaccinated?.whoopingCough != null) return null; // told as the triple
    if (c === 'US' && y < 1940) return ['You had the diphtheria toxin-antitoxin, three injections a week apart, at the board of health clinic.', '💉'];
    if (c === 'GB' && y >= 1940 && y < 1950) return ['You had the diphtheria jab in the government\'s great campaign: posters on every hoarding said "Diphtheria is deadly", and the deaths fell by nine-tenths within a few years.', '💉'];
    return ['You had the diphtheria injection, the one that ended the croup that strangled children.', '💉'];
  }
  if (id === 'whoopingCough') {
    if (poor && y >= 1974) return ['The vaccination team of the Expanded Programme came to the clinic, and you had your three doses of DTP, marked on a card your mother kept in a plastic bag.', '💉'];
    return [c === 'US' ? 'You had your DTP shots, diphtheria, tetanus and whooping cough in one, and a red sore leg after each.' : 'You had the triple jab, diphtheria, tetanus and whooping cough, in the clinic with the other mothers watching.', '💉'];
  }
  if (id === 'polio') {
    if (c === 'IN' && y >= 1995) return ['On Pulse Polio Sunday a volunteer put two drops in your mouth at a booth by the bus stand and marked your little finger with ink.', '💧'];
    if (c === 'JP' && y >= 1961 && y < 1964) return ['After the mothers of Japan marched for it, the government flew in the Soviet oral vaccine in 1961, and you swallowed it in a spoon of syrup.', '💧'];
    if (['GB', 'IE', 'AU', 'NZ'].includes(c) && y >= 1962) return ['You had the polio vaccine on a sugar lump at the clinic, the only medicine you ever asked for twice.', '🍬'];
    if (c === 'US' && y >= 1955 && y < 1962) return ['You had the Salk polio shot, the one the whole country had waited for, and your mother cried in the car park.', '💉'];
    return [poor ? 'The vaccination team came through with the polio drops, two in the mouth, and a mark in the register.' : 'You had the polio vaccine, drops in the mouth.', '💧'];
  }
  if (id === 'measles') {
    if (c === 'US' && y < 1971) return ['You had the new measles shot, licensed in 1963, and missed the disease every older child had.', '💉'];
    if (c === 'GB' && y < 1988) return ['You had the measles jab, offered here from 1968, though half the mothers on the street didn\'t bother.', '💉'];
    return [y >= 1971 && healthTier(c) === 'rich' ? 'You had the MMR, measles, mumps and rubella in one jab, and screamed the clinic down.' : 'You had the measles vaccine.', '💉'];
  }
  if (id === 'tuberculosis') {
    if (['US', 'GB', 'NL'].includes(c)) return null;
    if (c === 'JP' && y >= 1967) return ['You had the BCG with the stamp, nine little needles at once, which leaves the grid of dots every Japanese arm has.', '💉'];
    if (c === 'FR' && y >= 1950) return ['You had the BCG, compulsory here since 1950, with a tuberculin test before it.', '💉'];
    return [SOVIET.includes(c) ? 'You had the BCG in the maternity home before you went home, and the little raised scar on your left shoulder marks you as born here.' : 'You had the BCG against tuberculosis, which leaves its small round scar on the arm.', '💉'];
  }
  return null;
}

/** A childhood injury of the day: [id, text, health, memory]. */
function injuryFor(state, rng) {
  const c = cc(state);
  const y = yearNow(state);
  const pool = [];
  if (y < 1930) pool.push(['range', `You pulled yourself up on the fender and fell against the kitchen range. The burn on your hand healed into a shiny scar${c === 'GB' && y >= 1909 ? ', and a neighbour reminded your mother the law now wanted a fireguard' : ''}.`, -4, 'the hot iron of the range, and being held under the pump']);
  pool.push(['kettle', 'You pulled the cord of the kettle and scalded your arm. Butter on it, as everyone did then, which only made it worse.', -3, 'the kettle coming down, and the shouting']);
  if (['US', 'CA'].includes(c) && y >= 1900 && y < 1970) pool.push(['aspirin', 'You found the aspirin and ate them like sweets. A doctor pumped your stomach, and your father put a lock on the cabinet.', -4, 'the white tiles of a hospital, and a tube']);
  if (healthTier(c) === 'rich' && y >= 1955 && y < 1985) pool.push(['dashboard', 'You rode standing up on the front seat, as children did then, and when your father braked hard you went into the dashboard. Stitches in your chin.', -3, 'the dashboard coming at you, and the smell of the car']);
  if ((AFRICA.includes(c) || SOUTH_ASIA.includes(c)) && y >= 1920) pool.push(['kerosene', 'You drank kerosene from a soda bottle on the kitchen floor. A day of coughing, a frightening night, and you were spared.', -6, 'the taste of kerosene and your mother\'s face']);
  if (AFRICA.includes(c) || SOUTH_ASIA.includes(c) || y < 1920) pool.push(['fire', 'You toddled too close to the cooking fire and burned your foot. Your grandmother put a paste of herbs on it.', -3, 'the cooking fire, and your grandmother\'s cool hands']);
  pool.push(['elbow', 'Swung by the arms between two grown-ups, you came out of it with your elbow popped out. The doctor clicked it back in a second.', -1, 'the click in your elbow and an ice cream after']);
  pool.push(['stairs', y >= 1950 ? 'You went head first down the stairs before the gate was fixed: a lump like an egg and a night of being woken every hour.' : 'You fell down the stairs and split your eyebrow. The scar is still there.', -2, 'tumbling down the stairs']);
  if (y < 1960 || ['IN', 'NG', 'KE', 'BD'].includes(c)) pool.push(['water', `You toppled into the ${y < 1900 ? 'water butt' : 'pond'} and an older child pulled you out by the hair.`, -2, 'green water closing over you, and being pulled out by the hair']);
  return rng.pick(pool);
}

/* ------------------------------------------------------------ Who minds you ------------------------------------------------------------ */

/** What a grandmother is called here (your father's mother, as a rule, where the words differ). */
const GRAN = { IN: 'Your dadi, your father\'s mother,', PK: 'Your dadi', BD: 'Your dadi', CN: 'Your nainai', TW: 'Your ama', KR: 'Your halmeoni', VN: 'Your bà nội', EG: 'Your teta', TR: 'Your babaanne', NG: 'Your iya-iya', GH: 'Your nana', KE: 'Your cucu', MX: 'Your abuela', ES: 'Your abuela', BR: 'Your avó', PT: 'Your avó', IT: 'Your nonna', GR: 'Your yiayia' };

/** Who looked after you while your mother worked or ran the house: [text, short]. */
export function minderFor(state) {
  const c = cc(state);
  const y = yearNow(state);
  const sister = siblingsOf(state).find((p) => p.gender === 'female' && ageOf(state, p) >= 7 && ageOf(state, p) <= 14);
  if (upper(state) && y < 1960) {
    if (['GB', 'IE', 'AU', 'NZ', 'CA'].includes(c)) return [`You lived upstairs in the nursery with ${y >= 1892 ? 'a Norland-trained nanny in a brown uniform' : 'Nanny'} and a nursery maid, and were brought down to the drawing room for an hour after tea to see your parents.`, 'Nanny and the nursery'];
    if (['IN', 'PK', 'BD', 'LK', 'MY', 'SG', 'KE'].includes(c) && y < 1950) return ['An ayah carried you everywhere, sang to you in her own language, and slept on a mat by your cot. Her language was your first.', 'An ayah'];
    if (['CN', 'HK'].includes(c) && y < 1950) return ['An amah in a white tunic and black trousers raised you; your mother visited the nursery.', 'An amah'];
    if (SOVIET.includes(c) && y < 1918) return ['A nyanya, an old peasant nurse who had raised your father too, told you fairy tales of Baba Yaga and crossed you before sleep.', 'A nyanya'];
    if (c === 'ZA') return ['A nanny who lived in a room at the back of the yard raised you, her own children far away with their grandmother in the country.', 'A nanny'];
    if (c === 'US') return ['A nurse, an Irish girl in a starched apron, wheeled you round the park in a wicker perambulator.', 'A nurse'];
    return ['A nursemaid looked after you; your mother saw you before dinner.', 'A nursemaid'];
  }
  if (SOVIET.includes(c) && y >= 1930 && y < 1992) return ['At a year old you went to the yasli, the factory crèche, from seven in the morning, so that your mother could go back to the shop floor; at weekends your babushka took you.', 'The yasli and babushka'];
  if (c === 'CN' && y >= 1958 && y <= 1960) return ['The commune set up a nursery so that every mother could work in the fields; twenty babies on a kang, one old woman, and not enough food.', 'The commune nursery'];
  if (c === 'CN' && y >= 1953 && y < 1995 && !low(state)) return ['Your parents\' work unit ran a nursery; for a while you boarded there all week and came home on Saturday nights.', 'The work-unit nursery'];
  if (c === 'IL' && y >= 1920 && y < 1990 && sideRng(state, 3).chance(0.15)) return ['On the kibbutz you slept in the children\'s house with the other babies, and your parents came to you for the hours after work.', 'The kibbutz children\'s house'];
  if (c === 'US' && y >= 1943 && y <= 1945 && !upper(state)) return ['Your mother went to work at the war plant, and you went to a nursery the government paid for under the Lanham Act, with cots in rows and milk at ten.', 'A wartime nursery'];
  if (WEST.includes(c) && y < 1910 && low(state)) {
    if (sister) return [`Your sister ${sister.firstName} was kept home from school to mind you, and carried you about on her hip all day.`, `Your sister ${sister.firstName}`];
    if (['GB', 'US'].includes(c)) return ['Your mother went back to the mill, and you were left with an old woman down the street for a few pence a week, who kept her babies quiet with Godfrey\'s Cordial, opium and treacle.', 'A child-minder'];
    if (['FR', 'DE', 'BE'].includes(c)) return ['Your mother went back to the mill, and you were left with an old woman down the street for a few coins a week, who kept her babies quiet with a poppy-head soother.', 'A child-minder'];
  }
  if (sister && (healthTier(c) === 'poor' || y < 1930)) return [`Your big sister ${sister.firstName} carried you on her back while she did the chores, and you thought she was a grown-up.`, `Your sister ${sister.firstName}`];
  if (SOUTH_ASIA.includes(c) || ['CN', 'TW', 'KR', 'VN', 'EG', 'TR', 'NG', 'GH', 'KE', 'MX', 'BR', 'IT', 'ES', 'PT', 'GR'].includes(c) || y < 1950) {
    const gran = GRAN[c];
    return [gran ? `${gran} minded you while the others worked: you learned her songs, her sayings and her way of telling the neighbours off.` : y < 1950 && WEST.includes(c) && !upper(state) ? 'Your grandmother minded you while your mother took in washing: you sat under the table among the baskets, sucking a crust.' : 'Your grandmother minded you while the others worked: you learned her songs, her sayings and her way of telling the neighbours off.', 'Your grandmother'];
  }
  if (healthTier(c) === 'rich' && y >= 1975) return [c === 'SE' || c === 'DK' || c === 'NO' || c === 'FI' ? 'At one you started at the daghem, the municipal day nursery, like nearly everyone you know.' : 'You went to a childminder\'s house, then a day nursery, and your mother cried more than you did.', 'Day nursery'];
  return ['Your mother stayed at home with you, as most did then; you followed her round the house all day.', 'Your mother, at home'];
}

/** The first school before school, if any, at three or four: [text, short]. */
export function preschoolFor(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (['DE', 'AT', 'CH'].includes(c)) {
    if (c === 'DE' && y >= 1851 && y < 1860) return null; // Prussia banned the kindergarten as godless, 1851–60.
    if (y >= 1840 && (y >= 1920 || !low(state))) return ['You started at the Kindergarten, Froebel\'s children\'s garden, with its songs, its wooden blocks and spheres, and a patch of earth to grow beans in.', 'Kindergarten'];
  }
  if (c === 'FR' && y >= 1844) return [y >= 1881 ? 'At three you started at the école maternelle, in a smock, with a nap on a camp bed after lunch.' : 'You were taken in at the crèche, the first of their kind were here, run by the sisters.', y >= 1881 ? 'École maternelle' : 'Crèche'];
  if (c === 'IT' && y >= 1907 && !low(state) && sideRng(state, 4).chance(y < 1968 ? 0.25 : 0.6)) return [y < 1968 ? 'You went to a Montessori Casa dei Bambini: child-sized chairs, sandpaper letters, and you poured your own water.' : 'You went to the new state scuola materna in a checked pinafore.', y < 1968 ? 'A Montessori school' : 'Scuola materna'];
  if (c === 'US' && y >= 1965 && low(state)) return ['You went to Head Start, the new federal preschool: a hot lunch, a nurse, a dentist, and a teacher who read to you every day.', 'Head Start'];
  if (c === 'US' && y >= 1856 && y < 1900 && !low(state)) return ['You went to one of the new kindergartens, Froebel\'s idea from Germany, with paper-folding, sewing cards and circle songs.', 'Kindergarten'];
  if (c === 'GB') {
    if (y >= 1998) return ['You had your free nursery place at four, mornings at a nursery class with sand, paint, and a coat peg with your picture on it.', 'Nursery class'];
    if (y >= 1962) return ['Your mother took you to the playgroup in the church hall, run by the mothers on a rota, with a wobbly Wendy house.', 'Playgroup'];
    if (y >= 1914 && low(state) && sideRng(state, 5).chance(0.3)) return ['You went to the open-air nursery school, after the McMillan sisters\' one in Deptford: a bath, a meal, and a sleep in the garden.', 'Nursery school'];
    return null;
  }
  if (c === 'JP' && y >= 1900) return [y >= 1960 || !low(state) ? 'You started at the yōchien in a yellow hat and a smock, and learned to bow, line up and sing for the sports day.' : 'You went to the hoikuen, the day nursery, from early in the morning while your mother worked.', y >= 1960 || !low(state) ? 'Yōchien' : 'Hoikuen'];
  if (['SE', 'NO', 'DK', 'FI'].includes(c) && y >= 1975) return ['At the förskola you spent the day outdoors whatever the weather, in an all-in-one suit, with naps in a pram in the snow.', 'Förskola'];
  if (c === 'IN' && y >= 1975 && low(state)) return ['You went to the anganwadi, the village centre, for a hot meal, a weighing, and rhymes chanted on a mat.', 'Anganwadi'];
  if (SOVIET.includes(c) && y >= 1930 && y < 1992) return ['At three you moved up to the detsky sad, the kindergarten: semolina porridge, a nap in rows, and a concert for New Year dressed as a snowflake or a bunny.', 'Detsky sad'];
  if (healthTier(state.character.countryId) === 'rich' && y >= 1965) return ['You went to the nursery school mornings: finger paint, a nap, and your first friend.', 'Nursery school'];
  return null;
}

/* ------------------------------------------------------------ Toys and books ------------------------------------------------------------ */

/** The baby toy of the day: [id, name, text]. */
export function babyToyFor(state) {
  const c = cc(state);
  const y = yearNow(state);
  const L = [];
  if (y < 1910 && upper(state)) L.push(['coral', 'a silver rattle', 'Your rattle was silver, with bells and a stick of coral to cut your teeth on, a christening present.']);
  if (y < 1940 && WEST.includes(c) && !low(state)) L.push(['ark', 'a wooden Noah\'s Ark', 'You had a wooden Noah\'s Ark, made in the Erzgebirge, the animals two by two: the Sunday toy, allowed on Sundays.']);
  if (y < 1950) L.push(['rag', 'a rag doll', 'Your first toy was a rag doll stitched from old dresses, with button eyes.']);
  if (c === 'US' && y < 1930 && low(state)) L.push(['husk', 'a corn-husk doll', 'Your doll was made of corn husks and twine.']);
  if ([...SOVIET, 'PL'].includes(c) && y >= 1900) L.push(['matryoshka', 'a matryoshka', 'You had a painted matryoshka, and spent hours opening and shutting the dolls inside her.']);
  if (c === 'US' && y >= 1931) L.push(['pull', 'a Fisher-Price pull toy', y >= 1962 ? 'Your favourite was the Fisher-Price Chatter Telephone, the one with eyes that roll as you pull it.' : 'You dragged a Fisher-Price wooden pull toy everywhere, clacking.']);
  if (c === 'US' && y >= 1952 && y < 1980) L.push(['potato', 'Mr. Potato Head', 'Mr. Potato Head: you put his ears where his nose should go.']);
  if (WEST.includes(c) && y >= 1956) L.push(['playdoh', 'Play-Doh', 'Play-Doh: you ate a little of it, as everyone does.']);
  if (WEST.includes(c) && y >= 1969) L.push(['duplo', 'Duplo', 'A tub of Duplo: big bricks, made for your hands and too big to swallow.']);
  if (c === 'FR' && y >= 1961) L.push(['sophie', 'Sophie la girafe', 'Sophie la girafe, the rubber giraffe every French baby chews.']);
  if (c === 'SE' && y >= 1958) L.push(['brio', 'a BRIO railway', 'A wooden BRIO railway on the floor, a magnet on every wagon.']);
  if (['DE', 'AT', 'CH'].includes(c) && y >= 1974) L.push(['playmobil', 'Playmobil', 'Playmobil figures with hands made to grip, and a farm to put them on.']);
  if (SOVIET.includes(c) && y >= 1970 && y < 1995) L.push(['cheburashka', 'a Cheburashka', 'A plush Cheburashka with enormous ears, from the cartoon.']);
  if (c === 'JP' && y < 1970) L.push(['kokeshi', 'a kokeshi doll', 'A wooden kokeshi doll, round-headed, from a hot-spring town.']);
  if (c === 'JP' && y >= 1988) L.push(['anpanman', 'an Anpanman', 'An Anpanman doll, the hero with a head made of bread.']);
  if (c === 'GB' && y >= 2004) L.push(['peppa', 'a Peppa Pig', 'A Peppa Pig, carried by one leg everywhere.']);
  if (AFRICA.includes(c) && y < 2000) L.push(['wire', 'a wire car', 'Your best toy was a car your brother bent from wire, pushed along on a long stick.']);
  if (SOUTH_ASIA.includes(c)) L.push(['clay', 'a clay rattle', 'A painted clay rattle from the fair, and later a wooden cart with a string.']);
  if (y >= 1903 && WEST.includes(c)) L.push(['teddy', 'a teddy bear', 'Your teddy bear, worn bald where you hold him.']);
  return L.length ? L[sideRng(state, 7).int(0, L.length - 1)] : ['blanket', 'a blanket', 'An old blanket, sucked at one corner.'];
}

/** The picture book read to you, or the tale told: [text, short] or null. */
export function storyFor(state) {
  const c = cc(state);
  const y = yearNow(state);
  const reads = !low(state) || y >= 1950;
  if (reads) {
    if (['DE', 'AT', 'CH'].includes(c) && y >= 1846) return ['You were read Struwwelpeter until you were terrified of the tailor with the great long scissors who cuts off thumb-suckers\' thumbs.', 'Struwwelpeter'];
    if (c === 'NL' && y >= 1956) return ['Nijntje, Miffy, was read to you every night, the little white rabbit in thick black lines.', 'Nijntje'];
    if (c === 'FR' && y >= 1932) return ['You knew Babar by heart, the little elephant who goes to Paris, buys a green suit and becomes king.', 'Babar'];
    if (c === 'US' && y >= 1948) return [y >= 1970 ? 'Your bedtime books: Goodnight Moon, The Very Hungry Caterpillar, and Where the Wild Things Are, which you made your parents roar.' : 'Goodnight Moon every night, saying goodnight to the bowl full of mush, and a Little Golden Book from the supermarket.', 'Goodnight Moon'];
    if (c === 'US' && y >= 1902) return ['You were read Peter Rabbit, and worried about Mr. McGregor\'s rake.', 'Peter Rabbit'];
    if (['GB', 'IE', 'AU', 'NZ', 'CA'].includes(c) && y >= 1903) return [y >= 2000 ? 'You knew The Gruffalo by heart and corrected anyone who got a word wrong.' : y >= 1972 ? 'Mr Men books in a pile by the bed, and Peter Rabbit when Granny read.' : 'Your grandmother read you The Tale of Peter Rabbit, in the little book with the pictures, until the spine broke.', y >= 2000 ? 'The Gruffalo' : 'Peter Rabbit'];
    if (SOVIET.includes(c) && y >= 1924) return ['You were read Chukovsky: Moidodyr the washbasin chasing the dirty boy, and Doctor Aybolit in Africa.', 'Chukovsky'];
    if (c === 'JP' && y >= 1963) return [y >= 1975 ? 'Your picture books: Guri and Gura, the field mice who bake a giant cake, and Anpanman.' : 'Guri and Gura, the field mice who bake a giant sponge cake in the forest.', 'Guri and Gura'];
    if (c === 'SE' && y >= 1946) return ['You were read Pippi Longstocking, and asked to have a horse on the porch.', 'Pippi Longstocking'];
  }
  if (SOUTH_ASIA.includes(c)) return ['Your grandmother told you the Panchatantra stories at bedtime, the monkey and the crocodile, the lion and the clever hare.', 'Panchatantra tales'];
  if (c === 'GH') return ['In the evenings the old people told Anansi stories, the spider who outwits the sky god.', 'Anansi stories'];
  if (['CN', 'TW'].includes(c)) return ['Your grandmother told you about the Monkey King, who stole the peaches of immortality.', 'The Monkey King'];
  return null;
}

/* ------------------------------------------------------------ Temperament ------------------------------------------------------------ */

/** Thomas and Chess's New York Longitudinal Study (from 1956): about 40% easy, 15% slow to warm up, 10% difficult, the rest a mix. */
export const TEMPERAMENTS = {
  easy: { label: 'An easy baby', text: 'An easy baby, the family says: you slept, fed, smiled at strangers, and took your first steps without a fuss.', stats: { happiness: 2 } },
  slow: { label: 'Slow to warm up', text: 'A watchful baby: you hid your face from strangers, took a long look at everything new, and walked late, but surely, when you were ready.', stats: { smarts: 1 } },
  spirited: { label: 'A spirited baby', text: 'A difficult baby, the family says, though they say it fondly: you screamed for hours, slept in snatches, and climbed out of the cot at ten months.', stats: { fitness: 1, stress: 1 } },
  mixed: { label: 'A bit of everything', text: 'Not an easy baby and not a hard one: you crawled backwards for a month before you got the hang of forwards.', stats: {} },
};
const pickTemperament = (rng) => rng.weighted([['easy', 40], ['slow', 15], ['spirited', 10], ['mixed', 35]], ([, w]) => w)[0];

/* ------------------------------------------------------------ The grab ------------------------------------------------------------ */

/** The first-birthday grab: Korea's doljabi and China's zhuazhou. */
function grabOptions(state) {
  const y = yearNow(state);
  const c = cc(state);
  return [
    { id: 'book', label: c === 'KR' ? '📕 The book and the brush' : '📕 The book and the writing brush', hint: 'A scholar' },
    { id: 'money', label: c === 'KR' ? '🍚 The rice and the money' : '🪙 The coins and the abacus', hint: 'Riches' },
    { id: 'thread', label: '🧵 The skein of thread', hint: 'A long life' },
    y >= 1990 ? { id: 'mic', label: '🎤 The toy microphone', hint: 'A star' } : { id: 'bow', label: c === 'KR' ? '🏹 The bow and arrow' : '🗡️ The little sword', hint: 'A soldier' },
    { id: 'wait', label: '😶 Just sit and look at it all', hint: 'Grab nothing' },
  ];
}
const GRAB_TEXT = {
  book: ['You grabbed the book, and your grandfather announced a scholar in the family.', { smarts: 1 }],
  money: ['You grabbed the money, and the whole room laughed and cheered: a rich one.', { happiness: 1 }],
  thread: ['You grabbed the thread, and your grandmother wept: a long life.', { health: 1 }],
  mic: ['You grabbed the microphone, and your mother filmed it on her phone for the relatives.', { looks: 1 }],
  bow: ['You grabbed the weapon, and your uncle said a general.', { fitness: 1 }],
  wait: ['You sat on the mat looking at everything until you were hungry, and then cried.', {}],
};

/* ------------------------------------------------------------ The tick ------------------------------------------------------------ */

function told(ctx, text, icon, kind = 'info', stats = {}) {
  ctx.log(text, icon, kind);
  for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
}

export function earlyYearsTick(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  if (!state.character.alive || y > PRESENT) return;
  state.earlyYears ??= { seen: {}, facts: {}, vaxTold: {} };
  const e = state.earlyYears;
  e.vaxTold ??= {};
  const rng = sideRng(state);
  const c = cc(state);

  // Decades later, the earliest memory comes back, once or twice.
  if (age >= 30) {
    if (age >= 35 && e.memory && (e.recalled ?? 0) < 2 && age - (e.lastRecall ?? 0) >= 12 && rng.chance(0.07)) {
      e.recalled = (e.recalled ?? 0) + 1;
      e.lastRecall = age;
      const cue = rng.pick(['A smell in a stranger\'s kitchen brought it back', 'Out of nowhere, on a bus, it came back', 'Holding a small child, you remembered', 'Something in a film brought it back']);
      told(ctx, `${cue}: your earliest memory, ${e.memory.text}, from when you were ${e.memory.age}.`, '🫧', 'info', { happiness: 1 });
    }
    if (e.toyKept && !e.toyFound && rng.chance(0.04)) {
      e.toyFound = true;
      told(ctx, `Clearing out a cupboard, you found ${e.toyKept}, the one you carried everywhere at two: worn to the threads, and you couldn't throw it away.`, '🧸', 'info', { happiness: 2 });
    }
    return;
  }
  if (age < 1 || age > 5) return;

  // The vaccines given this year, as they came here.
  const vax = state.periodHealth?.vaccinated ?? {};
  for (const [id, at] of Object.entries(vax)) {
    if (at == null || at > 5 || e.vaxTold[id]) continue;
    e.vaxTold[id] = true;
    const line = vaccineLine(state, id);
    if (line) { ctx.log(line[0], line[1], 'info'); if (id === 'smallpox' || id === 'tuberculosis') remember(state, 'jab', 'the sting of the needle, and a sweet afterwards'); }
  }

  if (age === 1) {
    if (!e.temperament) {
      e.temperament = pickTemperament(rng);
      const t = TEMPERAMENTS[e.temperament];
      told(ctx, t.text, '👶', 'info', t.stats);
    }
    const rite = riteFor(state);
    if (rite && once(state, 'rite')) { told(ctx, rite[0], rite[1], 'milestone', { happiness: 1 }); fact(state, 'rite', rite[2]); }
    const fed = feedingFor(state);
    if (once(state, 'fed')) { ctx.log(fed[0], '🍼', 'info'); fact(state, 'fed', fed[1]); }
    const sw = swaddleFor(state);
    if (sw && once(state, 'swaddle')) ctx.log(sw, '👶', 'info');
    // The first-birthday grab.
    const grabHere = c === 'KR' ? !(y >= 1950 && y <= 1953) : ['CN', 'TW', 'HK'].includes(c) ? !(c === 'CN' && y >= 1966 && y <= 1976) : false;
    if (grabHere && state.prompts.length < 3 && once(state, 'grab')) {
      ctx.prompt({ type: 'earlyYears.grab', icon: '🎂', title: c === 'KR' ? 'Doljabi' : 'Zhuazhou', text: `Your first birthday. You have been set down on a mat${c === 'KR' ? ' in a tiny hanbok' : ' in your new clothes'}, and in front of you lie a book, money, a skein of thread and more. Whatever you grab, the family says, is your future.`, options: grabOptions(state) });
    }
    return;
  }

  if (age === 2) {
    const m = mortalityLine(state);
    if (m && once(state, 'mortality')) ctx.log(m, '🕯️', 'info');
    const who = minderFor(state);
    if (once(state, 'minder')) { ctx.log(who[0], '🧑‍🍼', 'info'); fact(state, 'minder', who[1]); remember(state, 'minder', who[1] === 'Your grandmother' ? 'your grandmother singing as she worked' : who[1] === 'Nanny and the nursery' ? 'the nursery fireguard and Nanny\'s starched apron' : `being looked after by ${who[1].replace(/^A |^An /, 'a ').replace(/^Your /, 'your ').replace(/^The /, 'the ')}`); }
    const toy = babyToyFor(state);
    if (once(state, 'babyToy')) { ctx.log(toy[2], '🧸', 'info'); fact(state, 'toy', toy[1]); }
    // A favourite toy: the only thing a two-year-old gets to decide.
    if (state.prompts.length < 3 && rng.chance(0.45) && once(state, 'comfort')) {
      ctx.prompt({ type: 'earlyYears.toy', icon: '🧸', title: 'Your Favourite', text: `You have decided that ${toy[1]} is yours and yours alone. It goes to bed with you, to the table and to the bath.`, data: { toy: toy[1] }, options: [
        { id: 'keep', label: '🫂 Never let go of it', hint: 'Comfort; it gets very worn' },
        { id: 'share', label: '🤲 Let the baby have a turn', hint: 'Generous, briefly' },
        { id: 'pass', label: '🙂 Leave it in the toy box', hint: 'On to the next thing' },
      ] });
    }
  }

  if (age === 3 || age === 4) {
    const pre = preschoolFor(state);
    if (pre && once(state, 'preschool')) { ctx.log(pre[0], '🏫', 'info'); fact(state, 'preschool', pre[1]); if (e.temperament === 'slow') ctx.stat('stress', 1); }
    const story = age === 3 ? storyFor(state) : null;
    if (story && once(state, 'story')) { told(ctx, story[0], '📖', 'info', { smarts: 1 }); fact(state, 'story', story[1]); remember(state, 'story', `being read ${story[1]}, half asleep`); }
  }

  // One injury in the early years, likelier for a climber.
  if (age >= 1 && age <= 5 && !e.seen.injury && rng.chance(e.temperament === 'spirited' ? 0.16 : 0.09)) {
    const [id, text, health, mem] = injuryFor(state, rng);
    once(state, 'injury');
    told(ctx, text, '🩹', 'warn', { health });
    fact(state, 'injury', id);
    remember(state, 'injury', mem);
  }

  // By five, an earliest memory, even an ordinary one.
  if (age === 5 && !e.memory) {
    const ordinary = y < 1920 ? 'the smell of coal smoke and your mother\'s apron' : y < 1970 ? 'the pattern of the lino in the kitchen, and the wireless playing' : 'the colour of your bedroom curtains in the morning light';
    e.memory = { id: 'ordinary', text: ordinary, age: 3 };
  }
}

export const EarlyYearsResolvers = {
  grab(ctx, data, optionId) {
    const [text, stats] = GRAB_TEXT[optionId] ?? GRAB_TEXT.wait;
    ctx.state.earlyYears ??= { seen: {}, facts: {}, vaxTold: {} };
    fact(ctx.state, 'grab', optionId);
    told(ctx, text, '🎂', 'good', stats);
  },
  toy(ctx, data, optionId) {
    const { state } = ctx;
    const toy = data?.toy ?? 'your toy';
    if (optionId === 'keep') {
      state.earlyYears.toyKept = toy;
      remember(state, 'toy', `${toy} tucked under your chin in the dark`);
      return told(ctx, `${toy.replace(/^./, (s) => s.toUpperCase())} went everywhere with you for three years, until it was more darning than toy. When it was lost on a trip, the whole family searched the station.`, '🫂', 'good', { happiness: 2 });
    }
    if (optionId === 'share') return told(ctx, `You let the baby have ${toy} for almost a whole minute before you wanted it back. Your mother was proud anyway.`, '🤲', 'info', { happiness: 1 });
    return told(ctx, `${toy.replace(/^./, (s) => s.toUpperCase())} went back in the toy box, and you moved on to the saucepans.`, '🙂', 'info');
  },
};

export const EarlyYearsModule = { id: 'earlyYears', order: 42.6, onAgeUp: earlyYearsTick, resolvers: EarlyYearsResolvers };

/**
 * The everyday of the long nineteenth century, 1800–1919, in pools by topic: work, home, town,
 * faith, money, health, travel and news. NineteenthCentury.js draws one or two lines a year from
 * them, rotating the topic, each line once a life. The dated, local lines (cholera by city, the
 * first railway, 1848, the Civil War) stay in NineteenthCentury.js.
 *
 * Gates: years (from, to), and a gate object:
 *   c      country codes and/or groups (WEST, ANGLO, CATH, PROT, ORTH, MUSL, EASIA, SASIA, SEASIA,
 *          AFR, LATAM, EEU); `not` excludes
 *   a      [min, max] age        cls   'poor' | 'notPoor' | 'rich' (the family's wealth)
 *   p      'rural' | 'urban'     sex   'm' | 'f'     job  true | false    t(s, y, c, a) extra test
 * Text is a string or (s, y, c) => string, so one line can speak each country's terms.
 *
 * Approximation: these are the common experience of the period, not every life's; class and
 * place gates keep them to the people they fit. No sums of money appear in the text.
 */
import { getProfession } from '../career/JobTrees.js';
import { FOREIGN_CITIES } from '../world/Countries.js';
import { REGIONS } from './Regions.js';
import { ancestryOf } from '../people/Ancestry.js';

export const GROUPS = {
  ANGLO: ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'],
  WEST: ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'FR', 'DE', 'NL', 'BE', 'AT', 'CH', 'IT', 'ES', 'PT', 'SE', 'NO', 'DK', 'HU'],
  CATH: ['FR', 'IT', 'ES', 'PT', 'PL', 'IE', 'BE', 'AT', 'HU', 'MX', 'BR', 'AR', 'CO', 'PH', 'CL', 'PE'],
  PROT: ['GB', 'US', 'CA', 'AU', 'NZ', 'DE', 'NL', 'SE', 'NO', 'DK', 'CH', 'ZA'],
  ORTH: ['RU', 'UA'],
  MUSL: ['TR', 'EG', 'IR', 'PK', 'BD', 'ID'],
  EASIA: ['CN', 'JP', 'KR'],
  SASIA: ['IN', 'PK', 'BD'],
  SEASIA: ['VN', 'ID', 'PH'],
  AFR: ['NG', 'KE', 'ZA'],
  LATAM: ['MX', 'BR', 'AR', 'CO', 'CL', 'PE'],
  EEU: ['RU', 'UA', 'PL'],
};
export const inGroup = (c, list) => list.some((g) => g === c || GROUPS[g]?.includes(c));
/** A word or phrase by country: map keys are country codes or groups, tried in order. */
export const V = (c, map, dflt) => { if (map[c] != null) return map[c]; for (const [k, v] of Object.entries(map)) if (GROUPS[k]?.includes(c)) return v; return dflt; };

const regionOf = (s) => FOREIGN_CITIES[s.character.regionId] ?? REGIONS[s.character.regionId];
export const isRural = (s) => /Rural|Small town|Mining/i.test(regionOf(s)?.type ?? 'Rural');
const wealth = (s) => s.people?.wealth ?? 'working';
const poorish = (s) => wealth(s) !== 'upper' && wealth(s) !== 'middle' && (s.finances?.cash ?? 0) < 5000;
const jobKey = (s) => { const j = s.career?.job; if (!j) return ''; const p = getProfession(j.professionId); return `${p?.id ?? ''} ${p?.name ?? ''} ${p?.template ?? ''} ${j.title ?? ''}`; };
export const jobIs = (s, re) => re.test(jobKey(s));
const NORTH_NG = ['kano', 'abuja', 'wudil', 'kwali'];
/** South Africa's settler and African lives differed in nearly everything: lines there are split by ancestry. */
export const settler = (s) => ancestryOf(s) === 'white';

/** Does a line's gate admit this life, this year? */
export function admits(line, s, y, c, a) {
  const [, , from, to, g = {}] = line;
  if (y < from || y > to) return false;
  if (g.c && !inGroup(c, g.c)) return false;
  if (g.not && inGroup(c, g.not)) return false;
  if (a < (g.a?.[0] ?? 6) || a > (g.a?.[1] ?? 99)) return false;
  if (g.cls === 'poor' && !poorish(s)) return false;
  if (g.cls === 'notPoor' && poorish(s)) return false;
  if (g.cls === 'rich' && wealth(s) !== 'upper' && wealth(s) !== 'middle') return false;
  if (g.p === 'rural' && !isRural(s)) return false;
  if (g.p === 'urban' && isRural(s)) return false;
  if (g.sex && (g.sex === 'm') !== (s.character.gender === 'male')) return false;
  if (g.job === true && !s.career?.job) return false;
  if (g.job === false && s.career?.job) return false;
  if (g.t && !g.t(s, y, c, a)) return false;
  return true;
}

const TAVERN = { GB: 'the beer-shop', IE: 'the shebeen', US: 'the saloon', CA: 'the tavern', AU: 'the pub', NZ: 'the pub', FR: 'the café', DE: 'the Wirtshaus', AT: 'the Wirtshaus', IT: 'the osteria', ES: 'the taberna', RU: 'the kabak', UA: 'the korchma', PL: 'the karczma', MX: 'the pulquería', AR: 'the pulpería', BR: 'the venda', CO: 'the chichería', TR: 'the coffeehouse', EG: 'the coffeehouse', IR: 'the teahouse', CN: 'the teahouse', JP: 'the noodle stall', KR: 'the jumak inn', VN: 'the tea stall', ID: 'the warung', PH: 'the sari-sari stall', IN: 'the tea shop', PK: 'the tea shop', BD: 'the tea stall', NG: 'the palm-wine seller\'s', KE: 'the beer gathering', ZA: 'the canteen' };
const tavern = (c) => TAVERN[c] ?? 'the tavern';
const WATER = (c) => V(c, { EG: 'the Nile canal', IN: 'the village tank', PK: 'the well', BD: 'the pond', CN: 'the well in the lane', JP: 'the well', KR: 'the village well', VN: 'the river', ID: 'the river', PH: 'the river', NG: 'the stream', KE: 'the river', AU: 'the creek', IR: 'the qanat', TR: 'the fountain' }, 'the pump at the end of the street');
const FESTIVAL = (c) => V(c, { IN: 'Diwali, with lamps on every sill', PK: 'Eid, with new clothes and sweet vermicelli', BD: 'Eid, with new clothes and sweet vermicelli', TR: 'the Feast of Sacrifice, with a sheep for the neighbours', EG: 'the Prophet\'s birthday, with sugar dolls and lanterns', IR: 'Nowruz, the new year, with a table of seven things and jumping over fires', ID: 'Lebaran, the end of the fast, visiting every relative', CN: 'the New Year, with firecrackers, red paper and the kitchen god sent to heaven', JP: 'Obon, with lanterns for the returning dead and dancing', KR: 'Chuseok, with rice cakes at the ancestors\' graves', VN: 'Tết, with firecrackers and new clothes', PH: 'the fiesta of the patron saint, with a procession and a lechon', NG: 'the yam festival, with drumming and masquerades', KE: 'the harvest, with beer and dancing', ZA: 'New Year, with a braai and visiting', RU: 'Easter, with painted eggs and midnight bells', UA: 'Easter, with painted eggs and midnight bells', PL: 'Christmas Eve, with the wafer broken and a place set for the stranger', MX: 'the Day of the Dead, with marigolds and sugar skulls on the graves', BR: 'Carnival, and then the June festivals with bonfires', AR: 'the patron saint\'s day, with an asado and a horse race', CO: 'the fiesta, with fireworks and a bullfight in the square', IT: 'the patron saint\'s feast, with a procession and fireworks', ES: 'the fiesta, with a procession, fireworks and a bull in the square', FR: 'the village fête, with a dance under the plane trees', DE: 'the Kirmes, the church fair, with dancing and roast pork', US: 'the Fourth of July, with a parade, speeches and a picnic', CA: 'the Queen\'s birthday, with a parade and fireworks', AU: 'Boxing Day races at the showground' }, 'Christmas, with a goose for those who could afford one');

/* ------------------------------------------------------------------ */
/* The lines: [topic, id, from, to, gate, text, icon]                   */
/* ------------------------------------------------------------------ */
export const POOL_LINES = [
  /* ================= WORK ================= */
  ['work', 'dawn', 1800, 1914, { a: [12, 75], cls: 'poor' }, 'You are up before it is light, as everyone you know is: work goes by the sun, and candles cost money.', '🌅'],
  ['work', 'harvestAll', 1800, 1919, { p: 'rural', a: [7, 75] }, 'At harvest everyone works, the children and the old too, from first light until you can no longer see the stalks.', '🌾'],
  ['work', 'sixDays', 1800, 1899, { c: ['WEST'], job: true, cls: 'poor' }, 'Six days a week, twelve hours a day, and Sunday to sleep. Nobody you know has ever had a holiday.', '⏱️'],
  ['work', 'stMonday', 1800, 1870, { c: ['GB'], job: true, sex: 'm' }, '"Saint Monday": half the workshop stays away on Mondays sleeping off Sunday, and makes it up working until midnight on Friday.', '🍺'],
  ['work', 'youngest', 1800, 1914, { c: ['WEST', 'EEU'], a: [12, 17], job: true }, 'As the youngest in the shop you sweep up, fetch the beer and run errands, and you take the clout when something goes wrong.', '🧹'],
  ['work', 'childWork', 1800, 1880, { a: [7, 11], cls: 'poor' }, (s, y, c) => `You are old enough to work now: ${V(c, { EASIA: 'minding the younger ones and gathering firewood', SASIA: 'herding the goats and gathering dung for fuel', AFR: 'herding the goats and scaring birds from the fields', MUSL: 'herding the sheep and carrying water', LATAM: 'carrying water and minding the animals' }, 'scaring crows off the seed, minding the baby, picking stones from the fields')}.`, '🧒'],
  ['work', 'inspector', 1834, 1899, { c: ['GB'], a: [8, 13], job: true }, 'The factory inspector came round; the smallest children were sent to hide in the privy until he had gone.', '🕵️'],
  ['work', 'truck', 1800, 1887, { c: ['GB'], job: true, cls: 'poor' }, 'Part of your wages comes as tickets for the master\'s "tommy shop", where everything costs more and the bread is short weight.', '🎟️'],
  ['work', 'tramping', 1800, 1914, { c: ['WEST'], a: [17, 55], job: false, cls: 'poor', sex: 'm' }, 'Out of work, you walked from town to town looking for it, sleeping in barns, and taking a crust from a farmer\'s wife.', '🚶'],
  ['work', 'outwork', 1800, 1914, { c: ['WEST', 'EEU'], a: [14, 70], sex: 'f', cls: 'poor' }, 'You take in sewing by the piece, shirts and trousers at so much a dozen, at the kitchen table by candlelight until your eyes ache.', '🧵'],
  ['work', 'spinning', 1800, 1870, { p: 'rural', a: [8, 80] }, (s, y, c) => `In the evenings the women ${V(c, { EASIA: 'reel silk and weave', SASIA: 'spin cotton on the charkha', AFR: 'spin cotton and shell beans', MUSL: 'spin wool and knot carpets', SEASIA: 'weave cloth on the back-strap loom' }, 'spin and knit')} and the men mend tools, by the light of the fire.`, '🧶'],
  ['work', 'safetyLamp', 1815, 1919, { job: true, t: (s) => jobIs(s, /min(e|er|ing)|collier|pit/i) }, 'The safety lamp hangs at your belt; when the flame burns tall and blue there\'s firedamp, and you get out.', '🪔'],
  ['work', 'pitPony', 1820, 1919, { c: ['WEST'], job: true, t: (s) => jobIs(s, /min(e|er|ing)|collier|pit/i) }, 'The pit ponies live underground for years and go blind; the lads save them bits of their snap.', '🐴'],
  ['work', 'millBell', 1800, 1914, { job: true, t: (s) => jobIs(s, /mill|textile|factory|weav|spin|loom/i) }, 'The mill bell rings at half past five. A minute late and the gate is shut, and you lose a quarter of a day.', '🔔'],
  ['work', 'millDeaf', 1820, 1919, { job: true, t: (s) => jobIs(s, /mill|textile|weav|spin|loom/i) }, 'In the weaving shed the noise is so great that everyone speaks by mouthing words; the old weavers are all a little deaf.', '🔇'],
  ['work', 'serviceRules', 1800, 1914, { sex: 'f', a: [13, 40], t: (s) => jobIs(s, /maid|servant|domestic|cook|housekeep|nanny|governess/i) }, 'No followers, no visitors, one evening off a week and a half-day a month. Your mistress calls you by the name of the girl before you.', '🧹'],
  ['work', 'railServant', 1840, 1919, { job: true, t: (s) => jobIs(s, /rail/i) }, 'A railway servant: a uniform, a rule book thick as a Bible, a sick club, and a job for life if you keep your nose clean.', '🚂'],
  ['work', 'shopHours', 1800, 1914, { c: ['WEST'], job: true, t: (s) => jobIs(s, /shop|retail|sales|grocer|draper|clerk/i) }, 'The shop is open until ten at night and midnight on Saturdays; you live in, sleeping under the counter or in the attic.', '🏪'],
  ['work', 'steelNib', 1830, 1899, { job: true, t: (s) => jobIs(s, /clerk|office|account|bank|insur|civil|admin|secretar/i) }, 'You copy every letter in a fair round hand with a steel nib, and the copying press squeezes a duplicate onto damp tissue.', '✒️'],
  ['work', 'typewriterArrives', 1885, 1919, { job: true, t: (s) => jobIs(s, /clerk|office|account|bank|insur|civil|admin|secretar/i) }, 'The office has a typewriter now, and a young woman to work it; the older clerks say it will never catch on.', '⌨️'],
  ['work', 'sailorWages', 1800, 1919, { job: true, t: (s) => jobIs(s, /sail|seam|deck|fish|mariner|ship/i) }, 'You signed on for the voyage with an advance note; the crimps took half of it before you sailed.', '⚓'],
  ['work', 'ryot', 1800, 1919, { c: ['SASIA'], p: 'rural', a: [14, 75] }, 'After the harvest the zamindar\'s agent takes the rent in grain, the moneylender takes his share of what is left, and the family keeps the rest.', '🌾'],
  ['work', 'paddy', 1800, 1919, { c: ['CN', 'VN', 'ID', 'PH', 'KR', 'JP', 'BD'], p: 'rural', a: [10, 70] }, 'Transplanting the rice: ankle-deep in the flooded paddy, back bent, seedling after seedling, with leeches on your legs by evening.', '🌱'],
  ['work', 'tenantJP', 1800, 1919, { c: ['JP', 'KR'], p: 'rural', a: [14, 75], cls: 'poor' }, 'Half your rice goes to the landlord as rent. The family eats barley and millet, and sells the rice it grows.', '🍚'],
  ['work', 'shaduf', 1800, 1919, { c: ['EG'], p: 'rural', a: [10, 70] }, 'All day the shaduf creaks, lifting Nile water bucket by bucket into the channels, and the buffalo turns the waterwheel.', '💧'],
  ['work', 'yams', 1800, 1919, { c: ['NG'], a: [10, 70], t: (s) => !NORTH_NG.includes(s.character.regionId) }, 'At the start of the rains the men hoe the yam mounds and the women plant cassava and peppers between them.', '🍠'],
  ['work', 'millet', 1800, 1919, { c: ['NG'], a: [10, 70], t: (s) => NORTH_NG.includes(s.character.regionId) }, 'The millet and sorghum are sown with the first rains; in the dry season the men weave and dye cloth.', '🌾'],
  ['work', 'cattle', 1800, 1919, { c: ['KE', 'ZA'], a: [7, 70], sex: 'm', t: (s, y, c) => c === 'KE' || !settler(s) }, 'You herd the family\'s cattle with the other boys and men of your age; cattle are wealth, and a bride\'s family is paid in them.', '🐄'],
  ['work', 'hacienda', 1800, 1919, { c: ['LATAM'], p: 'rural', a: [12, 70], cls: 'poor' }, 'You work the hacienda\'s fields for a wage and a plot of your own, and the administrator on his horse decides who works and who waits.', '🐎'],
  ['work', 'carpet', 1800, 1919, { c: ['IR', 'TR'], a: [8, 60], sex: 'f' }, 'The women of the house weave a carpet on the loom in the courtyard, a knot at a time, for the merchant who brought the wool.', '🧶'],
  ['work', 'transportRider', 1840, 1899, { c: ['ZA'], a: [16, 60], sex: 'm', t: settler }, 'Transport riding: a wagon and sixteen oxen, months on the road to the interior with goods, and back with ivory and hides.', '🐂'],
  ['work', 'shearing', 1830, 1919, { c: ['AU', 'NZ'], p: 'rural', a: [16, 60], sex: 'm' }, 'Shearing season: the shearers move from station to station, paid by the hundred sheep, sleeping in the shearers\' hut.', '🐑'],
  ['work', 'stumps', 1800, 1899, { c: ['US', 'CA'], p: 'rural', a: [12, 65] }, 'Clearing the land: felling, burning and grubbing out the stumps, year after year, so there is a little more field each spring.', '🪓'],
  ['work', 'lumberCamp', 1820, 1914, { c: ['CA', 'US', 'SE', 'NO'], p: 'rural', a: [16, 50], sex: 'm' }, 'A winter in the lumber camp: felling all day, beans and salt pork, and the drive of logs down the river in the spring thaw.', '🌲'],
  ['work', 'obshchina', 1800, 1919, { c: ['RU', 'UA'], p: 'rural', a: [16, 75] }, 'Every few years the commune redivides the strips of land by the number of mouths in each family, and the elders argue it out at the meeting.', '🌾'],
  ['work', 'gleaning', 1800, 1899, { c: ['WEST'], p: 'rural', a: [6, 70], cls: 'poor', sex: 'f' }, 'After the harvest the women and children go gleaning, picking up the fallen ears until the gleaning bell rings.', '🌾'],
  ['work', 'shipyard', 1850, 1919, { c: ['WEST', 'JP'], job: true, t: (s) => jobIs(s, /ship|rivet|boiler|weld|dock/i) }, 'The riveting gang: the heater boy tosses the red-hot rivet, the catcher takes it in a can, and the hammering goes on until your ears ring.', '🔨'],
  ['work', 'teaGarden', 1850, 1919, { c: ['IN', 'BD'], a: [12, 55], cls: 'poor', p: 'rural' }, 'Labour recruiters are taking families from your district to the tea gardens of Assam on contracts; those who run away can be arrested.', '🍃'],
  ['work', 'coffeeEstate', 1840, 1919, { c: ['BR', 'CO'], p: 'rural', a: [12, 65] }, 'Coffee picking: stripping the cherries from the branches onto cloths, sack after sack, from dawn on the steep slopes.', '☕'],
  ['work', 'guildDE', 1800, 1868, { c: ['DE', 'AT'], job: true, sex: 'm', a: [14, 30] }, 'Your guild sets how many apprentices a master may keep and who may open a shop in town. A master\'s widow often marries his journeyman.', '🛠️'],
  ['work', 'cottage', 1800, 1850, { c: ['WEST'], p: 'rural', a: [8, 70] }, 'The handloom is in the front room: the merchant brings the yarn and takes the cloth, and pays less every year now the mills are going.', '🧵'],
  ['work', 'pupilTeacher', 1846, 1902, { c: ['GB'], a: [13, 18], cls: 'notPoor' }, 'You are a pupil-teacher: teaching the little ones by day, taught yourself by the master in the evening, for a small stipend and the hope of college.', '🏫'],
  ['work', 'fishWives', 1800, 1919, { c: ['GB', 'NL', 'NO', 'FR', 'JP', 'PT'], sex: 'f', a: [14, 70], t: (s) => /Coastal|Port/i.test(regionOf(s)?.type ?? '') || isRural(s) }, 'When the boats come in the women gut and pack the herring on the quay, fast as machines, their fingers bound in rags.', '🐟'],
  ['work', 'jinrikisha', 1870, 1919, { c: ['JP', 'CN', 'IN', 'KR'], p: 'urban', a: [16, 55], sex: 'm', cls: 'poor' }, 'You pull a rickshaw: hired by the day from the owner, running between the shafts in all weathers, and dead tired by thirty.', '🛺'],
  ['work', 'coolieLoad', 1850, 1919, { c: ['CN', 'IN', 'SEASIA'], p: 'urban', a: [16, 55], sex: 'm', cls: 'poor' }, 'You carry loads on the docks for whoever pays: bales on your back, a carrying pole across your shoulders, paid by the load.', '📦'],
  ['work', 'eightHours', 1890, 1919, { c: ['WEST'], job: true }, 'The men at work talk of "eight hours\' work, eight hours\' rest, eight hours for what we will". Your shift is still ten.', '✊'],
  ['work', 'firstClock', 1880, 1919, { c: ['WEST', 'JP'], job: true, t: (s) => jobIs(s, /factory|mill|works|plant|assembl|machin/i) }, 'The works has a time clock: you punch a card going in and coming out, and the foreman no longer has to watch the gate.', '⏰'],
  ['work', 'agedWork', 1800, 1914, { a: [65, 99], cls: 'poor' }, 'You still work, as the old always have: lighter jobs, minding, mending, for whoever will have you. There is no stopping.', '👴'],

  /* ================= HOME ================= */
  ['home', 'tallow', 1800, 1880, { cls: 'poor', not: ['SASIA', 'EASIA', 'SEASIA', 'AFR'] }, 'Light is a tallow candle that gutters and stinks; the rich burn wax. Nobody you know reads in bed.', '🕯️'],
  ['home', 'oilLamp', 1800, 1899, { c: ['SASIA', 'EASIA', 'SEASIA', 'AFR', 'MUSL'] }, (s, y, c) => `After dark there is only ${V(c, { EASIA: 'a dish of rapeseed oil with a pith wick', SASIA: 'a clay lamp of mustard oil', AFR: 'the fire and a palm-oil lamp' }, 'a little oil lamp')}, so the family goes to bed when the light goes.`, '🪔'],
  ['home', 'kerosene', 1865, 1919, { not: ['AFR'] }, 'A paraffin lamp now, bright enough to read by. The glass chimney has to be cleaned every morning, and everyone knows a house that burned.', '🏮'],
  ['home', 'washday', 1800, 1919, { c: ['WEST'], sex: 'f', a: [11, 80] }, 'Monday is washday: the copper lit at dawn, the dolly tub, the mangle, and wet sheets across the kitchen if it rains.', '🧺'],
  ['home', 'oneRoom', 1800, 1914, { c: ['WEST', 'EEU'], p: 'urban', cls: 'poor' }, 'The whole family lives in one room: one bed for your parents, the children top to tail in another, and a curtain across the corner.', '🛏️'],
  ['home', 'fetchWater', 1800, 1899, { cls: 'poor', a: [6, 70] }, (s, y, c) => `Water is fetched every morning in buckets and pots from ${WATER(c)}, and carried home on a yoke or on the head.`, '🪣'],
  ['home', 'privy', 1800, 1899, { c: ['WEST'], cls: 'poor' }, 'The privy at the bottom of the yard is shared by six houses; the night-soil men empty it after dark, and you smell it in summer.', '🚽'],
  ['home', 'bathNight', 1820, 1919, { c: ['WEST'], cls: 'poor', a: [4, 70] }, 'Saturday is bath night: the tin bath in front of the fire, filled from the kettle, father first and the youngest last in the same water.', '🛁'],
  ['home', 'range', 1850, 1919, { c: ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'DE', 'NL'] }, 'The black-leaded range is the heart of the house: oven, boiler and the only warm place, and it must be polished every Friday.', '🔥'],
  ['home', 'straw', 1800, 1899, { cls: 'poor', p: 'rural' }, 'You sleep on a straw mattress that is restuffed after the harvest; fleas are as much a part of the house as the cat.', '🛏️'],
  ['home', 'bigFamily', 1800, 1914, { a: [8, 20] }, 'Your mother has had nine children; six are living. Nobody speaks much of the others, but she keeps a lock of hair from each.', '👪'],
  ['home', 'grandmother', 1800, 1919, { a: [6, 16] }, 'Your grandmother lives with you, in the bed by the fire: she minds the baby, tells the old stories, and knows a remedy for everything.', '👵'],
  ['home', 'gasParlour', 1840, 1914, { c: ['WEST'], p: 'urban', cls: 'rich' }, 'Gas is laid on in the parlour: a hissing yellow light, a smell when the tap is left on, and black streaks on the ceiling.', '💡'],
  ['home', 'electricLight', 1895, 1919, { c: ['WEST', 'JP'], p: 'urban', cls: 'rich' }, 'Electric light in the house: you turn a switch on the wall and the room is bright. Your mother keeps the candles in the drawer, just in case.', '💡'],
  ['home', 'sewingMachine', 1860, 1919, { c: ['WEST', 'EEU', 'LATAM', 'JP'], sex: 'f', a: [16, 70] }, 'A sewing machine, a Singer bought on the instalment plan, a little each week. It does in an hour what took a day.', '🧵'],
  ['home', 'maidOfAll', 1800, 1914, { c: ['WEST'], cls: 'rich' }, 'Even your family keeps a girl: a maid-of-all-work who sleeps in the attic, gets up at six to do the grates, and has Sunday afternoons off.', '🧹'],
  ['home', 'piano', 1850, 1914, { c: ['WEST'], cls: 'rich', a: [7, 25] }, 'The piano in the parlour is the proof of the family\'s place, and your music lessons are on Thursdays. Hymns on Sunday evenings round it.', '🎹'],
  ['home', 'sundayBest', 1800, 1919, { c: ['WEST', 'EEU'] }, 'You own a set of Sunday best, worn to church and kept in paper the rest of the week, and pawned when times are hard.', '👔'],
  ['home', 'houseType', 1800, 1919, {}, (s, y, c) => V(c, {
    CN: 'Home is a courtyard house of grey brick: the grandparents in the north rooms, the sons and their wives on the sides, and the ancestors\' tablets in the hall.',
    JP: 'Home is wood and paper: tatami mats, sliding screens, and the family round the sunken hearth where the kettle hangs on its hook.',
    KR: 'Home is a thatched house with an ondol floor, warmed from beneath by the kitchen fire; the men\'s quarters and the women\'s are separate.',
    IN: 'Home is your father\'s and his brothers\' house together: the wives in the inner rooms, the men on the veranda, and the grandmother ruling the kitchen.',
    PK: 'Home is a mud-brick house round a courtyard, with a charpoy to sleep on outside in the hot months.',
    BD: 'Home is a thatched house on a raised plinth, safe from the floods, round a yard with the pond behind it.',
    EG: 'Home is mud brick with a flat roof where the dung cakes dry and the family sleeps on hot nights.',
    IR: 'Home is walled from the street: the men\'s rooms outside, the andarun within for the women, and a pool in the courtyard.',
    TR: 'Home is a timber house with an upper storey that hangs over the street, and the women\'s rooms at the back.',
    NG: 'Home is the family compound: a wall round your father\'s house and a house for each of his wives and their children.',
    KE: 'Home is a homestead of round houses of wattle and daub, thatched with grass, with the cattle brought into the pen at night.',
    RU: 'Home is a log izba with the great stove in the corner, where the old people sleep on top, and the icons in the "beautiful corner".',
    UA: 'Home is a whitewashed khata with a thatched roof, a clay stove and an embroidered towel round the icons.',
    PL: 'Home is a wooden cottage with a thatched roof, a tiled stove and holy pictures over every bed.',
    MX: 'Home is adobe round a patio, with a clay comal on the fire for the tortillas and a saint in a niche.',
    BR: 'Home is wattle and daub with a palm roof, and a hammock to sleep in.',
    AR: 'Home is a rancho of mud and straw on the pampa, with the yerba mate passed round the fire.',
    CO: 'Home is whitewashed adobe with a tiled roof and a balcony, and the patio full of plants.',
    VN: 'Home is bamboo and thatch on beaten earth, with the ancestors\' altar facing the door.',
    ID: 'Home is a house of bamboo and palm thatch on stilts in the kampung, the chickens underneath.',
    PH: 'Home is a bahay kubo of bamboo and nipa on stilts, the pigs underneath and the stairs pulled up at night.',
    AU: 'Home is a slab hut of split timber with a bark roof and a big fireplace at one end.',
    US: 'Home is a frame house, two rooms down and two up, with a porch and a stove in the kitchen.',
    CA: 'Home is a log house with a stove that eats wood all winter, and the snow banked up against the walls.',
  }, c === 'ZA' ? (settler(s) ? 'Home is a farmhouse of whitewashed stone with a thatched roof, and a stoep where the family sits in the evening.' : 'Home is a homestead of round thatched houses around the cattle kraal, your father\'s house at the head of it.') : 'Home is two rooms down and two up, with a range in the kitchen and a yard at the back.'), '🏠'],
  ['home', 'icebox', 1870, 1919, { c: ['US', 'CA'], p: 'urban' }, 'The iceman comes twice a week with a block on his shoulder for the icebox; in summer the children chase his cart for chips.', '🧊'],
  ['home', 'coalCellar', 1840, 1919, { c: ['GB', 'IE', 'DE', 'BE', 'NL', 'US', 'FR'], p: 'urban' }, 'The coalman tips his sacks into the cellar through the hole in the pavement, and black dust settles on everything you own.', '⚫'],
  ['home', 'dowry', 1800, 1919, { sex: 'f', a: [10, 20] }, (s, y, c) => `Your ${V(c, { SASIA: 'dowry', EASIA: 'trousseau', MUSL: 'trousseau and the bride gift', AFR: 'bride wealth', LATAM: 'trousseau' }, 'bottom drawer')} is being put together: linen, a quilt, pots, and the things your mother had from her mother.`, '🧺'],
  ['home', 'arrangedMatch', 1800, 1919, { c: ['SASIA', 'EASIA', 'MUSL', 'SEASIA', 'AFR'], a: [12, 22] }, 'The go-between has been to the house twice about a match. Your parents will decide; that is how it is done.', '💍'],
  ['home', 'courting', 1800, 1914, { c: ['WEST', 'EEU', 'LATAM'], a: [16, 25] }, 'Courting is a walk out on Sunday afternoon, in sight of the whole village, and a chaperone or a younger sister along.', '💕'],
  ['home', 'cookingFire', 1800, 1919, { c: ['AFR', 'SASIA', 'SEASIA'], sex: 'f', a: [8, 70] }, 'The cooking is done over three stones and a wood fire, and gathering wood takes the girls half the morning.', '🔥'],
  ['home', 'pigInParlour', 1800, 1870, { c: ['IE', 'PL', 'UA', 'RU'], p: 'rural', cls: 'poor' }, 'In winter the pig and the hens come into the house with you, for their warmth and for yours.', '🐖'],
  ['home', 'potato', 1800, 1899, { c: ['IE', 'DE', 'PL', 'UA', 'RU', 'GB'], cls: 'poor' }, 'Potatoes at every meal, with buttermilk if there is any, salt if there isn\'t, and meat at Christmas.', '🥔'],
  ['home', 'staple', 1800, 1919, { not: ['IE', 'DE', 'PL', 'UA', 'RU', 'GB'] }, (s, y, c) => `${V(c, { CN: 'Rice in the south, millet and noodles in the north', JP: 'Rice with barley, miso soup and pickles', KR: 'Rice and barley with kimchi', VN: 'Rice and fish sauce', ID: 'Rice and cassava', PH: 'Rice and dried fish', IN: 'Rice or roti with dal', PK: 'Wheat roti and lentils', BD: 'Rice and fish', EG: 'Flat bread, beans and onions', IR: 'Flat bread, yoghurt and rice when you can', TR: 'Bread, bulgur and yoghurt', NG: 'Yam, cassava and soup', KE: 'Maize and millet porridge and milk', ZA: 'Mealie pap and meat', MX: 'Tortillas, beans and chili', BR: 'Manioc flour and black beans', AR: 'Beef, beef and more beef, and mate', CO: 'Arepas, beans and plantain', IT: 'Polenta in the north, pasta and bread in the south', ES: 'Bread, chickpeas and olive oil', FR: 'Bread, soup and cheese', US: 'Corn bread, salt pork and beans', CA: 'Bread, salt pork and potatoes', AU: 'Mutton, damper and tea' }, 'Bread and soup')}, every day, and meat on feast days.`, '🍲'],

  /* ================= TOWN AND VILLAGE ================= */
  ['town', 'marketDay', 1800, 1919, {}, (s, y, c) => `Market day: ${V(c, { EASIA: 'the stalls of the periodic market, pigs in baskets and a storyteller on a stool', SASIA: 'the weekly haat, with cloth, spices, brass pots and a snake charmer', MUSL: 'the bazaar under its vaulted roofs, each trade in its own lane', AFR: 'the women\'s market under the trees, cloth, peppers and palm oil', LATAM: 'the Sunday tianguis on the church steps', SEASIA: 'the floating market of boats at dawn' }, 'beasts in the square, the hiring of hands, and the carts in from every village')}.`, '🧺'],
  ['town', 'tavernNight', 1800, 1919, { a: [16, 80], sex: 'm' }, (s, y, c) => `In the evenings the men gather at ${tavern(c)}: the news of the day, a song, an argument, and somebody\'s wife come to fetch him home.`, '🍻'],
  ['town', 'festival', 1800, 1919, { a: [4, 90] }, (s, y, c) => `The best day of the year was ${FESTIVAL(c)}.`, '🎉'],
  ['town', 'crier', 1800, 1870, { c: ['WEST'] }, 'The town crier rings his bell in the square: a lost child, a sale of goods, a reward for a horse thief.', '🔔'],
  ['town', 'lamplighter', 1820, 1914, { p: 'urban', c: ['WEST', 'EEU', 'LATAM'] }, 'The lamplighter comes along the street at dusk with his long pole, and the gas lamps come on one by one.', '🏮'],
  ['town', 'mud', 1800, 1914, { p: 'urban', not: ['AFR'] }, 'The streets are mud and horse dung; a crossing-sweeper boy clears a path for a coin, and ladies\' hems are filthy anyway.', '🐎'],
  ['town', 'pawnshop', 1800, 1919, { p: 'urban', cls: 'poor', c: ['WEST', 'EEU', 'EASIA'] }, 'Monday is pawn day: the Sunday clothes go in, and on Saturday, when the wages are paid, they come out again.', '🏷️'],
  ['town', 'circus', 1830, 1919, { c: ['WEST', 'EEU', 'LATAM'], a: [4, 70] }, 'The circus came to town: a parade down the high street with an elephant, a tent on the common, and a woman on a horse standing up.', '🎪'],
  ['town', 'organGrinder', 1850, 1914, { c: ['WEST'], p: 'urban', a: [4, 30] }, 'An Italian organ-grinder with a monkey in a red jacket plays in your street, and the children dance.', '🐒'],
  ['town', 'hanging', 1800, 1867, { c: ['GB', 'IE'], a: [10, 80] }, 'There was a hanging outside the county gaol, and thousands came to watch, with pie-sellers and pickpockets among the crowd.', '⚖️'],
  ['town', 'musicHall', 1850, 1919, { c: ['GB', 'AU', 'NZ'], p: 'urban', a: [14, 70] }, 'Saturday night at the music hall: comic songs, a chairman with a hammer, a strong man, and everyone joining in the chorus.', '🎭'],
  ['town', 'footballMatch', 1880, 1919, { c: ['GB', 'IE'], sex: 'm', a: [10, 70] }, 'Saturday afternoon, after the half-day at work, you go to the football: thousands on the banking, flat caps, and the referee hated by all.', '⚽'],
  ['town', 'baseball', 1865, 1919, { c: ['US'], sex: 'm', a: [8, 60] }, 'Baseball on the vacant lot every evening, and on Sundays the town nine plays the next town over, with a brass band.', '⚾'],
  ['town', 'electricTram', 1890, 1919, { p: 'urban', c: ['WEST', 'JP', 'EEU', 'LATAM'] }, 'The horse trams are gone; the new electric cars run on wires, faster, and the old horses have been sold off.', '🚋'],
  ['town', 'motorInTown', 1900, 1919, { a: [10, 99] }, 'A motor car in the street still draws a crowd; the horses shy at it, and the old men say it will never replace them.', '🚗'],
  ['town', 'telephoneShop', 1885, 1919, { p: 'urban', c: ['WEST', 'JP'] }, 'The chemist on the corner has a telephone. People come in to look at it; very few have anyone to call.', '☎️'],
  ['town', 'gramophone', 1900, 1919, { c: ['WEST', 'EEU', 'LATAM', 'JP'], a: [8, 90] }, 'A gramophone with a great horn is playing in the window of the music shop, and a crowd is listening on the pavement.', '🎶'],
  ['town', 'picturePalace', 1906, 1919, { p: 'urban', a: [6, 90], c: ['WEST', 'EEU', 'LATAM', 'JP', 'IN', 'CN'] }, 'Moving pictures in a hall in town: a train comes straight at the audience, and the pianist plays faster for the chase.', '🎞️'],
  ['town', 'aeroplaneSeen', 1910, 1919, { a: [6, 99], c: ['WEST', 'EEU', 'JP', 'LATAM'] }, 'An aeroplane flew over the town, a box kite with an engine, and the whole street stood and stared until it was gone.', '✈️'],
  ['town', 'storyteller', 1800, 1919, { c: ['MUSL', 'SASIA', 'EASIA', 'AFR', 'SEASIA'] }, (s, y, c) => `${V(c, { EASIA: 'A storyteller', SASIA: 'A kathakar', AFR: 'A griot with his drum', SEASIA: 'The puppet master with his shadow puppets' }, 'A storyteller')} held the crowd half the night with tales of old kings and heroes.`, '📜'],
  ['town', 'newsAloud', 1820, 1899, { a: [10, 90] }, 'The one newspaper in the street is read aloud by the man who can read, to those who can\'t, and passed on until it falls apart.', '📰'],
  ['town', 'fire', 1800, 1919, { p: 'urban', a: [6, 90] }, 'Fire in the next street: the alarm rung, buckets passed hand to hand, and a dozen houses gone by morning.', '🔥'],
  ['town', 'beggars', 1800, 1919, { p: 'urban' }, 'The beggars at the church door, the lame, the blind and the soldiers back from the wars, have their own places and their own regulars.', '🥣'],
  ['town', 'headman', 1800, 1919, { p: 'rural', c: ['SASIA', 'EASIA', 'SEASIA', 'AFR', 'MUSL', 'EEU'] }, (s, y, c) => `${V(c, { IN: 'The village panchayat', PK: 'The village elders', BD: 'The village elders', CN: 'The lineage elders', JP: 'The village headman', KR: 'The village elders', VN: 'The council of notables', ID: 'The village head', PH: 'The cabeza de barangay', NG: 'The chief and his elders', KE: 'The council of elders', RU: 'The commune meeting', UA: 'The commune meeting', PL: 'The village headman', EG: 'The omda', IR: 'The kadkhoda', TR: 'The muhtar' }, 'The village elders')} settled a dispute over a field boundary under the big tree, and everyone came to watch.`, '🌳'],
  ['town', 'policeArrive', 1829, 1870, { c: ['GB', 'IE'], p: 'urban' }, 'There are policemen now, in blue coats and top hats, walking the beat; the lads call them "peelers" or worse.', '👮'],
  ['town', 'shopWindow', 1860, 1919, { c: ['WEST'], p: 'urban', a: [6, 80] }, 'The new department store has plate-glass windows lit at night; people walk down just to look.', '🛍️'],
  ['town', 'seasideTrip', 1870, 1914, { c: ['GB', 'FR', 'DE', 'NL', 'BE', 'US'], cls: 'notPoor', a: [4, 80] }, 'A week at the seaside: a bathing machine pulled into the sea by a horse, a donkey ride, and a photograph on the pier.', '🏖️'],

  /* ================= FAITH ================= */
  ['church', 'mass', 1800, 1919, { c: ['CATH'] }, 'Mass on Sunday in Latin, the women on one side and the men on the other, and confession on Saturday so as to be clean for it.', '⛪'],
  ['church', 'firstCommunion', 1800, 1919, { c: ['CATH'], a: [7, 12] }, 'Your first communion: a white dress or a new suit, a candle, a holy picture, and the whole family at the church door.', '🕯️'],
  ['church', 'saintsDay', 1800, 1919, { c: ['CATH', 'ORTH'], a: [6, 90] }, 'The feast of the parish saint: the statue carried round the streets, a band, candles, and a fair afterwards.', '🎺'],
  ['church', 'chapel', 1800, 1919, { c: ['PROT'] }, 'Three services on Sunday, a Bible reading at home, and no cards, games or whistling on the Sabbath.', '📖'],
  ['church', 'campMeeting', 1800, 1870, { c: ['US', 'CA'], a: [10, 80] }, 'A camp meeting in the woods: a week of preaching from a stand, hundreds camped in wagons, people falling down and crying out in the Spirit.', '⛺'],
  ['church', 'fasting', 1800, 1919, { c: ['ORTH'] }, 'Nearly half the days of the year are fast days: no meat, no milk, no eggs. Lent is long, and Easter is the end of it.', '🍞'],
  ['church', 'nameDay', 1800, 1919, { c: ['ORTH', 'PL'], a: [5, 90] }, 'Your name day: the saint you were named for, a pie, visits from the neighbours. Nobody marks birthdays.', '🥧'],
  ['church', 'icons', 1800, 1919, { c: ['ORTH'] }, 'A lamp burns before the icons in the corner; everyone crosses themselves coming in, and a guest bows to the icons before greeting the host.', '🖼️'],
  ['church', 'friday', 1800, 1919, { c: ['MUSL'], sex: 'm', a: [10, 99], t: (s, y, c) => c !== 'NG' || NORTH_NG.includes(s.character.regionId) }, 'Friday prayers at the mosque: the sermon, the men in rows, and the news exchanged on the steps afterwards.', '🕌'],
  ['church', 'ramadan', 1800, 1919, { c: ['MUSL'], a: [10, 99] }, 'Ramadan: no food or water from dawn to dusk, the drummer waking the street before first light, and the whole family breaking the fast together at sunset.', '🌙'],
  ['church', 'fridayNG', 1800, 1919, { c: ['NG'], a: [10, 99], t: (s) => NORTH_NG.includes(s.character.regionId) }, 'Friday prayers at the great mosque, and the emir rides out afterwards with his horsemen and drummers.', '🕌'],
  ['church', 'temple', 1800, 1919, { c: ['IN', 'BD'], a: [6, 99] }, 'Your mother does puja every morning before the little shrine, and on festival days the family goes to the temple with flowers and sweets.', '🛕'],
  ['church', 'pilgrimage', 1800, 1919, { a: [20, 80] }, (s, y, c) => V(c, { IN: 'Your grandparents went on pilgrimage to Benares to bathe in the Ganges; they came back holy and very tired.', PK: 'An uncle has gone on the hajj to Mecca, by ship from Karachi; the family will call him Hajji when he comes back.', BD: 'An uncle has gone on the hajj to Mecca, by ship from Calcutta; the family will call him Hajji when he comes back.', MUSL: 'A neighbour has come back from the hajj to Mecca, and the street turned out to welcome him with drums.', JP: 'The village has saved together to send two men on pilgrimage to the shrine at Ise, to bring back charms for everyone.', CN: 'Your mother walked to the temple on the holy mountain to burn incense for a grandson.', CATH: 'Your mother made a pilgrimage to the shrine of the Virgin, walking the last mile barefoot for a vow.', ORTH: 'Pilgrims pass through on foot to the monastery, with bark shoes and a staff, begging bread on the way.' }, 'The chapel went on an outing to hear a famous preacher in the city.'), '🚶'],
  ['church', 'ancestors', 1800, 1919, { c: ['CN', 'KR', 'VN'] }, 'The ancestors\' tablets stand on the altar in the hall. Incense morning and evening, food on the anniversaries, and the eldest son must keep the rites.', '🪔'],
  ['church', 'shrine', 1800, 1919, { c: ['JP'] }, 'The shrine festival: the portable shrine carried shouting through the streets by young men, stalls, and a dance on the stage.', '⛩️'],
  ['church', 'buddhist', 1800, 1919, { c: ['JP', 'KR', 'VN', 'CN'], a: [30, 99] }, 'When someone dies, the Buddhist priest is called for the funeral and the memorial rites, at seven days, forty-nine days and on the anniversaries.', '🙏'],
  ['church', 'missionChurch', 1840, 1919, { c: ['KE', 'NG', 'ZA'], a: [10, 99] }, 'Some families in the district have gone over to the mission: they wear cloth, keep Sunday, and send their children to the mission school.', '⛪'],
  ['church', 'diviner', 1800, 1919, { c: ['NG', 'KE', 'ZA'], t: (s, y, c) => c !== 'ZA' || !settler(s) }, 'When things go wrong the family consults the diviner, who casts and reads and says which ancestor is displeased and what must be offered.', '🔮'],
  ['church', 'banns', 1800, 1919, { c: ['ANGLO'], a: [18, 30] }, 'A neighbour\'s banns were read in church three Sundays running; there was a great deal of interest in whether anyone would object.', '💒'],
  ['church', 'tithe', 1800, 1836, { c: ['GB', 'IE'], p: 'rural' }, 'The parson\'s man takes every tenth sheaf from the field as tithe; in Ireland the Catholics pay it to a Protestant church they never enter.', '🌾'],
  ['church', 'confirmation', 1800, 1919, { c: ['PROT'], a: [13, 15] }, 'You were confirmed: months of catechism, a new suit or a white dress, and the bishop\'s hands on your head.', '✝️'],
  ['church', 'witchcraft', 1800, 1899, { p: 'rural', c: ['WEST', 'EEU'] }, 'An old woman on the edge of the village is said to have the evil eye; mothers spit when she passes, and the farmers blame her for a sick cow.', '🧿'],
  ['church', 'dissent', 1800, 1899, { c: ['GB'], cls: 'poor' }, 'Your family goes to the chapel, not the parish church: the chapel has no squire\'s pew and the preacher is a collier on weekdays.', '🎶'],
  ['church', 'funeral', 1800, 1919, { a: [8, 99] }, (s, y, c) => `A funeral in the street: ${V(c, { CATH: 'the bell tolling, a wake with candles and drink round the coffin, and a Mass for the soul', PROT: 'drawn blinds, black crape on the door, and the coffin walked to the churchyard on men\'s shoulders', ORTH: 'the body washed and laid out under the icons, three days of psalms, and the open coffin carried to the church', MUSL: 'the burial before sunset, wrapped in white, the men carrying the bier at a run', EASIA: 'the mourners in white sackcloth, paper money burned, and a geomancer to choose the grave', SASIA: 'the procession to the burning ghat, the eldest son lighting the pyre', AFR: 'days of wailing and drumming, and a cow killed for the feast' }, 'a wake, a procession, and a meal afterwards')}.`, '⚱️'],

  /* ================= MONEY (no sums: the money modules price things) ================= */
  ['money', 'slate', 1800, 1919, { cls: 'poor' }, 'The shopkeeper chalks what you owe on the slate behind the counter, and you pay it off on pay day, or most of it.', '🧾'],
  ['money', 'rentDay', 1800, 1919, { p: 'urban', cls: 'poor', a: [16, 90] }, 'Rent day: the landlord\'s man comes on Monday with his book. When you can\'t pay, you hide from him behind the door.', '🚪'],
  ['money', 'savingsBank', 1817, 1919, { c: ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'FR', 'DE'], a: [12, 80] }, 'You have a savings bank book, with a few coins put in each week and the sums written by the clerk in neat figures.', '🏦'],
  ['money', 'postOfficeBank', 1861, 1919, { c: ['GB', 'IE'], a: [10, 80] }, 'You put a few stamps on a savings card at the post office each week until it is full, then pay it into your Post Office Savings Bank book.', '📮'],
  ['money', 'moneylender', 1800, 1919, { c: ['SASIA', 'MUSL', 'EASIA', 'SEASIA'], cls: 'poor', a: [16, 90] }, (s, y, c) => `Your family owes the ${V(c, { SASIA: 'bania', EASIA: 'pawnbroker', SEASIA: 'Chinese shopkeeper' }, 'moneylender')} for last year\'s seed; the interest grows faster than the crop.`, '💰'],
  ['money', 'rosca', 1800, 1919, { c: ['CN', 'JP', 'KR', 'NG', 'VN', 'ID', 'IN'], a: [18, 80] }, (s, y, c) => `You pay into ${V(c, { CN: 'a hui', JP: 'a tanomoshi-kō', KR: 'a gye', NG: 'an esusu', VN: 'a hụi', ID: 'an arisan', IN: 'a chit fund' }, 'a savings club')}: everyone puts in each month, and each in turn takes the whole pot.`, '🤝'],
  ['money', 'clipped', 1800, 1870, { not: ['SASIA', 'AFR'] }, 'Half the coins in your purse are foreign, clipped or worn smooth; the shopkeeper bites the silver and weighs the gold.', '🪙'],
  ['money', 'cowries', 1800, 1899, { c: ['NG'] }, 'At the market small things are bought with cowrie shells, counted in strings and heads; a big purchase takes a porter to carry the money.', '🐚'],
  ['money', 'barter', 1800, 1899, { p: 'rural', a: [10, 90], not: ['GB', 'US', 'NL', 'BE'] }, 'Little money passes in the village: eggs for salt, a day\'s work for a sack of grain, and the blacksmith paid at harvest.', '🔁'],
  ['money', 'dearBread', 1800, 1919, { cls: 'poor', a: [12, 90] }, 'Bread has gone up again. When bread is dear everything else goes short: the boots wait, the rent waits, and meat is gone from the table.', '🍞'],
  ['money', 'bankFail', 1800, 1919, { cls: 'notPoor', a: [20, 90], c: ['WEST', 'LATAM'] }, 'A country bank in the next town has closed its doors; its notes are worthless, and people who saved for years are ruined.', '🏚️'],
  ['money', 'inheritance', 1800, 1919, { a: [20, 70], p: 'rural' }, 'There was a quarrel at the reading of the will over who gets which field; two brothers will not speak again.', '📜'],
  ['money', 'christmasClub', 1880, 1919, { c: ['GB', 'US', 'CA', 'AU'], cls: 'poor', a: [18, 80] }, 'You pay into the shop\'s Christmas club a little each week, so there is a goose and an orange for each child at Christmas.', '🎄'],
  ['money', 'instalments', 1860, 1919, { c: ['WEST'], a: [18, 80] }, 'You bought the furniture on the never-never, so much a week to the tallyman, and you\'ve already paid for it twice over.', '🪑'],
  ['money', 'landTax', 1800, 1919, { p: 'rural', c: ['SASIA', 'EASIA', 'SEASIA', 'MUSL', 'EEU', 'AFR'], a: [18, 90] }, (s, y, c) => `The ${V(c, { SASIA: 'land revenue', EASIA: 'land tax', SEASIA: 'head tax and the land tax', AFR: 'hut tax', EEU: 'poll tax and the redemption dues' }, 'tax')} is due, in coin, whatever the harvest. The collector does not wait.`, '📜'],

  /* ================= HEALTH ================= */
  ['health', 'smallpoxScars', 1800, 1899, { a: [6, 90] }, 'Half the faces in the street are pitted with smallpox; a clear-skinned girl is remarked on, and asked if she was vaccinated.', '🦠'],
  ['health', 'babyDied', 1800, 1914, { a: [18, 60] }, 'A neighbour\'s baby died this summer of the summer diarrhoea. The tiny coffin was carried by the father under his arm.', '🕊️'],
  ['health', 'consumption', 1800, 1919, { a: [12, 90] }, 'A young woman down the street has the consumption: the cough, the flush on the cheeks, the blood on the handkerchief. Everyone knows how it ends.', '🫁'],
  ['health', 'leeches', 1800, 1860, { c: ['WEST', 'EEU'], cls: 'notPoor' }, 'The doctor bled you for a fever, with leeches on the temples; you felt weaker, and he said it was working.', '🩸'],
  ['health', 'healer', 1800, 1919, {}, (s, y, c) => `When you were ill you went to ${V(c, { SASIA: 'the vaid, who felt your pulse and gave you powders in a leaf', MUSL: 'the hakim, who said your humours were too hot', EASIA: 'the herbalist, who took your pulse at three places on each wrist and gave you bitter tea', SEASIA: 'the village healer, who rubbed you with oil and a coin', AFR: 'the herbalist, who gave you roots to chew and a charm', LATAM: 'the curandera, who passed an egg over your body and read it', EEU: 'the old woman who knew the herbs and the prayers' }, 'the wise woman, since the doctor costs money')}, and you got better, or at least you didn\'t die.`, '🌿'],
  ['health', 'measles', 1800, 1919, { a: [3, 12] }, 'Measles went through the school: half the class home with spots, two of the little ones never came back.', '🔴'],
  ['health', 'scarlet', 1830, 1919, { c: ['WEST', 'EEU'], a: [2, 12] }, 'Scarlet fever in the street: the doors marked, the children kept in darkened rooms, and the doctor\'s gig outside every other house.', '🌡️'],
  ['health', 'diphtheria', 1850, 1919, { a: [2, 12] }, 'Diphtheria, the "strangling angel": a girl in your class choked to death in three days. The schools are closed.', '😷'],
  ['health', 'ague', 1800, 1860, { c: ['GB', 'NL', 'IT', 'US'], p: 'rural' }, 'The ague comes every autumn, shaking and burning by turns. People take opium and quinine bark for it, and the drainage of the marshes is ending it.', '🦟'],
  ['health', 'malaria', 1800, 1919, { c: ['IN', 'BD', 'PK', 'NG', 'KE', 'VN', 'ID', 'PH', 'BR', 'CO'] }, 'The fever comes back every rainy season, shaking and burning by turns. Some of the children don\'t live through it.', '🦟'],
  ['health', 'godfrey', 1800, 1899, { c: ['GB', 'US'], sex: 'f', a: [18, 45], cls: 'poor' }, 'The babies on the street are quieted with Godfrey\'s Cordial, which is mostly opium. Some sleep so well they never wake.', '🍼'],
  ['health', 'chloroform', 1853, 1899, { c: ['GB'], cls: 'notPoor', sex: 'f', a: [20, 45] }, 'The Queen had chloroform for her last confinements, so the doctor says a lady may have it too.', '😮‍💨'],
  ['health', 'antiseptic', 1870, 1919, { c: ['WEST'], a: [10, 90] }, 'At the hospital they spray carbolic acid over the operations now, and the surgeons wash; fewer people die of the wound after.', '🧴'],
  ['health', 'workhouseInfirmary', 1834, 1914, { c: ['GB', 'IE'], cls: 'poor', a: [30, 90] }, 'The only hospital you can go to is the workhouse infirmary, and people would rather die at home than go in.', '🏥'],
  ['health', 'teething', 1800, 1919, { a: [18, 50], sex: 'f' }, 'Your teeth have gone, one by one, with each baby: "a tooth for every child", the women say.', '🦷'],
  ['health', 'sanatorium', 1890, 1919, { c: ['WEST'], cls: 'rich', a: [14, 70] }, 'A cousin with consumption has gone to a sanatorium in the mountains: fresh air, rest, balconies, and good food, for those who can pay.', '🏔️'],
  ['health', 'rickets', 1820, 1914, { c: ['GB', 'IE', 'DE', 'NL', 'BE', 'US'], p: 'urban', cls: 'poor', a: [2, 12] }, 'Half the children in your court have bowed legs from the rickets; the sun hardly reaches the bottom of the street.', '🦵'],
  ['health', 'midwife', 1800, 1919, { sex: 'f', a: [18, 45] }, 'You had the baby at home with the midwife, the neighbours\' women in the kitchen, and a week in bed after, as everyone does.', '👶'],
  ['health', 'oldAgeAches', 1800, 1919, { a: [55, 99] }, 'At your age everyone has the rheumatism, and the cure is goose grease, a flannel, and a seat by the fire.', '🦴'],
  ['health', 'flu1918', 1918, 1919, { a: [2, 99] }, (s, y, c) => `The influenza has come: whole families in bed at once, the schools and theatres shut, the doctors themselves sick, and ${V(c, { IN: 'the burning ghats working day and night', SASIA: 'the burning grounds working day and night', AFR: 'whole villages without anyone well enough to bring in the harvest' }, 'the undertakers out of coffins')}. It takes the young and strong first.`, '🤧'],

  /* ================= TRAVEL ================= */
  ['travel', 'walk', 1800, 1899, { cls: 'poor', a: [8, 80] }, 'You walk everywhere: ten miles to market and ten back is nothing. Most of the people you know have never been more than a day\'s walk from home.', '🚶'],
  ['travel', 'carrier', 1800, 1899, { c: ['WEST'], p: 'rural' }, 'The carrier\'s cart goes to town on Tuesdays and Fridays, with parcels, messages and a few passengers on the sacks.', '🛒'],
  ['travel', 'stagecoach', 1800, 1850, { c: ['WEST'], cls: 'notPoor', a: [14, 80] }, 'You went to the city by stagecoach: two days, an inn on the way, the poorest passengers outside on the roof in the rain.', '🐎'],
  ['travel', 'canal', 1800, 1850, { c: ['GB', 'NL', 'US', 'FR'] }, 'The canal boats go by at walking pace, pulled by a horse on the towpath, the boat family living in a cabin the size of a cupboard.', '🛶'],
  ['travel', 'riverSteamer', 1815, 1899, { c: ['US', 'CN', 'BR', 'CO', 'AR', 'RU', 'IN', 'EG', 'DE'] }, (s, y, c) => `A paddle steamer runs on the ${V(c, { US: 'Mississippi', CN: 'Yangtze', BR: 'Amazon', CO: 'Magdalena', AR: 'Paraná', RU: 'Volga', IN: 'Ganges', EG: 'Nile', DE: 'Rhine' }, 'river')} now, smoking and hooting, carrying in a week what the boats used to carry in a season.`, '🛳️'],
  ['travel', 'palanquin', 1800, 1899, { c: ['CN', 'KR', 'IN'], cls: 'rich' }, 'When your family goes visiting it is by sedan chair, carried by bearers, with the curtains drawn so the women are not seen.', '🪑'],
  ['travel', 'thirdClass', 1850, 1919, { c: ['WEST', 'EEU', 'SASIA', 'JP'], cls: 'poor', a: [10, 90] }, 'You travelled third class on the train: wooden benches, everyone\'s baskets, chickens and children, and smuts in your eyes from the engine.', '🚃'],
  ['travel', 'oxCart', 1800, 1919, { p: 'rural', not: ['GB', 'US', 'NL', 'BE'] }, 'The roads are tracks, dust in summer and mud in the rains. Everything goes by ox cart or on someone\'s back.', '🐂'],
  ['travel', 'camel', 1800, 1919, { c: ['EG', 'IR', 'PK'] }, 'A camel caravan came in from the desert road, bells clanking, and the drivers camped in the caravanserai yard.', '🐪'],
  ['travel', 'ferry', 1800, 1919, { c: ['BD', 'VN', 'ID', 'PH', 'NL'] }, 'Everywhere you go there is water to cross: the ferry, a boat poled by a boy, and a wait for the tide.', '⛴️'],
  ['travel', 'seaVoyage', 1800, 1899, { c: ['AU', 'NZ'], a: [8, 90] }, 'Letters from home take three months to come; the people who came out on the ships talk of "Home" meaning a place they will never see again.', '✉️'],
  ['travel', 'emigrantRelative', 1840, 1914, { c: ['IE', 'DE', 'IT', 'PL', 'SE', 'NO', 'GB', 'UA', 'ES', 'CN', 'JP', 'IN'], a: [10, 90] }, (s, y, c) => `An uncle is gone to ${V(c, { IE: 'Boston', DE: 'Milwaukee', IT: 'Buenos Aires', PL: 'Chicago', SE: 'Minnesota', NO: 'Wisconsin', GB: 'Australia', UA: 'Canada', ES: 'Havana', CN: 'Singapore', JP: 'Hawaii', IN: 'Natal' }, 'America')}. A letter comes twice a year, and the family reads it out to the neighbours.`, '✉️'],
  ['travel', 'bicycleTrip', 1890, 1919, { c: ['WEST'], a: [14, 50], cls: 'notPoor' }, 'You rode out to the next town on a borrowed bicycle and back in an afternoon: a day\'s walk, done before tea.', '🚲'],
  ['travel', 'busArrives', 1905, 1919, { c: ['GB', 'FR', 'DE', 'US', 'NL'], p: 'rural' }, 'A motor bus runs to town twice a day now, rattling and stinking, and the carrier has sold his horse.', '🚌'],
  ['travel', 'rickshawRide', 1870, 1919, { c: ['JP', 'CN', 'IN', 'KR', 'VN'], p: 'urban', cls: 'notPoor' }, 'You went across town by rickshaw, the runner\'s bare feet slapping the road.', '🛺'],

  /* ================= NEWS (what everyone talked about) ================= */
  ['news', 'napoleon', 1800, 1815, { c: ['GB', 'FR', 'DE', 'IT', 'ES', 'AT', 'NL', 'BE', 'RU', 'PL', 'PT'], a: [8, 99] }, 'Everyone talks of Bonaparte: his armies, the conscription, the price of bread and the latest victory or defeat in the gazette.', '🎩'],
  ['news', 'waterloo', 1815, 1815, { c: ['GB', 'FR', 'DE', 'NL', 'BE', 'IE'], a: [8, 99] }, 'Bonaparte is beaten at Waterloo. The coach came in with laurels on it; there were bonfires in the square, or closed shutters, depending on whose side you were.', '⚔️'],
  ['news', 'noSummer', 1816, 1816, { c: ['WEST', 'EEU'], a: [6, 99] }, 'The year without a summer: frost in June, rain all July, the harvest rotting in the fields, and bread at famine prices by winter.', '❄️'],
  ['news', 'tambora', 1815, 1815, { c: ['ID'], a: [6, 99] }, 'A mountain on Sumbawa has exploded with a noise heard across the islands; ash fell like snow, and the crops are dead.', '🌋'],
  ['news', 'victoria', 1838, 1838, { c: ['GB', 'IE', 'CA', 'AU', 'NZ'], a: [8, 99] }, 'The young Queen has been crowned: a holiday, a dinner for the poor in the square, and her picture in every shop window.', '👑'],
  ['news', 'crimea', 1854, 1856, { c: ['GB', 'FR', 'RU', 'UA', 'TR', 'IT'], a: [10, 99] }, (s, y, c) => (['GB', 'FR', 'IT'].includes(c) ? 'The war with Russia in the Crimea: the newspapers print the correspondent\'s reports of cholera, frost and blundering generals, and Miss Nightingale is in every prayer.' : c === 'TR' ? 'The war with Russia: the British and the French are allies of the Sultan, and their soldiers crowd the streets of the capital on their way to the Crimea.' : 'The war against the Turks and the English and French: the siege of Sevastopol, the recruits taken, and the prices up.'), '⚔️'],
  ['news', 'lincoln', 1865, 1865, { c: ['US'], a: [8, 99] }, 'The President has been shot at the theatre. Black crape on every door, and the funeral train went by at walking pace with crowds along the line at night.', '🕯️'],
  ['news', 'franco', 1870, 1871, { c: ['FR', 'DE'], a: [8, 99] }, (s, y, c) => (c === 'FR' ? 'The war with Prussia: the Emperor captured at Sedan, Paris besieged and eating rats, and Alsace and Lorraine to be lost.' : 'The war with France: the victory at Sedan, the bells rung for it, and the King of Prussia proclaimed German Emperor at Versailles.'), '⚔️'],
  ['news', 'redSunsets', 1883, 1884, { c: ['WEST'], a: [6, 99] }, 'Blazing red sunsets all winter; the fire engines turned out in New York thinking the sky was a fire. They say it is the dust of a volcano in the East Indies.', '🌇'],
  ['news', 'jubilee', 1887, 1897, { c: ['GB', 'IE', 'CA', 'AU', 'NZ', 'IN', 'ZA'], a: [6, 99], t: (s, y) => y === 1887 || y === 1897 }, (s, y) => `The Queen\'s ${y === 1897 ? 'Diamond' : 'Golden'} Jubilee: bunting, a tea for the children, a medal or a mug, and bonfires on the hills.`, '🎉'],
  ['news', 'eiffel', 1889, 1889, { c: ['FR'], a: [8, 99] }, 'Monsieur Eiffel\'s iron tower is up for the Exhibition, taller than anything ever built. Some artists say it is a disgrace; everyone goes up it.', '🗼'],
  ['news', 'boerWarHome', 1899, 1902, { c: ['GB', 'AU', 'CA', 'NZ'], a: [8, 99] }, (s, y, c) => (c === 'GB' ? 'The war in South Africa: Black Week, the sieges, the khaki everywhere, and when Mafeking was relieved the whole town went mad in the streets.' : 'Contingents of volunteers have sailed for the war in South Africa, with crowds at the wharf, and there are casualty lists in the paper now.'), '🎖️'],
  ['news', 'boerWarZA', 1899, 1902, { c: ['ZA'], a: [8, 99] }, 'The war between the British and the Boer republics: commandos, sieges, farms burned, and the women and children put in camps where thousands die.', '🔥'],
  ['news', 'victoriaDies', 1901, 1901, { c: ['GB', 'IE', 'CA', 'AU', 'NZ', 'IN'], a: [8, 99] }, 'The old Queen is dead. Most people have never known another sovereign; even the shop windows are draped in purple and black.', '🕯️'],
  ['news', 'russoJapanese', 1904, 1905, { c: ['RU', 'UA', 'PL', 'JP', 'KR', 'CN'], a: [8, 99] }, (s, y, c) => (c === 'JP' ? 'The war with Russia: lantern parades for every victory, the fleet at Tsushima, and then a peace with no indemnity, and riots in Hibiya park.' : ['KR', 'CN'].includes(c) ? 'Russia and Japan are fighting their war on your soil, in Manchuria and Korea; whoever wins will be master here.' : 'The war with Japan: reservists called up, the fleet sunk at Tsushima, and the humiliation of losing to an Asian power.'), '⚓'],
  ['news', 'bloodySunday', 1905, 1905, { c: ['RU', 'UA', 'PL'], a: [10, 99] }, 'The troops fired on the workers marching to the Tsar with a petition in January. Strikes everywhere, the peasants burning manors, and in October the Tsar promised a Duma.', '🩸'],
  ['news', 'halley', 1910, 1910, { a: [6, 99] }, 'Halley\'s comet is in the sky. Some people bought pills against its poison gas; your grandmother says she saw it last time, as a girl.', '☄️'],
  ['news', 'titanic', 1912, 1912, { c: ['GB', 'IE', 'US', 'CA'], a: [8, 99] }, 'The Titanic has gone down on her first voyage: fifteen hundred drowned, and the newsboys shouting it in the street.', '🚢'],
  ['news', 'suffrage', 1900, 1914, { c: ['GB', 'US'], a: [14, 99] }, 'The suffragettes are in the papers every week: windows smashed, women in prison on hunger strike, and arguments about it at every dinner table.', '🟣'],
  ['news', 'nzVote', 1893, 1893, { c: ['NZ'], a: [14, 99], sex: 'f' }, 'Women can vote in New Zealand now, the first country in the world, and you will vote in the election this November.', '🗳️'],
  ['news', 'queues', 1912, 1912, { c: ['CN'], sex: 'm', a: [10, 99] }, 'The empire has fallen and there is a republic; men are cutting off their queues, some proudly and some weeping, and a few keep them hidden under their hats.', '✂️'],
  ['news', 'boxer', 1900, 1900, { c: ['CN'], a: [10, 99] }, 'The Boxers say they cannot be harmed by bullets; they are burning churches and killing converts. The foreign armies have taken Peking.', '🔥'],
  ['news', 'pensionGB', 1909, 1912, { c: ['GB', 'IE'], a: [70, 99] }, 'The old age pension: a few shillings a week at the post office, for the over-seventies of good character. Old people cried at the counter; it means not the workhouse.', '👵'],
  ['news', 'pensionDE', 1891, 1899, { c: ['DE'], a: [70, 99], job: true }, 'You draw the new old age pension now, from the insurance you have paid into since the law, a little, but your own.', '👴'],
  ['news', 'wwiStart', 1914, 1914, { c: ['GB', 'FR', 'DE', 'AT', 'RU', 'IT', 'BE', 'CA', 'AU', 'NZ', 'UA', 'PL', 'HU'], a: [8, 99] }, 'War: crowds singing in the streets, young men queuing to enlist, and everyone saying it will be over by Christmas.', '📯'],
  ['news', 'telegramBoy', 1915, 1918, { c: ['GB', 'FR', 'DE', 'AT', 'RU', 'IT', 'CA', 'AU', 'NZ', 'US'], a: [12, 99], t: (s, y, c) => c !== 'US' || y >= 1917 }, 'When the telegram boy turns into your street every curtain moves. Nearly every family has someone at the front.', '✉️'],
  ['news', 'armistice', 1918, 1918, { c: ['GB', 'FR', 'BE', 'IT', 'US', 'CA', 'AU', 'NZ'], a: [6, 99] }, 'The Armistice: at eleven o\'clock the church bells rang that had been silent for years, and people danced in the streets and wept.', '🕊️'],
  ['news', 'oldMemory', 1900, 1919, { a: [60, 99] }, 'You remember when there was no railway, no telegraph and no gaslight, and the grandchildren don\'t believe you.', '🕰️'],
  ['news', 'horseToMotor', 1905, 1919, { a: [55, 99] }, 'The blacksmith in your street is mending motor cars now. You never thought you would live to see the end of the horse.', '🐴'],
  ['news', 'electricOld', 1905, 1919, { a: [55, 99], p: 'urban' }, 'Your son has had electric light put in; you still don\'t like to touch the switch, and keep a candle by the bed.', '💡'],
];

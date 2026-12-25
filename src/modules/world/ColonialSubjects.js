/**
 * Colonial life from below: what rule from abroad asked of the colonised themselves, year by year.
 * (world/Standing.js is the legal category and its everyday colour bar; world/ColonialLife.js the
 * colonial services; world/ColonialSociety.js the settlers and the communities in between;
 * world/History.js the movement and the night of independence.)
 *
 *   Rubber          the Congo Free State (1885–1908): Leopold's "domaine privé" decrees (1891–92)
 *                   made rubber a tax in kind, collected by the Force Publique and company sentries;
 *                   the Casement report (1904) and the Belgian annexation (15 November 1908).
 *   Hut tax         British Africa: a hut or poll tax in cash, which drove men to wage work on the
 *                   estates and mines; the Hut Tax War in Sierra Leone (1898), the Bambatha
 *                   rebellion against Natal's poll tax (1906), the Women's War at Aba (1929).
 *   Forced labour   the Portuguese chibalo under the Native Labour Code (1899–1961) and the WNLA
 *                   ("Wenela") contracts to the Rand mines; the Congo-Océan railway (1921–34);
 *                   the end of French forced labour (the Houphouët-Boigny law, 11 April 1946);
 *                   the Dutch cultivation system on Java (1830–70).
 *   Risings         the Herero and Nama war and genocide in German South West Africa (1904–08),
 *                   the Maji Maji rising in German East Africa (1905–07).
 *   Schooling       the colony's school: the mission school, the école indigène, the desa school,
 *                   the Japanese-language school; and the one secondary school in the colony whose
 *                   entrance examination took a handful of children a year.
 *
 * Its own random stream. state.colonialSubjects = { seen: {}, secondary }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonialHere } from './Eras.js';
import { groupHere } from '../people/Ancestry.js';
import { standingOf } from './Standing.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6151) ^ (state.character.age * 733 + 0x5ab + salt)) >>> 0);
const ensure = (state) => (state.colonialSubjects ??= { seen: {} });
const once = (state, key) => { const s = ensure(state); if (s.seen[key]) return false; s.seen[key] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('colonialSubjects.'));
const male = (state) => state.character.gender !== 'female';

/** British territories that taxed huts or heads in cash: [from, to]. Approximation: the span of a direct native tax, to independence. */
export const HUT_TAX = { KE: [1901, 1963], UG: [1900, 1962], TZ: [1920, 1961], MW: [1892, 1964], ZM: [1901, 1964], ZW: [1894, 1980], SL: [1898, 1961], NG: [1904, 1960], BW: [1899, 1966], LS: [1870, 1966], SZ: [1903, 1968] };
const HUT_WORD = (c, y) => (c === 'KE' && y >= 1910) || c === 'NG' ? 'poll tax' : 'hut tax';
const LABOUR_GOES = { KE: 'the settlers\' farms in the Highlands', UG: 'the cotton ginneries', TZ: 'the sisal estates', MW: 'the mines of Southern Rhodesia and the Rand', ZM: 'the Copperbelt', ZW: 'the mines', SL: 'the diamond fields', NG: 'the tin mines on the Jos plateau', BW: 'the Rand mines', LS: 'the Rand mines', SZ: 'the Rand mines' };
/** The colony's one government secondary school, and when it opened (real schools). */
const SECONDARY = { KE: ['the Alliance High School, Kikuyu', 1926], GH: ['Achimota College', 1927], NG: ['King\'s College, Lagos', 1909], UG: ['King\'s College, Budo', 1906], SL: ['the Prince of Wales School, Freetown', 1925], SN: ['the École William Ponty', 1913], ML: ['the École William Ponty, in Senegal', 1913], CI: ['the École William Ponty, in Senegal', 1913], CD: ['the Jesuit college at Kisantu', 1926], ID: ['a Hollandsch-Inlandsche School', 1914], IN: ['the English-medium high school in the district town', 1835], LK: ['Royal College, Colombo', 1835], MY: ['the Malay College, Kuala Kangsar', 1905], VN: ['the Lycée Albert Sarraut, Hanoi', 1919], MZ: ['the liceu in Lourenço Marques', 1918], AO: ['the liceu in Luanda', 1919] };

/** The colony's primary school for the colonised, by ruler. */
function schoolOf(state, ruler) {
  const y = yearNow(state);
  const c = cc(state);
  if (ruler === 'FR') return { name: 'the école indigène', scene: 'Lessons in French only. A child caught speaking your own language had to wear "le symbole" round the neck until another was caught. You recited "nos ancêtres les Gaulois" with the rest.' };
  if (ruler === 'BE') return { name: 'the Catholic mission school', scene: 'The fathers taught in Lingala and a little French: reading, the catechism, arithmetic, and the trades. There is no Congolese university, and no plan for one.' };
  if (ruler === 'PT') return { name: y >= 1930 ? 'the escola rudimentar' : 'the mission school', scene: 'Three years in Portuguese, with the Salazar portrait on the wall, meant to make you a useful indígena, not an assimilado.' };
  if (ruler === 'NL') return { name: y >= 1907 ? 'the desa school (volksschool)' : 'the village Qur\'an school', scene: y >= 1907 ? 'Three years in the village school the Ethical Policy built: reading in Javanese or Malay, and arithmetic. Dutch is for the few.' : 'The government builds no schools for Natives here; you learned your letters and the Qur\'an at the village pesantren.' };
  if (ruler === 'JP') return { name: 'the common school (futsū gakkō)', scene: y >= 1938 ? 'Japanese only: your own language is banned in the classroom now, and every morning begins with the Oath of Imperial Subjects.' : 'Lessons in Japanese, the Emperor\'s portrait, and an hour a week of your own language.' };
  if (ruler === 'US') return { name: 'the public school', scene: 'An American teacher from the Thomasites taught in English, which none of you spoke at home.' };
  if (ruler === 'DE') return { name: 'the mission school', scene: 'The missionaries taught in Swahili and German: the Bible, writing, and obedience.' };
  if (ruler === 'GB' && ['IN', 'PK', 'BD', 'LK', 'MM'].includes(c)) return { name: 'the vernacular school', scene: 'The village school taught in your own language; English, and the posts that go with it, start at the high school in town, for those who can pay.' };
  return { name: 'the mission school', scene: 'The mission school under the mango tree: a slate, the catechism, and English, which the missionaries said was the language of getting on.' };
}

function schooling(ctx, rng) {
  const { state } = ctx;
  const a = state.character.age;
  const st = colonialHere(state);
  const s = state.schooling ?? {};
  if (a === 7 && once(state, 'school')) {
    if (s.unschooled) return void ctx.log('There is no school within walking distance that will take you. You herd the goats and fetch the water, like most children in the colony.', '🐐', 'info');
    const sc = schoolOf(state, st.ruler);
    ctx.stat('smarts', 1);
    return void ctx.log(`You started at ${sc.name}. ${sc.scene}`, '🏫', 'info');
  }
  const sec = SECONDARY[cc(state)];
  if (a === 12 && sec && yearNow(state) >= sec[1] && !s.unschooled && s.literate !== false && once(state, 'secondary')) {
    return void ctx.prompt({ type: 'colonialSubjects.secondary', icon: '📝', title: 'The Entrance Examination', text: `${sec[0][0].toUpperCase()}${sec[0].slice(1)} takes a few dozen pupils a year from the whole colony. Your teacher has put your name down for the examination.`, options: [
      { id: 'sit', label: '📝 Sit the examination', hint: 'Few pass; those who do become the clerks, teachers and, one day, the ministers' },
      { id: 'farm', label: '🌾 Stay home and work', hint: 'Your family needs your hands' },
    ], data: { school: sec[0] } });
  }
  return undefined;
}

function hutTax(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  // The risings against the tax.
  if (c === 'SL' && y === 1898 && a >= 16 && once(state, 'hutTaxWar')) {
    return void ctx.prompt({ type: 'colonialSubjects.rising', icon: '⚔️', title: 'The Hut Tax War', text: 'The new Protectorate wants five shillings a year for every house. Bai Bureh of Kasseh has refused to pay and taken up arms; the chiefs of the south are rising too.', options: [
      { id: 'fight', label: '⚔️ Join Bai Bureh', hint: 'The West India Regiment is coming up the rivers', tone: 'danger' },
      { id: 'pay', label: '💰 Pay and keep out of it' },
    ], data: { id: 'hutTaxWar' } });
  }
  if (c === 'ZA' && y === 1906 && a >= 16 && male(state) && groupHere(state) === 'native' && once(state, 'bambatha')) {
    return void ctx.prompt({ type: 'colonialSubjects.rising', icon: '⚔️', title: 'The Poll Tax', text: 'Natal has laid a pound a head on every unmarried man. Bambatha kaMancinza has refused, and gone into the Nkandla forest with his men.', options: [
      { id: 'fight', label: '⚔️ Go to Nkandla', hint: 'Maxim guns against assegais', tone: 'danger' },
      { id: 'pay', label: '💰 Pay the pound' },
    ], data: { id: 'bambatha' } });
  }
  if (c === 'NG' && y === 1929 && a >= 16 && !male(state) && once(state, 'aba')) {
    return void ctx.prompt({ type: 'colonialSubjects.rising', icon: '✊', title: 'The Women\'s War', text: 'A warrant chief\'s men have been counting women and their goats: the women say it means a tax on them next. From Oloko the market women are "sitting on" the warrant chiefs, singing outside the Native Courts.', options: [
      { id: 'fight', label: '✊ Go with the women to the Native Court', hint: 'At Opobo the troops opened fire', tone: 'danger' },
      { id: 'pay', label: '🏠 Stay at the market' },
    ], data: { id: 'aba' } });
  }
  // The tax itself, every few years.
  const span = HUT_TAX[c];
  if (!span || y < span[0] || y > span[1] || !male(state) || a < 18 || a > 60) return undefined;
  if (!rng.chance(0.25) || !once(state, `hut${Math.floor(y / 4)}`)) return undefined;
  const word = HUT_WORD(c, y);
  return void ctx.prompt({ type: 'colonialSubjects.hutTax', icon: '🛖', title: `The ${word[0].toUpperCase()}${word.slice(1)}`, text: `The chief's messengers are collecting the ${word}, in cash: coin you can only get by selling a goat or going to work for a European. Men from the village are signing on for ${LABOUR_GOES[c] ?? 'the estates'}.`, options: [
    { id: 'pay', label: '🐐 Sell a goat and pay', hint: 'Poorer, but home' },
    { id: 'work', label: `🧳 Go to work at ${LABOUR_GOES[c] ?? 'the estates'}`, hint: 'Months away, and the tax paid from your wages' },
    { id: 'hide', label: '🌳 Go into the bush when the collector comes', hint: 'Defaulters are sent to labour on the roads', tone: 'danger' },
  ], data: { word, where: LABOUR_GOES[c] ?? 'the estates' } });
}

function forcedLabour(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const st = colonialHere(state);
  const s = standingOf(state);
  // The Congo Free State's rubber.
  if (c === 'CD' && /Congo Free State/.test(st?.name ?? '') && y >= 1891 && y <= 1908 && a >= 14 && a <= 55 && rng.chance(0.4) && once(state, `rubber${Math.floor(y / 3)}`)) {
    return void ctx.prompt({ type: 'colonialSubjects.rubber', icon: '🌿', title: 'The Rubber Quota', text: 'The company\'s sentries are back in the village for the fortnight\'s rubber. Every man must bring his basket of vine sap from deep in the forest; the sentries hold the women in a stockade until the baskets are full, and the Force Publique must account for every cartridge it fires.', options: [
      { id: 'tap', label: '🌿 Go into the forest and tap', hint: 'Weeks away, and never enough vines left near the village' },
      { id: 'flee', label: '🛶 Take the family and flee across the river', hint: 'To French territory, if you get there' },
      { id: 'resist', label: '🗡️ Refuse, with the other men', hint: 'Villages that refused were burned', tone: 'danger' },
    ], data: {} });
  }
  if (c === 'CD' && y === 1904 && a >= 14 && once(state, 'casement')) return void ctx.log('A British consul, Roger Casement, has been up the river asking questions. In London his report on the rubber regime is in all the papers; here, the quotas go on.', '📜', 'info');
  if (c === 'CD' && y === 1908 && a >= 10 && once(state, 'annexed')) return void ctx.log('King Leopold has sold his Congo to Belgium. The Free State is the Belgian Congo now; the rubber quotas are wound down, and the hut tax and the cotton quotas come in their place.', '🇧🇪', 'info');
  // The Portuguese chibalo, and Wenela.
  if (s?.system === 'indigenato' && s.label === 'Indígena' && male(state) && a >= 16 && a <= 50 && y >= 1899 && y < 1961 && rng.chance(0.2) && once(state, `chibalo${Math.floor(y / 5)}`)) {
    return void ctx.prompt({ type: 'colonialSubjects.chibalo', icon: '⛏️', title: 'Chibalo', text: 'The chefe de posto says you are "idle": a man without a labour contract must do six months\' chibalo, on the roads, the docks or a settler\'s plantation, for a wage that barely covers your food.', options: [
      { id: 'chibalo', label: '⛏️ Do the six months', hint: 'Hard, unpaid in all but name' },
      ...(c === 'MZ' ? [{ id: 'wenela', label: '🚂 Sign with Wenela for the Rand mines', hint: 'Eighteen months underground in Johannesburg, and paid' }] : []),
      { id: 'flee', label: '🏃 Slip over the border', hint: 'To British territory, where there is paid work' },
    ], data: {} });
  }
  if (c === 'MZ' && y >= 1938 && y < 1961 && !male(state) && a >= 16 && a <= 50 && s?.label === 'Indígena' && rng.chance(0.06) && once(state, `cotton${Math.floor(y / 6)}`)) {
    ctx.stat('stress', 5); ctx.stat('health', -3);
    return void ctx.log('The concession company says your plot must grow cotton this year, for the price it sets. There is less food in the house, and no one may refuse.', '🌱', 'warn');
  }
  if (c === 'ST' && y === 1953 && a >= 14 && groupHere(state) !== 'white' && once(state, 'batepa')) { ctx.stat('stress', 10); return void ctx.log('Batepá: the governor said the forros were plotting, and that they must work the cocoa estates like contract labourers. Hundreds were rounded up and killed.', '🩸', 'bad'); }
  // The Congo-Océan railway (Approximation: recruited from Middle Congo, Ubangi-Shari, Chad and Gabon alike).
  if (['CG', 'CF', 'TD', 'GA'].includes(c) && st?.ruler === 'FR' && groupHere(state) === 'native' && male(state) && a >= 18 && a <= 40 && y >= 1921 && y <= 1934 && rng.chance(0.15) && once(state, 'congoOcean')) {
    ctx.stat('health', -rng.int(10, 20)); ctx.stat('stress', 12);
    return void ctx.log('The administration\'s quota fell on your village: you were marched hundreds of kilometres to dig the Congo-Océan railway through the Mayombe. Thousands of the men on that line died of hunger, disease and the work. You came home.', '⛏️', 'bad');
  }
  if (st?.ruler === 'FR' && y === 1946 && a >= 14 && s?.system === 'indigenat' && once(state, 'loiHouphouet')) { ctx.stat('happiness', 6); return void ctx.log('Paris has passed the Houphouët-Boigny law: forced labour is abolished in all French territories. The deputy from the Ivory Coast is a hero from Dakar to Brazzaville.', '🕊️', 'good'); }
  // The cultivation system on Java.
  if (c === 'ID' && y >= 1830 && y < 1870 && groupHere(state) === 'native' && a >= 16 && rng.chance(0.15) && once(state, `cultuur${Math.floor(y / 6)}`)) {
    ctx.stat('stress', 4);
    return void ctx.log(rng.pick(['The cultuurstelsel: a fifth of the village\'s rice land must grow sugar cane for the government, and every man owes sixty-six days\' labour at the sugar mill.', 'The regent\'s men took the indigo harvest at the government\'s price. In Cirebon the rice ran short, and people went hungry so that the ships to Holland would be full.']), '🌾', 'warn');
  }
  return undefined;
}

function risings(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (c === 'NA' && y === 1904 && a >= 10 && groupHere(state) === 'native' && once(state, 'herero')) {
    return void ctx.prompt({ type: 'colonialSubjects.herero', icon: '🏜️', title: 'The Extermination Order', text: 'The Herero rose against the settlers\' land grabs; after the battle at the Waterberg, General von Trotha has driven them into the Omaheke desert and ordered that any Herero found inside the German border be shot. Survivors are taken to camps.', options: [
      { id: 'flee', label: '🏜️ Cross the Omaheke to British Bechuanaland', hint: 'Samuel Maharero went that way. Many died of thirst.' },
      { id: 'camp', label: '⛓️ Surrender to the mission', hint: 'The camps at Swakopmund and Shark Island' },
    ], data: {} });
  }
  if (c === 'TZ' && y === 1905 && a >= 14 && groupHere(state) === 'native' && once(state, 'majiMaji')) {
    return void ctx.prompt({ type: 'colonialSubjects.majiMaji', icon: '💧', title: 'Maji Maji', text: 'The akidas force every village to grow cotton for the government, for nothing. A prophet, Kinjikitile, gives out water (maji) that he says will turn German bullets to water.', options: [
      { id: 'rise', label: '💧 Take the maji and rise', hint: 'The Germans answered with a famine', tone: 'danger' },
      { id: 'keep', label: '🏠 Keep out of it', hint: 'The scorched earth will come anyway' },
    ], data: {} });
  }
  return undefined;
}

const go = (ctx, to, reason) => { if (!COUNTRIES[to]) return ctx.log(reason, '🧳', 'info'); try { return arrive(ctx, to, { visa: 'resident', reason }); } catch { return ctx.log(reason, '🧳', 'info'); } };

export const ColonialSubjectsModule = {
  id: 'colonialSubjects',
  order: 14.65,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    // The risings come to everyone in their path; the rest only to the colonised.
    if (risings(ctx) !== undefined || pending(state)) return;
    if (hutTax(ctx, rng) !== undefined || pending(state)) return;
    const st = colonialHere(state);
    if (!st || ['white'].includes(groupHere(state))) return;
    if (forcedLabour(ctx, rng) !== undefined || pending(state)) return;
    if (st.ruler && groupHere(state) === 'native') schooling(ctx, rng);
  },
  resolvers: {
    secondary(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'sit') return ctx.log('You stayed home to work the fields. Your teacher came to the house to argue, and went away again.', '🌾', 'info');
      const pass = rngOf(state, 1).chance(Math.min(0.6, 0.1 + (state.stats?.smarts ?? 50) / 200));
      if (!pass) return ctx.log(`You sat the examination for ${data.school} with three hundred others. Forty passed. You were not one of them.`, '📝', 'warn');
      ensure(state).secondary = yearNow(state);
      ctx.stat('smarts', 5); ctx.stat('happiness', 6);
      return ctx.log(`You passed into ${data.school}: a uniform, boarding, and Latin. The colony's next clerks, teachers and nationalist leaders are in your class.`, '🎓', 'milestone');
    },
    rising(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 2);
      if (optionId === 'pay') { ctx.stat('stress', 3); return ctx.log(data.id === 'aba' ? 'You stayed at the market. The women won: the warrant chiefs were reformed, and no tax was laid on women.' : 'You paid, and kept your head down while the soldiers came through.', '🏠', 'info'); }
      ctx.stat('stress', 12);
      if (rng.chance(0.25)) { ctx.stat('health', -rng.int(12, 25)); return ctx.log(data.id === 'aba' ? 'At Opobo the troops fired into the crowd of women. You were wounded; more than fifty women died across the province.' : 'The rising was crushed. You were wounded, and your village was burned.', '🩸', 'bad'); }
      ctx.stat('happiness', 4);
      return ctx.log(data.id === 'aba' ? 'You marched with the women. The warrant chiefs were reformed, and nobody tried to tax a woman again.' : 'You fought, and lived. The rising was put down, but the people remember who refused.', '⚔️', 'milestone');
    },
    hutTax(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 3);
      if (optionId === 'pay') { ctx.spend(Math.min(state.finances.cash, ctx.today(250)), `The ${data.word}`); return ctx.log(`You sold a goat at a bad price and paid the ${data.word}.`, '🐐', 'info'); }
      if (optionId === 'work') { ctx.earn(ctx.today(1200), `Wage labour at ${data.where}`, { informal: true }); ctx.stat('health', -3); ctx.stat('stress', 4); return ctx.log(`You walked to ${data.where} and signed on for nine months. The ${data.word} came out of your wages; what was left came home with you.`, '🧳', 'info'); }
      if (rng.chance(0.4)) { ctx.stat('health', -6); ctx.stat('stress', 8); return ctx.log(`The collector's men found you. As a defaulter you were sent to work two months on the government road, unpaid, and the ${data.word} was still owed.`, '⛏️', 'bad'); }
      return ctx.log('You were in the bush when the collector came. This time.', '🌳', 'info');
    },
    rubber(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 4);
      if (optionId === 'tap') { ctx.stat('health', -rng.int(6, 14)); ctx.stat('stress', 10); return ctx.log('You spent three weeks in the forest, sleeping in the rain, cutting the vines. Your basket was nearly full. The sentry took it, and the women came home.', '🌿', 'bad'); }
      if (optionId === 'flee') {
        if (rng.chance(0.5)) return go(ctx, 'CG', 'You crossed the river at night by canoe into the French Congo, with nothing.');
        ctx.stat('health', -10); ctx.stat('stress', 10);
        return ctx.log('The sentries caught you on the river bank. You were flogged with the chicotte and sent back to the forest.', '🩸', 'bad');
      }
      ctx.stat('stress', 15);
      if (rng.chance(0.5)) { ctx.stat('health', -rng.int(20, 35)); ctx.stat('happiness', -15); return ctx.log('The Force Publique came to punish the village. Houses were burned and people were killed. You survived in the forest.', '🔥', 'bad'); }
      return ctx.log('The men refused together. The sentries left, and came back with soldiers to a village already gone into the forest.', '🗡️', 'warn');
    },
    chibalo(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'chibalo') { ctx.stat('health', -6); ctx.stat('stress', 8); ctx.earn(ctx.today(200), 'Chibalo wages', { informal: true }); return ctx.log('Six months breaking stones on the road under a cipaio with a palmatória. The pay hardly bought your food.', '⛏️', 'bad'); }
      if (optionId === 'wenela') { ctx.earn(ctx.today(3000), 'Mine wages (WNLA contract)', { informal: true }); ctx.stat('health', -5); ctx.stat('stress', 6); return ctx.log('You signed with Wenela at the depot and went to the Rand by train: eighteen months underground in a gold mine, half your pay held back until you came home, in gold, to Portugal\'s treasury.', '🚂', 'info'); }
      return go(ctx, cc(state) === 'AO' ? 'CD' : 'ZW', 'You slipped over the border at night to find paid work, as hundreds of thousands did.');
    },
    herero(ctx, data, optionId) {
      ctx.stat('stress', 20); ctx.stat('happiness', -20);
      if (optionId === 'flee') { ctx.stat('health', -25); return go(ctx, 'BW', 'You crossed the Omaheke. Most of the people you set out with died of thirst. In Bechuanaland, the British let you stay.'); }
      ctx.stat('health', -30);
      return ctx.log('You surrendered and were put in a camp, made to work in chains. Nearly half the prisoners died. Of the Herero people, perhaps three in four did not survive these years.', '⛓️', 'bad');
    },
    majiMaji(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 5);
      ctx.stat('stress', 12);
      if (optionId === 'rise' && rng.chance(0.3)) { ctx.stat('health', -25); return ctx.log('The water did not stop the machine guns. You were badly wounded at the attack on the boma.', '🩸', 'bad'); }
      ctx.stat('health', -10); ctx.stat('happiness', -10);
      return ctx.log('The Germans burned the fields and granaries of the south. The famine that followed killed far more people than the fighting did.', '🔥', 'bad');
    },
  },
};

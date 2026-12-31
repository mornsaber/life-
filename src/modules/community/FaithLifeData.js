/**
 * Faith as it was lived, week by week: data for community/FaithLife.js. Pure data and helpers.
 *
 *   Clergy      what you called the person at the front, by tradition, country and era, and the
 *               year each tradition first had women in that place.
 *   Lay people  the people who keep a congregation going (sacristan, gabbai, muezzin, ragi...).
 *   Practice    an ordinary week by tradition, era and how devout you are.
 *   Fasting     Lent and the Eucharistic fast, the Orthodox fasts, Ramadan, Yom Kippur, Ekadashi
 *               and Karva Chauth, the uposatha days, the LDS fast Sunday.
 *   Schooling   the religious schooling a child of the faith got, by country and era.
 *   Trends      the secularisation of particular countries (Quebec's Quiet Revolution, Dutch
 *               depillarisation, Ireland after the scandals, Spain after Franco, the Orthodox
 *               revival after 1991, America's "nones").
 *   Hardship    persecution and discrimination by period, once each, stated plainly.
 *   Church tax  Germany's Kirchensteuer and the Nordic and Austrian church levies.
 */
import { TRADITIONS } from './Religions.js';

export const groupOf = (tid) => TRADITIONS[tid]?.group ?? null;
export const CATHOLIC = ['catholic', 'tradCatholic'];
export const PROTESTANT = ['mainline', 'conservativeMethodist', 'evangelical', 'churchPlant', 'baptist', 'ifb', 'pentecostal', 'apostolic'];
const HISPANIC = ['ES', 'MX', 'CO', 'PE', 'AR', 'CL', 'VE', 'EC', 'BO', 'UY', 'PY', 'CU', 'GT', 'DO'];
export const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
/** Where Muslims are most of the country (a Ramadan at work is the country's Ramadan). */
export const MUSLIM_LANDS = ['EG', 'PK', 'BD', 'ID', 'TR', 'IR', 'IQ', 'SA', 'MA', 'DZ', 'TN', 'LY', 'SY', 'JO', 'PS', 'AF', 'MY', 'SN', 'ML', 'NE', 'SD', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM', 'LB', 'AZ', 'KZ', 'UZ', 'TJ', 'TM', 'KG', 'SO', 'MV', 'MR'];
const WEST_DIASPORA = ['US', 'GB', 'CA', 'AU', 'NZ', 'DE', 'FR', 'NL', 'BE', 'SE', 'NO', 'DK', 'IE', 'IT', 'ES', 'AT', 'CH'];

/* ------------------------------------------------------------------ clergy */

/** What you called your congregation's minister: [prefix, what they are]. */
export function leaderStyle(tid, cc, y) {
  const g = groupOf(tid);
  if (CATHOLIC.includes(tid)) return [cc === 'IT' ? 'Don' : HISPANIC.includes(cc) ? 'Padre' : 'Father', 'the parish priest'];
  if (tid === 'orthodoxChristian') return ['Father', 'the priest'];
  if (tid === 'anglican') return ['the Reverend', cc === 'US' ? 'the rector' : 'the vicar'];
  if (tid === 'lutheran') return [cc === 'DE' ? 'Pfarrer' : 'Pastor', 'the pastor'];
  if (tid === 'lds') return ['Bishop', 'the bishop of the ward (a lay volunteer with a day job)'];
  if (tid === 'unitarian') return ['the Reverend', 'the minister'];
  if (tid === 'polygamistSect') return ['Uncle', 'the priesthood head'];
  if (g === 'Christian') return [y < 1900 ? 'the Reverend' : 'Pastor', tid === 'baptist' && y < 1950 ? 'the preacher' : 'the pastor'];
  if (g === 'Jewish') return ['Rabbi', tid === 'hasidic' ? 'the rabbi of the shtiebel' : 'the rabbi'];
  if (tid === 'shia') return ['Sheikh', 'the imam'];
  if (tid === 'salafi') return ['Sheikh', 'the imam'];
  if (g === 'Muslim') return ['Imam', cc === 'TR' && y >= 1924 ? 'the imam (a civil servant of the Diyanet, which writes his Friday sermon)' : 'the imam'];
  if (g === 'Hindu') return ['Pandit', 'the temple priest'];
  if (g === 'Sikh') return ['Bhai', 'the granthi'];
  if (g === 'Buddhist') return cc === 'JP' ? ['the Reverend', 'the temple priest (the temple passes from father to son)'] : cc === 'TH' ? ['Phra', 'the abbot'] : ['Venerable', 'the abbot'];
  if (g === 'Shinto') return ['Gūji', 'the chief priest of the shrine'];
  if (g === 'Folk') return ['Master', 'the temple keeper'];
  return ['', 'the minister'];
}

/**
 * The year a woman could first stand where the minister stands, by tradition (and country where
 * it differed). Anglican: the US 1976 (in office 1977), Canada 1976, New Zealand 1977, Ireland
 * 1990, Australia 1992, England 1994. Methodists' full clergy rights in America 1956; the Church
 * of Sweden 1960; Sally Priesand, the first American woman rabbi, 1972; Conservative 1985.
 * Approximation: the Lutheran date is Sweden's, and evangelical churches are given 1970.
 */
const WOMEN_FROM = {
  mainline: 1956, lutheran: 1960, unitarian: 1863, pentecostal: 1935, evangelical: 1970, churchPlant: 1970,
  reformJewish: 1972, conservativeJewish: 1985,
  anglican: { US: 1977, CA: 1976, NZ: 1977, IE: 1990, AU: 1992, GB: 1994, _: 1994 },
  buddhist: { US: 1975, GB: 1975, CA: 1975, AU: 1975, DE: 1975, _: null },
};
export function womenLeadFrom(tid, cc) {
  if (TRADITIONS[tid]?.clergy?.maleOnly) return null;
  const w = WOMEN_FROM[tid];
  if (w == null) return null;
  return typeof w === 'number' ? w : (w[cc] ?? w._);
}

/* ------------------------------------------------------------------ lay people */

/** The people who keep a congregation going: [role, what they do]. */
export function layRoles(tid, cc, y) {
  const g = groupOf(tid);
  if (CATHOLIC.includes(tid)) return [['the sacristan', 'lays out the vestments and rings the bell'], ['the organist', 'plays every Mass and every funeral'], [y < 1965 ? 'the sister who teaches catechism' : 'the catechist', 'prepares the children for First Communion'], ['the woman who does the altar flowers', 'has done them since before you were born']];
  if (tid === 'anglican') return [['the churchwarden', 'counts the collection and argues with the vicar'], ['the organist', 'has played for forty years'], ['the verger', 'opens up and locks up'], ['the Sunday school teacher', 'keeps the children busy in the vestry']];
  if (tid === 'lutheran') return [['the Küster (sexton)', 'keeps the church'], ['the cantor', 'leads the choir'], ['the parish council chair', 'runs the parish meetings']];
  if (tid === 'orthodoxChristian') return [['the churchwarden', 'keeps the accounts and the keys'], ['the cantor', 'chants the long services from the kliros'], ['the woman who sells candles at the door', 'knows everyone\'s business']];
  if (tid === 'lds') return [['the Relief Society president', 'organises the meals when someone is ill'], ['the Elders Quorum president', 'organises the move when a family moves'], ['the Primary teacher', 'teaches the children on Sunday']];
  if (g === 'Christian' || g === 'Other') return [['the deacon', 'visits the sick and counts the offering'], [y >= 1975 ? 'the worship leader' : 'the choir master', 'leads the singing'], ['the Sunday school superintendent', 'runs the Sunday school'], ['the church treasurer', 'worries about the roof']];
  if (g === 'Jewish') return [['the gabbai', 'decides who is called up to the Torah'], ['the hazzan', 'leads the prayers in song'], [tid === 'hasidic' || y < 1920 ? 'the melamed' : 'the Hebrew school teacher', 'teaches the children their letters and their portion'], ['the president of the congregation', 'chases the dues']];
  if (g === 'Muslim') return [['the muezzin', 'gives the call to prayer'], ['the masjid committee treasurer', 'keeps the accounts'], ['the hafiz', 'knows the Qur\'an by heart and leads the taraweeh in Ramadan'], ['the old hajji', 'made the pilgrimage to Makkah and is asked for advice']];
  if (g === 'Hindu') return [['the temple trustee', 'runs the temple committee'], ['the auntie who leads the bhajans', 'leads the singing'], ['the priest\'s son', 'keeps the lamps and will be a priest after him']];
  if (g === 'Sikh') return [['the ragi', 'sings the kirtan'], ['the sevadar who runs the langar', 'feeds everyone who comes, whoever they are'], ['the gurdwara president', 'runs the committee, and its elections'], [WEST_DIASPORA.includes(cc) ? 'the Punjabi teacher' : 'the giani', 'teaches the children Gurmukhi']];
  if (g === 'Buddhist') return [['the lay elder', 'leads the chanting of the precepts'], ['the novice', 'sweeps the courtyard at dawn'], ['the temple committee chair', 'organises the festivals']];
  if (g === 'Shinto') return [['the shrine parishioners\' representative', 'organises the festival and the portable shrine']];
  if (g === 'Folk') return [['the temple committee chair', 'organises the festival for the god\'s birthday'], ['the spirit medium', 'goes into trance at the festivals']];
  return [['the treasurer', 'keeps the accounts']];
}

/* ------------------------------------------------------------------ practice */

/** An ordinary week of your faith, by era and how devout you are (null: nothing to say). */
export function practiceLine(tid, att, y, cc, ctx) {
  const g = groupOf(tid);
  const { female } = ctx;
  if (att === 'occasional') {
    if (g === 'Christian') return y < 1960 ? 'You go at Christmas and Easter and are talked about for it.' : 'Christmas, Easter, weddings and funerals: you know the words of the carols, if not much else.';
    if (g === 'Jewish') return 'You fast on Yom Kippur and go to a seder at Passover; that is most of it.';
    if (g === 'Muslim') return 'You pray at Eid and on the odd Friday; you keep some of Ramadan.';
    if (g === 'Hindu') return 'Diwali and the family\'s weddings; your mother does the puja for the house.';
    if (g === 'Sikh') return 'You go to the gurdwara for weddings, Vaisakhi and the langar.';
    if (g === 'Buddhist') return cc === 'JP' ? 'You go to the temple for funerals and at Obon, like nearly everyone.' : 'You go to the temple at the new year and for the dead.';
    return null;
  }
  const devout = att === 'devout';
  if (CATHOLIC.includes(tid)) {
    // The Eucharistic fast: from midnight until 1957, three hours from 1957, one hour from 1964. Mass in the vernacular from 1964–65.
    if (y < 1957) return devout ? 'Mass every morning before work, in Latin, fasting from midnight to take Communion; confession on Saturday; the rosary every evening.' : 'Sunday Mass in Latin, fasting from midnight if you mean to take Communion, and no meat on a Friday.';
    if (y < 1966) return devout ? 'Daily Mass, now partly in your own language; the priest faces the people for the first time.' : 'Sunday Mass; the Latin is going and the guitar is coming.';
    return devout ? 'Mass most days, the rosary, adoration on a Thursday evening, and the parish council.' : 'Sunday Mass, and the coffee after it in the hall.';
  }
  if (tid === 'orthodoxChristian') return devout ? 'The Saturday vigil and the Sunday liturgy, standing for three hours; icons and a lamp in the corner at home.' : 'The Sunday liturgy for an hour of it, a candle lit before the icon of your saint.';
  if (tid === 'anglican') return y < 1960 ? (devout ? 'Matins, Holy Communion at eight and Evensong on Sunday; grace before every meal.' : 'Matins on Sunday from the Book of Common Prayer, in your best clothes.') : (devout ? 'The Parish Communion every Sunday, house group on Wednesday, and the rota for coffee.' : 'Sunday morning, most weeks; the new service book took some getting used to.');
  if (tid === 'lds') return 'Three hours of meetings on Sunday, Family Home Evening on Monday, and no coffee, tea or alcohol.';
  if (g === 'Christian') {
    // Sabbath observance: Scotland and Wales kept a strict Sunday into the 1960s (Welsh pubs shut on Sundays until 1961–96).
    if (y < 1960 && ['GB', 'US', 'CA', 'AU', 'NZ', 'NL'].includes(cc)) return devout ? 'Sunday morning and evening service, Sunday school in between, and no games, no shopping and no work on the Sabbath.' : 'Sunday service in your best clothes, and a quiet Sunday afternoon: nothing open, nothing allowed.';
    return devout ? (y >= 1975 ? 'Sunday worship with a band, a home group on Wednesday, and the youth group on Friday.' : 'Sunday twice, the prayer meeting on Wednesday night, and grace before every meal.') : 'Sunday service most weeks.';
  }
  if (g === 'Jewish') {
    if (tid === 'hasidic' || tid === 'orthodoxJewish') return devout ? 'Shacharit every morning at the shul, Shabbat from sundown Friday: no fire, no writing, no switches, no car.' : 'Shabbat dinner on Friday night, candles and challah, and shul on Saturday morning.';
    return devout ? 'Friday-night services and Shabbat dinner, Torah study on Saturday morning.' : 'Shabbat candles on a Friday night, most weeks.';
  }
  if (g === 'Muslim') {
    // Turkey's call to prayer in Turkish, 1932–1950.
    if (cc === 'TR' && y >= 1932 && y < 1950) return 'The call to prayer is in Turkish now, by law ("Tanrı uludur"), and the old men grumble that it isn\'t right.';
    if (female && y < 1990 && !MUSLIM_LANDS.includes(cc)) return devout ? 'The five prayers at home; the women\'s room at the masjid is a converted storeroom.' : 'Prayer at home, when the day allows.';
    return devout ? 'The five daily prayers, the Friday prayer at the masjid, and the Qur\'an read after the dawn prayer.' : `The Friday prayer${MUSLIM_LANDS.includes(cc) ? ', when the whole street shuts for an hour' : ', in your lunch hour'}, and the evening prayer at home.`;
  }
  if (g === 'Hindu') return devout ? 'Puja at the household shrine every morning: a lamp, incense and flowers before the gods; the temple on Tuesdays.' : 'A lamp at the household shrine, and the temple on festival days.';
  if (g === 'Sikh') return devout ? 'Nitnem, the morning prayers, before sunrise; seva in the langar kitchen on Sundays.' : (WEST_DIASPORA.includes(cc) ? 'The Sunday programme at the gurdwara, and langar after it.' : 'The gurdwara on the way home, and the langar on festival days.');
  if (g === 'Buddhist') {
    if (['TH', 'LA', 'KH', 'MM', 'LK'].includes(cc)) return devout ? 'Rice for the monks on their alms round at dawn, and the eight precepts on the uposatha days.' : 'Food for the monks on holy days, and merit-making at the temple.';
    if (cc === 'JP') return devout ? 'Incense and rice at the family altar (the butsudan) every morning, for the ancestors.' : 'The family altar at Obon and the anniversaries of the dead.';
    return devout ? 'Sitting meditation every morning, and the sangha on a Sunday.' : 'The meditation group, when you can.';
  }
  if (g === 'Shinto') return 'A clap and a bow at the kamidana shelf at home, and the shrine for the festivals and the new year.';
  if (g === 'Folk') return 'Incense for the ancestors and the household gods on the first and fifteenth of the lunar month.';
  if (tid === 'unitarian') return 'Sunday service, a sermon on justice, and coffee hour.';
  return null;
}

/* ------------------------------------------------------------------ fasting */

/** A fast of your faith (null: none to keep). */
export function fastLine(tid, att, y, cc, { female, married, age }) {
  const g = groupOf(tid);
  const devout = att === 'devout';
  if (CATHOLIC.includes(tid)) {
    // Until 1966 (Paenitemini) the whole of Lent bar Sundays was a fast: one full meal and two small ones.
    if (y < 1966) return 'Lent: one full meal a day and two small ones, every day but Sunday, and no meat on Fridays all year round.';
    return devout ? 'Lent: no meat on Fridays, a fast on Ash Wednesday and Good Friday, and something given up for forty days.' : 'You gave up chocolate for Lent, and lasted until about the second week.';
  }
  if (tid === 'orthodoxChristian') {
    if (SOVIET.includes(cc) && y >= 1922 && y < 1988) return 'Your grandmother keeps the Great Lent in secret, and won\'t touch meat, milk or eggs for seven weeks.';
    if (['RU', 'UA', 'BY'].includes(cc) && y >= 2005) return 'Great Lent: no meat, milk or eggs for seven weeks; the cafés print Lenten menus now.';
    return devout ? 'The Orthodox fasts, nearly half the days of the year: no meat, milk, eggs, fish, wine or oil in Great Lent.' : 'You keep the first and the last week of Great Lent, and the Easter eggs taste better for it.';
  }
  if (['anglican', 'lutheran', 'mainline'].includes(tid)) return devout ? 'Lent: no sweets, no drink, a Lent group on Tuesday evenings.' : null;
  if (tid === 'lds') return 'Fast Sunday, once a month: two meals skipped, and their cost given to the bishop for the poor.';
  if (g === 'Jewish') return devout ? 'Yom Kippur: twenty-five hours with no food or water, in shul from Kol Nidre to the last shofar blast; and the fast of Tisha B\'Av.' : 'Yom Kippur: the fast, and a bagel at sundown.';
  if (g === 'Muslim') {
    if (age < 14) return 'You kept your first whole day of the Ramadan fast; the family made a fuss of you at the iftar.';
    if (SOVIET.includes(cc) && y >= 1928 && y < 1988) return null; // Holidays.js keeps the Soviet Ramadan.
    return devout ? 'Ramadan: every day of the month from dawn to sunset, the taraweeh prayers at night, and the last ten nights awake.' : 'Ramadan: most of the days, and every iftar with the family.';
  }
  if (g === 'Hindu') {
    // Karva Chauth: married women of northern India fast from sunrise to moonrise for their husbands.
    if (female && married && ['IN', 'PK'].includes(cc)) return 'Karva Chauth: no food or water from sunrise until the moon came up, for your husband\'s long life.';
    return devout ? 'Ekadashi twice a month (no grain), and the nine nights of Navratri on fruit and milk.' : 'A fast on Mondays, as your mother does.';
  }
  // Guru Nanak rejected fasting as a ritual: Sikhs keep no fast.
  if (g === 'Sikh') return female && married && cc === 'IN' ? 'Your neighbours keep Karva Chauth; the Gurus taught against ritual fasting, and your gurdwara says so, but some of the women keep it anyway.' : null;
  if (g === 'Buddhist') return devout ? 'On the uposatha days you keep the eight precepts: no food after noon, no music, a mat on the floor.' : null;
  return null;
}

/* ------------------------------------------------------------------ schooling */

/** The religious schooling of a child raised in the faith, at about six. */
export function schoolingLine(tid, y, cc, k12type) {
  const g = groupOf(tid);
  if (CATHOLIC.includes(tid)) {
    // Ireland's national schools: almost all under Church patronage. Corporal punishment banned in Irish schools in 1982.
    if (cc === 'IE') return y < 1982 ? 'You started at the national school, run by the parish: the Christian Brothers for the boys, the nuns for the girls, and the leather strap.' : 'You started at the national school, under the parish, like nine in ten Irish children.';
    // The Netherlands' "pacification" of 1917 funded religious schools equally.
    if (cc === 'NL') return 'You went to the Catholic school, as Catholic children did: the state has paid for it equally since 1917.';
    if (cc === 'US') return k12type === 'religious' ? `The parochial school${y < 1970 ? ': the sisters in their habits, the catechism by heart, a ruler across the knuckles' : ''}.` : 'Public school in the week, and CCD catechism classes after Mass on Sunday.';
    if (cc === 'GB') return 'The Catholic primary school, with its crucifix in every classroom.';
    return null;
  }
  if (tid === 'anglican' && cc === 'GB') return 'The Church of England primary school by the church: assembly and a hymn every morning.';
  if (tid === 'lutheran' && cc === 'DE') return 'Religion is a school subject here: two hours a week, Protestant children in one room and Catholics in another.';
  if (g === 'Christian' && !CATHOLIC.includes(tid) && tid !== 'lds') return y >= 1800 && ['US', 'GB', 'CA', 'AU', 'NZ', 'KE', 'NG', 'ZA', 'KR'].includes(cc) ? 'Sunday school: Bible stories, a paper with a text to learn, and the Christmas pageant.' : null;
  if (g === 'Jewish') {
    if (tid === 'hasidic') return 'The cheder from the age of three: the aleph-bet, then the Torah, then the Talmud, from morning to evening, in Yiddish.';
    if (y < 1920 && ['RU', 'UA', 'BY', 'PL', 'LT', 'MD', 'RO', 'HU'].includes(cc)) return 'The cheder: a single room, a melamed with a stick, the Hebrew letters from the age of four.';
    if (tid === 'orthodoxJewish') return 'The Jewish day school: Hebrew and Torah in the morning, everything else in the afternoon.';
    return 'Hebrew school twice a week after school, until your bar or bat mitzvah.';
  }
  if (g === 'Muslim') {
    if (MUSLIM_LANDS.includes(cc)) return `The Qur'an school${['EG', 'SA', 'SY', 'JO', 'IQ', 'MA'].includes(cc) ? ' (the kuttab)' : cc === 'TR' ? ' in the summer holidays, at the mosque' : ' (the maktab)'}: learning the Qur'an by heart in Arabic, before you understood a word.`;
    return 'Qur\'an classes at the masjid after school, every weekday evening: Arabic letters, and a teacher who did not spare the stick.';
  }
  if (g === 'Hindu') return WEST_DIASPORA.includes(cc) && y >= 1975 ? 'Balvihar at the temple on Sundays: stories from the Ramayana, bhajans, and a little Hindi.' : null;
  if (g === 'Sikh') return WEST_DIASPORA.includes(cc) ? 'Punjabi classes at the gurdwara on Saturday mornings, and the Sikh history the school doesn\'t teach.' : null;
  if (g === 'Buddhist' && cc === 'LK') return 'Dhamma school at the temple on Sunday mornings, all in white.';
  if (tid === 'lds') return 'Primary on Sundays: songs and lessons for the children.';
  return null;
}

/* ------------------------------------------------------------------ trends */

/**
 * Secularisation of particular countries, once each: [id, test(ctx), text, drift]. drift is the
 * chance a regular churchgoer of the affected faith becomes an occasional one that year.
 */
export const TRENDS = [
  // Quebec: Mass attendance near nine in ten in the late 1950s, about a quarter by the mid-1970s;
  // the province took over the schools (a Ministry of Education, 1964), hospitals and welfare.
  ['quietRevolution', ({ y, cc, st, tid }) => st === 'CA-QC' && y >= 1963 && y <= 1972 && CATHOLIC.includes(tid), 'The Quiet Revolution: Quebec has taken the schools and hospitals from the Church (a Ministry of Education since 1964). The priests who ran everything are leaving the priesthood, and the full Sunday Masses of your childhood are emptying.', 0.5],
  // The Netherlands: Catholic, Protestant, socialist and liberal "pillars", each with its own
  // schools, unions, papers, broadcasters (KRO 1925, NCRV 1924), clubs; broken up from the mid-1960s.
  ['pillar', ({ y, cc, tid, age }) => cc === 'NL' && y < 1965 && age >= 12 && (CATHOLIC.includes(tid) || ['mainline', 'evangelical'].includes(tid)), null, 0],
  ['depillar', ({ y, cc, tid }) => cc === 'NL' && y >= 1966 && y <= 1975 && (CATHOLIC.includes(tid) || ['mainline', 'evangelical'].includes(tid)), 'The pillars are coming down: the Catholic and Protestant unions are merging with the socialists, the confessional parties are losing their voters, and the young no longer marry inside their own "zuil".', 0.35],
  // Ireland: weekly Mass about nine in ten in 1973; the Bishop Casey affair (1992), the Brendan
  // Smyth case (1994); the divorce referendum (1995).
  ['ireland', ({ y, cc, tid }) => cc === 'IE' && y >= 1994 && y <= 1999 && CATHOLIC.includes(tid), 'The scandals keep coming: the Brendan Smyth case brought down a government in 1994, and the country that went to Mass every Sunday is going less, and angrier. Divorce passed by a whisker in 1995.', 0.3],
  ['ireland2', ({ y, cc, tid }) => cc === 'IE' && (y === 2015 || y === 2018) && (CATHOLIC.includes(tid) || !tid), 'The referendum passed by a landslide: Ireland votes now as if the bishops weren\'t there.', 0.1],
  // Spain: National Catholicism under Franco; a non-confessional state from the 1978 constitution.
  ['spain', ({ y, cc, tid }) => cc === 'ES' && y >= 1978 && y <= 1985 && CATHOLIC.includes(tid), 'The new constitution says Spain has no state religion. After forty years of National Catholicism the churches are emptying fast, and the young say they are "Catholic, non-practising".', 0.3],
  // Poland: the Polish pope's first pilgrimage home (June 1979), Solidarity Masses; the Church as
  // the nation's refuge until 1989.
  ['pope1979', ({ y, cc, tid }) => cc === 'PL' && y === 1979 && CATHOLIC.includes(tid), 'June: the Polish pope came home. A million people in Victory Square heard him pray "let Your Spirit descend, and renew the face of the earth — of this land".', -0.3],
  // The Orthodox revival after 1991: churches reopened and rebuilt (Christ the Saviour, Moscow,
  // consecrated in 2000), adults baptised in their thousands; most call themselves Orthodox, few go.
  ['revival', ({ y, cc }) => ['RU', 'UA', 'BY', 'MD', 'GE'].includes(cc) && y >= 1991 && y <= 1996, 'The churches are open again: domes regilded, adults queuing to be baptised, priests blessing banks and new cars. Nearly everyone now says they are Orthodox; hardly anyone goes.', 0],
  ['romania', ({ y, cc }) => ['RO', 'BG', 'RS'].includes(cc) && y >= 1990 && y <= 1994, 'After communism, the churches are full at Easter midnight and new ones are going up in every housing estate.', 0],
  // America: the share with no religion, under one in ten in 1990, a fifth by 2012 (Pew).
  ['nones', ({ y, cc }) => cc === 'US' && y >= 2010 && y <= 2014, 'One American in five now says their religion is "nothing in particular", and among your friends the share is higher.', 0.08],
  // France: the law of 1905 separating the Churches and the State; the inventories of 1906.
  ['laicite', ({ y, cc, tid }) => cc === 'FR' && (y === 1905 || y === 1906) && CATHOLIC.includes(tid), 'The law separating the Churches and the State: the Republic pays no more priests, and officials came to inventory the church\'s chalices. The parish barricaded the doors.', 0],
  ['turkey', ({ y, cc, tid }) => cc === 'TR' && y >= 1924 && y <= 1928 && groupOf(tid) === 'Muslim', 'The Republic has abolished the caliphate (1924), shut the Sufi lodges (1925) and taken Islam out of the constitution (1928). The fez is banned; the imams answer to a state directorate.', 0],
];

/* ------------------------------------------------------------------ hardship */

/** Persecution and discrimination, once each: [id, test(ctx), text, stress]. Others: BeliefLife.js, FaithOfTheDay.js, world/Standing.js, world/Peoples.js. */
export const HARDSHIP = [
  // The Kulturkampf: the Jesuits expelled (1872), the May Laws (1873); by 1876 every Prussian
  // bishop was in prison or exile, and a thousand parishes had no priest.
  ['kulturkampf', ({ y, cc, tid }) => cc === 'DE' && y >= 1873 && y <= 1878 && CATHOLIC.includes(tid), 'The Kulturkampf: under the May Laws the bishop is in prison, your parish priest has been driven out, and Mass is said in a barn by a priest the state is hunting.', 5],
  // Anti-Catholic America: the Know-Nothings (1854–56), the second Klan in the 1920s; Kennedy, 1960.
  ['knowNothing', ({ y, cc, tid }) => cc === 'US' && y >= 1854 && y <= 1856 && CATHOLIC.includes(tid), 'The Know-Nothings swept the elections promising to keep "Romanists" out of office; a convent was burned near Boston twenty years ago, and the signs in the shop windows say "No Irish Need Apply".', 4],
  ['klan', ({ y, cc, tid }) => cc === 'US' && y >= 1922 && y <= 1926 && (CATHOLIC.includes(tid) || groupOf(tid) === 'Jewish'), 'The Klan is marching in the open, millions strong, against Catholics, Jews and Black Americans. A cross was burned on a hill outside town.', 5],
  ['jfk', ({ y, cc, tid }) => cc === 'US' && y === 1960 && CATHOLIC.includes(tid), 'Kennedy told the Houston ministers he would take no orders from the Pope. In November a Catholic was elected president, and your mother cried.', -3],
  // The Spanish Civil War: nearly seven thousand clergy killed in the Republican zone, 1936.
  ['spain1936', ({ y, cc, tid }) => cc === 'ES' && y === 1936 && CATHOLIC.includes(tid), 'In the Republican zone the churches are burning and priests and nuns are being shot. Your parish priest is hidden in a cellar.', 8],
  // Pogroms in the Russian Empire: 1881–84 and Kishinev (1903), 1905.
  ['pogrom', ({ y, cc, tid }) => ['RU', 'UA', 'MD', 'BY'].includes(cc) && ((y >= 1881 && y <= 1884) || (y >= 1903 && y <= 1906)) && groupOf(tid) === 'Jewish', 'A pogrom in the next town: houses looted, people beaten and killed while the police watched. The family talks about America.', 8],
  // Japan: Christianity banned until 1873; State Shinto and compulsory shrine visits in Korea, 1930s.
  ['kakure', ({ y, cc, tid }) => cc === 'JP' && y < 1873 && CATHOLIC.includes(tid), 'Christianity is banned. Your family prays in secret to a statue of Kannon with a cross hidden on its back, and every year you must step on an image of Christ for the officials.', 6],
  ['shrineKorea', ({ y, cc, tid }) => cc === 'KR' && y >= 1936 && y <= 1945 && groupOf(tid) === 'Christian', 'The Japanese authorities require every school and church to bow at the Shinto shrine. Pastors who refuse are going to prison.', 6],
  // India: the demolition of the Babri Masjid (6 December 1992) and the riots after it; Gujarat, 2002.
  ['babri', ({ y, cc, tid }) => cc === 'IN' && y === 1992 && groupOf(tid) === 'Muslim', 'In December a mob tore down the Babri Masjid at Ayodhya. Riots followed, in Bombay worst of all, and your family stayed indoors for a week.', 7],
  ['gujarat', ({ y, cc, tid }) => cc === 'IN' && y === 2002 && groupOf(tid) === 'Muslim', 'Gujarat burned for weeks after the train fire at Godhra: over a thousand dead, most of them Muslims. Your family watched the news and said nothing at the table.', 6],
  // After 11 September 2001.
  ['after911', ({ y, cc, tid }) => ['US', 'GB', 'CA', 'AU', 'FR', 'DE', 'NL'].includes(cc) && y >= 2001 && y <= 2003 && groupOf(tid) === 'Muslim', 'Since the attacks of 11 September: "random" searches at every airport, a brick through the masjid window, and people asking you to condemn something you had nothing to do with.', 5],
  ['after911Sikh', ({ y, cc, tid }) => cc === 'US' && y === 2001 && groupOf(tid) === 'Sikh', 'Four days after the attacks a Sikh gas-station owner in Arizona was shot dead by a man who took his turban for a terrorist\'s. Your uncle has stopped wearing his to work.', 6],
  // The Soviet refuseniks: Jews refused exit visas, 1970s–80s.
  ['refusenik', ({ y, cc, tid, age }) => cc === 'RU' && y >= 1972 && y <= 1986 && groupOf(tid) === 'Jewish' && age >= 18, 'Friends who applied to emigrate to Israel were refused, sacked and called "refuseniks". They teach Hebrew in their kitchens, and the KGB watch the door.', 4],
];

/* ------------------------------------------------------------------ church tax */

/**
 * Church taxes: { name(y), from, churches, rate(state) as a share of income tax (on: 'tax') or
 * of gross pay (on: 'gross') }. Members pay until they formally leave, churchgoers or not.
 * Germany: the Weimar constitution (1919) gave the churches the right to tax; 8% of income tax
 * in Bavaria and Baden-Württemberg, 9% elsewhere; Jewish communities levy their own. Approximation:
 * from 1919 everywhere, and not in the GDR. Austria: the Kirchenbeitrag from 1939, about 1.1% of
 * income, billed by the church. The Nordic church fees: Approximation, about 1% of income.
 */
export const CHURCH_TAX = {
  DE: { name: () => 'Kirchensteuer', from: 1919, on: 'tax', churches: ['catholic', 'lutheran', 'reformJewish', 'conservativeJewish', 'orthodoxJewish'], rate: (st) => (st === 'DE-BY' || st === 'DE-BW' ? 0.08 : 0.09), office: 'the Standesamt' },
  AT: { name: () => 'Kirchenbeitrag', from: 1939, on: 'gross', churches: ['catholic', 'lutheran'], rate: () => 0.011, office: 'the district office' },
  SE: { name: (y) => (y < 2000 ? 'church tax' : 'church fee (kyrkoavgift)'), from: 1800, on: 'gross', churches: ['lutheran'], rate: () => 0.01, office: 'the parish office', leaveFrom: 1951 },
  DK: { name: () => 'church tax (kirkeskat)', from: 1903, on: 'gross', churches: ['lutheran'], rate: () => 0.008, office: 'the parish office' },
  FI: { name: () => 'church tax', from: 1920, on: 'gross', churches: ['lutheran', 'orthodoxChristian'], rate: () => 0.013, office: 'the registry office' },
};

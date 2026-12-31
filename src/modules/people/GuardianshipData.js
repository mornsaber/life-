/**
 * Tables for godparents, guardianship and orphans (people/Guardianship.js): what a godparent is
 * called and does in each faith and country, which court sees to an orphan's person and property,
 * where an orphan with no family went in each era, and the pensions an orphan could draw.
 *
 * All pure functions of (state); no random draws here.
 */
import { yearNow } from '../world/Eras.js';
import { faithGroup } from './LoveCustoms.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** Compadrazgo: godparenthood as a lifelong bond between two families, and often patronage (padrinos as patrons). */
export const COMPADRAZGO = ['MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'BR', 'PH'];
const SPANISH = ['ES', 'MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY'];
/** Where a non-religious naming ceremony with "guideparents" (or "oddparents") turns up, from about 2000. Approximation. */
const SECULAR = ['GB', 'NL', 'SE', 'NO', 'DK', 'FI', 'EE', 'CZ', 'FR', 'AU', 'NZ', 'BE'];

/**
 * What godparents are called here, the rite, and what kind of bond it is.
 *   kind: 'catholic' | 'orthodox' | 'protestant' | 'compadrazgo' | 'guide' | 'sandek' | null (no godparents in this faith)
 *   count: how many stand for a child (Anglican custom: three; compadrazgo: a padrino and a madrina)
 */
export function godparentWays(state, { secular = false } = {}) {
  const c = cc(state);
  const y = yearNow(state);
  const f = faithGroup(state);
  if (secular && y >= 2000 && SECULAR.includes(c)) return { kind: 'guide', godfather: 'guideparent', godmother: 'guideparent', rite: 'a naming ceremony', count: 2, note: 'a godparent without the church' };
  if (f === 'jewish' || f === 'orthodoxJewish') return { kind: 'sandek', godfather: 'sandek', godmother: 'kvatterin', rite: 'the brit milah', count: 1, note: 'the honour of holding the baby at the circumcision' };
  if (f === 'catholic' || (COMPADRAZGO.includes(c) && !['muslim', 'hindu', 'buddhist', 'chinese', 'shinto', 'sikh'].includes(f))) {
    const compadre = COMPADRAZGO.includes(c);
    const w = c === 'PH' ? ['ninong', 'ninang'] : ['BR', 'PT'].includes(c) ? ['padrinho', 'madrinha'] : SPANISH.includes(c) || c === 'IT' ? ['padrino', 'madrina']
      : ['FR', 'BE', 'LU'].includes(c) ? ['parrain', 'marraine'] : ['DE', 'AT', 'CH'].includes(c) ? ['Pate', 'Patin'] : c === 'PL' ? ['ojciec chrzestny', 'matka chrzestna'] : ['godfather', 'godmother'];
    return { kind: compadre ? 'compadrazgo' : 'catholic', godfather: w[0], godmother: w[1], rite: 'the baptism', count: 2, note: compadre ? (c === 'PH' ? 'your parents\' kumpare and kumare for life; a ninong of standing is a patron' : 'your parents\' compadres for life; a padrino of standing is a patron') : null };
  }
  if (f === 'orthodox') {
    const w = ['GR', 'CY'].includes(c) ? ['nonos', 'nona'] : ['RS', 'ME', 'MK', 'BA', 'BG'].includes(c) ? ['kum', 'kuma'] : ['RO', 'MD'].includes(c) ? ['naș', 'nașă'] : c === 'GE' ? ['natlia', 'natlia'] : ['krestny', 'krestnaya'];
    // Greek custom: the koumbaros who crowned the parents' wedding is asked to baptise the first child; Serbian kumstvo passes down the generations.
    const note = ['GR', 'CY'].includes(c) ? 'often the koumbaros or koumbara who crowned your parents at their wedding' : ['RS', 'ME', 'MK', 'BA'].includes(c) ? 'kumstvo: the same family stands as kum generation after generation' : ['RO', 'MD'].includes(c) ? 'the nași who married your parents baptise their children' : null;
    return { kind: 'orthodox', godfather: w[0], godmother: w[1], rite: 'the baptism and chrismation', count: 1, note };
  }
  if (f === 'protestant') {
    const w = ['SE', 'NO', 'DK'].includes(c) ? ['gudfar', 'gudmor'] : c === 'NL' ? ['peetvader', 'peetmoeder'] : ['DE', 'AT', 'CH'].includes(c) ? ['Pate', 'Patin'] : ['godfather', 'godmother'];
    const anglican = ['GB', 'IE', 'AU', 'NZ', 'CA', 'ZA'].includes(c);
    return { kind: 'protestant', godfather: w[0], godmother: w[1], rite: anglican ? 'the christening' : 'the baptism', count: anglican ? 3 : 2, note: anglican ? 'by Prayer Book custom, two godparents of the child\'s own sex and one of the other' : null };
  }
  return null;
}

/** Confirmation, with a godparent as sponsor: Catholics at about 12–14, Anglicans and Lutherans in their teens. The Orthodox chrismate at baptism. */
export const confirmationAge = (kind) => (kind === 'catholic' || kind === 'compadrazgo' ? 13 : kind === 'protestant' ? 14 : null);

/**
 * Where an orphan with no family to take them went, by country and year.
 *   kind     'workhouse' | 'orphanage' | 'industrial' | 'foster' | 'detdom' | 'assistance' | 'leagan'
 *   leaves   the age you leave (sent into service at 14; aged out of care at 18)
 *   harsh    a hard place (the Irish industrial schools; Romania's state orphanages)
 */
export function institutionFor(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'GB') {
    if (y < 1834) return { kind: 'workhouse', label: 'the parish poorhouse', leaves: 14, text: 'The overseers of the poor put you in the parish poorhouse, under the Old Poor Law.' };
    if (y < 1930) return { kind: 'workhouse', label: 'the union workhouse', leaves: 14, barnardo: y >= 1867, text: 'The Board of Guardians took you into the union workhouse. Brothers and sisters are kept on separate wards; you wear the workhouse uniform and go to the workhouse school.' };
    if (y < 1948) return { kind: 'orphanage', label: 'a public assistance children\'s home', leaves: 16, barnardo: true, text: 'The Public Assistance Committee (the Boards of Guardians went in 1930) placed you in a children\'s home.' };
    if (y < 1980) return { kind: 'orphanage', label: 'a local authority children\'s home', leaves: 18, text: 'Under the Children Act 1948 the council\'s children\'s department took you into care: a children\'s home, with a housemother, and a social worker who changes every year or two.' };
    return { kind: 'foster', label: 'foster care', leaves: 18, text: 'The council\'s social services took you into care and found you a foster family.' };
  }
  if (c === 'IE') {
    if (y < 1840) return { kind: 'orphanage', label: 'a charity orphan house', leaves: 14, text: 'A charity orphan house in the town took you in.' };
    if (y < 1869) return { kind: 'workhouse', label: 'the union workhouse', leaves: 14, text: 'Under the Irish Poor Law the guardians took you into the workhouse.' };
    if (y < 1971) return { kind: 'industrial', label: 'an industrial school', leaves: 16, harsh: true, text: 'The court committed you to an industrial school run by a religious order. You are known by a number.' };
    return { kind: 'foster', label: 'foster care', leaves: 18, text: 'The health board took you into care and placed you with a foster family.' };
  }
  if (c === 'US') {
    // Aid to Dependent Children (1935) and the move to foster homes emptied the orphanages; most had closed by the 1960s–70s.
    if (y < 1960) return { kind: 'orphanage', label: y < 1900 ? 'an orphan asylum' : 'an orphans\' home', leaves: 16, train: y >= 1854 && y <= 1929, text: y < 1900 ? 'With no family to take you, you went to an orphan asylum: iron cots in rows, a uniform, prayers before meals.' : 'With no family to take you, the county placed you in an orphans\' home run by a church society.' };
    return { kind: 'foster', label: 'foster care', leaves: 18, text: 'Child protective services placed you in foster care: a stranger\'s spare room, a bin bag of your things.' };
  }
  if (['CA', 'AU', 'NZ'].includes(c)) {
    if (y < 1975) return { kind: 'orphanage', label: 'a church orphanage', leaves: 16, harsh: c === 'AU', text: c === 'AU' ? 'The state made you a ward and placed you in a church-run children\'s home, one of the half-million "Forgotten Australians".' : 'You were made a ward of the state and placed in a church-run orphanage.' };
    return { kind: 'foster', label: 'foster care', leaves: 18, text: 'The state placed you with a foster family.' };
  }
  if (c === 'FR') return { kind: 'assistance', label: y < 1956 ? 'the Assistance publique' : 'the Aide sociale à l\'enfance', leaves: y < 1950 ? 13 : 18, text: `You became a pupille de l'État. ${y < 1956 ? 'The Assistance publique' : 'The Aide sociale à l\'enfance'} boarded you out with a ${y < 1950 ? 'peasant family in the countryside, who were paid for your keep and expected you to work' : 'foster family'}.` };
  if (['DE', 'AT', 'CH'].includes(c)) return y < 1975 ? { kind: 'orphanage', label: 'a Kinderheim', leaves: y < 1950 ? 14 : 18, text: 'The court gave you a guardian (Vormund) and placed you in a Kinderheim run by a church.' } : { kind: 'foster', label: 'a foster family', leaves: 18, text: 'The Jugendamt placed you with a foster family.' };
  if (['RU', 'UA', 'BY', 'KZ'].includes(c) && y >= 1918) return { kind: 'detdom', label: 'a detdom', leaves: 16, harsh: y < 1950, text: y < 1935 ? 'Like hundreds of thousands of besprizorniki after the civil war and the famine, you ended up in a state children\'s home, a detdom.' : 'The state placed you in a detdom, a children\'s home with its own school.' };
  // Decree 770 (1966) banned abortion; the abandoned children filled the state orphanages the world saw in 1990.
  if (c === 'RO' && y >= 1967 && y < 1998) return { kind: 'leagan', label: 'a state orphanage (casa de copii)', leaves: 18, harsh: true, text: 'The state put you in a casa de copii: forty children to a room, one carer to many, little to eat and less to do.' };
  if (c === 'RO' && y >= 1998) return { kind: 'foster', label: 'foster care', leaves: 18, text: 'After the reforms of 1997 the child protection office placed you with a professional foster carer (asistent maternal).' };
  // Approximation: elsewhere the extended family took almost every orphan in; with no one, a church or mission orphanage.
  if (y < 1990) return { kind: 'orphanage', label: 'a mission orphanage', leaves: 16, text: 'With no family to take you, the nuns at the mission orphanage took you in.' };
  return { kind: 'orphanage', label: 'a children\'s home', leaves: 18, text: 'With no family to take you, you were placed in a children\'s home.' };
}

/**
 * The court that sees to an orphan's person and property, for a family with something to leave.
 * regionState: the US state id where known.
 */
export function courtFor(state, regionState = null) {
  const c = cc(state);
  const y = yearNow(state);
  const upper = state.people?.wealth === 'upper';
  if (c === 'US') {
    if (regionState === 'PA') return 'Pennsylvania\'s Orphans\' Court (it has sat since 1683) appointed a guardian of your estate, to account for every dollar until you come of age.';
    if (regionState === 'MD') return 'Maryland\'s Orphans\' Court appointed a guardian of your property until you come of age.';
    if (regionState === 'NY') return 'The Surrogate\'s Court appointed a guardian of your property until you come of age.';
    return 'The probate court appointed a guardian of your property, who must account to the court until you come of age.';
  }
  if (c === 'GB' || c === 'IE') {
    if (upper) return y < 1876 ? 'Having property, you were made a ward in Chancery: the Lord Chancellor\'s court must approve where you live, how you are schooled and whom you marry.' : y < 1971 || c === 'IE' ? 'Having property, you were made a ward of court in the Chancery Division: the judge must approve where you live, your schooling, and any marriage.' : 'Your guardians had you made a ward of court in the Family Division, to settle where you live.';
    return null;
  }
  if (c === 'FR') return y < 1965 ? 'A family council (conseil de famille) met before the juge de paix to name your tuteur and a subrogé-tuteur to watch him.' : 'The juge des tutelles named your tuteur and called a family council.';
  if (['DE', 'AT'].includes(c)) return y < 1900 ? 'The guardianship authority named your Vormund.' : y < 2009 ? 'The guardianship court (Vormundschaftsgericht) named your Vormund.' : 'The family court named your Vormund.';
  if (upper) return 'The court named a guardian for you and your property.';
  return null;
}

/**
 * An orphan's pension, where there was one: [label, today's dollars a year]. Approximation of the sums.
 * US: Social Security survivors' benefits (1939 amendments, paid from 1940). Britain: the 1925
 * Contributory Pensions Act's orphan's pension (paid from 1926), Guardian's Allowance from 1948.
 * Ireland: the Widows' and Orphans' Pensions Act 1935.
 */
export function orphanBenefit(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'US' && y >= 1940) return ['Social Security survivor benefits', 9000];
  if (c === 'GB' && y >= 1948) return ['Guardian\'s Allowance', 3000];
  if (c === 'GB' && y >= 1926) return ['An orphan\'s pension', 2000];
  if (c === 'IE' && y >= 1936) return ['An orphan\'s pension', 2000];
  return null;
}

/** May a teenage orphan keep the family together on their own? Before about 1950 many did, informally; later a court wants an adult, or at least an aunt's name on the papers. Approximation. */
export const headOfHouseAge = (state) => (yearNow(state) < 1950 ? 13 : 16);

/** The apologies, to those raised in care: [id, country, from year, text]. */
export const APOLOGIES = [
  ['ie1999', 'IE', 1999, 'The Taoiseach apologised in the Dáil to those abused in the industrial schools. A commission to inquire followed; its report came in 2009.'],
  ['au2009', 'AU', 2009, 'In Parliament House the Prime Minister apologised to the Forgotten Australians and the child migrants raised in institutions. You were one of them.'],
  ['gb2010', 'GB', 2010, 'The Prime Minister apologised in the Commons for the child migrant schemes that shipped children from British homes overseas.'],
];

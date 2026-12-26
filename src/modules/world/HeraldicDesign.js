/**
 * Designing new arms from a life, and the marks a family's arms pick up as they pass down.
 *
 * A herald designing a new grant works as heralds always have: first a pun on the name if one
 * can be found (canting arms — arrows for Fletcher, a millrind for Miller, a fox for Fox), then
 * charges for what the grantee did (a rod of Aesculapius for a doctor, an open book for a
 * scholar, scales for the law, an anchor for the sea), for where they come from (a thistle for a
 * Scot, a maple leaf for a Canadian) and for their faith, set on a field in the tinctures of
 * their country where it has a livery, and a motto chosen from the life — in Latin, or in the
 * language usual there (Scots, Welsh, French, German, Dutch, Afrikaans).
 *
 * Old family arms (royals, peers, nobles, and arms inherited from a parent) keep the family's
 * shield. A son who is not the head of the family bears it with a mark of cadency (the English
 * system: a label for the eldest son while his father lives, a crescent for the second, a mullet
 * for the third, and so on); in Scotland a cadet bears a bordure instead.
 *
 * This file is a leaf: Heraldry.js imports it, never the reverse.
 */

const METALS = ['or', 'argent'];
const COLOURS = ['gules', 'azure', 'vert', 'sable', 'purpure'];
const isMetal = (t) => METALS.includes(t);
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
const pick = (h, list, salt) => list[(h >>> salt) % list.length];
const COUNT_WORD = ['', 'a', 'two', 'three'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------------------------------------------ */
/* Canting: a pun on the surname                                       */
/* ------------------------------------------------------------------ */

/**
 * Common surname elements (English and the main European languages) and the charge each puns on.
 * Matched against the surname lower-cased without accents, with and without a particle
 * (de, van, von, le, Mac…). The first that matches wins.
 */
export const CANTING = [
  [/^(fletch|arrow|archer|bowman|bowyer|pfeil)/, 'arrow'],
  [/^(smith|smyth|schmi[dt]|schmied|smit$|smid$|smed|lefebvre|lefevre|faber|fabbr|ferrar|herrer|kowal|kuznets|kovac)/, 'hammer'],
  [/^(mill|miller|muller|mueller|moller|moulin|meunier|molin|molenaar|mlynar|melnik)/, 'millrind'],
  [/^(bell|campan|glock)/, 'bell'],
  [/^(fox|fuchs|renard|volpe|zorr|vos$|lis$|lisits)/, 'fox'],
  [/^(wolf|woolf|lobo$|lupo$|loup$|leloup|wilk|volkov|ulf|vuk)/, 'wolf'],
  [/^(hart|hirsch|cerf|lecerf|cervo|ciervo|hjort|jelen)/, 'stag'],
  [/^(swan|schwan|cygn)/, 'swan'],
  [/^(crane|kranich)/, 'crane'],
  [/^(lyon|lion|leon|lowe$|loewe|leeuw|lowenst)/, 'lion'],
  [/^(eagle|adler|arnold|orlov|aquil|aguil|orzel)/, 'eagle'],
  [/^(martin|bird|byrd|vogel|vogl|oiseau)/, 'martlet'],
  [/^(cook|cock|hahn$|coq|gallo|kogut)/, 'cock'],
  [/^(wood|ash|oak|holt|forest|forrest|birch|elm|lind|bjork|baum|wald|bois|bosco|robles|olmo|eich|boom$|ek$|ekman|ekstr|eklund|tannen|busch|bush|hazel|tree)/, 'tree'],
  [/^(castle|castel|castill|chastel|chateau|tower|torr|turm|burg|toren|tour$)/, 'tower'],
  [/^(ship|schiff|schipper|skipper|boat|barca$|barco$)/, 'ship'],
  [/^(baker|backer|becker|baecker|bakker|boulang|panett|fornar|piekar|bauer|farmer|boer$|wheat|weizen)/, 'garb'],
  [/^(taylor|tailor|schneider|sneider|snyder|snider|tailleur|sastre|sarto|krawiec|portnov|szabo|kleermaker)/, 'shears'],
  [/^(fish|fisch|visser|pesc|poisson|fisk|rybak|ribar)/, 'fish'],
  [/^(wheel|wright|wainwright|cartwright|carter|wagner|stellmach)/, 'wheel'],
  [/^(rose|ross$|rosen|rosa$|roos$)/, 'rose'],
  [/^(starr?$|stern|stella|estrell|stjern|gwiazd)/, 'mullet'],
  [/^(moon|mond$|lune$|luna$)/, 'crescent'],
  [/^(sun$|sunn|sonne|soleil|sole$|solano)/, 'sun'],
  [/^(king|konig|koenig|roy$|leroy|rey$|rex$|kral$|krol$|koning|crown|krone)/, 'crown'],
  [/^(key|keyes|schlussel|clef$|chiave|llave)/, 'key'],
  [/^(anker|anchor|ancora)/, 'anchor'],
  [/^(heart|herz|coeur|cuore|corazon)/, 'heart'],
  [/^(horsley|horsfall|horse|pferd|cheval|caball|cavall|hest)/, 'horse'],
  [/^(sword|schwert|espada|spada|miecz)/, 'sword'],
  [/^(thistle|distel)/, 'thistle'],
];
const PARTICLE = /^(von|van|der|den|de|di|da|du|del|della|le|la|o'|mac|mc|fitz)\s*/;
const plain = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/ß/g, 'ss').split(/[-\s]+(?=[a-z])/)[0];
/** The charge a surname puns on, or null. */
export function cantingCharge(lastName) {
  const raw = String(lastName ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o');
  const first = plain(lastName);
  const forms = [first, first.replace(PARTICLE, ''), raw.replace(/\s+/g, ''), raw.replace(PARTICLE, '').replace(/\s+/g, '')];
  for (const [re, charge] of CANTING) if (forms.some((n) => n && re.test(n))) return charge;
  return null;
}

/* ------------------------------------------------------------------ */
/* What the life adds: career, home, faith                             */
/* ------------------------------------------------------------------ */

/**
 * Careers and their charges. Approximation: one charge per field of work, the most common
 * heraldic choice for it (the rod of Aesculapius, not the caduceus, is the medical charge).
 */
const CAREERS = [
  { id: 'medicine', re: /^(medical|physicianAssistant|colonialMedical|dentistry|veterinary|pharmacy|publicHealth|optometry)$/, charge: 'rod', why: 'for your years in medicine', motto: 'Arte et cura', theme: 'care' },
  { id: 'nursing', re: /^(nursing|travelNursing|midwifery)$/, charge: 'lamp', why: 'for your years nursing', motto: 'Cura et caritate', theme: 'care' },
  { id: 'law', re: /^(law|prosecution|publicDefender|courts|judiciary|intlJustice)$/, charge: 'scales', why: 'for your years in the law', motto: 'Fiat justitia', theme: 'justice' },
  { id: 'police', re: /([pP]olice|^sheriff|^constable|^gendarmerie|^fbi)$/, charge: 'sword', why: 'for your years keeping the peace', motto: 'Vigilantia', theme: 'justice' },
  { id: 'teaching', re: /^(education|university|college|communityCollege|missionTeaching|maritimeFaculty|library|research|nationalLab)$/, charge: 'book', why: 'for your years of teaching and scholarship', motto: 'Docendo discimus', theme: 'learning' },
  { id: 'writing', re: /^(letters|journalism)$/, charge: 'quill', why: 'for your writing', motto: 'Calamo et ingenio', theme: 'learning' },
  { id: 'fire', re: /^(fire|stateFire|privateFire|airportFire)$/, charge: 'ladder', why: 'for your years in the fire service', motto: 'Ut alii vivant', theme: 'care' },
  { id: 'sea', re: /^(merchantMarine|whaling|fishing|docks)$/, charge: 'anchor', why: 'for your years at sea', motto: 'Per mare per terras', theme: 'courage' },
  { id: 'air', re: /^(aviation|charterAviation)$/, charge: 'eagle', why: 'for your years in the air', motto: 'Alis volat propriis', theme: 'courage' },
  { id: 'engineering', re: /(Eng$|^engineering$|^nuclearEng$|^renewableEnergy$|^surveying$)/, charge: 'cog', why: 'for your years as an engineer', motto: 'Arte et ingenio', theme: 'work' },
  { id: 'farming', re: /^(agriculture|plantation|sheepStation|pastoralism|conservationFarm)$/, charge: 'garb', why: 'for your years on the land', motto: 'Labor omnia vincit', theme: 'work' },
  { id: 'clergy', re: /(Clergy$|^clergy$|^jesuits$|^romanCuria$)/, charge: 'cross', why: 'for your ministry', motto: 'Deo juvante', theme: 'faith' },
];
const MILITARY = {
  navy: { id: 'navy', charge: 'anchor', why: 'for your service at sea', motto: 'Per mare per terras', theme: 'courage' },
  coastguard: { id: 'navy', charge: 'anchor', why: 'for your service at sea', motto: 'Per mare per terras', theme: 'courage' },
  airforce: { id: 'airforce', charge: 'eagle', why: 'for your service in the air', motto: 'Alis volat propriis', theme: 'courage' },
  army: { id: 'army', charge: 'sword', why: 'for your service under arms', motto: 'Pro patria', theme: 'courage' },
};
const jobYears = (j, age) => Math.max(0, (j.endAge ?? age) - (j.startAge ?? age));
/** The work you gave most years to (five at least), with its charge; military service counts too. */
export function careerOf(state) {
  const age = state.character.age ?? 0;
  const tally = new Map();
  for (const j of [...(state.career?.history ?? []), state.career?.job].filter(Boolean)) {
    const c = CAREERS.find((x) => x.re.test(j.professionId ?? ''));
    if (c) tally.set(c, (tally.get(c) ?? 0) + jobYears(j, age));
  }
  for (const t of [...(state.military?.history ?? []), state.military?.service].filter(Boolean)) {
    const m = MILITARY[t.branch] ?? MILITARY.army;
    tally.set(m, (tally.get(m) ?? 0) + (t.yearsOfService ?? 4) + (t.track === 'officer' ? 2 : 0));
  }
  let best = null;
  for (const [c, y] of tally) if (y >= 5 && (!best || y > best[1])) best = [c, y];
  return best?.[0] ?? null;
}

/**
 * Home: a beast or plant of the country (or of Scotland, Wales, Ireland within it). Each is one
 * that country's own heraldry uses. Approximation: Wales's red dragon is not drawn, so Welsh
 * lives take none; the kangaroo goes only on supporters, never on the shield.
 */
const HOMES = {
  'GB-ENG': { charge: 'rose', why: 'for England', livery: ['gules', 'argent'] },
  'GB-SCT': { charge: 'thistle', why: 'for Scotland', livery: ['azure', 'argent'] },
  'GB-NIR': { charge: 'shamrock', why: 'for Ulster', livery: ['vert', 'argent'] },
  IE: { charge: 'shamrock', why: 'for Ireland', livery: ['vert', 'or'] },
  CA: { charge: 'maple', why: 'for Canada', livery: ['gules', 'argent'] },
  AU: { charge: 'wattle', why: 'for Australia', livery: ['vert', 'or'] },
  NZ: { charge: 'fern', why: 'for New Zealand', livery: ['sable', 'argent'] },
  US: { charge: 'mullet', why: 'for the United States', livery: ['azure', 'argent'] },
  FR: { charge: 'fleur', why: 'for France', livery: ['azure', 'or'] },
  DE: { charge: 'tree', why: 'for Germany', livery: ['or', 'sable'] },
  AT: { charge: 'tree', why: 'for Austria', livery: ['gules', 'argent'] },
  NL: { charge: 'lion', why: 'for the Netherlands', livery: ['azure', 'or'] },
  BE: { charge: 'lion', why: 'for Belgium', livery: ['sable', 'or'] },
  DK: { charge: 'lion', why: 'for Denmark', livery: ['or', 'azure'] },
  NO: { charge: 'lion', why: 'for Norway', livery: ['gules', 'or'] },
  SE: { charge: 'crown', why: 'for Sweden', livery: ['azure', 'or'] },
  ES: { charge: 'tower', why: 'for Spain', livery: ['gules', 'or'] },
  PT: { charge: 'tower', why: 'for Portugal', livery: ['gules', 'or'] },
};
/** Where in the UK a city lies (its constituent country), from the region's own state code. */
export const homeOf = (cc, stateId) => (cc === 'GB' ? (stateId === 'GB-WLS' ? null : HOMES[stateId] ?? HOMES['GB-ENG']) : HOMES[cc] ?? null);

/** Faith: a cross, a crescent or the Magen David, for those who practise it. */
const FAITHS = { Christian: { charge: 'cross', why: 'for your faith', theme: 'faith' }, Muslim: { charge: 'crescent', why: 'for your faith', theme: 'faith' }, Jewish: { charge: 'magen', why: 'for your faith', theme: 'faith' } };
export const faithOf = (group, attendance) => (['devout', 'regular'].includes(attendance) ? FAITHS[group] ?? null : null);

/* ------------------------------------------------------------------ */
/* The motto                                                           */
/* ------------------------------------------------------------------ */

/**
 * Mottoes by theme, in each language a motto is usually written in there. Several are real
 * mottoes: "God schaw the richt" (Crichton), "Stand fast" (Grant), "Heb Dduw heb ddim",
 * "Goreu arf arf dysg", "Y gwir yn erbyn y byd", "Sans peur", "Arbeid adelt".
 */
const VERNACULAR = {
  scots: { care: 'Ready aye ready', justice: 'Leal and true', learning: 'Gang forrit', work: 'Wark weel', courage: 'Stand fast', faith: 'God schaw the richt' },
  welsh: { care: 'Er lles eraill', justice: 'Y gwir yn erbyn y byd', learning: 'Goreu arf arf dysg', work: 'Trwy waith', courage: 'Heb ofn', faith: 'Heb Dduw heb ddim' },
  french: { care: 'Servir et soigner', justice: 'Droit et loyal', learning: 'Par le savoir', work: 'Par le travail', courage: 'Sans peur', faith: 'Foi et espérance' },
  german: { care: 'Helfen und heilen', justice: 'Recht und Treue', learning: 'Durch Wissen', work: 'Durch Arbeit', courage: 'Ohne Furcht', faith: 'Auf Gott vertrau' },
  dutch: { care: 'Helpen en helen', justice: 'Recht en trouw', learning: 'Door kennis', work: 'Arbeid adelt', courage: 'Zonder vrees', faith: 'God zij met ons' },
  afrikaans: { care: 'Help en genees', justice: 'Reg en trou', learning: 'Deur kennis', work: 'Arbeid adel', courage: 'Sonder vrees', faith: 'Ons vertrou op God' },
};
const LATIN_THEME = { care: 'Servire et curare', justice: 'Justitia et fide', learning: 'Sapientia et doctrina', work: 'Labor omnia vincit', courage: 'Fortis et fidelis', faith: 'In Deo spes' };
const GENERAL = ['Fortis et fidelis', 'Virtute et labore', 'Per ardua', 'Fide et fortitudine', 'Nil desperandum', 'Spero meliora', 'Veritas vincit', 'Dum spiro spero', 'Honor et virtus', 'Festina lente'];
/**
 * The language a motto would usually be in. Approximation: half of Scots and Welsh grantees,
 * and two in five South Africans, take one in their own tongue; the rest Latin.
 */
export function mottoLanguage(cc, stateId, h, regionId = '') {
  if (cc === 'GB' && stateId === 'GB-SCT') return h % 2 ? 'scots' : 'latin';
  if (cc === 'GB' && stateId === 'GB-WLS') return h % 2 ? 'welsh' : 'latin';
  if (['DE', 'AT', 'CH', 'LI', 'LU'].includes(cc)) return 'german';
  if (cc === 'NL') return 'dutch';
  if (cc === 'BE') return h % 2 ? 'dutch' : 'french';
  if (cc === 'ZA') return h % 5 < 2 ? 'afrikaans' : 'latin';
  if (['FR', 'MC'].includes(cc) || (cc === 'CA' && /montreal|quebec/i.test(regionId))) return 'french';
  return 'latin';
}

/* ------------------------------------------------------------------ */
/* The design                                                          */
/* ------------------------------------------------------------------ */

/** Charges that stand alone better than in threes. */
const SINGLE = new Set(['lion', 'horse', 'stag', 'fox', 'wolf', 'eagle', 'swan', 'crane', 'cock', 'ship', 'tree']);
/** Small, compact charges go three on a chief; anything tall or detailed goes alone, to stay legible. */
const CHIEF_THREE = new Set(['mullet', 'rose', 'crescent', 'cross', 'shamrock', 'fleur', 'magen', 'heart', 'maple', 'thistle', 'bell', 'millrind', 'cog', 'wheel', 'garb', 'crown']);
const NAMES = {
  arrow: ['arrow', 'arrows'], hammer: ['hammer', 'hammers'], millrind: ['millrind', 'millrinds'], bell: ['bell', 'bells'], fox: ['fox', 'foxes'], wolf: ['wolf', 'wolves'],
  stag: ['stag', 'stags'], swan: ['swan', 'swans'], crane: ['crane', 'cranes'], lion: ['lion', 'lions'], eagle: ['eagle', 'eagles'], martlet: ['martlet', 'martlets'], cock: ['cock', 'cocks'],
  tree: ['oak tree', 'oak trees'], tower: ['tower', 'towers'], ship: ['ship', 'ships'], garb: ['wheatsheaf', 'wheatsheaves'], shears: ['pair of shears', 'pairs of shears'], fish: ['fish', 'fish'],
  wheel: ['wheel', 'wheels'], rose: ['rose', 'roses'], mullet: ['star', 'stars'], crescent: ['crescent', 'crescents'], sun: ['sun', 'suns'], crown: ['crown', 'crowns'], key: ['key', 'keys'],
  anchor: ['anchor', 'anchors'], heart: ['heart', 'hearts'], horse: ['horse', 'horses'], sword: ['sword', 'swords'], thistle: ['thistle', 'thistles'],
  rod: ['rod of Aesculapius', 'rods of Aesculapius'], lamp: ['lamp', 'lamps'], scales: ['pair of scales', 'pairs of scales'], book: ['open book', 'open books'], quill: ['quill', 'quills'],
  ladder: ['ladder', 'ladders'], fern: ['silver fern', 'silver ferns'], wattle: ['sprig of wattle', 'sprigs of wattle'], shamrock: ['shamrock', 'shamrocks'], maple: ['maple leaf', 'maple leaves'], fleur: ['fleur-de-lis', 'fleurs-de-lis'], cog: ['cogwheel', 'cogwheels'], cross: ['cross', 'crosses'], magen: ['Magen David', 'Magen Davids'],
};
const said = (charge, n) => { const [one, many] = NAMES[charge] ?? [charge, `${charge}s`]; return n === 1 ? `${/^[aeiou]/i.test(one) ? 'an' : 'a'} ${one}` : `${COUNT_WORD[n]} ${many}`; };
const reason = (charge, n, why) => `${said(charge, n)} ${why}`;

/**
 * Design new arms for a life, as the heralds would: a pun on the name first, then the work, home
 * and faith; the main charge on the field, the next on a chief, a third as the crest. Each
 * personal charge carries a line saying why. The rule of tincture holds throughout: a coloured
 * field takes metal charges and a metal chief bearing coloured charges, and the reverse.
 *
 * life = { lastName, seed, career, home, faith, cc, stateId, regionId }
 */
export function designFrom(life) {
  const h = hash(`${String(life.lastName ?? '').toLowerCase()}|${life.seed ?? 0}`);
  const picks = [];
  const cant = cantingCharge(life.lastName);
  if (cant) picks.push({ charge: cant, why: `for the name ${life.lastName}`, kind: 'cant' });
  if (life.career && !picks.some((p) => p.charge === life.career.charge)) picks.push({ ...life.career, kind: 'career' });
  if (life.home && !picks.some((p) => p.charge === life.home.charge)) picks.push({ ...life.home, kind: 'home' });
  if (life.faith && !picks.some((p) => p.charge === life.faith.charge)) picks.push({ ...life.faith, kind: 'faith' });

  // Tinctures: the country's livery when home is on the arms, otherwise the herald's choice.
  const livery = life.home?.livery;
  let field; let second;
  if (livery && picks.some((p) => p.kind === 'home')) {
    [field, second] = isMetal(livery[0]) === isMetal(livery[1]) ? [livery[0], isMetal(livery[0]) ? 'azure' : 'argent'] : livery;
  } else if (h % 3) { field = pick(h, COLOURS, 3); second = pick(h, METALS, 7); } else { field = pick(h, METALS, 3); second = pick(h, COLOURS, 7); }

  const [main, next, third] = picks;
  const charge = main?.charge ?? pick(h, ['mullet', 'rose', 'crescent', 'cross', 'tower', 'key', 'sun', 'heart'], 11);
  const count = SINGLE.has(charge) ? 1 : 3;
  const design = { field, second, division: 'plain', ordinary: 'none', charge, count, personal: true };
  if (next) {
    // A chief of the other kind, its charges of the field's tincture.
    design.chief = { tincture: second, charge: next.charge, count: CHIEF_THREE.has(next.charge) ? 3 : 1, of: field };
  } else if (count === 3) design.ordinary = pick(h, ['chevron', 'fess', 'bend', 'none'], 13);
  if (third) design.crestCharge = third.charge;
  if (!main) design.charge = charge;

  const why = [];
  if (main) why.push(reason(main.charge, count, main.why));
  if (next) why.push(reason(next.charge, design.chief.count, next.why));
  if (third) why.push(`the crest, ${reason(third.charge, 1, third.why)}`);
  design.why = why.length ? `${cap(why.join('; '))}.` : null;

  const theme = life.career?.theme ?? life.faith?.theme ?? null;
  const lang = mottoLanguage(life.cc, life.stateId, h >>> 5, life.regionId ?? '');
  design.motto = lang !== 'latin' && theme ? VERNACULAR[lang][theme] : life.career?.motto ?? (theme ? LATIN_THEME[theme] : pick(h, GENERAL, 17));
  design.mottoLang = lang !== 'latin' && theme ? lang : 'latin';
  return design;
}

/* ------------------------------------------------------------------ */
/* Cadency                                                             */
/* ------------------------------------------------------------------ */

/** The English marks of cadency, by son: the label for the heir, then a crescent, a mullet… */
export const CADENCY = [null, 'label', 'crescent', 'mullet', 'martlet', 'annulet', 'fleur', 'rose', 'crossMoline', 'octofoil'];
export const CADENCY_NAME = { label: 'a label of three points', crescent: 'a crescent', mullet: 'a mullet', martlet: 'a martlet', annulet: 'an annulet', fleur: 'a fleur-de-lis', rose: 'a rose', crossMoline: 'a cross moline', octofoil: 'an octofoil', links: 'two chain links interlaced' };
const ORDINAL = ['', 'eldest', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];
export const ordinal = (n) => ORDINAL[Math.min(9, n)] ?? `${n}th`;
/** The mark for the nth son (1 = the heir, while his father lives). */
export const cadencyMark = (n) => CADENCY[Math.min(9, Math.max(1, n))];
/** A tincture for a mark or bordure that stands out on the field. */
export const contrastTo = (field, avoid = []) => (isMetal(field) ? ['sable', 'gules', 'azure', 'vert'] : ['argent', 'or']).find((t) => !avoid.includes(t)) ?? (isMetal(field) ? 'sable' : 'argent');
export { isMetal, METALS, COLOURS };

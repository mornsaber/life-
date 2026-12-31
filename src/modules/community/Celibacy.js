/**
 * Clerical celibacy, and what it does to a life (ordination itself: community/HolyOrders.js;
 * the orders and their vows: community/ReligiousOrders.js; clergy careers: ClergyLife.js).
 *
 *   Latin-rite Catholic priests  bound to celibacy. Until 1972 the obligation was taken on at the
 *                subdiaconate; Paul VI abolished the subdiaconate (Ministeria quaedam, in force
 *                1973) and the promise is now made at the diaconate. A priest can't marry unless he
 *                leaves: before Paul VI dispensations were almost never given, and under the 1917
 *                Code a cleric who attempted marriage was excommunicated; under Paul VI (1964–78)
 *                they were granted by the thousand; from John Paul II's 1980 norms they were rare,
 *                above all for priests under forty; under Benedict XVI and Francis, granted after a
 *                wait. Approximation: those four periods, with the 1980 rule applied to 1980–2004.
 *                Tens of thousands of priests left in the years after the Council (1965 to the
 *                1980s). (Married permanent deacons, restored in 1967, are not modelled.)
 *   Married convert priests  a married Episcopal or Anglican priest who became Catholic could
 *                be ordained under America's Pastoral Provision (approved 1980; the first in 1982),
 *                in Britain by dispensation after the Church of England voted to ordain women
 *                (approximation: from 1995), and through the Personal Ordinariates (Our Lady of
 *                Walsingham, Britain 2011; the Chair of Saint Peter, America and Canada 2012; Our
 *                Lady of the Southern Cross, Australia 2012). Such a priest may not remarry if
 *                widowed, and is never made a bishop.
 *   Orthodox (and Eastern Catholic) priests  may marry before ordination, not after; bishops come
 *                from the celibate (monastic) clergy. (Eastern Catholic churches are not a separate
 *                tradition in the game.)
 *   Anglican and Protestant clergy  marry (lawful in England since 1549, again from 1559); the
 *                parson's wife kept the parish going, unpaid, until the 1970s or so.
 *   Secrets      a priest's hidden relationship, and a child: the bishop's quiet transfer, or
 *                removal; from 2019 the Vatican acknowledged guidelines that press a priest who
 *                fathers a child to leave and care for it.
 *   Buddhist monks  keep the Vinaya: no marriage, and they disrobe to marry (in Thailand and
 *                Burma many men ordain only for a season). In Japan the Meiji government's 1872
 *                decree let priests marry, and temple families became the norm (the Jōdo Shinshū
 *                always had married priests). Approximation: Korea's monks are treated as celibate
 *                except 1926–1954, when the colonial rules let them marry.
 *   Nuns and religious  their vows of chastity (ReligiousOrders.js): a sister or a numerary can't
 *                marry without leaving, and after final vows that takes an indult from Rome.
 *
 * Its own random stream. state.celibacy = { seen: {}, secret: { personId, since } | null, convert }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { living, spouseOf, minorChildren, ageOf, clampRel, parentsOf } from '../people/People.js';
import { MARRIAGE_RULES } from '../legal/Rights.js';
import { addLevelGate, leaveJob, hire } from '../career/CareerEngine.js';
import { getProfession } from '../career/JobTrees.js';
import { createEmployer } from '../career/Employers.js';
import { ordersOf } from './HolyOrders.js';
import { religiousOf, RELIGIOUS_ORDERS, ReligiousOrdersModule } from './ReligiousOrders.js';
import { membership, congregationName } from './Religions.js';

const cc = (state) => state.character.countryId ?? 'US';
const ensure = (state) => (state.celibacy ??= { seen: {}, secret: null });
const once = (state, id) => { const s = ensure(state); if (s.seen[id]) return false; s.seen[id] = yearNow(state); return true; };
const rngOf = (state) => new Random((((state.world?.seed ?? 5) * 3301) ^ (state.character.age * 1531 + 0xce1b)) >>> 0);
const CATHOLIC = ['catholic', 'tradCatholic'];
const CLERGY = ['clergy', 'catholicClergy', 'anglicanClergy'];
const MARRYING_CLERGY = ['anglican', 'mainline', 'lutheran'];
const BUDDHIST_MONASTIC = ['TH', 'LK', 'MM', 'KH', 'LA', 'CN', 'TW', 'VN', 'BT', 'MN', 'KR', 'JP'];
const romantic = (state) => living(state).find((p) => ['partner', 'fiance'].includes(p.relation)) ?? null;
const clergyJob = (state) => (CLERGY.includes(state.career?.job?.professionId) ? state.career.job : null);
const faithId = (state) => state.community?.faith?.traditionId ?? null;

/** Do Buddhist monks here, this year, keep celibacy? */
export function monksCelibate(countryId, y) {
  if (!BUDDHIST_MONASTIC.includes(countryId)) return false; // Western teachers and lay sanghas marry
  if (countryId === 'JP') return y < 1872;
  if (countryId === 'KR') return y < 1926 || y >= 1954;
  return true;
}

/**
 * The vow you're under, or null: { kind, why }. kind: 'latin' | 'convertWidower' | 'orthodox' |
 * 'religious' | 'monk'.
 */
export function celibacyBond(state) {
  const o = ordersOf(state);
  const y = yearNow(state);
  if (o && CATHOLIC.includes(o.tradition) && ['deacon', 'priest', 'bishop'].includes(o.grade)) {
    if (!o.marriedConvert) return { kind: 'latin', why: `A Catholic ${o.grade} is bound to celibacy: you can't marry unless you leave the priesthood` };
    if (!spouseOf(state)) return { kind: 'convertWidower', why: 'A married priest received from another church may not marry again' };
  }
  if (o && o.tradition === 'orthodoxChristian' && !spouseOf(state)) return { kind: 'orthodox', why: 'An Orthodox priest marries before ordination or not at all: you would have to be deposed from the priesthood' };
  const r = religiousOf(state);
  if (r && r.vows && (RELIGIOUS_ORDERS[r.order]?.community || r.kind === 'numerary')) {
    return { kind: 'religious', why: `Your vows in ${RELIGIOUS_ORDERS[r.order].short} include chastity: you would have to leave${r.vows === 'final' ? ', with an indult from Rome' : ''}` };
  }
  const monk = faithId(state) === 'buddhist' && (clergyJob(state) || (o && o.tradition === 'buddhist'));
  if (monk && monksCelibate(cc(state), y)) return { kind: 'monk', why: 'A monk keeps the Vinaya: to marry you must disrobe' };
  return null;
}

MARRIAGE_RULES.push((state) => celibacyBond(state)?.why ?? null);

/* ── Bishops: celibate ───────────────────────────────────────────────────────────────────── */
const CATHOLIC_BISHOPS = ['auxBishop', 'bishop', 'archbishop', 'cardinal'];
addLevelGate((state, level) => {
  const job = state.career?.job;
  if (!job) return null;
  if (job.professionId === 'catholicClergy' && CATHOLIC_BISHOPS.includes(level.id) && ordersOf(state)?.marriedConvert) return ['a celibate priest (a married priest is never made a bishop)'];
  if (job.professionId === 'clergy' && level.id === 'regional' && (job.tradition ?? faithId(state)) === 'orthodoxChristian' && spouseOf(state)) return ['a celibate priest or a monk (Orthodox bishops do not marry)'];
  return null;
});

/* ── Married convert priests ────────────────────────────────────────────────────────────── */
/** The route a married Anglican or Protestant priest here could take to the Catholic priesthood, or null. */
export function convertRoute(countryId, y) {
  if (['US', 'CA'].includes(countryId) && y >= 2012) return 'the Personal Ordinariate of the Chair of Saint Peter';
  if (countryId === 'US' && y >= 1980) return 'the Pastoral Provision';
  if (countryId === 'GB' && y >= 2011) return 'the Personal Ordinariate of Our Lady of Walsingham';
  if (countryId === 'GB' && y >= 1995) return 'a dispensation from Rome';
  if (countryId === 'AU' && y >= 2012) return 'the Personal Ordinariate of Our Lady of the Southern Cross';
  return null;
}
/** Can you be received and ordained a Catholic priest as a married man? { ok, reason, route } */
export function convertCheck(state) {
  const o = ordersOf(state);
  if (state.character.gender !== 'male') return { ok: false, reason: 'Men only: Rome ordains no women' };
  if (!o || !MARRYING_CLERGY.includes(o.tradition) || o.grade === 'deacon') return { ok: false, reason: 'For priests and ministers of the Anglican and Protestant churches' };
  if (!spouseOf(state)) return { ok: false, reason: 'The exception is for married clergy; a single man goes to seminary' };
  const route = convertRoute(cc(state), yearNow(state));
  if (!route) return { ok: false, reason: 'No provision for married convert priests here yet' };
  if (state.character.age > 65) return { ok: false, reason: 'Under 65' };
  return { ok: true, route };
}

/* ── Leaving to marry ───────────────────────────────────────────────────────────────────── */
/** What leaving the Catholic priesthood to marry meant in year y, at age `age`. */
export function laicisationIn(y, age) {
  if (y < 1964) return { granted: false, text: 'Rome gives no dispensations to priests who want to marry. You left, married in a registry office, and were excommunicated under the Code: your parents\' parish priest would not give you communion.' };
  if (y < 1980) return { granted: true, text: 'Paul VI\'s Rome grants dispensations by the thousand: the rescript came within the year, and you were married in church, quietly, on a weekday.' };
  if (y < 2005 && age < 40) return { granted: false, text: 'Since the 1980 norms Rome hardly ever dispenses a priest under forty. You left anyway and married outside the Church, a priest still in Rome\'s eyes and suspended.' };
  return { granted: true, text: `After ${y < 2005 ? 'four years' : 'two years'} of waiting the dispensation came: you were laicised, free to marry in church, and barred from ever acting as a priest again.` };
}

function endSecret(state) { ensure(state).secret = null; }

/** Leave the vow behind to marry (the partner, if there is one, is told). */
function leaveToMarry(ctx) {
  const { state } = ctx;
  const bond = celibacyBond(state);
  if (!bond) return;
  const o = ordersOf(state);
  const job = clergyJob(state);
  const y = yearNow(state);
  if (bond.kind === 'religious') {
    ReligiousOrdersModule.actions.leave(ctx);
    if (!ordersOf(state)) { endSecret(state); return; }
  }
  if (job) leaveJob(ctx, bond.kind === 'monk' ? 'Disrobed to marry' : 'Left the ministry to marry');
  if (bond.kind === 'monk') {
    if (o) o.laicized = true;
    endSecret(state);
    return ctx.log('You handed back your robes and bowl at the temple and went home a layman. Nobody thought the worse of you: plenty of men are monks for a season.', '☸️', 'info');
  }
  if (bond.kind === 'orthodox') {
    o.laicized = true;
    endSecret(state);
    return ctx.log('You asked to be released. The synod deposed you from the priesthood: you may marry now, as a layman, and never serve at the altar again.', '☦️', 'warn');
  }
  if (o) {
    const l = laicisationIn(y, state.character.age);
    o.laicized = true;
    if (!l.granted) {
      o.irregular = true;
      for (const p of parentsOf(state).filter((x) => x.alive)) p.relationship = clampRel(p.relationship - 12);
    }
    ctx.stat('happiness', l.granted ? 2 : -4);
    ctx.log(l.text, '📜', l.granted ? 'milestone' : 'warn');
  }
  endSecret(state);
}

/* ── Yearly ─────────────────────────────────────────────────────────────────────────────── */
const babyComing = (state) => Boolean(state.people?.expecting) || minorChildren(state).some((k) => ageOf(state, k) <= 1);

function secretYear(ctx, rng, bond) {
  const { state } = ctx;
  const s = ensure(state);
  const partner = romantic(state);
  if (!partner) { if (s.secret) endSecret(state); return; }
  if (!s.secret || s.secret.personId !== partner.id) {
    if (state.prompts.some((p) => p.type === 'celibacy.secret')) return;
    return ctx.prompt({
      type: 'celibacy.secret', icon: '🕯️', title: 'A Vow and a Love',
      text: `You and ${partner.firstName} are more than friends. ${bond.why}.`,
      options: [
        { id: 'end', label: '🙏 End it, and keep your vow' },
        { id: 'leave', label: bond.kind === 'monk' ? '☸️ Disrobe, and marry' : '💍 Leave, to marry', hint: bond.kind === 'latin' ? laicisationIn(yearNow(state), state.character.age).granted ? 'Rome will dispense you, in time' : 'Rome will not dispense you' : null },
        { id: 'secret', label: '🤫 Keep it secret', hint: 'A scandal if it comes out, likelier with a child' },
      ],
      data: { personId: partner.id },
    });
  }
  // A secret kept: it may come out.
  ctx.stat('stress', 4);
  if (babyComing(state) && once(state, 'priestsChild')) ctx.log(`${partner.firstName} is having your child. Children of priests grow up knowing their father as "Father", or not knowing him at all.`, '👶', 'warn');
  if (!rng.chance(0.1 + (babyComing(state) ? 0.3 : 0))) return;
  const job = clergyJob(state);
  endSecret(state);
  ctx.stat('happiness', -8);
  if (bond.kind === 'latin' && job && yearNow(state) < 2002 && rng.chance(0.5)) {
    job.performance = Math.max(0, (job.performance ?? 60) - 20);
    return ctx.log(`Word reached the bishop. He moved you to a parish at the other end of the diocese and told you never to see ${partner.firstName} again; nobody else was told.`, '⛪', 'bad');
  }
  if (job) leaveJob(ctx, 'Removed from ministry when a relationship came to light', { fired: true });
  ctx.log(yearNow(state) >= 2019 && bond.kind === 'latin' && babyComing(state)
    ? 'It came out. Under the Church\'s guidelines for priests who father children, the bishop asked you to step aside and take responsibility for the child.'
    : `It came out${yearNow(state) >= 1990 ? ', and into the papers' : ''}. You were removed from your post.`, '📰', 'bad');
}

function flavour(ctx, rng, bond) {
  const { state } = ctx;
  const y = yearNow(state);
  const o = ordersOf(state);
  const c = cc(state);
  if (bond?.kind === 'latin' && once(state, 'promise')) {
    ctx.log(y < 1973 ? 'At your ordination as a subdeacon you stepped forward, and with that step took on celibacy for life.' : 'At your ordination as a deacon you promised celibacy for life, before the bishop and your family.', '🕯️', 'info');
  }
  if (bond?.kind === 'latin' && y >= 1966 && y <= 1985 && rng.chance(0.3) && once(state, 'wave')) {
    ctx.log('Another priest from your ordination class has left to marry. Since the Council tens of thousands have gone; the seminary you studied in is half empty.', '🚪', 'info');
  }
  if (bond?.kind === 'latin' && !o.marriedConvert && convertRoute(c, y) && y >= 1982 && rng.chance(0.25) && once(state, 'converts')) {
    ctx.log(`A married former ${c === 'US' ? 'Episcopal' : 'Anglican'} priest was ordained for the diocese, received under ${convertRoute(c, y)}, with his wife and children in the front pew. The rule you keep doesn't bind him.`, '⛪', 'info');
  }
  if (o?.marriedConvert && clergyJob(state) && once(state, 'convertLife')) {
    ctx.log('Parishioners still ask what to call your wife. The presbytery was built for one man; the diocese found you a house instead.', '🏠', 'info');
  }
  const job = clergyJob(state);
  const t = job?.tradition ?? faithId(state);
  const spouse = spouseOf(state);
  if (job && spouse && MARRYING_CLERGY.includes(t) && once(state, 'clergySpouse')) {
    if (state.character.gender === 'male') {
      ctx.log(y < 1975 ? `${spouse.firstName} runs the Sunday school, the flower rota and the ${t === 'anglican' ? 'Mothers\' Union' : 'women\'s guild'}, answers the door to tramps and the bereaved, and is paid nothing: the parish took two of you for one stipend.` : `${spouse.firstName} has a job of her own and has told the parish, kindly, that she won't run the Sunday school.`, '🫖', 'info');
    } else ctx.log(`${spouse.firstName} is one of the first clergy husbands: the parish doesn't quite know what to do with him, and he isn't asked to do the flowers.`, '🫖', 'info');
  }
  if (job && spouse && t === 'orthodoxChristian' && once(state, 'presvytera')) {
    ctx.log(`${spouse.firstName} is the priest's wife (presvytera, matushka): she married you before your ordination, knowing a bishop's mitre would never be yours.`, '☦️', 'info');
  }
  if (job && spouse && t === 'buddhist' && c === 'JP' && y >= 1872 && once(state, 'templeWife')) {
    ctx.log(`${spouse.firstName} keeps the temple with you: the temple wife greets the families, keeps the graveyard accounts, and expects your son to take the temple on.`, '🏯', 'info');
  }
}

/* ── On taking orders ───────────────────────────────────────────────────────────────────── */
function onHired(ctx, job) {
  const { state } = ctx;
  if (!['catholicClergy', 'jesuits'].includes(job?.professionId) && !(job?.professionId === 'clergy' && faithId(state) === 'buddhist' && monksCelibate(cc(state), yearNow(state)))) return;
  if (ordersOf(state)?.marriedConvert) return;
  const partner = romantic(state);
  if (!partner) return;
  partner.relation = 'friend';
  partner.formerPartner = true;
  partner.endedAge = state.character.age;
  partner.relationship = clampRel(partner.relationship - 20);
  ctx.stat('happiness', -6);
  ctx.log(`You told ${partner.firstName} that you were going to ${job.professionId === 'clergy' ? 'the monastery' : 'seminary'}. It was the hardest conversation of your life; you ended it there.`, '💔', 'warn');
}

export const CelibacyModule = {
  id: 'celibacy',
  order: 38.6,
  setup(engine) {
    engine.bus.on('career:hired', ({ ctx, job }) => { if (ctx) onHired(ctx, job); });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.community) return;
    const bond = celibacyBond(state);
    const rng = rngOf(state);
    if (bond) secretYear(ctx, rng, bond);
    else if (state.celibacy?.secret) endSecret(state);
    if (state.era && yearNow(state) < PRESENT) flavour(ctx, rng, bond);
  },
  actions: {
    /** Leave the priesthood, the order or the robe, to marry. */
    leave(ctx) {
      if (!celibacyBond(ctx.state)) return ctx.toast('You are under no vow.', 'warn');
      return leaveToMarry(ctx);
    },
    /** A married Anglican or Protestant priest is received into the Catholic Church and ordained. */
    convert(ctx) {
      const { state, rng } = ctx;
      const check = convertCheck(state);
      if (!check.ok) return ctx.toast(check.reason, 'warn');
      const age = state.character.age;
      if (clergyJob(state)) leaveJob(ctx, 'Resigned to be received into the Catholic Church');
      const c = state.community;
      c.faith = membership('catholic', congregationName(rng, 'catholic'), age, { attendance: 'devout' });
      c.orders = { tradition: 'catholic', grade: 'priest', since: age, diocese: null, laicized: false, marriedConvert: true };
      ensure(state).convert = { route: check.route, age };
      const profession = getProfession('catholicClergy');
      const employer = createEmployer(rng, state, profession, state.character.regionId);
      const job = hire(ctx, { professionId: 'catholicClergy', levelId: 'vicar', employer });
      ctx.log(`You were received into the Catholic Church and, after a year's formation, ordained a Catholic priest under ${check.route}: a married priest, with a dispensation from the rule of celibacy.${job ? ` You serve ${employer.name}.` : ''}`, '⛪', 'milestone');
    },
  },
  resolvers: {
    secret(ctx, data, optionId) {
      const { state } = ctx;
      const partner = living(state).find((p) => p.id === data?.personId);
      if (!partner || !['partner', 'fiance'].includes(partner.relation)) return;
      if (optionId === 'leave') return leaveToMarry(ctx);
      if (optionId === 'secret') {
        ensure(state).secret = { personId: partner.id, since: state.character.age };
        ctx.stat('stress', 6);
        return ctx.log(`You and ${partner.firstName} meet where no one from the parish will see.`, '🤫', 'warn');
      }
      partner.relation = 'friend';
      partner.formerPartner = true;
      partner.endedAge = state.character.age;
      partner.relationship = clampRel(partner.relationship - 25);
      ctx.stat('happiness', -8);
      return ctx.log(`You ended it with ${partner.firstName}, and kept your vow.`, '🙏', 'warn');
    },
  },
};

/** For the card: what binds you, and what you can do about it. */
export function celibacySummary(state) {
  const bond = celibacyBond(state);
  const convert = convertCheck(state);
  if (!bond && !convert.ok && !ordersOf(state)?.marriedConvert) return null;
  return { bond, convert, partner: romantic(state), secret: state.celibacy?.secret ?? null, marriedConvert: Boolean(ordersOf(state)?.marriedConvert), irregular: Boolean(state.community?.orders?.irregular) };
}

/**
 * A clergy career lived year by year, beyond the ladder (data and dates in ClergyCalling.js):
 *
 *   Parish politics   the vestry, the PCC, the parish council, the synagogue board or the mosque
 *                     committee: the roof fund, the pews, the organist, the parish share. The
 *                     bishop's or archdeacon's visitation, with its articles of enquiry.
 *   The living        (Church of England) a curate is offered a living by its patron; before
 *                     1898 a family could buy the next presentation; from 1986 the parish's
 *                     representatives must agree. Glebe and tithe as the law changed: commutation
 *                     (1836), the tithe war, the Tithe Act (1936), glebe to the diocese (1978).
 *   Contracts         a rabbi's contract with the synagogue board and an imam's with the mosque
 *                     committee come up for renewal every few years. Where the state appoints
 *                     imams (Turkey's Diyanet from 1924), the Friday sermon comes from the ministry.
 *   Missions          a clergy mission posting (career/vocations/world.js) goes out with a real
 *                     society of your church and era, to a field open that year, and meets what
 *                     befell missionaries there: the Boxers, the expulsions from China, the Congo.
 *   Broadcasting      a minister can go on the air: radio from 1921, television, satellite (1977),
 *                     streaming. Audience, gifts, and the televangelist scandals of 1987–88.
 *   Abuse inquiries   the reports that broke over your church, in your country, in their year.
 *   Women             when each church ordained women ministers and consecrated women bishops.
 *
 * state.clergyLife = { seen: {}, standing, living, broadcast: { medium, since, audience } | null, contractDue }
 */
import { Random, clamp } from '../../core/Random.js';
import { addEraWorkRule, yearNow } from '../world/Eras.js';
import { addLevelGate, promote, leaveJob, stepForAtLeast } from '../career/CareerEngine.js';
import { COUNTRIES } from '../world/Countries.js';
import { endPosting } from '../world/Posting.js';
import { trainingName } from './FaithBodies.js';
import {
  womenMinistersFrom, womenBishopsFrom, BISHOP_RUNGS, councilOf, COUNCIL_DECK, VISITATION, PATRONS, NEXT_PRESENTATION_SALE_UNTIL, PARISH_VETO_FROM,
  livingOf, LIVING_MILESTONES, societyFor, MISSION_EVENTS, FEVER_COAST, mediumFor, MEDIUM_LABEL, BROADCAST_TRADITIONS, BROADCAST_EVENTS,
  stateImams, TURKISH_EZAN, SECONDED_IMAMS, inquiriesFor, CHURCH_TAX,
} from './ClergyCalling.js';

const CLERGY = ['clergy', 'catholicClergy', 'anglicanClergy'];
const CATHOLIC = ['catholic', 'tradCatholic'];
const JEWISH = ['reformJewish', 'conservativeJewish', 'orthodoxJewish', 'hasidic'];
const MUSLIM = ['sunni', 'shia', 'salafi'];
/** The rungs at which you have a congregation of your own. */
const INCUMBENT = { anglicanClergy: ['vicar', 'canon', 'ruralDean', 'archdeacon'], catholicClergy: ['pastor', 'monsignor'], clergy: ['minister', 'senior', 'dean'] };
const TRAINEE = ['seminarian', 'ordinand', 'probationer'];

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 7919) ^ (state.character.age * 1291 + 0xc1e7)) >>> 0);
const cl = (state) => (state.clergyLife ??= { seen: {}, standing: 50, living: null, broadcast: null, contractDue: null });
const once = (state, id) => { const s = cl(state); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const clergyJob = (state) => (CLERGY.includes(state.career?.job?.professionId) ? state.career.job : null);
const traditionOf = (state, job) => job?.tradition ?? (job?.professionId === 'anglicanClergy' ? 'anglican' : null) ?? state.community?.faith?.traditionId ?? null;
const incumbent = (job) => (INCUMBENT[job.professionId] ?? []).includes(job.levelId);
const ordained = (job) => !TRAINEE.includes(job.levelId);
const pending = (state) => state.prompts.some((p) => String(p.type).startsWith('clergyLife.'));
const bump = (state, n) => { const s = cl(state); s.standing = Math.round(clamp(s.standing + n, 0, 100)); };
const perf = (job, n) => { if (job && n) job.performance = Math.round(clamp((job.performance ?? 60) + n, 0, 100)); };
const nameOfCountry = (id) => COUNTRIES[id]?.name ?? id;

/* ── Women's ordination, by church and year ─────────────────────────────────────────────── */

addEraWorkRule((state, profession) => {
  if (state.character.gender !== 'female' || (profession?.template ?? profession?.id) !== 'clergy') return null;
  const t = state.community?.faith?.traditionId;
  const from = womenMinistersFrom(t, cc(state));
  return from && yearNow(state) < from ? `Your church doesn't ordain women yet (from ${from})` : null;
});
addLevelGate((state, level) => {
  const job = state.career?.job;
  if (state.character.gender !== 'female' || !job || !(BISHOP_RUNGS[job.professionId] ?? []).includes(level.id)) return null;
  const from = womenBishopsFrom(traditionOf(state, job), cc(state));
  if (!from || yearNow(state) >= from) return null;
  return [from >= 9999 ? 'a man (this church consecrates no women bishops)' : `the consecration of women bishops (from ${from})`];
});

/* ── Yearly ─────────────────────────────────────────────────────────────────────────────── */

function milestones(ctx, job, t, year) {
  const { state } = ctx;
  const here = cc(state);
  // The parson's living as the law changed (Church of England).
  if (t === 'anglican' && here === 'GB' && ordained(job)) {
    for (const m of LIVING_MILESTONES) {
      const now = m.year ? year === m.year : year >= m.from && year <= m.to;
      if (now && once(state, `living.${m.id}`)) { ctx.log(m.text, m.id === 'titheWar' ? '🐄' : '🌾', 'info'); break; }
    }
  }
  // Ordination as a rabbi.
  if (JEWISH.includes(t) && ordained(job) && once(state, 'smicha')) {
    ctx.log(`You received semicha, rabbinic ordination, from ${trainingName(t, here)}. "Yoreh yoreh": you may decide questions of Jewish law.`, '✡️', 'milestone');
  }
  // An imam of the state.
  if (MUSLIM.includes(t)) {
    const s = stateImams(here, year);
    if (s && once(state, 'stateImam')) ctx.log(`Here every mosque's imam is appointed and paid by ${s.body}: you are a civil servant, posted where the ministry sends you.`, '🕌', 'milestone');
    if (here === 'TR' && year >= TURKISH_EZAN[0] && year < TURKISH_EZAN[1] && once(state, 'ezanTurkish')) ctx.log('By order of the Diyanet the call to prayer is given in Turkish, not Arabic: "Tanrı uludur". The Arabic is forbidden.', '🕌', 'warn');
    if (here === 'TR' && year === TURKISH_EZAN[1] && state.clergyLife?.seen?.ezanTurkish && once(state, 'ezanArabic')) ctx.log('The new parliament lifted the ban: the call to prayer rang out in Arabic again across Turkey, after eighteen years.', '🕌', 'good');
    const sec = SECONDED_IMAMS[here];
    if (sec && year >= sec.from && year <= (sec.to ?? 9999) && once(state, 'seconded')) ctx.log(`Many mosques here are served by ${sec.body}, on four- or five-year postings, paid from abroad.`, '🕌', 'info');
    if (here === 'FR' && year === 2024 && once(state, 'secondedEnd')) ctx.log('From 1 January France accepts no more imams seconded by foreign states. Mosques must train and pay their own.', '🕌', 'info');
  }
  // Women ordained here for the first time.
  if (state.character.gender === 'female' && womenBishopsFrom(t, here) === year && once(state, 'womenBishops')) ctx.log('Your church will now consecrate women as bishops.', '⛪', 'good');
}

function inquiries(ctx, job, t, year) {
  const { state } = ctx;
  const due = inquiriesFor(t, cc(state), year).filter(([id]) => !cl(state).seen[`inq.${id}`]);
  if (!due.length) return false;
  const [id, , , , text] = due[0];
  cl(state).seen[`inq.${id}`] = true;
  ctx.stat('stress', 4);
  if (CHURCH_TAX.includes(cc(state)) && CATHOLIC.includes(t)) ctx.log('This year hundreds of thousands formally left the Church at the registry office, and stopped paying church tax.', '📉', 'warn');
  if (pending(state)) { ctx.log(text, '⚖️', 'warn'); return true; }
  ctx.prompt({ type: 'clergyLife.inquiry', icon: '⚖️', title: 'The Report', text: `${text} On Sunday your people will want to hear from you.`, data: { id }, options: [
    { id: 'name', label: '🗣️ Name it from the pulpit, and meet survivors', hint: 'Honest; your superiors may wince' },
    { id: 'letter', label: '📜 Read out the official letter' },
    { id: 'silent', label: '🤐 Say nothing' },
  ] });
  return true;
}

function missionField(ctx, job, t, year) {
  const { state, rng } = ctx;
  const p = (state.vocation?.faith?.postings ?? []).find((x) => x.id === 'mission' && !x.done && x.until > state.character.age);
  if (!p?.place) return;
  if (once(state, `mission.${p.age}`)) {
    const society = societyFor(t, cc(state), year);
    if (society) ctx.log(`You went out to ${nameOfCountry(p.place)} with ${society}${year < 1950 ? ', by sea, with a trunk and a tin of quinine' : ''}.`, '⛪', 'info');
  }
  // Fever on the West African coast before quinine prophylaxis (from the 1850s) and after.
  if (FEVER_COAST.includes(p.place) && rng.chance(year < 1855 ? 0.35 : year < 1910 ? 0.15 : 0.04)) {
    ctx.stat('health', year < 1855 ? -18 : -8);
    ctx.log(year < 1855 ? 'Fever: half the mission\'s newcomers are dead within two years on "the white man\'s grave". You lived, barely.' : 'Malaria again: three weeks of shaking in the mission bungalow.', '🦟', 'bad');
    if (year < 1855 && rng.chance(0.15)) return ctx.die(`Fever in the mission field, ${nameOfCountry(p.place)}`);
  }
  const e = MISSION_EVENTS.find(([c, from, to]) => c === p.place && year >= from && year <= to);
  if (!e || !once(state, `missionEvent.${e[0]}.${e[1]}`)) return;
  const [, , , kind, text] = e;
  if (kind === 'danger' && rng.chance(0.12)) return ctx.die(`Killed in the mission field, ${nameOfCountry(p.place)} (${year})`);
  ctx.stat('stress', kind === 'news' ? 4 : 10);
  if (kind === 'danger' || kind === 'evacuate') {
    p.until = state.character.age; p.done = true;
    if (state.character.posting?.kind === 'secondment') endPosting(ctx, 'Evacuated from the mission');
    return ctx.log(`${text} ${kind === 'danger' ? 'You escaped with the clothes you stood in and came home.' : 'You came home.'}`, '⛪', 'bad');
  }
  return ctx.log(text, '⛪', 'warn');
}

function broadcastTick(ctx, job, t, year) {
  const { state, rng } = ctx;
  const b = cl(state).broadcast;
  if (!b) return;
  const best = mediumFor(cc(state), year);
  if (best && best !== b.medium) {
    b.medium = best;
    b.audience = Math.round(b.audience * 1.6);
    ctx.log(`Your ministry moved to the new medium: ${MEDIUM_LABEL[best].replace(/^\S+ /, '').toLowerCase()}.`, '📡', 'good');
  }
  let gifts = 1;
  for (const e of BROADCAST_EVENTS) {
    if (e.cc !== cc(state) || e.year !== year || !once(state, `bc.${e.id}`)) continue;
    b.audience = Math.round(b.audience * e.audience);
    gifts *= e.gifts ?? 1;
    ctx.log(e.text, '📺', e.audience < 1 ? 'warn' : 'info');
  }
  const pull = 0.92 + (state.stats.looks ?? 50) / 500 + (state.stats.smarts ?? 50) / 600 + (cl(state).standing - 50) / 400;
  b.audience = Math.max(200, Math.round(b.audience * rng.float(pull - 0.08, pull + 0.18)));
  const income = Math.round(Math.min(b.audience * 0.35, 600000) * gifts);
  if (income > 0) ctx.earn(ctx.today(income), 'Gifts to your broadcast ministry');
  if (rng.chance(clamp(0.01 + b.audience / 8e6, 0.01, 0.08))) {
    b.audience = Math.round(b.audience * 0.5);
    bump(state, -8);
    ctx.emit('fame:scandal', { severity: 7, headline: 'a broadcast ministry\'s finances' });
    ctx.log('A newspaper went through your ministry\'s accounts: the house, the cars, the "seed faith" letters to pensioners. Half your audience switched off.', '📰', 'bad');
  }
}

function parishPrompt(ctx, job, t, year) {
  const { state, rng } = ctx;
  const here = cc(state);
  const s = cl(state);
  const age = state.character.age;
  // A living offered by its patron (Church of England).
  if (job.professionId === 'anglicanClergy' && here === 'GB' && job.levelId === 'curate' && (job.yearsInLevel ?? 0) >= 2 && !s.living && !s.seen.livingOffer && rng.chance(0.4)) {
    s.seen.livingOffer = true;
    const patron = rng.pick(PATRONS);
    const sale = year < NEXT_PRESENTATION_SALE_UNTIL;
    ctx.prompt({ type: 'clergyLife.living', icon: '🏡', title: 'A Living', text: `The living of a parish is vacant, and its patron, ${patron.label}, is considering you.${year >= PARISH_VETO_FROM ? ' Under the 1986 Measure, the parish\'s two representatives must agree.' : ' The bishop will institute whoever the patron presents.'}${livingOf(year).glebe ? ' It comes with a vicarage and the glebe.' : ''}`, data: { patron: patron.id }, options: [
      { id: 'court', label: '🎩 Call on the patron' },
      sale ? { id: 'buy', label: '💰 Have your family buy the next presentation', hint: 'Legal until 1898' } : null,
      { id: 'wait', label: '🙏 Wait on Providence' },
    ].filter(Boolean) });
    return true;
  }
  // A rabbi's or imam's contract.
  const contracted = (JEWISH.includes(t) || (MUSLIM.includes(t) && !stateImams(here, year))) && ['US', 'CA', 'GB', 'AU', 'FR', 'DE', 'NL', 'BE', 'SE', 'ZA', 'AR', 'BR', 'NZ', 'IE'].includes(here);
  if (contracted && ordained(job)) {
    if (s.contractDue == null) s.contractDue = age + rng.int(3, 5);
    if (age >= s.contractDue) {
      s.contractDue = age + rng.int(3, 5);
      const c = councilOf(t, here, year);
      ctx.prompt({ type: 'clergyLife.contract', icon: '📝', title: 'Your Contract', text: `Your contract with ${c.name} is up for renewal. ${c.head.charAt(0).toUpperCase() + c.head.slice(1)} has asked what you want.`, options: [
        { id: 'renew', label: '🤝 Renew on the same terms' },
        { id: 'raise', label: '💵 Ask for a raise and a sabbatical', hint: 'Depends on your standing' },
      ] });
      return true;
    }
  }
  // The Friday sermon, where the state writes it.
  const si = MUSLIM.includes(t) ? stateImams(here, year) : null;
  if (si?.sermon && year >= si.sermon && rng.chance(0.15)) {
    ctx.prompt({ type: 'clergyLife.sermon', icon: '🕌', title: 'The Friday Sermon', text: `This week's khutbah has come from ${si.body}, as it does every week. Your congregation is angry about something it doesn't mention.`, options: [
      { id: 'read', label: '📄 Read it as written' },
      { id: 'own', label: '🗣️ Add words of your own', hint: 'Inspectors listen' },
    ] });
    return true;
  }
  if (!incumbent(job)) return false;
  // The visitation.
  const v = t === 'anglican' ? VISITATION.anglican : CATHOLIC.includes(t) ? VISITATION.catholic : null;
  if (v && rng.chance(0.1)) {
    ctx.prompt({ type: 'clergyLife.visitation', icon: '📋', title: v.title, text: v.text, options: [
      { id: 'prepare', label: '🗂️ Spend a month getting everything in order' },
      { id: 'wing', label: '🤞 Trust that all is well' },
    ] });
    return true;
  }
  // The council's business.
  const council = councilOf(t, here, year);
  if (!council || !rng.chance(0.25)) return false;
  const deck = COUNCIL_DECK.filter((d) => !d.when || d.when(year, t, here));
  const d = rng.pick(deck);
  ctx.prompt({ type: 'clergyLife.council', icon: d.icon, title: d.title, text: d.text(council), data: { deck: d.id }, options: d.options.map(({ id, label }) => ({ id, label })) });
  return true;
}

function apply(ctx, fx) {
  if (!fx) return;
  const { state } = ctx;
  if (fx.standing) bump(state, fx.standing);
  if (fx.stress) ctx.stat('stress', fx.stress);
  perf(state.career?.job, fx.perf);
  if (fx.text) ctx.log(fx.text, '⛪', (fx.standing ?? 0) > 0 ? 'good' : (fx.standing ?? 0) < 0 ? 'warn' : 'info');
}
const check = (state, rng) => rng.chance(clamp(0.3 + (state.stats.smarts - 50) / 160 + cl(state).standing / 220, 0.15, 0.9));

/** Can you go on the air? */
export function broadcastCheck(state) {
  const job = clergyJob(state);
  if (!job) return { ok: false, reason: 'Clergy only' };
  const t = traditionOf(state, job);
  if (!BROADCAST_TRADITIONS.includes(t)) return { ok: false, reason: 'Not in your tradition' };
  if (!incumbent(job) && !['senior', 'regional', 'national', 'bishop', 'archbishop'].includes(job.levelId)) return { ok: false, reason: 'You need a congregation of your own' };
  const m = mediumFor(cc(state), yearNow(state));
  if (!m) return { ok: false, reason: cc(state) === 'GB' ? 'Broadcasters sell no airtime to preachers here (until 1990)' : 'No airtime to be had yet' };
  if (cl(state).broadcast) return { ok: false, reason: 'Already on the air' };
  return { ok: true, medium: m };
}

export const ClergyLifeModule = {
  id: 'clergyLife',
  order: 38.5,
  onAgeUp(main) {
    const { state } = main;
    if (!state.character.alive || state.legal?.incarceration) return;
    const job = clergyJob(state);
    if (!job) {
      if (state.clergyLife?.broadcast) { state.clergyLife.broadcast = null; main.log('Out of ministry, your broadcasts went off the air.', '📡', 'info'); }
      return;
    }
    const ctx = { ...main, rng: rngOf(state) };
    const t = traditionOf(state, job);
    const year = yearNow(state);
    cl(state);
    milestones(ctx, job, t, year);
    missionField(ctx, job, t, year);
    if (!state.character.alive) return;
    broadcastTick(ctx, job, t, year);
    if (inquiries(ctx, job, t, year)) return;
    if (!pending(state)) parishPrompt(ctx, job, t, year);
  },
  actions: {
    /** Go on the air: radio, television, satellite or streaming, as the year allows. */
    broadcast(ctx) {
      const { state } = ctx;
      const c = broadcastCheck(state);
      if (!c.ok) return ctx.toast(c.reason, 'warn');
      if (!ctx.spend(ctx.today(20000), 'Airtime and equipment for your broadcasts')) return ctx.toast('You can\'t afford the airtime', 'warn');
      cl(state).broadcast = { medium: c.medium, since: state.character.age, audience: 2000 };
      return ctx.log(`${MEDIUM_LABEL[c.medium]}: your first broadcast went out. Letters came in that week, some with money.`, '📡', 'milestone');
    },
    offAir(ctx) {
      const s = ctx.state.clergyLife;
      if (!s?.broadcast) return ctx.toast('Not on the air', 'warn');
      s.broadcast = null;
      return ctx.log('You ended your broadcasts.', '📡', 'info');
    },
  },
  resolvers: {
    council(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const o = COUNCIL_DECK.find((d) => d.id === data.deck)?.options.find((x) => x.id === optionId);
      if (!o) return;
      apply(ctx, !o.check || check(state, rng) ? o : o.fail);
    },
    visitation(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      if (optionId === 'prepare') { ctx.stat('stress', 3); return apply(ctx, { standing: 2, perf: 6, text: 'Registers inked, terrier and inventory checked, the gutters cleared. The report was warm.' }); }
      return apply(ctx, rng.chance(0.6) ? { perf: 1, text: 'All was well, more or less.' } : { perf: -8, standing: -2, text: 'The registers had gaps, the churchyard wall was down, and it went into the report.' });
    },
    living(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = clergyJob(state);
      if (!job || job.levelId !== 'curate') return;
      const patron = PATRONS.find((p) => p.id === data.patron) ?? PATRONS[0];
      const year = yearNow(state);
      if (optionId === 'wait') return ctx.log('You waited on Providence. Another man was presented.', '🙏', 'info');
      if (optionId === 'buy') {
        if (!ctx.spend(ctx.today(30000), 'The next presentation of a living')) return ctx.log('Your family could not raise the price.', '💰', 'info');
      } else if (!rng.chance(clamp(0.35 + (state.stats.smarts - 50) / 200 + cl(state).standing / 300 + (year >= PARISH_VETO_FROM ? 0.05 : 0), 0.15, 0.85))) {
        return ctx.log(`You called on ${patron.label}; another candidate was preferred.`, '🎩', 'info');
      }
      if (!promote(ctx, 'vicar')) return;
      cl(state).living = { patron: patron.id, since: state.character.age };
      return ctx.log(`Presented by ${patron.label}, you were instituted by the bishop and inducted by the archdeacon: your hand on the key of the church door, then the bell tolled (the old folk say each stroke is a year you'll stay).${year < 2011 ? ' The freehold is yours for life.' : ''}`, '🔑', 'milestone');
    },
    contract(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      const job = clergyJob(state);
      if (!job) return;
      if (optionId === 'renew') return apply(ctx, { standing: 2, text: 'Renewed, with a handshake and a kiddush (or a cup of tea).' });
      if (check(state, rng)) {
        stepForAtLeast(state, job, Math.round(job.salary * 1.08));
        return apply(ctx, { standing: 1, text: 'They agreed: a raise, and a sabbatical in your seventh year.' });
      }
      if (cl(state).standing < 40 && rng.chance(0.5)) {
        leaveJob(ctx, 'The board did not renew your contract');
        return ctx.log('The board voted not to renew you. You preached a gracious farewell sermon.', '📝', 'bad');
      }
      return apply(ctx, { standing: -3, text: 'They said no, and renewed you on the old terms. Some of them haven\'t forgotten you asked.' });
    },
    sermon(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state);
      if (optionId === 'read') return apply(ctx, { perf: 2, text: 'You read it as written. The congregation listened politely.' });
      if (rng.chance(0.3)) return apply(ctx, { standing: 3, perf: -10, text: 'An inspector reported you. You were reprimanded, and transferred to a village mosque.' });
      return apply(ctx, { standing: 5, text: 'A few words of your own, carefully chosen. People stopped you in the courtyard to thank you.' });
    },
    inquiry(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'name') { ctx.stat('stress', 4); return apply(ctx, { standing: 6, perf: -2, text: 'You said it plainly, and met survivors that week. Some parishioners wept; one or two wrote to the bishop about you.' }); }
      if (optionId === 'letter') return apply(ctx, { standing: -1, text: 'You read the official letter. People went home quietly.' });
      return apply(ctx, { standing: -6, text: 'You said nothing. Several families stopped coming.' });
    },
  },
};

/** For the Career tab. */
export function clergyLifeSummary(state) {
  const job = clergyJob(state);
  if (!job) return null;
  const t = traditionOf(state, job);
  const year = yearNow(state);
  const here = cc(state);
  const s = state.clergyLife ?? { standing: 50, seen: {} };
  const c = councilOf(t, here, year);
  const living = t === 'anglican' && here === 'GB' ? livingOf(year) : null;
  return {
    t, job, year,
    standing: s.standing,
    council: c,
    living,
    patron: s.living ? PATRONS.find((p) => p.id === s.living.patron)?.label ?? null : null,
    broadcast: s.broadcast ?? null,
    canBroadcast: broadcastCheck(state),
    contractDue: s.contractDue,
    stateImam: MUSLIM.includes(t) ? stateImams(here, year) : null,
    womenFrom: womenMinistersFrom(t, here),
    womenBishopsFrom: womenBishopsFrom(t, here),
    inquiries: Object.keys(s.seen ?? {}).filter((k) => k.startsWith('inq.')).length,
  };
}

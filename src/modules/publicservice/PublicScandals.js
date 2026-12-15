/**
 * The public service's own scandals, purges and leaks, in their years: what a civil servant was asked
 * to do, and what became of those who did or refused.
 *
 *   America   the loyalty boards (1947–56, Executive Order 9835); the Pentagon Papers (1971); the
 *             Nixon White House's "enemies" requests (1972–73); fraud reported to an inspector general,
 *             at your own risk until the Whistleblower Protection Act (1989).
 *   Britain   Clive Ponting and the Belgrano papers (1984–85): prosecuted under the Official Secrets Act
 *             and acquitted by the jury; the Act was rewritten in 1989 to close that door.
 *   Germany   the Radikalenerlass (1972): a check with the Verfassungsschutz before any public job, and
 *             Berufsverbote for members of the DKP and the far left.
 *   Japan     the Ministry of Finance's entertainment scandal (1998): banks wining and dining the
 *             officials who inspected them.
 * The Lavender Scare is in people/PrivateLives.js.
 *
 * Each happens at most once a life (state.publicService.scandals).
 */
import { yearNow } from '../world/Eras.js';
import { getProfession } from '../career/JobTrees.js';
import { leaveJob } from '../career/CareerEngine.js';
import { sideRng } from '../org/Organizations.js';

const PUBLIC = ['federal', 'state', 'municipal'];
const tpl = (job) => { const p = getProfession(job.professionId); return p?.template ?? p?.id; };

/**
 * { id, cc, from, until, who(job, p), chance, icon, title, text, options: [{ id, label, hint?, out: { text, tone?,
 *   perf?, happiness?, stress?, leave?, warn? } }] }
 */
export const PUBLIC_SCANDALS = [
  {
    id: 'loyaltyBoard', cc: 'US', from: 1947, until: 1957, chance: 0.2, icon: '🗂️', title: 'The Loyalty Board',
    who: (job, p) => p.sector === 'federal',
    text: 'Under Executive Order 9835 every federal employee is investigated for "disloyalty". The loyalty board wants to know about a meeting you went to before the war, and the names of the others who were there.',
    options: [
      { id: 'frank', label: '🗣️ Answer for yourself, name no one', out: { text: 'You answered for yourself and named no one. The board cleared you, slowly; a note stayed in your file.', stress: 10, perf: -3 } },
      { id: 'names', label: '📝 Give them the names', out: { text: 'You gave them the names. You kept your job. Two of the people on your list lost theirs.', happiness: -10, perf: 2 } },
      { id: 'refuse', label: '✋ Refuse to answer', hint: 'Refusal itself was grounds for dismissal', out: { text: 'You refused to answer on principle. The board found "reasonable doubt" of your loyalty.', leave: 'Dismissed by the Loyalty Review Board', tone: 'bad' } },
    ],
  },
  {
    id: 'pentagonPapers', cc: 'US', from: 1971, until: 1972, chance: 0.35, icon: '📄', title: 'The Pentagon Papers',
    who: (job, p) => ['defenseCivilian', 'intelligence', 'ministry', 'foreignService'].includes(tpl(job)) && (job.grade ?? 0) >= 5,
    text: 'A colleague who worked on the secret history of the Vietnam war has been photocopying it at night. He asks whether you will help him get it to the newspapers, or at least say nothing.',
    options: [
      { id: 'help', label: '📰 Help him get it out', hint: 'The Espionage Act', out: { text: 'The Times printed it in June. You were charged alongside him; the case collapsed in 1973 when the government\'s own break-in at his psychiatrist\'s office came out. You never worked for the government again.', leave: 'Resigned after the Pentagon Papers', stress: 20 } },
      { id: 'quiet', label: '🤐 Say nothing', out: { text: 'You said nothing. The Times printed it in June, and you read it like everyone else.', stress: 4 } },
      { id: 'report', label: '🚨 Report him', out: { text: 'You reported him to security. It changed nothing: the papers were already out. Some colleagues stopped speaking to you.', perf: 3, happiness: -6 } },
    ],
  },
  {
    id: 'enemiesList', cc: 'US', from: 1972, until: 1974, chance: 0.3, icon: '📋', title: 'A Request from the White House',
    who: (job, p) => ['fbi', 'regulatory', 'ministry', 'intelligence', 'oig'].includes(tpl(job)) && (job.grade ?? 0) >= 6,
    text: 'A White House aide has sent a list of the President\'s "political enemies" and asks your office to see what it can find on them: audits, files, anything.',
    options: [
      { id: 'refuse', label: '✋ Refuse in writing', out: { text: 'You refused in writing. Your memo turned up in the Watergate hearings two years later, and you were thanked for it in the Senate.', perf: 4, happiness: 6 } },
      { id: 'comply', label: '📂 Do as you are told', out: { text: 'You pulled the files. When the hearings came, so did the subpoena; you resigned before the report was published.', leave: 'Resigned in the Watergate investigations', tone: 'bad', stress: 15 } },
    ],
  },
  {
    id: 'fraudReport', cc: 'US', from: 1979, until: 2100, chance: 0.04, icon: '🚨', title: 'Fraud on a Contract',
    who: (job, p) => p.sector === 'federal' && (job.grade ?? 0) >= 4,
    text: 'You have found that a contractor has been billing the government for work never done, and your supervisor signed off on it.',
    options: [
      { id: 'ig', label: '📮 Report it to the inspector general', out: { text: null } },
      { id: 'quiet', label: '🤐 Keep your head down', out: { text: 'You kept your head down. The contractor got the next one too.', happiness: -3 } },
    ],
  },
  {
    id: 'ponting', cc: 'GB', from: 1984, until: 1985, chance: 0.3, icon: '⚓', title: 'The Belgrano Papers',
    who: (job, p) => ['defenseCivilian', 'ministry'].includes(tpl(job)) && (job.grade ?? 0) >= 5,
    text: 'The papers on your desk show that ministers have misled Parliament about the sinking of the General Belgrano. A Labour MP would very much like to see them.',
    options: [
      { id: 'leak', label: '📨 Send them to the MP', hint: 'The Official Secrets Act, section 2', out: { text: 'You were prosecuted under the Official Secrets Act. The judge all but directed a conviction; the jury acquitted you anyway. You resigned. The Act was rewritten in 1989 so that no jury could do that again.', leave: 'Resigned after the Official Secrets Act trial', stress: 20, happiness: 4 } },
      { id: 'quiet', label: '🤐 File them', out: { text: 'You filed them. Someone else sent them.', stress: 3 } },
    ],
  },
  {
    id: 'radikalenerlass', cc: 'DE', from: 1972, until: 1979, chance: 0.25, icon: '📜', title: 'The Radikalenerlass',
    who: (job, p) => PUBLIC.includes(p.sector) && !p.intl,
    text: 'Since the Radikalenerlass every applicant to the public service is checked with the Verfassungsschutz. A young colleague, a teacher and a DKP member, has been refused his permanent post. The staff council is collecting signatures for a protest.',
    options: [
      { id: 'sign', label: '✍️ Sign the protest', out: { text: 'You signed. Your name went into a file too; nothing came of it, and in 1979 the federal government stopped the routine checks.', stress: 4, happiness: 3 } },
      { id: 'stay', label: '🚫 Stay out of it', out: { text: 'You stayed out of it. He went to work in a bookshop.', happiness: -2 } },
    ],
  },
  {
    id: 'mofScandal', cc: 'JP', from: 1997, until: 1998, chance: 0.3, icon: '🍶', title: 'An Evening with the Bank',
    who: (job) => tpl(job) === 'ministry',
    text: 'The "MOF-tan" of a big bank, the man whose job is to look after the Finance Ministry, has invited your section to an expensive evening in Shinjuku. It is how things are done.',
    options: [
      { id: 'go', label: '🍶 Go, as everyone does', out: { text: 'You went. In 1998 the prosecutors raided the ministry over exactly such evenings; you were among the 112 officials disciplined, and your career stopped there.', perf: -20, stress: 12, warn: true } },
      { id: 'decline', label: '🙇 Make your excuses', out: { text: 'You made your excuses. When the prosecutors raided the ministry in 1998, your name was on no list.', perf: 4 } },
    ],
  },
];

/** What happens when a federal employee reports fraud: retaliation until the 1989 Act, protection after. */
function whistle(ctx) {
  const { state } = ctx;
  const protectedNow = yearNow(state) >= 1989;
  const rng = sideRng(state);
  if (protectedNow ? rng.chance(0.8) : rng.chance(0.45)) {
    ctx.emit('career:adjust', { performance: 6 });
    return ctx.log(`The inspector general's auditors confirmed it; the contractor repaid the money and was barred from federal work.${protectedNow ? ' The Whistleblower Protection Act kept your supervisor away from your performance review.' : ''}`, '🚨', 'good');
  }
  if (!protectedNow) { ctx.log('Your supervisor found out who had complained. A bad review followed, then a transfer to nowhere, then the door.', '🚨', 'bad'); return leaveJob(ctx, 'Pushed out after blowing the whistle'); }
  ctx.emit('career:adjust', { performance: -6 });
  return ctx.log('The inquiry found too little. Your supervisor knew it was you; the Act stopped him firing you, not freezing you out.', '🚨', 'warn');
}

export const PublicScandalsModule = {
  id: 'publicScandals',
  // After the departments' year (30.5).
  order: 30.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    const job = state.career?.job;
    const p = job && getProfession(job.professionId);
    if (!p) return;
    const cc = state.character.countryId ?? 'US';
    const y = yearNow(state);
    state.publicService ??= {};
    const seen = state.publicService.scandals ?? [];
    const s = PUBLIC_SCANDALS.find((x) => x.cc === cc && y >= x.from && y <= x.until && !seen.includes(x.id) && x.who(job, p));
    if (!s || state.prompts.some((x) => x.type === 'publicScandals.event') || !sideRng(state).chance(s.chance)) return;
    state.publicService.scandals = [...seen, s.id];
    ctx.prompt({ type: 'publicScandals.event', icon: s.icon, title: s.title, text: s.text, options: s.options.map(({ id, label, hint }) => ({ id, label, ...(hint ? { hint } : {}) })), data: { id: s.id } });
  },
  resolvers: {
    event(ctx, data, optionId) {
      const s = PUBLIC_SCANDALS.find((x) => x.id === data.id);
      const o = s?.options.find((x) => x.id === optionId);
      if (!o) return undefined;
      if (s.id === 'fraudReport' && o.id === 'ig') return whistle(ctx);
      const out = o.out;
      for (const k of ['happiness', 'stress']) if (out[k]) ctx.stat(k, out[k]);
      if (out.perf) ctx.emit('career:adjust', { performance: out.perf });
      if (out.warn && ctx.state.career.job) ctx.state.career.job.warnings = (ctx.state.career.job.warnings ?? 0) + 1;
      ctx.log(out.text, s.icon, out.tone ?? (out.leave ? 'bad' : 'info'));
      if (out.leave) leaveJob(ctx, out.leave);
      return undefined;
    },
  },
};

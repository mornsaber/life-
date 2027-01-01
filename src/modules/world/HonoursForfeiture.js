/**
 * Honours taken away, and honours made good.
 *
 *   Forfeiture   a prison sentence costs a holder their orders. In Britain the Sovereign "cancels and
 *                annuls" the appointment and erases the name from the order's register, with a notice
 *                in the London Gazette, on the advice of the Honours Forfeiture Committee at the Cabinet
 *                Office (approximation: named so from 1990; before then on the Prime Minister's
 *                advice); a sentence of more than three months was the usual trigger. France strikes a
 *                convict from the Légion d'honneur and the Ordre national du Mérite (radiation); Canada's
 *                and Australia's orders terminate or cancel an appointment on their councils' advice;
 *                Germany's President withdraws the Bundesverdienstkreuz. The US Presidential Medal of
 *                Freedom has never been revoked. A peerage cannot be taken away (a peer in prison keeps
 *                the title), but from the House of Lords Reform Act 2014 a sentence of more than a year
 *                ends membership of the House; a baronetcy cannot be forfeited either.
 *   Made good    an honorary British award becomes substantive when its holder becomes a British
 *                citizen, and then carries the title: an honorary KBE is a KBE, and Sir.
 *
 * Deterministic (no random stream): it acts on what has happened.
 */
import { yearNow } from './Eras.js';
import { britishStanding } from './HonoursRules.js';

/** Honours that survive a sentence: peerages and baronetcies (titles, not appointments), and US honours. */
const keeps = (h) => /^(peer|peerH|baronet)$/.test(h.tier ?? '') || h.country === 'US' || h.source !== 'order';

function forfeit(ctx) {
  const { state } = ctx;
  const inc = state.legal?.incarceration;
  // A political prisoner of a regime is not struck off by the free world's orders; a juvenile placement carries no honours.
  if (!inc || inc.forfeitDone || inc.political || inc.debtors || !['prison', 'jail'].includes(inc.kind) || (inc.total ?? 0) < 1) return;
  inc.forfeitDone = true;
  const y = yearNow(state);
  const c = state.character;
  const lost = state.honors.filter((h) => !keeps(h));
  if (lost.length) {
    state.honors = state.honors.filter((h) => !lost.includes(h));
    for (const h of lost) (state.honoursDeclined ??= []).push({ cc: h.country, tier: h.tier, name: h.name, age: c.age, public: false, forfeited: true });
    const stillKnight = state.honors.some((x) => x.source === 'order' && !x.honorary && /^(Knight|Dame)/.test(x.name) && !/St John/.test(x.name));
    if (/^(Sir|Dame)$/.test(c.style?.prefix ?? '') && !stillKnight && !c.baronetcy) c.style = { ...c.style, prefix: null };
    const british = lost.filter((h) => h.country === 'GB');
    const others = lost.filter((h) => h.country !== 'GB');
    if (british.length) {
      const advice = y >= 1990 ? 'on the advice of the Honours Forfeiture Committee' : 'on the Prime Minister\'s advice';
      ctx.log(`The London Gazette: the Sovereign, ${advice}, has directed that your appointment as ${british[0].name.replace(/ \([A-Z]{2,5}\)$/, '')}${british.length > 1 ? ` (and ${british.length - 1} other${british.length > 2 ? 's' : ''})` : ''} be cancelled and annulled, and your name erased from the register of the order.`, '📜', 'bad');
    }
    if (others.length) {
      const fr = others.find((h) => h.country === 'FR');
      ctx.log(fr ? `You were struck off the rolls of the ${fr.order ?? 'order'} (radiation), as the code of the order requires after a prison sentence.` : `Your ${others[0].name.replace(/ \([A-Z]{2,5}\)$/, '')} was withdrawn after your conviction.`, '📜', 'bad');
    }
    ctx.stat('happiness', -6);
  }
  // The peerage stays; from 2014 a sentence of over a year ends membership of the Lords.
  const pe = c.peerage;
  if (pe && (pe.cc ?? 'GB') === 'GB' && pe.seat && y >= 2014 && (inc.total ?? 0) > 1) {
    pe.seat = false;
    pe.expelled = y;
    ctx.log('Under the House of Lords Reform Act 2014 a sentence of more than a year ends membership of the House: you are still a peer, but no longer a member of the Lords.', '🏛️', 'bad');
  } else if (pe && (pe.cc ?? 'GB') === 'GB' && lost.length) ctx.log('Your peerage is not taken away: no honours committee can unmake a peer.', '👑', 'info');
}

function madeGood(ctx) {
  const { state } = ctx;
  const hon = state.honors.filter((h) => h.honorary && h.country === 'GB' && h.source === 'order');
  if (!hon.length || britishStanding(state) !== 'full') return;
  const c = state.character;
  for (const h of hon) {
    h.honorary = false;
    h.name = h.name.replace(/^Honorary /, '');
    h.citation = `${h.citation ?? ''} Made substantive on becoming a British subject.`.trim();
    if (h.id.endsWith('.hon')) h.id = h.id.replace(/\.hon$/, '');
  }
  const knight = hon.find((h) => /^(Knight|Dame) /.test(h.name));
  if (knight && !c.peerage && !state.royal) c.style = { ...(c.style ?? {}), prefix: c.gender === 'female' ? 'Dame' : 'Sir' };
  ctx.log(`Now that you are a British citizen, your honorary ${hon[0].name.replace(/ \([A-Z]{2,5}\)$/, '')} was made substantive${knight && !c.peerage && !state.royal ? `: you may now be styled ${c.gender === 'female' ? 'Dame' : 'Sir'} ${c.firstName}` : ''}.`, '🎗️', 'honor');
}

export const HonoursForfeitureModule = {
  id: 'honoursForfeiture',
  order: 97,
  onYearEnd(ctx) {
    if (!ctx.state.character.alive || !ctx.state.honors?.length) return;
    forfeit(ctx);
    madeGood(ctx);
  },
};

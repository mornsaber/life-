/**
 * How ordinary people borrowed (life/Borrowing.js): the pawnshop, moneylenders and loan sharks,
 * small-loan companies and Morris Plan banks, credit unions, the Provident cheque, hire purchase,
 * payday loans, buy now pay later, microfinance and savings circles, by country and era.
 *
 *   node tests/borrowing.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { lendersHere, pawnHere, creditUnionHere, circleHere, aprText } from '../src/modules/life/Borrowing.js';
import { borrowingCard } from '../src/ui/views/BorrowingCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const grown = (cc, year, age = 30, seed = 1, gender = 'male') => {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  return { engine, state };
};
const kinds = (cc, y, opts) => { const { state } = grown(cc, y, 30, 1, opts?.gender); return lendersHere(state).map((o) => o.id); };
const age = (engine, state, n = 1) => { for (let i = 0; i < n; i++) { state.prompts = []; engine.ageUp(); } state.prompts = []; };

const tests = {
  'the ways to borrow, by place and year'() {
    const gb1900 = kinds('GB', 1900);
    assert.ok(gb1900.includes('pawn') && gb1900.includes('doorstep') && gb1900.includes('hp') && gb1900.includes('lender'), `GB 1900: ${gb1900}`);
    assert.ok(!gb1900.includes('payday') && !gb1900.includes('cu') && !gb1900.includes('bnpl'), 'no payday, credit union or pay-later in 1900');
    assert.ok(kinds('GB', 2012).includes('payday') && !kinds('GB', 2022).includes('doorstep'), 'Wonga years; the Provident gone by 2021');
    assert.ok(kinds('US', 1912).includes('morris') && !kinds('US', 1912).includes('small'), 'Morris Plan from 1910, small-loan law after 1916');
    assert.ok(kinds('US', 1925).includes('small') && kinds('US', 1925).includes('cu'));
    assert.ok(kinds('US', 2000).includes('payday') && !kinds('US', 1985).includes('payday'), 'payday from the 1990s');
    assert.ok(kinds('US', 2023).includes('bnpl') && kinds('SE', 2008).includes('bnpl') && !kinds('US', 2008).includes('bnpl'), 'Klarna first in Sweden');
    assert.ok(kinds('BD', 1990).includes('micro') && !kinds('BD', 1975).includes('micro'), 'Grameen from 1983');
    assert.ok(!kinds('RU', 1960).includes('lender') && kinds('RU', 1960).includes('pawn'), 'the state lombard, no moneylender');
    assert.ok(!kinds('CN', 1970).includes('pawn') && kinds('CN', 1995).includes('pawn'), 'PRC pawnshops closed 1956–87');
    setCurrentCountry('US');
  },
  'real names and rates'() {
    assert.match(pawnHere(grown('GB', 1900).state).name, /uncle/);
    assert.match(pawnHere(grown('FR', 1890).state).name, /Mont-de-Piété/);
    assert.match(pawnHere(grown('FR', 1950).state).name, /Crédit Municipal/);
    assert.equal(creditUnionHere(grown('DE', 1860).state), null, 'Raiffeisen from 1864');
    assert.match(creditUnionHere(grown('DE', 1870).state).name, /Raiffeisen/);
    assert.match(creditUnionHere(grown('CA', 1910).state).name, /Desjardins/);
    assert.equal(creditUnionHere(grown('GB', 1950).state), null, 'Britain\'s first credit union came in 1964');
    assert.match(circleHere(grown('GH', 1950).state).name, /susu/);
    assert.match(circleHere(grown('IN', 1990).state).name, /Chit Funds Act/);
    assert.match(circleHere(grown('JP', 1920).state).name, /tanomoshi/);
    assert.match(circleHere(grown('CM', 1990).state).name, /njangi/);
    const pd = lendersHere(grown('US', 2005).state).find((o) => o.id === 'payday');
    assert.ok(pd.apr > 3.5 && pd.apr < 4.2, 'about 390% APR');
    assert.match(aprText(grown('US', 2005).state, pd.apr), /APR/);
    assert.match(aprText(grown('US', 1950).state, 0.42), /nobody quoted/, 'no APR before Truth in Lending');
    const jp = lendersHere(grown('JP', 1975).state).find((o) => o.id === 'lender');
    assert.ok(Math.abs(jp.apr - 1.095) < 1e-9 && /sarakin/.test(jp.name), 'the sarakin at 109.5%');
    setCurrentCountry('US');
  },
  'a payday loan rolls over into collections'() {
    const { engine, state } = grown('US', 2005);
    const real = state.career.job;
    state.career.job = { title: 'Clerk', salary: 30000, employer: {} }; // proof of income, just for the application
    engine.dispatch('borrowing.take', 'payday');
    state.career.job = real;
    const loan = state.borrowing.loans.find((l) => l.kind === 'payday');
    assert.ok(loan && state.finances.cash > 0, 'cash in hand');
    state.finances.cash = 0; age(engine, state);
    const still = state.borrowing.loans.find((l) => l.kind === 'payday');
    assert.ok(still?.missed === 1 && still.owed > loan.principal, 'rolled over');
    state.finances.cash = 0; age(engine, state);
    assert.ok(!state.borrowing.loans.some((l) => l.kind === 'payday') && state.finances.cash < 0, 'sold to collectors');
    setCurrentCountry('US');
  },
  'a pawn ticket is never a debt; the loan shark sends his collectors'() {
    const { engine, state } = grown('GB', 1900);
    engine.dispatch('borrowing.take', 'pawn');
    assert.equal(state.borrowing.loans[0].kind, 'pawn');
    state.finances.cash = 0; age(engine, state);
    assert.equal(state.borrowing.loans.length, 0, 'forfeited');
    assert.ok(!JSON.stringify(state).includes('(in collections)'), 'and nothing owed');
    const us = grown('US', 1950, 30, 2);
    us.engine.dispatch('borrowing.take', 'lender');
    assert.equal(us.state.borrowing.loans[0].kind, 'shark');
    us.state.finances.cash = 0; us.state.prompts = []; us.engine.ageUp();
    assert.ok(us.state.prompts.some((p) => p.type === 'crime.confrontation'), 'the collector at the door');
    setCurrentCountry('US');
  },
  'savings circle, credit union and the card'() {
    const { engine, state } = grown('GH', 1960);
    engine.dispatch('borrowing.circle');
    const c = state.borrowing.circle;
    assert.ok(c && c.members >= 5);
    let got = false;
    for (let i = 0; i < c.members + 1 && state.borrowing.circle; i++) { state.finances.cash = 1e6; age(engine, state); got ||= state.borrowing.circle?.got ?? false; }
    assert.ok(got || !state.borrowing.circle, 'took the pot or the circle ended');
    const us = grown('US', 1950);
    us.state.finances.cash = 5000;
    us.engine.dispatch('borrowing.join');
    assert.ok(us.state.borrowing.cu != null);
    assert.equal(lendersHere(us.state).find((o) => o.id === 'cu').ok, false, 'a year of saving first');
    age(us.engine, us.state);
    assert.ok(lendersHere(us.state).find((o) => o.id === 'cu').ok);
    assert.match(borrowingCard(us.state), /Borrowing/);
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✓ ${name}`); } catch (e) { failed++; console.log(`✗ ${name}\n  ${e.stack?.split('\n').slice(0, 3).join('\n  ')}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);

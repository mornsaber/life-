// Money written in today's dollars and paid or charged as is: a $6,000 drought in 1880 India. Any
// ctx.earn / ctx.spend whose amount is a bare number (or a sum of bare numbers) of 100 or more, with
// no era pricing (ctx.today, wageScale, priceLevel, eraScale, eraSum, a salary or a value) in it.
//
//   node tools/money-literals.mjs [--strict]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });
const PRICED = /today|wageScale|priceLevel|eraScale|eraSum|scale|salary|value|price|cost|rent|wage|pay|income|gross|cash|amount|balance|fee|\bsum\(|\blocal\(|\bn\(|\bera\(|\bscaled\(|\bpriced\(|\bP\(|fixed sum/i;
const flags = [];
for (const file of walk(root)) {
  const src = readFileSync(file, 'utf8');
  const re = /ctx\.(earn|spend)\(/g;
  let m;
  while ((m = re.exec(src))) {
    let k = m.index + m[0].length; let depth = 0; const start = k;
    while (k < src.length) { const c = src[k]; if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) { if (!depth) break; depth--; } else if (c === ',' && !depth) break; k++; }
    const arg = src.slice(start, k).trim();
    const big = (arg.match(/\d[\d_]*/g) ?? []).some((n) => Number(n.replace(/_/g, '')) >= 100);
    if (big && !PRICED.test(arg)) flags.push(`${file.slice(root.length + 1)}:${src.slice(0, m.index).split('\n').length}  ${m[1]}(${arg})`);
  }
}
for (const f of flags) console.log(`  ${f}`);
console.log(`${flags.length} flags.`);
if (process.argv.includes('--strict') && flags.length) process.exit(1);

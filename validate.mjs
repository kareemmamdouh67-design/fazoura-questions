// node validate.mjs [path/to/bank.js ...]  يتأكد من شكل الأسئلة وعدم التكرار ووجود مصدرين لكل سؤال.
import {readFileSync, existsSync} from 'node:fs';
const IDS = ['egypt','hist','geo','sci','sport','art','tech','lang','animal','food'];
const d = JSON.parse(readFileSync('questions.json', 'utf8'));
const src = existsSync('sources.json') ? JSON.parse(readFileSync('sources.json', 'utf8')) : {};
const removed = new Set(d._remove || []), err = [], seen = new Set();
const old = process.argv.slice(2).map(f => readFileSync(f, 'utf8')).join('\n');
for (const k of Object.keys(d)) if (k !== '_remove' && !IDS.includes(k)) err.push(`قسم غير معروف: ${k}`);
let n = 0;
for (const k of IDS) for (const q of d[k] || []) {
  n++;
  if (!Array.isArray(q) || q.length < 5 || q.length > 6 || q.some(x => typeof x !== 'string' || !x.trim())) { err.push(`${k}: شكل غلط ${JSON.stringify(q)}`); continue; }
  if (new Set(q.slice(1, 5)).size !== 4) err.push(`اختيارات مكررة: ${q[0]}`);
  if (seen.has(q[0]) || (old.includes(`['${q[0]}'`) && !removed.has(q[0]))) err.push(`سؤال مكرر: ${q[0]}`);
  seen.add(q[0]);
  const s = src[q[0]] || [];
  if (s.length < 2 || new Set(s.map(u => { try { return new URL(u).hostname; } catch { return ''; } })).size < 2) err.push(`محتاج مصدرين مختلفين: ${q[0]}`);
}
if (err.length) { console.error(err.join('\n')); process.exit(1); }
console.log(`OK: ${n} أسئلة`);

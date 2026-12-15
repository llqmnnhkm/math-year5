// Shared helpers for every topic: seeded random numbers, number formatting,
// fractions, column working and number words in Bahasa Melayu and English.

/** A seeded random generator, so the same seed always gives the same question (in either language). */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: arr => arr[Math.floor(next() * arr.length)],
    chance: p => next() < p,
    shuffle: arr => {
      const b = [...arr];
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      return b;
    },
  };
  return r;
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/** 1234567 -> "1 234 567" (the KSSR way of grouping digits). Decimals keep a point: 1234.5 -> "1 234.5". */
export function fmt(n, dp = null) {
  const neg = n < 0;
  let s = dp == null ? String(+Number(Math.abs(n)).toFixed(6)) : Math.abs(n).toFixed(dp);
  let [i, d] = s.split('.');
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + (d ? `${i}.${d}` : i);
}
/** Exact decimal arithmetic for up to 3 decimal places, avoiding 0.1 + 0.2 problems. */
export const dec = x => +Number(x).toFixed(6);
/** Ringgit from sen: 123450 -> "RM1 234.50". */
export const rm = sen => `RM${fmt(sen / 100, 2)}`;

export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** A stacked fraction. */
export const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
/** A fraction in simplest form, shown as a whole number, proper fraction or mixed number. */
export function frac(n, d) {
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return `${n}`;
  const w = Math.floor(n / d), r = n % d;
  return w ? `<span class="mx">${w}${fr(r, d)}</span>` : fr(n, d);
}
export const mixed = (w, n, d) => `<span class="mx">${w}${fr(n, d)}</span>`;

/** Column working for + and − (and the multi-line × layout), right aligned, for students to copy. */
export function column(lines, op, result, notes = []) {
  const w = Math.max(...lines.map(x => x.length), result.length) + 2;
  const pad = s => s.padStart(w);
  const body = lines.map((l, i) => (i === lines.length - 1 ? `${op}${pad(l).slice(1)}` : pad(l)));
  const rule = '─'.repeat(w);
  return `<pre class="col">${[...notes.map(pad), ...body, rule, pad(result), rule.replace(/─/g, '═')].join('\n')}</pre>`;
}

/** Long multiplication by a 2 digit number, as students write it. */
export function longMul(a, b, T) {
  const ones = b % 10, tens = b - ones;
  const p1 = a * ones, p2 = a * tens;
  const lines = [fmt(a), fmt(b)];
  const w = Math.max(...[...lines, fmt(p1), fmt(p2), fmt(a * b)].map(x => x.length)) + 2;
  const pad = s => s.padStart(w);
  const rule = '─'.repeat(w);
  const rows = [pad(fmt(a)), `×${pad(fmt(b)).slice(1)}`, rule];
  if (tens && ones) rows.push(`${pad(fmt(p1))}   ← ${fmt(a)} × ${ones}`, `${pad(fmt(p2))}   ← ${fmt(a)} × ${tens}`, rule);
  rows.push(pad(fmt(a * b)), rule.replace(/─/g, '═'));
  return `<pre class="col">${rows.join('\n')}</pre>`;
}

/* ---------- Number words ---------- */
const MS1 = ['kosong', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan'];
function ms999(n) {
  const out = [];
  const h = Math.floor(n / 100), r = n % 100;
  if (h) out.push(h === 1 ? 'seratus' : `${MS1[h]} ratus`);
  if (r) {
    if (r < 10) out.push(MS1[r]);
    else if (r === 10) out.push('sepuluh');
    else if (r === 11) out.push('sebelas');
    else if (r < 20) out.push(`${MS1[r - 10]} belas`);
    else { const t = Math.floor(r / 10), o = r % 10; out.push(`${MS1[t]} puluh${o ? ` ${MS1[o]}` : ''}`); }
  }
  return out.join(' ');
}
const EN1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function en999(n, and) {
  const h = Math.floor(n / 100), r = n % 100;
  let s = h ? `${EN1[h]} hundred` : '';
  if (r) {
    const rr = r < 20 ? EN1[r] : `${EN10[Math.floor(r / 10)]}${r % 10 ? `-${EN1[r % 10]}` : ''}`;
    s = s ? `${s} and ${rr}` : and ? `and ${rr}` : rr;
  }
  return s;
}
/** Whole numbers up to 1 000 000 in words. lang: 'ms' or 'en'. */
export function words(n, lang) {
  if (lang === 'ms') {
    if (n === 0) return 'kosong';
    if (n === 1000000) return 'satu juta';
    const th = Math.floor(n / 1000), r = n % 1000;
    const parts = [];
    if (th) parts.push(th === 1 ? 'seribu' : `${ms999(th)} ribu`);
    if (r) parts.push(ms999(r));
    return parts.join(' ');
  }
  if (n === 0) return 'zero';
  if (n === 1000000) return 'one million';
  const th = Math.floor(n / 1000), r = n % 1000;
  const parts = [];
  if (th) parts.push(`${en999(th)} thousand`);
  if (r) parts.push(en999(r, th && r < 100));
  return parts.join(' ');
}

/* ---------- Place value names ---------- */
export const PLACES = [
  { ms: 'sa', en: 'ones', v: 1 },
  { ms: 'puluh', en: 'tens', v: 10 },
  { ms: 'ratus', en: 'hundreds', v: 100 },
  { ms: 'ribu', en: 'thousands', v: 1000 },
  { ms: 'puluh ribu', en: 'ten thousands', v: 10000 },
  { ms: 'ratus ribu', en: 'hundred thousands', v: 100000 },
  { ms: 'juta', en: 'millions', v: 1000000 },
];
/** "nearest hundred" words for rounding. */
export const NEAREST = {
  10: { ms: 'puluh yang terdekat', en: 'nearest ten' },
  100: { ms: 'ratus yang terdekat', en: 'nearest hundred' },
  1000: { ms: 'ribu yang terdekat', en: 'nearest thousand' },
  10000: { ms: 'puluh ribu yang terdekat', en: 'nearest ten thousand' },
  100000: { ms: 'ratus ribu yang terdekat', en: 'nearest hundred thousand' },
};

export const isPrime = n => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every(k => n % k);

/** Pick a name that reads naturally in a Malaysian classroom. */
export const NAMES = ['Aiman', 'Siti', 'Mei Ling', 'Kumar', 'Farah', 'Hafiz', 'Priya', 'Wei Jie', 'Aina', 'Daniel', 'Nurul', 'Arif'];

/** Long division laid out the way pupils write it (kaedah bahagi panjang). */
export function longDiv(a, d) {
  const s = String(a), q = Math.floor(a / d);
  const off = String(d).length + 3; // room for "25 │ "
  const end = i => off + i + 1; // the column just after digit i of the dividend
  const at = (str, i) => ' '.repeat(Math.max(0, end(i) - str.length)) + str;
  const rule = (len, i) => ' '.repeat(Math.max(0, end(i) - len)) + '─'.repeat(len);
  const lines = [at(String(q), s.length - 1), `${' '.repeat(off - 2)}┌${'─'.repeat(s.length + 1)}`, `${d} │ ${s}`];
  let cur = 0, first = true;
  for (let i = 0; i < s.length; i++) {
    cur = cur * 10 + Number(s[i]);
    if (first && cur < d && i < s.length - 1) continue;
    if (!first) lines.push(at(String(cur), i));
    const p = Math.floor(cur / d) * d;
    lines.push(at(String(p), i), rule(Math.max(String(cur).length, String(p).length), i));
    cur -= p;
    first = false;
  }
  lines.push(at(String(cur), s.length - 1));
  return `<pre class="col">${lines.join('\n')}</pre>`;
}

import { THINGS, THING_IDS, coin, note, clock, SHAPES2, shape, sky, DAYTIMES } from './art.js';
import { blocks, bond, OBJECTS, UNITS, measured, ruler, ribbons, COMPOSITES, composite, queue, calendar, pictograph } from './art1.js';
import { numOpt, wordOpt, DAYS, MONTHS, COINS, moneyPic, moneyName } from './topics.js';
import { words } from '../core.js';

// Tahun 1 for 6 year olds, following Kurikulum Persekolahan 2027 (KP2027), Dokumen Kurikulum Matematik Tahun 1:
// 1 Nombor bulat hingga 100, 2 Operasi asas (dalam lingkungan 30), 3 Wang, 4 Ruang (2D), 5 Masa,
// 6 Ukuran panjang, 7 Pengurusan data (piktograf).
// Same question shape as Prasekolah: { q, say, visual, choices: [{ html, value }], answer, steps }.

const b = s => `<b>${s}</b>`;
const plain = s => s.replace(/<[^>]+>/g, '');
/** Number answers: the answer, likely slips, then near neighbours. At most 4, in order. */
function opts(r, ans, lo, hi, slips = [], steps = [1, 2, 10]) {
  const set = new Set([ans]);
  for (const v of slips) if (set.size < 4 && v >= lo && v <= hi && Number.isInteger(v)) set.add(v);
  let guard = 0;
  while (set.size < 4 && guard++ < 200) {
    const v = ans + r.pick(steps) * r.pick([-1, 1]);
    if (v >= lo && v <= hi) set.add(v);
  }
  return [...set].sort((x, y) => x - y).map(numOpt);
}
const range = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const thingChoice = (id, T) => ({ html: `<svg class="thing" viewBox="0 0 64 64" aria-hidden="true">${THINGS[id].svg}</svg><span>${T(THINGS[id].ms, THINGS[id].en)}</span>`, value: id });
const tag = s => `<span class="num">${s}</span>`;

/* ===== 1.0 Nombor bulat hingga 100 ===== */
function naming(r, T, L) {
  const kind = r.pick(['blocks', 'blocks', 'tensOnes', 'toWord', 'fromWord']);
  if (kind === 'blocks' || kind === 'tensOnes') {
    const n = r.int(11, 99), t = Math.floor(n / 10), o = n % 10;
    const tw = T(`${t} puluh`, `${t} ${t === 1 ? 'ten' : 'tens'}`), ow = T(`${o} sa`, `${o} ${o === 1 ? 'one' : 'ones'}`);
    const q = kind === 'blocks' ? T('Berapakah nombor ini?', 'What number is this?') : T(`${b(tw)} dan ${b(ow)} ialah nombor apa?`, `${b(tw)} and ${b(ow)} make which number?`);
    return {
      q, say: plain(q),
      visual: kind === 'blocks' ? `<div class="pre-col"><div class="pre-row duo">${blocks(n)}</div><p class="legend">${T('Batang biru = 10 (puluh). Kiub kuning = 1 (sa).', 'Blue rod = 10 (ten). Yellow cube = 1 (one).')}</p></div>` : '',
      choices: opts(r, n, 1, 100, [o ? o * 10 + t : -1, t + o, n + 10, n - 10]), answer: n,
      steps: [`${tw} ${T('dan', 'and')} ${ow}`, `${t * 10} + ${o} = ${n}`],
    };
  }
  const n = r.int(1, 20);
  const near = [n + 1, n - 1, n + 10, n - 10, 21 - n, n + 2].filter(v => v >= 1 && v <= 20 && v !== n);
  const pick = [n, ...r.shuffle([...new Set(near)]).slice(0, 2)].sort((x, y) => x - y);
  if (kind === 'toWord') {
    return {
      q: T(`Pilih perkataan bagi nombor ${b(n)}.`, `Pick the word for the number ${b(n)}.`),
      say: T(`Pilih perkataan bagi nombor ${n}.`, `Pick the word for the number ${n}.`),
      choices: pick.map(v => wordOpt(words(v, L), v)), answer: n,
      steps: [`${n} = ${words(n, L)}`],
    };
  }
  return {
    q: T(`Pilih nombor bagi ${b(words(n, L))}.`, `Pick the number for ${b(words(n, L))}.`),
    say: T(`Pilih nombor bagi ${words(n, L)}.`, `Pick the number for ${words(n, L)}.`),
    choices: pick.map(numOpt), answer: n,
    steps: [`${words(n, L)} = ${n}`],
  };
}

function comparing(r, T) {
  const k = r.chance(0.6) ? 3 : 2, base = r.int(1, 9) * 10;
  let vals, guard = 0;
  do vals = range(1, k).map(() => (r.chance(0.5) ? base + r.int(0, 9) : r.int(1, 100))); while (new Set(vals).size !== k && guard++ < 50);
  if (new Set(vals).size !== k) vals = k === 3 ? [base + 1, base + 4, base + 8] : [base + 2, base + 7];
  const big = r.chance(0.5), ans = big ? Math.max(...vals) : Math.min(...vals);
  const word = k === 3 ? (big ? T('paling besar', 'the biggest') : T('paling kecil', 'the smallest')) : (big ? T('lebih besar', 'bigger') : T('lebih kecil', 'smaller'));
  const sorted = [...vals].sort((x, y) => x - y);
  return {
    q: T(`Nombor manakah ${b(word)}?`, `Which number is ${b(word)}?`),
    say: T(`Nombor manakah ${word}?`, `Which number is ${word}?`),
    choices: vals.map(numOpt), answer: ans,
    steps: [T('Bandingkan puluh dahulu. Jika puluh sama, bandingkan sa.', 'Compare the tens first. If the tens are the same, compare the ones.'), T(`Dari kecil ke besar: ${sorted.join(', ')}.`, `From small to big: ${sorted.join(', ')}.`)],
  };
}

function ordering(r, T) {
  if (r.chance(0.55)) {
    const up = r.chance(0.5), start = up ? r.int(1, 96) : r.int(5, 100);
    const seq = range(0, 4).map(i => start + (up ? i : -i)), hole = r.int(1, 4), ans = seq[hole];
    return {
      q: T('Nombor apakah yang hilang?', 'Which number is missing?'), say: T('Nombor apakah yang hilang?', 'Which number is missing?'),
      visual: `<div class="numline tens">${seq.map((v, i) => `<span>${i === hole ? '?' : v}</span>`).join('')}</div>`,
      choices: opts(r, ans, 1, 100, [], [1, 2, 10]), answer: ans,
      steps: [up ? T('Nombor ini disusun menaik, tambah 1 setiap kali.', 'These go up by 1 each time.') : T('Nombor ini disusun menurun, kurang 1 setiap kali.', 'These go down by 1 each time.'), seq.join(', ')],
    };
  }
  let vals, guard = 0;
  do vals = [r.int(1, 99), r.int(1, 99), r.int(1, 99)]; while (new Set(vals).size !== 3 && guard++ < 50);
  if (new Set(vals).size !== 3) vals = [12, 45, 30];
  const asc = r.chance(0.5), s = [...vals].sort((x, y) => x - y), right = asc ? s : [...s].reverse();
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => s[i]));
  const wrong = r.shuffle(perms.filter(p => p.join() !== right.join())).slice(0, 2);
  const choices = r.shuffle([right, ...wrong]).map(p => wordOpt(`<span class="num sm">${p.join(', ')}</span>`, p.join(',')));
  const w = asc ? T('menaik (kecil ke besar)', 'going up (small to big)') : T('menurun (besar ke kecil)', 'going down (big to small)');
  return {
    q: T(`Susunan manakah ${b(w)}?`, `Which order is ${b(w)}?`), say: T(`Susunan manakah ${w}?`, `Which order is ${w}?`),
    choices, answer: right.join(','),
    steps: [T(`Cari nombor ${asc ? 'paling kecil' : 'paling besar'} dahulu: ${right[0]}.`, `Find the ${asc ? 'smallest' : 'biggest'} number first: ${right[0]}.`), right.join(', ')],
  };
}

const ORD = { ms: ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima', 'keenam', 'ketujuh', 'kelapan', 'kesembilan', 'kesepuluh'], en: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'] };
function places(r, T, L) {
  const len = r.int(5, 10);
  const ids = [...r.shuffle(THING_IDS), r.pick(THING_IDS), r.pick(THING_IDS)].slice(0, len);
  const start = T('Mula', 'Start');
  if (r.chance(0.5)) {
    const pos = r.int(0, len - 1), ans = ids[pos];
    const others = r.shuffle([...new Set(ids.filter(x => x !== ans))]).slice(0, 2);
    return {
      q: T(`Benda manakah yang ${b(ORD.ms[pos])}?`, `Which thing is ${b(ORD.en[pos])}?`), say: T(`Benda manakah yang ${ORD.ms[pos]}?`, `Which thing is ${ORD.en[pos]}?`),
      visual: queue(ids, start), choices: r.shuffle([ans, ...others]).map(id => thingChoice(id, T)), answer: ans,
      steps: [T('Mula mengira dari anak panah.', 'Start counting from the arrow.'), ORD[L].slice(0, pos + 1).join(', ')],
    };
  }
  const once = range(0, len - 1).filter(i => ids.filter(x => x === ids[i]).length === 1);
  const pos = r.pick(once), id = ids[pos];
  const near = [pos - 1, pos + 1, pos + 2, pos - 2].filter(i => i >= 0 && i < len);
  const pick = [pos, ...r.shuffle(near).slice(0, 2)].sort((x, y) => x - y);
  return {
    q: T(`${b(THINGS[id].ms[0].toUpperCase() + THINGS[id].ms.slice(1))} berada di kedudukan yang ke berapa?`, `In which place is the ${b(THINGS[id].en)}?`),
    say: T(`${THINGS[id].ms} berada di kedudukan yang ke berapa?`, `In which place is the ${THINGS[id].en}?`),
    visual: queue(ids, start), choices: pick.map(i => wordOpt(T(ORD.ms[i], ORD.en[i]), i)), answer: pos,
    steps: [T('Mula mengira dari anak panah.', 'Start counting from the arrow.'), ORD[L].slice(0, pos + 1).join(', ')],
  };
}

function bonds(r, T) {
  const a = r.int(1, 9), c = r.int(1, 9), total = a + c, hide = r.pick(['total', 'total', 'a', 'b']);
  const ans = hide === 'total' ? total : hide === 'a' ? a : c, other = hide === 'a' ? c : a;
  return {
    q: T('Lengkapkan ikatan nombor ini.', 'Complete this number bond.'),
    say: hide === 'total' ? T(`${a} dan ${c} ialah berapa?`, `${a} and ${c} make how many?`) : T(`Berapa dan ${other} ialah ${total}?`, `What and ${other} make ${total}?`),
    visual: bond(total, a, c, hide), choices: opts(r, ans, 0, 18, [], [1, 2]), answer: ans,
    steps: hide === 'total' ? [T(`Mula dengan ${Math.max(a, c)}, kira terus ${Math.min(a, c)} lagi.`, `Start at ${Math.max(a, c)} and count on ${Math.min(a, c)} more.`), T(`${a} dan ${c} ialah ${total}.`, `${a} and ${c} make ${total}.`)]
      : [T(`Kira dari ${other} hingga ${total}.`, `Count on from ${other} to ${total}.`), T(`${ans} dan ${other} ialah ${total}.`, `${ans} and ${other} make ${total}.`)],
  };
}

/* ===== 2.0 Operasi asas, dalam lingkungan 30 ===== */
function columns(a, c, op, ans, T) {
  const d = n => [n >= 10 ? Math.floor(n / 10) : '', n % 10];
  return `<table class="pv"><thead><tr><th></th><th>${T('Puluh', 'Tens')}</th><th>${T('Sa', 'Ones')}</th></tr></thead><tbody>
    <tr><td></td><td>${d(a)[0]}</td><td>${d(a)[1]}</td></tr>
    <tr><td class="op">${op}</td><td>${d(c)[0]}</td><td>${d(c)[1]}</td></tr>
    <tr class="res"><td></td><td>${ans >= 10 ? '<span class="qmark">?</span>' : ''}</td><td><span class="qmark">?</span></td></tr></tbody></table>`;
}
const NAMES = ['Ali', 'Mei Ling', 'Siti', 'Ravi', 'Aina', 'Kumar'];
function adding30(r, T) {
  let a, c;
  if (r.chance(0.45)) { // with regrouping (bawa 1 ke puluh)
    const ao = r.int(2, 9), co = r.int(10 - ao, 9), at = r.int(0, 1), ct = r.int(0, 1 - at);
    a = at * 10 + ao; c = ct * 10 + co;
  } else {
    const at = r.int(1, 2), ct = r.int(0, 2 - at), ao = r.int(0, 8), co = r.int(ct ? 0 : 1, 9 - ao);
    a = at * 10 + ao; c = ct * 10 + co;
  }
  if (c > a) [a, c] = [c, a];
  const ans = a + c, ao = a % 10, co = c % 10, at = Math.floor(a / 10), ct = Math.floor(c / 10), carry = ao + co >= 10;
  const kind = r.pick(['column', 'column', 'story', 'blocks']), id = r.pick(THING_IDS), who = r.pick(NAMES);
  const story = T(`${who} ada ${b(a)} ${THINGS[id].ms}. Dia dapat ${b(c)} lagi. Berapakah ${THINGS[id].ms} ${who} sekarang?`, `${who} has ${b(a)} ${THINGS[id].ens}. ${who} gets ${b(c)} more. How many ${THINGS[id].ens} now?`);
  const q = kind === 'story' ? story : kind === 'blocks' ? T('Berapakah jumlahnya?', 'How many altogether?') : T('Tambah.', 'Add.');
  const steps = [T(`Tambah sa: ${ao} + ${co} = ${ao + co}.`, `Add the ones: ${ao} + ${co} = ${ao + co}.`)];
  if (carry) steps.push(T(`${ao + co} sa = 1 puluh dan ${ao + co - 10} sa. Tulis ${ao + co - 10}, bawa 1 ke puluh.`, `${ao + co} ones = 1 ten and ${ao + co - 10} ones. Write ${ao + co - 10}, carry 1 to the tens.`));
  steps.push(carry ? T(`Tambah puluh: 1 + ${at} + ${ct} = ${1 + at + ct}.`, `Add the tens: 1 + ${at} + ${ct} = ${1 + at + ct}.`) : T(`Tambah puluh: ${at} + ${ct} = ${at + ct}.`, `Add the tens: ${at} + ${ct} = ${at + ct}.`));
  steps.push(`${a} + ${c} = ${ans}`);
  return {
    q, say: kind === 'column' ? T(`${a} tambah ${c} sama dengan berapa?`, `What is ${a} plus ${c}?`) : plain(q),
    visual: kind === 'blocks' ? `<div class="pre-row duo">${blocks(a, 13)}<span class="times">+</span>${blocks(c, 13)}</div>` : kind === 'story' ? `<span class="sum">${a} + ${c} = <span class="qmark">?</span></span>` : columns(a, c, '+', ans, T),
    choices: opts(r, ans, 1, 30, carry ? [ans - 10] : [], [1, 2]), answer: ans, steps,
  };
}
function subtracting30(r, T) {
  let a, c;
  if (r.chance(0.45)) { // with regrouping (pinjam 1 puluh)
    const at = r.int(1, 2), ao = r.int(0, 8), co = r.int(ao + 1, 9), ct = r.int(0, at - 1);
    a = at * 10 + ao; c = ct * 10 + co;
  } else {
    const at = r.int(1, 2), ao = r.int(1, 9), co = r.int(0, ao), ct = r.int(0, at);
    a = at * 10 + ao; c = ct * 10 + co;
    if (c === 0) c = 1;
    if (c >= a) c = a - 1;
  }
  const ans = a - c, ao = a % 10, co = c % 10, at = Math.floor(a / 10), ct = Math.floor(c / 10), borrow = ao < co;
  const kind = r.pick(['column', 'column', 'story', 'blocks']), id = r.pick(THING_IDS), who = r.pick(NAMES);
  const story = T(`${who} ada ${b(a)} ${THINGS[id].ms}. ${b(c)} diberi kepada kawan. Berapakah ${THINGS[id].ms} yang tinggal?`, `${who} has ${b(a)} ${THINGS[id].ens}. ${who} gives ${b(c)} to a friend. How many are left?`);
  const q = kind === 'story' ? story : kind === 'blocks' ? T(`Ambil ${b(c)}. Berapakah yang tinggal?`, `Take away ${b(c)}. How many are left?`) : T('Tolak.', 'Subtract.');
  const steps = borrow
    ? [T(`${ao} tidak cukup untuk ditolak ${co}. Pinjam 1 puluh: ${ao + 10} − ${co} = ${ao + 10 - co}.`, `${ao} is too small to take away ${co}. Borrow 1 ten: ${ao + 10} − ${co} = ${ao + 10 - co}.`), T(`Tolak puluh: ${at} − 1 − ${ct} = ${at - 1 - ct}.`, `Subtract the tens: ${at} − 1 − ${ct} = ${at - 1 - ct}.`)]
    : [T(`Tolak sa: ${ao} − ${co} = ${ao - co}.`, `Subtract the ones: ${ao} − ${co} = ${ao - co}.`), T(`Tolak puluh: ${at} − ${ct} = ${at - ct}.`, `Subtract the tens: ${at} − ${ct} = ${at - ct}.`)];
  steps.push(`${a} − ${c} = ${ans}`);
  return {
    q, say: kind === 'column' ? T(`${a} tolak ${c} sama dengan berapa?`, `What is ${a} take away ${c}?`) : plain(q),
    visual: kind === 'blocks' ? `<div class="pre-row duo">${blocks(a, 13)}</div>` : kind === 'story' ? `<span class="sum">${a} − ${c} = <span class="qmark">?</span></span>` : columns(a, c, '−', ans, T),
    choices: opts(r, ans, 0, 30, borrow ? [(at - ct) * 10 + (co - ao)] : [], [1, 2]), answer: ans, steps,
  };
}

/* ===== 3.0 Wang (wang kertas hingga RM10, syiling hingga RM1) ===== */
const NOTES1 = [1, 5, 10];
const NOTE_COLOUR = { 1: ['biru', 'blue'], 5: ['hijau', 'green'], 10: ['merah', 'red'] };
const sen = v => (typeof v === 'string' ? parseInt(v, 10) : v * 100);
const senText = s => (s >= 100 && s % 100 === 0 ? `RM${s / 100}` : `${s} sen`);
function knowMoney(r, T) {
  const kind = r.pick(['value', 'show', 'colour']);
  if (kind === 'colour') {
    const v = r.pick(NOTES1);
    return {
      q: T(`Wang kertas manakah berwarna ${b(NOTE_COLOUR[v][0])}?`, `Which note is ${b(NOTE_COLOUR[v][1])}?`), say: T(`Wang kertas manakah berwarna ${NOTE_COLOUR[v][0]}?`, `Which note is ${NOTE_COLOUR[v][1]}?`),
      choices: r.shuffle(NOTES1).map(x => wordOpt(note(x, 130), `RM${x}`)), answer: `RM${v}`,
      steps: [T('RM1 biru, RM5 hijau, RM10 merah.', 'RM1 is blue, RM5 is green, RM10 is red.')],
    };
  }
  const pool = [...COINS, ...NOTES1], v = r.pick(pool);
  const others = r.shuffle(pool.filter(x => x !== v)).slice(0, kind === 'value' ? 3 : 2);
  if (kind === 'value') {
    return {
      q: T('Berapakah nilai wang ini?', 'How much is this money worth?'), say: T('Berapakah nilai wang ini?', 'How much is this money worth?'),
      visual: `<div class="pre-row">${moneyPic(v)}</div>`,
      choices: r.shuffle([v, ...others]).map(x => wordOpt(tag(moneyName(x)), moneyName(x))), answer: moneyName(v),
      steps: [typeof v === 'string' ? T(`Ini syiling ${v}.`, `This is a ${v} coin.`) : T(`Ini wang kertas RM${v}.`, `This is a RM${v} note.`)],
    };
  }
  return {
    q: T(`Tunjukkan ${b(moneyName(v))}.`, `Show ${b(moneyName(v))}.`), say: T(`Tunjukkan ${typeof v === 'string' ? v : `${v} ringgit`}.`, `Show ${typeof v === 'string' ? v : `${v} ringgit`}.`),
    choices: r.shuffle([v, ...others]).map(x => wordOpt(moneyPic(x), moneyName(x))), answer: moneyName(v),
    steps: [typeof v === 'string' ? T(`Syiling ${v}.`, `The ${v} coin.`) : T(`Wang kertas RM${v}.`, `The RM${v} note.`)],
  };
}
function moneySet(r) {
  // notes up to RM10 together, or coins up to RM1 together; never mixed
  if (r.chance(0.5)) {
    let set, guard = 0;
    do set = range(1, r.int(2, 3)).map(() => r.pick(NOTES1)); while (set.reduce((s, v) => s + v, 0) > 10 && guard++ < 50);
    if (set.reduce((s, v) => s + v, 0) > 10) set = [5, 1];
    return set.sort((x, y) => y - x);
  }
  let set, guard = 0;
  do set = range(1, r.int(2, 4)).map(() => r.pick(COINS)); while (set.reduce((s, v) => s + sen(v), 0) > 100 && guard++ < 50);
  if (set.reduce((s, v) => s + sen(v), 0) > 100) set = ['20 sen', '10 sen'];
  return set.sort((x, y) => sen(y) - sen(x));
}
function moneyValue(r, T) {
  const set = moneySet(r), total = set.reduce((s, v) => s + sen(v), 0), notes = typeof set[0] === 'number';
  const near = notes ? [total + 100, total - 100, total + 500, total - 500, total + 200] : [total + 10, total - 10, total + 5, total - 5, total + 20, total - 20];
  const pool = [...new Set(near.filter(v => v > 0 && v <= (notes ? 1000 : 100) && v !== total))];
  const pick = [total, ...r.shuffle(pool).slice(0, 3)].sort((x, y) => x - y);
  return {
    q: T('Berapakah jumlah wang ini?', 'How much money is this altogether?'), say: T('Berapakah jumlah wang ini?', 'How much money is this altogether?'),
    visual: `<div class="pre-row">${set.map(v => moneyPic(v)).join('')}</div>`,
    choices: pick.map(v => wordOpt(tag(senText(v)), v)), answer: total,
    steps: [T('Mula dengan nilai yang paling besar, kemudian tambah.', 'Start with the biggest one, then add on.'), `${set.map(moneyName).join(' + ')} = ${senText(total)}`],
  };
}
const SWAPS = [[5, 1], [10, 1], [10, 5], ['50 sen', '10 sen'], ['20 sen', '10 sen'], ['10 sen', '5 sen'], ['50 sen', '5 sen'], ['20 sen', '5 sen']];
function exchange(r, T) {
  const [big, small] = r.pick(SWAPS), ans = sen(big) / sen(small), notes = typeof big === 'number';
  const kind = notes ? T('keping wang kertas', 'notes') : T('keping syiling', 'coins');
  const run = range(1, ans).map(i => senText(i * sen(small)));
  return {
    q: T(`${b(moneyName(big))} sama dengan berapa ${kind} ${moneyName(small)}?`, `${b(moneyName(big))} is the same as how many ${moneyName(small)} ${kind}?`),
    say: T(`${notes ? `${big} ringgit` : big} sama dengan berapa ${kind} ${notes ? `${small} ringgit` : small}?`, `${notes ? `${big} ringgit` : big} is the same as how many ${notes ? `${small} ringgit` : small} ${kind}?`),
    visual: `<div class="pre-row">${moneyPic(big)}<span class="times">=</span><span class="times">? ×</span>${moneyPic(small)}</div>`,
    choices: opts(r, ans, 1, 12, [], [1, 2, 3]), answer: ans,
    steps: [T(`Kira ${moneyName(small)} demi ${moneyName(small)}: ${run.join(', ')}.`, `Count in ${moneyName(small)}: ${run.join(', ')}.`), T(`${moneyName(big)} = ${ans} ${kind} ${moneyName(small)}`, `${moneyName(big)} = ${ans} ${moneyName(small)} ${kind}`)],
  };
}
function compareMoney(r, T) {
  const notes = r.chance(0.5);
  const make = () => {
    if (notes) return range(1, r.int(1, 3)).map(() => r.pick(NOTES1)).sort((x, y) => y - x);
    return range(1, r.int(1, 3)).map(() => r.pick(COINS)).sort((x, y) => sen(y) - sen(x));
  };
  const A = make(), B = make(), sa = A.reduce((s, v) => s + sen(v), 0), sb = B.reduce((s, v) => s + sen(v), 0);
  const box = (lab, set) => `<div class="pre-group"><span class="tag">${lab}</span><div class="pre-row">${set.map(v => moneyPic(v)).join('')}</div></div>`;
  return {
    q: T(`Kumpulan manakah ${b('lebih banyak')} nilainya?`, `Which group is worth ${b('more')}?`), say: T('Kumpulan manakah lebih banyak nilainya?', 'Which group is worth more?'),
    visual: `<div class="pre-two">${box('A', A)}${box('B', B)}</div>`,
    choices: [wordOpt(tag('A'), 'A'), wordOpt(tag('B'), 'B'), wordOpt(T('Sama banyak', 'The same'), 'same')],
    answer: sa === sb ? 'same' : sa > sb ? 'A' : 'B',
    steps: [`A: ${A.map(moneyName).join(' + ')} = ${senText(sa)}`, `B: ${B.map(moneyName).join(' + ')} = ${senText(sb)}`],
  };
}

/* ===== 4.0 Ruang: bentuk dua dimensi ===== */
const SH = ['circle', 'triangle', 'square', 'rectangle'];
const FEAT = { circle: { sides: 0, corners: 0 }, triangle: { sides: 3, corners: 3 }, square: { sides: 4, corners: 4 }, rectangle: { sides: 4, corners: 4 } };
const shapeName = (id, T) => T(SHAPES2[id].ms, SHAPES2[id].en);
const shapeChoice = (id, size = 100) => wordOpt(shape(SHAPES2[id], size), id);
const featText = (id, T) => ({
  circle: T('Bulatan ada 1 sisi melengkung dan tiada bucu.', 'A circle has 1 curved side and no corners.'),
  triangle: T('Segi tiga ada 3 sisi lurus dan 3 bucu.', 'A triangle has 3 straight sides and 3 corners.'),
  square: T('Segi empat sama ada 4 sisi lurus yang sama panjang dan 4 bucu.', 'A square has 4 straight sides, all the same length, and 4 corners.'),
  rectangle: T('Segi empat tepat ada 4 sisi lurus (2 panjang, 2 pendek) dan 4 bucu.', 'A rectangle has 4 straight sides (2 long, 2 short) and 4 corners.'),
}[id]);
function features(r, T) {
  const kind = r.pick(['sides', 'corners', 'which', 'which', 'name']);
  if (kind === 'sides' || kind === 'corners') {
    const id = kind === 'sides' ? r.pick(['triangle', 'square', 'rectangle']) : r.pick(SH), ans = FEAT[id][kind];
    const w = kind === 'sides' ? T('sisi lurus', 'straight sides') : T('bucu', 'corners');
    return {
      q: T(`Berapakah ${b(w)} bentuk ini?`, `How many ${b(w)} does this shape have?`), say: T(`Berapakah ${w} bentuk ini?`, `How many ${w} does this shape have?`),
      visual: `<div class="pre-row">${shape(SHAPES2[id], 170)}</div>`,
      choices: (kind === 'sides' ? [2, 3, 4, 5] : [0, 2, 3, 4]).map(numOpt), answer: ans,
      steps: [kind === 'corners' && id === 'circle' ? T('Bulatan tiada bucu, jadi jawapannya 0.', 'A circle has no corners, so the answer is 0.') : T('Tunjuk dan kira satu demi satu.', 'Point and count them one at a time.'), featText(id, T)],
    };
  }
  if (kind === 'name') {
    const id = r.pick(SH);
    return {
      q: T('Apakah nama bentuk ini?', 'What is this shape called?'), say: T('Apakah nama bentuk ini?', 'What is this shape called?'),
      visual: `<div class="pre-row">${shape(SHAPES2[id], 170)}</div>`,
      choices: SH.map(x => wordOpt(shapeName(x, T), x)), answer: id, steps: [featText(id, T)],
    };
  }
  const ask = r.pick([
    ['circle', 'tiada bucu', 'has no corners'], ['circle', 'ada sisi melengkung', 'has a curved side'],
    ['triangle', 'ada 3 sisi', 'has 3 sides'], ['square', 'ada 4 sisi yang sama panjang', 'has 4 sides all the same length'],
  ]);
  const others = r.shuffle(SH.filter(x => x !== ask[0] && !(ask[0] === 'square' && x === 'circle'))).slice(0, 2);
  return {
    q: T(`Bentuk manakah ${b(ask[1])}?`, `Which shape ${b(ask[2])}?`), say: T(`Bentuk manakah ${ask[1]}?`, `Which shape ${ask[2]}?`),
    choices: r.shuffle([ask[0], ...others]).map(x => shapeChoice(x)), answer: ask[0], steps: [featText(ask[0], T)],
  };
}
function shapePatterns(r, T) {
  const [p, q2, s3] = r.shuffle(SH);
  const unit = r.pick([[p, q2], [p, q2, s3], [p, p, q2], [p, q2, q2]]);
  const shown = r.int(Math.max(4, unit.length + 2), 7);
  const seq = range(0, shown).map(i => unit[i % unit.length]), ans = seq[shown];
  const opt = [...new Set([ans, ...r.shuffle(SH.filter(x => x !== ans))])].slice(0, 3);
  return {
    q: T('Bentuk apakah yang seterusnya?', 'Which shape comes next?'), say: T('Bentuk apakah yang seterusnya?', 'Which shape comes next?'),
    visual: `<div class="pre-row pattern">${seq.slice(0, shown).map(x => shape(SHAPES2[x], 64)).join('')}<span class="qmark">?</span></div>`,
    choices: r.shuffle(opt).map(x => shapeChoice(x, 90)), answer: ans,
    steps: [T(`Pola ini berulang setiap ${unit.length} bentuk: ${unit.map(x => SHAPES2[x].ms).join(', ')}.`, `The pattern repeats every ${unit.length} shapes: ${unit.map(x => SHAPES2[x].en).join(', ')}.`)],
  };
}
function combined(r, T) {
  const id = r.pick(Object.keys(COMPOSITES)), c = COMPOSITES[id], present = Object.keys(c.parts);
  const list = present.map(s => `${c.parts[s]} ${T(SHAPES2[s].ms, c.parts[s] === 1 ? SHAPES2[s].en : `${SHAPES2[s].en}s`)}`).join(', ');
  if (r.chance(0.55)) {
    const s = r.pick(present), ans = c.parts[s];
    return {
      q: T(`Berapakah ${b(SHAPES2[s].ms)} dalam gambar ${c.ms} ini?`, `How many ${b(`${SHAPES2[s].en}s`)} are in this ${c.en}?`),
      say: T(`Berapakah ${SHAPES2[s].ms} dalam gambar ${c.ms} ini?`, `How many ${SHAPES2[s].en}s are in this ${c.en}?`),
      visual: `<div class="pre-row duo">${composite(c)}</div>`, choices: opts(r, ans, 1, 6, [], [1, 2]), answer: ans,
      steps: [T('Tunjuk setiap bentuk dan kira.', 'Point to each shape and count.'), list],
    };
  }
  const absent = r.pick(SH.filter(x => !present.includes(x)));
  return {
    q: T(`Bentuk manakah ${b('tiada')} dalam gambar ${c.ms} ini?`, `Which shape is ${b('not')} in this ${c.en}?`),
    say: T(`Bentuk manakah tiada dalam gambar ${c.ms} ini?`, `Which shape is not in this ${c.en}?`),
    visual: `<div class="pre-row duo">${composite(c)}</div>`,
    choices: r.shuffle([absent, ...r.shuffle(present).slice(0, 2)]).map(x => shapeChoice(x, 90)), answer: absent,
    steps: [T(`Gambar ini ada: ${list}.`, `This picture has: ${list}.`), T(`Tiada ${SHAPES2[absent].ms}.`, `There is no ${SHAPES2[absent].en}.`)],
  };
}

/* ===== 5.0 Masa ===== */
const EN_PART = { pagi: 'in the morning', tengahari: 'in the afternoon', petang: 'in the evening', malam: 'at night' };
const at = (h, t, T) => T(`pukul ${h} ${DAYTIMES[t].ms}`, `${h} o'clock ${EN_PART[t]}`);
const ACTS = [
  { ms: 'bangun tidur', en: 'wakes up', h: 6, t: 'pagi' },
  { ms: 'pergi ke sekolah', en: 'goes to school', h: 7, t: 'pagi' },
  { ms: 'makan tengah hari', en: 'eats lunch', h: 1, t: 'tengahari' },
  { ms: 'bermain bola', en: 'plays football', h: 5, t: 'petang' },
  { ms: 'makan malam', en: 'eats dinner', h: 8, t: 'malam' },
  { ms: 'tidur', en: 'goes to sleep', h: 9, t: 'malam' },
];
const hour24 = (h, t) => (t === 'pagi' ? h % 12 : h % 12 + 12);
function hours(r, T) {
  const kind = r.pick(['read', 'pick', 'daily', 'daily']);
  if (kind === 'daily') {
    const a = r.pick(ACTS), who = r.pick(NAMES);
    const opp = a.t === 'pagi' ? (a.h >= 7 ? 'malam' : 'petang') : 'pagi';
    const other = ((a.h - 1 + r.pick([1, 11, 2])) % 12) + 1;
    const list = [[a.h, a.t], [a.h, opp], [other, a.t]];
    return {
      q: T(`${who} ${a.ms}. Lihat jam dan langit. Pukul berapakah itu?`, `${who} ${a.en}. Look at the clock and the sky. What time is it?`),
      say: T(`${who} ${a.ms}. Lihat jam dan langit. Pukul berapakah itu?`, `${who} ${a.en}. Look at the clock and the sky. What time is it?`),
      visual: `<div class="pre-row duo">${clock(a.h, 170)}${sky(a.t)}</div>`,
      choices: r.shuffle(list).map(([h, t]) => wordOpt(at(h, t, T), `${h}-${t}`)), answer: `${a.h}-${a.t}`,
      steps: [T(`Jarum pendek menunjuk ke ${a.h}.`, `The short hand points to ${a.h}.`), T(`Langit menunjukkan waktu ${DAYTIMES[a.t].ms}. Jadi, ${at(a.h, a.t, T)}.`, `The sky shows it is ${EN_PART[a.t].replace('in the ', '').replace('at ', '')}. So it is ${at(a.h, a.t, T)}.`)],
    };
  }
  const h = r.int(1, 12), set = new Set([h]);
  while (set.size < 3) set.add(r.pick([(h % 12) + 1, ((h + 10) % 12) + 1, ((h + 5) % 12) + 1, 12 - h || 12]));
  const hs = [...set].sort((x, y) => x - y);
  if (kind === 'pick') {
    return {
      q: T(`Jam manakah menunjukkan ${b(`pukul ${h}`)}?`, `Which clock shows ${b(`${h} o'clock`)}?`), say: T(`Jam manakah menunjukkan pukul ${h}?`, `Which clock shows ${h} o'clock?`),
      choices: hs.map(x => wordOpt(clock(x, 130), x)), answer: h,
      steps: [T(`Cari jam yang jarum pendeknya menunjuk ke ${h} dan jarum panjangnya ke 12.`, `Find the clock with the short hand on ${h} and the long hand on 12.`)],
    };
  }
  return {
    q: T('Pukul berapakah sekarang?', 'What time is it?'), say: T('Pukul berapakah sekarang?', 'What time is it?'),
    visual: clock(h), choices: hs.map(x => wordOpt(T(`pukul ${x}`, `${x} o'clock`), x)), answer: h,
    steps: [T('Jarum panjang (merah) menunjuk ke 12.', 'The long hand (red) points to 12.'), T(`Jarum pendek menunjuk ke ${h}. Jadi, pukul ${h}.`, `The short hand points to ${h}. So it is ${h} o'clock.`)],
  };
}
const DAY_EV = [['bangun tidur', 'waking up'], ['bersarapan', 'eating breakfast'], ['pergi ke sekolah', 'going to school'], ['makan tengah hari', 'eating lunch'], ['bermain di taman', 'playing in the park'], ['makan malam', 'eating dinner'], ['tidur', 'going to sleep']];
function sequence(r, T) {
  const kind = r.pick(['next', 'first', 'earliest']), who = r.pick(NAMES);
  if (kind === 'next') {
    const i = r.int(2, 5), others = r.shuffle(range(0, i - 1)).slice(0, 2);
    return {
      q: T(`Selepas ${b(DAY_EV[i][0])}, apakah yang ${who} buat?`, `What does ${who} do after ${b(DAY_EV[i][1])}?`),
      say: T(`Selepas ${DAY_EV[i][0]}, apakah yang ${who} buat?`, `What does ${who} do after ${DAY_EV[i][1]}?`),
      choices: r.shuffle([i + 1, ...others]).map(k => wordOpt(T(DAY_EV[k][0], DAY_EV[k][1]), k)), answer: i + 1,
      steps: [T('Urutan sehari:', 'The order of a day:') + ' ' + DAY_EV.map(e => T(e[0], e[1])).join(', ')],
    };
  }
  if (kind === 'first') {
    const pick = r.shuffle(range(0, 6)).slice(0, 3), ans = Math.min(...pick);
    return {
      q: T(`Yang manakah ${who} buat ${b('dahulu')}?`, `Which does ${who} do ${b('first')}?`), say: T(`Yang manakah ${who} buat dahulu?`, `Which does ${who} do first?`),
      choices: pick.map(k => wordOpt(T(DAY_EV[k][0], DAY_EV[k][1]), k)), answer: ans,
      steps: [T('Urutan sehari:', 'The order of a day:') + ' ' + [...pick].sort((x, y) => x - y).map(k => T(DAY_EV[k][0], DAY_EV[k][1])).join(', ')],
    };
  }
  const pick = r.shuffle(ACTS.filter((a, k, all) => all.findIndex(z => z.h === a.h && z.t === a.t) === k)).slice(0, 3);
  const first = pick.reduce((x, y) => (hour24(y.h, y.t) < hour24(x.h, x.t) ? y : x));
  const vals = pick.map(a => `${a.h}-${a.t}`);
  return {
    q: T(`Masa manakah ${b('paling awal')} dalam sehari?`, `Which time is ${b('earliest')} in the day?`), say: T('Masa manakah paling awal dalam sehari?', 'Which time is earliest in the day?'),
    choices: pick.map((a, k) => wordOpt(at(a.h, a.t, T), vals[k])), answer: `${first.h}-${first.t}`,
    steps: [T('Pagi datang dahulu, kemudian tengah hari, petang dan malam.', 'Morning comes first, then afternoon, evening and night.'), [...pick].sort((x, y) => hour24(x.h, x.t) - hour24(y.h, y.t)).map(a => at(a.h, a.t, T)).join(', ')],
  };
}
const SHORT = { ms: ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };
function calendarQ(r, T, L) {
  const Y = 2027, m = r.int(0, 11), days = new Date(Date.UTC(Y, m + 1, 0)).getUTCDate();
  const wd = d => (new Date(Date.UTC(Y, m, d)).getUTCDay() + 6) % 7; // Monday = 0
  const title = T(`${MONTHS.ms[m]} ${Y}`, `${MONTHS.en[m]} ${Y}`), dayName = w => T(DAYS.ms[w], DAYS.en[w]);
  const kind = r.pick(['dayOf', 'dayOf', 'count', 'firstDate', 'length']);
  if (kind === 'dayOf') {
    const d = r.int(1, days), ans = wd(d), pick = [...new Set([ans, (ans + 1) % 7, (ans + 6) % 7, (ans + 2) % 7])].sort((x, y) => x - y);
    return {
      q: T(`${b(`${d} ${MONTHS.ms[m]}`)} jatuh pada hari apa?`, `What day is ${b(`${d} ${MONTHS.en[m]}`)}?`), say: T(`${d} ${MONTHS.ms[m]} jatuh pada hari apa?`, `What day is ${d} ${MONTHS.en[m]}?`),
      visual: calendar(Y, m, title, SHORT[L], d), choices: pick.map(w => wordOpt(dayName(w), w)), answer: ans,
      steps: [T(`Cari ${d} pada kalendar, kemudian lihat ke atas lajurnya.`, `Find ${d} on the calendar, then look up to the top of its column.`), T(`${d} ${MONTHS.ms[m]} ialah hari ${DAYS.ms[ans]}.`, `${d} ${MONTHS.en[m]} is a ${DAYS.en[ans]}.`)],
    };
  }
  if (kind === 'count') {
    const w = r.int(0, 6), list = range(1, days).filter(d => wd(d) === w), ans = list.length;
    return {
      q: T(`Ada berapa hari ${b(DAYS.ms[w])} dalam bulan ini?`, `How many ${b(`${DAYS.en[w]}s`)} are in this month?`), say: T(`Ada berapa hari ${DAYS.ms[w]} dalam bulan ini?`, `How many ${DAYS.en[w]}s are in this month?`),
      visual: calendar(Y, m, title, SHORT[L]), choices: [3, 4, 5, 6].map(numOpt), answer: ans,
      steps: [T(`Kira dalam lajur ${DAYS.ms[w]}: ${list.join(', ')}.`, `Count down the ${DAYS.en[w]} column: ${list.join(', ')}.`)],
    };
  }
  if (kind === 'firstDate') {
    const w = r.int(0, 6), ans = range(1, 7).find(d => wd(d) === w);
    return {
      q: T(`Apakah tarikh hari ${b(DAYS.ms[w])} yang pertama dalam bulan ini?`, `What is the date of the first ${b(DAYS.en[w])} in this month?`),
      say: T(`Apakah tarikh hari ${DAYS.ms[w]} yang pertama dalam bulan ini?`, `What is the date of the first ${DAYS.en[w]} in this month?`),
      visual: calendar(Y, m, title, SHORT[L]), choices: opts(r, ans, 1, 14, [ans + 7], [1, 2]), answer: ans,
      steps: [T(`Lihat lajur ${DAYS.ms[w]}. Nombor yang paling atas ialah ${ans}.`, `Look at the ${DAYS.en[w]} column. The top number is ${ans}.`)],
    };
  }
  return {
    q: T('Ada berapa hari dalam bulan ini?', 'How many days are in this month?'), say: T('Ada berapa hari dalam bulan ini?', 'How many days are in this month?'),
    visual: calendar(Y, m, title, SHORT[L]), choices: [28, 29, 30, 31].map(numOpt), answer: days,
    steps: [T(`Tarikh terakhir pada kalendar ialah ${days}.`, `The last date on the calendar is ${days}.`), T(`${MONTHS.ms[m]} ada ${days} hari.`, `${MONTHS.en[m]} has ${days} days.`)],
  };
}

/* ===== 6.0 Ukuran panjang ===== */
const OBJ = Object.keys(OBJECTS);
const lenOpt = (n, unit) => wordOpt(`<span class="num">${n}</span><small>${unit}</small>`, n);
function nonStandard(r, T) {
  const kind = r.pick(['measure', 'measure', 'compare', 'body']);
  if (kind === 'body') {
    const unit = r.pick([['jengkal', 'hand spans'], ['langkah', 'steps']]), what = unit[0] === 'jengkal' ? T('meja', 'table') : T('kelas', 'classroom');
    const who = r.pick(NAMES);
    return {
      q: T(`${who} dan ayahnya mengukur ${what} yang sama dengan ${unit[0]}. Siapakah yang mendapat bilangan ${unit[0]} ${b('lebih banyak')}?`, `${who} and ${who}'s father measure the same ${what} in ${unit[1]}. Who gets ${b('more')} ${unit[1]}?`),
      say: T(`${who} dan ayahnya mengukur ${what} yang sama dengan ${unit[0]}. Siapakah yang mendapat bilangan ${unit[0]} lebih banyak?`, `${who} and ${who}'s father measure the same ${what} in ${unit[1]}. Who gets more ${unit[1]}?`),
      choices: [wordOpt(who, 'kid'), wordOpt(T('Ayah', 'Father'), 'dad'), wordOpt(T('Sama banyak', 'The same'), 'same')], answer: 'kid',
      steps: [T(`${unit[0] === 'jengkal' ? 'Tangan' : 'Kaki'} ${who} lebih kecil, jadi ${who} perlu lebih banyak ${unit[0]}.`, `${who}'s ${unit[0] === 'jengkal' ? 'hand' : 'step'} is smaller, so ${who} needs more ${unit[1]}.`), T('Sebab itu ukuran dengan unit bukan piawai boleh berbeza.', 'That is why measuring with non-standard units can give different answers.')],
    };
  }
  const unit = r.pick(['clip', 'cube']), uw = T(UNITS[unit].ms, UNITS[unit].en);
  if (kind === 'measure') {
    const k = r.pick(OBJ), n = r.int(2, 9);
    return {
      q: T(`Berapakah panjang ${OBJECTS[k].ms} ini?`, `How long is this ${OBJECTS[k].en}?`), say: T(`Berapakah panjang ${OBJECTS[k].ms} ini?`, `How long is this ${OBJECTS[k].en}?`),
      visual: measured([{ kind: k, n, tone: r.int(0, 3) }], unit),
      choices: opts(r, n, 1, 12, [], [1, 2]).map(o => lenOpt(o.value, uw)), answer: n,
      steps: [T(`Kira ${UNITS[unit].ms} dari hujung ke hujung: ${range(1, n).join(', ')}.`, `Count the ${UNITS[unit].en} from end to end: ${range(1, n).join(', ')}.`), T(`Panjangnya ${n} ${UNITS[unit].ms}.`, `It is ${n} ${UNITS[unit].en} long.`)],
    };
  }
  const k = r.pick(OBJ), n1 = r.int(2, 9);
  let n2 = r.int(2, 9);
  if (n2 === n1) n2 = n1 === 9 ? 7 : n1 + 2;
  const long = r.chance(0.5), ans = (n1 > n2) === long ? 'A' : 'B';
  const w = long ? T('lebih panjang', 'longer') : T('lebih pendek', 'shorter');
  return {
    q: T(`${OBJECTS[k].ms[0].toUpperCase() + OBJECTS[k].ms.slice(1)} manakah ${b(w)}?`, `Which ${OBJECTS[k].en} is ${b(w)}?`), say: T(`${OBJECTS[k].ms} manakah ${w}?`, `Which ${OBJECTS[k].en} is ${w}?`),
    visual: measured([{ kind: k, n: n1, tone: 0, tag: 'A' }, { kind: k, n: n2, tone: 2, tag: 'B' }], unit),
    choices: [wordOpt(tag('A'), 'A'), wordOpt(tag('B'), 'B')], answer: ans,
    steps: [T(`A: ${n1} ${UNITS[unit].ms}. B: ${n2} ${UNITS[unit].ms}.`, `A: ${n1} ${UNITS[unit].en}. B: ${n2} ${UNITS[unit].en}.`), T(`${Math.max(n1, n2)} lebih banyak daripada ${Math.min(n1, n2)}.`, `${Math.max(n1, n2)} is more than ${Math.min(n1, n2)}.`)],
  };
}
function centimetres(r, T) {
  const kind = r.pick(['zero', 'zero', 'shifted', 'three']);
  if (kind === 'three') {
    let lens, guard = 0;
    do lens = [r.int(3, 12), r.int(3, 12), r.int(3, 12)]; while (new Set(lens).size !== 3 && guard++ < 50);
    if (new Set(lens).size !== 3) lens = [5, 9, 7];
    const long = r.chance(0.5), ans = ['A', 'B', 'C'][lens.indexOf(long ? Math.max(...lens) : Math.min(...lens))];
    const w = long ? T('paling panjang', 'the longest') : T('paling pendek', 'the shortest');
    return {
      q: T(`Reben manakah ${b(w)}?`, `Which ribbon is ${b(w)}?`), say: T(`Reben manakah ${w}?`, `Which ribbon is ${w}?`),
      visual: ribbons(lens, ['A', 'B', 'C']), choices: ['A', 'B', 'C'].map(x => wordOpt(tag(x), x)), answer: ans,
      steps: [T(`Bandingkan: A ${lens[0]} cm, B ${lens[1]} cm, C ${lens[2]} cm.`, `Compare: A ${lens[0]} cm, B ${lens[1]} cm, C ${lens[2]} cm.`), T(`Reben ${ans} ${w}.`, `Ribbon ${ans} is ${w}.`)],
    };
  }
  const k = r.pick(OBJ), start = kind === 'zero' ? 0 : r.int(1, 4), len = kind === 'zero' ? r.int(3, 14) : r.int(3, Math.min(10, 15 - start));
  const end = start + len;
  return {
    q: T(`Berapakah panjang ${OBJECTS[k].ms} ini?`, `How long is this ${OBJECTS[k].en}?`), say: T(`Berapakah panjang ${OBJECTS[k].ms} ini dalam sentimeter?`, `How long is this ${OBJECTS[k].en} in centimetres?`),
    visual: ruler(k, start, len, r.int(0, 3)),
    choices: opts(r, len, 1, 15, start ? [end] : [], [1, 2]).map(o => lenOpt(o.value, 'cm')), answer: len,
    steps: start === 0
      ? [T(`Hujung ${OBJECTS[k].ms} bermula di 0 dan berakhir di ${end}.`, `The ${OBJECTS[k].en} starts at 0 and ends at ${end}.`), T(`Panjangnya ${len} cm.`, `It is ${len} cm long.`)]
      : [T(`Hujung ${OBJECTS[k].ms} bermula di ${start}, bukan 0. Ia berakhir di ${end}.`, `The ${OBJECTS[k].en} starts at ${start}, not 0. It ends at ${end}.`), T(`Kira ruang dari ${start} hingga ${end}: ${end} − ${start} = ${len} cm.`, `Count the spaces from ${start} to ${end}: ${end} − ${start} = ${len} cm.`)],
  };
}

/* ===== 7.0 Pengurusan data: piktograf ===== */
function pictographs(r, T) {
  const ids = r.shuffle(THING_IDS).slice(0, r.int(3, 4)), key = r.chance(0.3) ? 10 : 1;
  const counts = r.shuffle(range(1, key === 10 ? 6 : 8)).slice(0, ids.length);
  const rows = ids.map((id, i) => ({ icon: id, label: T(THINGS[id].ms, THINGS[id].en), n: counts[i] }));
  const visual = pictograph(T('Benda kegemaran murid', 'Pupils’ favourite things'), rows, T(`mewakili ${key} murid`, `stands for ${key} ${key === 1 ? 'pupil' : 'pupils'}`));
  const list = rows.map(x => `${x.label}: ${x.n * key}`).join(', ');
  if (r.chance(0.5)) {
    const i = r.int(0, ids.length - 1), id = ids[i], ans = counts[i] * key;
    return {
      q: T(`Berapakah murid yang memilih ${b(THINGS[id].ms)}?`, `How many pupils chose the ${b(THINGS[id].en)}?`), say: T(`Berapakah murid yang memilih ${THINGS[id].ms}?`, `How many pupils chose the ${THINGS[id].en}?`),
      visual, choices: opts(r, ans, 1, 80, key === 10 ? [counts[i]] : [], key === 10 ? [10] : [1, 2]), answer: ans,
      steps: key === 10 ? [T(`Ada ${counts[i]} gambar. Setiap gambar mewakili 10.`, `There are ${counts[i]} pictures. Each picture stands for 10.`), T(`Kira sepuluh-sepuluh: ${range(1, counts[i]).map(k => k * 10).join(', ')}.`, `Count in tens: ${range(1, counts[i]).map(k => k * 10).join(', ')}.`)]
        : [T(`Kira gambar pada baris ${THINGS[id].ms}: ${ans}.`, `Count the pictures in the ${THINGS[id].en} row: ${ans}.`)],
    };
  }
  const most = r.chance(0.5), pick = counts.indexOf(most ? Math.max(...counts) : Math.min(...counts));
  const w = most ? T('paling ramai', 'the most') : T('paling sedikit', 'the fewest');
  return {
    q: T(`Benda manakah dipilih oleh ${b(w)} murid?`, `Which thing did ${b(w)} pupils choose?`), say: T(`Benda manakah dipilih oleh ${w} murid?`, `Which thing did ${w} pupils choose?`),
    visual, choices: ids.map(id => thingChoice(id, T)), answer: ids[pick],
    steps: [T(`Cari baris yang gambarnya ${most ? 'paling banyak' : 'paling sedikit'}.`, `Find the row with ${most ? 'the most' : 'the fewest'} pictures.`), list],
  };
}

const n = (ms, en) => ({ ms, en });
const sub = (topic, label, gen, title, notes) => ({ id: `PT${label}`, label, gen, title, notes });
export const Y1_TOPICS = [
  {
    id: 'PT1', num: 1, level: 'y1', color: '#3a86ff', title: n('Nombor Bulat hingga 100', 'Whole Numbers to 100'),
    subtopics: [
      sub(1, '1.1.1', naming, n('Menamakan nombor', 'Naming numbers'), { ms: ['Nombor hingga 100 dibina daripada <b>puluh</b> dan <b>sa</b>. Contoh: 47 = 4 puluh dan 7 sa.', 'Perkataan nombor 0 hingga 20: satu, dua, … sebelas, dua belas, … dua puluh.', 'Sifar boleh juga disebut kosong.'], en: ['Numbers to 100 are made of <b>tens</b> and <b>ones</b>. Example: 47 = 4 tens and 7 ones.', 'Number words 0 to 20: one, two, … eleven, twelve, … twenty.', 'In Malay, zero can be said as sifar or kosong.'] }),
      sub(1, '1.1.2', comparing, n('Membandingkan nombor', 'Comparing numbers'), { ms: ['Bandingkan <b>puluh</b> dahulu: 52 lebih besar daripada 38.', 'Jika puluh sama, bandingkan <b>sa</b>: 46 lebih besar daripada 43.'], en: ['Compare the <b>tens</b> first: 52 is bigger than 38.', 'If the tens are the same, compare the <b>ones</b>: 46 is bigger than 43.'] }),
      sub(1, '1.1.3', ordering, n('Susunan nombor', 'Putting numbers in order'), { ms: ['<b>Menaik</b>: dari kecil ke besar, contoh 23, 24, 25.', '<b>Menurun</b>: dari besar ke kecil, contoh 61, 60, 59.'], en: ['<b>Going up</b>: small to big, for example 23, 24, 25.', '<b>Going down</b>: big to small, for example 61, 60, 59.'] }),
      sub(1, '1.1.4', places, n('Kedudukan nombor', 'First to tenth'), { ms: ['Pertama, kedua, ketiga, keempat, kelima, keenam, ketujuh, kelapan, kesembilan, kesepuluh.', 'Mula mengira dari arah yang ditunjukkan.'], en: ['First, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth.', 'Start counting from the side that is shown.'] }),
      sub(1, '1.2.1', bonds, n('Ikatan nombor', 'Number bonds'), { ms: ['Ikatan nombor menunjukkan dua bahagian yang membentuk satu nombor.', 'Contoh: 9 dan 9 ialah 18. 6 dan 2 ialah 8.'], en: ['A number bond shows two parts that make a whole.', 'Example: 9 and 9 make 18. 6 and 2 make 8.'] }),
    ],
  },
  {
    id: 'PT2', num: 2, level: 'y1', color: '#06a77d', title: n('Operasi Asas', 'Adding and Subtracting'),
    subtopics: [
      sub(2, '2.1', adding30, n('Tambah dalam lingkungan 30', 'Adding within 30'), { ms: ['Tambah <b>sa</b> dahulu, kemudian <b>puluh</b>.', 'Jika sa menjadi 10 atau lebih: 10 sa = 1 puluh. Bawa 1 ke puluh.', 'Contoh: 17 + 11 = 28. 18 + 5 = 23.'], en: ['Add the <b>ones</b> first, then the <b>tens</b>.', 'If the ones make 10 or more: 10 ones = 1 ten. Carry 1 to the tens.', 'Example: 17 + 11 = 28. 18 + 5 = 23.'] }),
      sub(2, '2.2', subtracting30, n('Tolak dalam lingkungan 30', 'Subtracting within 30'), { ms: ['Tolak <b>sa</b> dahulu, kemudian <b>puluh</b>.', 'Jika sa tidak cukup: pinjam 1 puluh = 10 sa.', 'Contoh: 27 − 15 = 12. 23 − 8 = 15.'], en: ['Subtract the <b>ones</b> first, then the <b>tens</b>.', 'If there are not enough ones: borrow 1 ten = 10 ones.', 'Example: 27 − 15 = 12. 23 − 8 = 15.'] }),
    ],
  },
  {
    id: 'PT3', num: 3, level: 'y1', color: '#e09f00', title: n('Wang', 'Money'),
    subtopics: [
      sub(3, '3.1.1', knowMoney, n('Mengenal wang kertas dan syiling', 'Knowing notes and coins'), { ms: ['Wang kertas: RM1 (biru), RM5 (hijau), RM10 (merah).', 'Syiling: 5 sen, 10 sen, 20 sen, 50 sen.'], en: ['Notes: RM1 (blue), RM5 (green), RM10 (red).', 'Coins: 5 sen, 10 sen, 20 sen, 50 sen.'] }),
      sub(3, '3.2.1', moneyValue, n('Menentukan nilai wang', 'Finding the value'), { ms: ['Tambah nilai wang kertas hingga RM10, atau syiling hingga RM1.', 'Mula dengan nilai yang paling besar.'], en: ['Add notes up to RM10, or coins up to RM1.', 'Start with the biggest one.'] }),
      sub(3, '3.2.2', exchange, n('Menukar wang', 'Changing money'), { ms: ['RM5 = 5 keping RM1. RM10 = 2 keping RM5.', '50 sen = 5 keping 10 sen. 20 sen = 2 keping 10 sen.'], en: ['RM5 = 5 RM1 notes. RM10 = 2 RM5 notes.', '50 sen = 5 coins of 10 sen. 20 sen = 2 coins of 10 sen.'] }),
      sub(3, '3.2.3', compareMoney, n('Membandingkan nilai wang', 'Comparing money'), { ms: ['Kira jumlah setiap kumpulan, kemudian bandingkan.', 'Bandingkan wang kertas dengan wang kertas, syiling dengan syiling.'], en: ['Find the total of each group, then compare.', 'Compare notes with notes, and coins with coins.'] }),
    ],
  },
  {
    id: 'PT4', num: 4, level: 'y1', color: '#ef476f', title: n('Ruang', 'Shapes'),
    subtopics: [
      sub(4, '4.1.1', features, n('Bentuk dan ciri-cirinya', 'Shapes and their features'), { ms: ['Segi empat sama, segi empat tepat, segi tiga, bulatan.', 'Ciri: <b>sisi lurus</b>, <b>bucu</b> dan <b>sisi melengkung</b>.', 'Bulatan ada 1 sisi melengkung dan tiada bucu.'], en: ['Square, rectangle, triangle, circle.', 'Features: <b>straight sides</b>, <b>corners</b> and <b>curved sides</b>.', 'A circle has 1 curved side and no corners.'] }),
      sub(4, '4.1.2', shapePatterns, n('Pola bentuk', 'Shape patterns'), { ms: ['Pola ialah susunan bentuk yang berulang.', 'Sebut pola dengan kuat untuk mencari bentuk seterusnya.'], en: ['A pattern is shapes that repeat.', 'Say the pattern out loud to find the next shape.'] }),
      sub(4, '4.1.3', combined, n('Bentuk dalam gabungan', 'Shapes inside pictures'), { ms: ['Gambar boleh dibina daripada bentuk asas.', 'Contoh: rumah dibina daripada segi empat sama dan segi tiga.'], en: ['Pictures can be made from basic shapes.', 'Example: a house is made of squares and a triangle.'] }),
    ],
  },
  {
    id: 'PT5', num: 5, level: 'y1', color: '#7b2cbf', title: n('Masa', 'Time'),
    subtopics: [
      sub(5, '5.1.1', hours, n('Masa dalam jam', 'Telling the hour'), { ms: ['Jarum panjang menunjuk ke 12. Jarum pendek menunjuk ke jam.', 'Sebut waktunya juga: pukul 7 pagi, pukul 1 tengah hari, pukul 5 petang, pukul 9 malam.'], en: ['The long hand points to 12. The short hand points to the hour.', 'Say the part of the day too: 7 in the morning, 1 in the afternoon, 9 at night.'] }),
      sub(5, '5.1.2', sequence, n('Urutan masa dalam sehari', 'The order of a day'), { ms: ['Pagi, tengah hari, petang, malam.', 'Contoh: bangun tidur, bersarapan, pergi ke sekolah.'], en: ['Morning, afternoon, evening, night.', 'Example: wake up, eat breakfast, go to school.'] }),
      sub(5, '5.2.1', calendarQ, n('Kalendar', 'The calendar'), { ms: ['Kalendar menunjukkan tarikh, hari dan bulan.', 'Setiap lajur ialah satu hari. Cari tarikh, kemudian lihat ke atas.'], en: ['A calendar shows dates, days and months.', 'Each column is one day of the week. Find the date, then look up.'] }),
    ],
  },
  {
    id: 'PT6', num: 6, level: 'y1', color: '#0096c7', title: n('Ukuran Panjang', 'Length'),
    subtopics: [
      sub(6, '6.1', nonStandard, n('Unit bukan piawai', 'Non-standard units'), { ms: ['Ukur dengan klip kertas, kiub, jengkal, hasta, depa, langkah atau tapak.', 'Ukur dari hujung ke hujung, tanpa ruang kosong.', 'Orang lain mungkin dapat jawapan berbeza.'], en: ['Measure with paper clips, cubes, hand spans, arm lengths or steps.', 'Measure from end to end, with no gaps.', 'Other people may get a different answer.'] }),
      sub(6, '6.2', centimetres, n('Unit piawai: sentimeter', 'Standard unit: centimetres'), { ms: ['Unit panjang: <b>sentimeter (cm)</b>.', 'Letakkan hujung objek pada 0 pembaris.', 'Jika tidak bermula di 0, kira ruang dari mula hingga akhir.'], en: ['The unit of length: <b>centimetre (cm)</b>.', 'Put the end of the object at 0 on the ruler.', 'If it does not start at 0, count the spaces from start to end.'] }),
    ],
  },
  {
    id: 'PT7', num: 7, level: 'y1', color: '#e76f51', title: n('Pengurusan Data', 'Data'),
    subtopics: [
      sub(7, '7.1', pictographs, n('Piktograf', 'Pictographs'), { ms: ['Piktograf menggunakan gambar untuk menunjukkan maklumat.', 'Baca <b>kekunci</b>: satu gambar mewakili 1 atau 10.', 'Baris yang paling panjang = paling ramai.'], en: ['A pictograph uses pictures to show information.', 'Read the <b>key</b>: one picture stands for 1 or 10.', 'The longest row = the most.'] }),
    ],
  },
];

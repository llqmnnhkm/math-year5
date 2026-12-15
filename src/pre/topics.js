import { THINGS, THING_IDS, group, twoGroups, coin, note, clock, SHAPES2, SHAPES3, shape, PLACES, where, DAYTIMES, sky, COLORS, token, row } from './art.js';

// Prasekolah (6 year olds), following KSPK Semakan 2017, Matematik Awal, standards for 5+:
// MA 1 pranombor, MA 2 konsep nombor, MA 3 operasi nombor (within 18), MA 4 nilai wang,
// MA 5 masa dan waktu, MA 6 bentuk dan ruang.
// Every question is a picture with big answers to tap: { q, say, visual, choices: [{ html, value }], answer, steps }.

const b = s => `<b>${s}</b>`;
const numOpt = n => ({ html: `<span class="num">${n}</span>`, value: n });
const wordOpt = (html, value = html) => ({ html, value });
/** Up to 4 different numbers near the answer, in order, so children can find them. */
function nums(r, ans, lo, hi, k = 4) {
  const set = new Set([ans]);
  let guard = 0;
  while (set.size < k && guard++ < 100) {
    const v = ans + r.pick([-3, -2, -1, 1, 2, 3]);
    if (v >= lo && v <= hi) set.add(v);
  }
  return [...set].sort((x, y) => x - y).map(numOpt);
}
const thing = r => r.pick(THING_IDS);
const many = (id, n, T) => T(THINGS[id].ms, n === 1 ? THINGS[id].en : THINGS[id].ens);

/* ===== MA 1 Pranombor ===== */
const KINDS = ['circle', 'square', 'triangle', 'star'];
const KIND_WORD = { circle: ['bulatan', 'circle'], square: ['segi empat sama', 'square'], triangle: ['segi tiga', 'triangle'], star: ['bintang', 'star'] };
const COLOR_IDS = Object.keys(COLORS);
const tokOpt = (k, c, s = 1) => ({ html: token(k, c, s), value: `${k}-${c}-${s}` });

function matching(r, T) {
  const k = r.pick(KINDS), c = r.pick(COLOR_IDS);
  const mode = r.pick(['same', 'color', 'shape']);
  if (mode === 'same') {
    const opts = [tokOpt(k, c)];
    const others = r.shuffle([[r.pick(KINDS.filter(x => x !== k)), c], [k, r.pick(COLOR_IDS.filter(x => x !== c))], [r.pick(KINDS.filter(x => x !== k)), r.pick(COLOR_IDS.filter(x => x !== c))]]);
    others.forEach(([kk, cc]) => { if (!opts.some(o => o.value === `${kk}-${cc}-1`)) opts.push(tokOpt(kk, cc)); });
    return {
      q: T('Pilih yang <b>sama</b> dengan gambar ini.', 'Pick the one that is <b>the same</b> as this picture.'),
      say: T('Pilih yang sama dengan gambar ini.', 'Pick the one that is the same as this picture.'),
      visual: row([token(k, c)]), choices: r.shuffle(opts), answer: `${k}-${c}-1`,
      steps: [T(`Lihat bentuk dan warnanya: ${KIND_WORD[k][0]} ${COLORS[c][0]}.`, `Look at the shape and the colour: a ${COLORS[c][1]} ${KIND_WORD[k][1]}.`)],
    };
  }
  if (mode === 'color') {
    const ans = [r.pick(KINDS.filter(x => x !== k)), c];
    const opts = [tokOpt(...ans)];
    r.shuffle(COLOR_IDS.filter(x => x !== c)).slice(0, 2).forEach(cc => opts.push(tokOpt(r.pick(KINDS), cc)));
    return {
      q: T('Pilih yang <b>sama warna</b>.', 'Pick the one with <b>the same colour</b>.'),
      say: T('Pilih yang sama warna.', 'Pick the one with the same colour.'),
      visual: row([token(k, c)]), choices: r.shuffle(opts), answer: `${ans[0]}-${ans[1]}-1`,
      steps: [T(`Warnanya ${COLORS[c][0]}. Cari yang ${COLORS[c][0]} juga.`, `It is ${COLORS[c][1]}. Find another ${COLORS[c][1]} one.`)],
    };
  }
  const ans = [k, r.pick(COLOR_IDS.filter(x => x !== c))];
  const opts = [tokOpt(...ans)];
  r.shuffle(KINDS.filter(x => x !== k)).slice(0, 2).forEach(kk => opts.push(tokOpt(kk, r.pick(COLOR_IDS))));
  return {
    q: T('Pilih yang <b>sama bentuk</b>.', 'Pick the one with <b>the same shape</b>.'),
    say: T('Pilih yang sama bentuk.', 'Pick the one with the same shape.'),
    visual: row([token(k, c)]), choices: r.shuffle(opts), answer: `${ans[0]}-${ans[1]}-1`,
    steps: [T(`Bentuknya ${KIND_WORD[k][0]}. Warna tidak penting.`, `It is a ${KIND_WORD[k][1]}. The colour does not matter.`)],
  };
}

function compare(r, T) {
  const id = thing(r), id2 = thing(r);
  let a = r.int(1, 9), c = r.int(1, 9);
  const same = r.chance(0.2);
  if (same) c = a; else if (a === c) c = a === 9 ? 8 : a + 1;
  const more = r.chance(0.5);
  const box = (lab, idd, n) => `<div class="pre-group"><span class="tag">${lab}</span>${group(idd, n, { size: 40 })}</div>`;
  const ans = same ? 'same' : (more ? (a > c ? 'A' : 'B') : (a < c ? 'A' : 'B'));
  return {
    q: more ? T('Kumpulan manakah <b>lebih banyak</b>?', 'Which group has <b>more</b>?') : T('Kumpulan manakah <b>lebih sedikit</b>?', 'Which group has <b>fewer</b>?'),
    say: more ? T('Kumpulan manakah lebih banyak?', 'Which group has more?') : T('Kumpulan manakah lebih sedikit?', 'Which group has fewer?'),
    visual: `<div class="pre-two">${box('A', id, a)}${box('B', id2, c)}</div>`,
    choices: [wordOpt('<span class="num">A</span>', 'A'), wordOpt('<span class="num">B</span>', 'B'), wordOpt(T('Sama banyak', 'The same'), 'same')],
    answer: ans,
    steps: [T(`Kira: A ada ${a}, B ada ${c}.`, `Count: A has ${a}, B has ${c}.`), same ? T('Bilangannya sama banyak.', 'They have the same number.') : T(`${Math.max(a, c)} lebih banyak daripada ${Math.min(a, c)}.`, `${Math.max(a, c)} is more than ${Math.min(a, c)}.`)],
  };
}

function ordering(r, T) {
  const k = r.pick(KINDS), c = r.pick(COLOR_IDS);
  const sizes = r.shuffle([0.4, 0.6, 0.8, 1]).slice(0, r.pick([3, 4]));
  const big = r.chance(0.5);
  const ans = big ? Math.max(...sizes) : Math.min(...sizes);
  return {
    q: big ? T('Yang manakah <b>paling besar</b>?', 'Which one is <b>the biggest</b>?') : T('Yang manakah <b>paling kecil</b>?', 'Which one is <b>the smallest</b>?'),
    say: big ? T('Yang manakah paling besar?', 'Which one is the biggest?') : T('Yang manakah paling kecil?', 'Which one is the smallest?'),
    choices: sizes.map(s => tokOpt(k, c, s)),
    answer: `${k}-${c}-${ans}`,
    steps: [T('Bandingkan saiznya satu demi satu.', 'Compare the sizes one by one.'), T(`Susun dari kecil ke besar. Yang ${big ? 'akhir sekali paling besar' : 'pertama paling kecil'}.`, `Put them from small to big. The ${big ? 'last one is the biggest' : 'first one is the smallest'}.`)],
  };
}

function patterns(r, T) {
  const unitLen = r.pick([2, 2, 3]);
  const useColor = r.chance(0.5);
  const parts = useColor ? r.shuffle(COLOR_IDS).slice(0, unitLen).map(c => ['circle', c]) : r.shuffle(KINDS).slice(0, unitLen).map(k => [k, 'blue']);
  const unit = unitLen === 3 && r.chance(0.3) ? [parts[0], parts[0], parts[1]] : parts; // ABB style sometimes
  const shown = Array.from({ length: unit.length * 2 + 1 }, (_, i) => unit[i % unit.length]);
  const next = unit[shown.length % unit.length];
  const opts = [tokOpt(next[0], next[1])];
  (useColor ? COLOR_IDS.map(c => ['circle', c]) : KINDS.map(k => [k, 'blue'])).forEach(p => { if (opts.length < 3 && `${p[0]}-${p[1]}-1` !== opts[0].value) opts.push(tokOpt(p[0], p[1])); });
  return {
    q: T('Apakah yang <b>seterusnya</b>?', 'What comes <b>next</b>?'),
    say: T('Apakah yang seterusnya?', 'What comes next?'),
    visual: `<div class="pre-row pattern">${shown.map(p => token(p[0], p[1], 0.8)).join('')}<span class="qmark">?</span></div>`,
    choices: r.shuffle(opts), answer: opts[0].value,
    steps: [T(`Pola ini berulang setiap ${unit.length}.`, `This pattern repeats every ${unit.length}.`), T('Sebut pola itu dengan kuat, kemudian teruskan.', 'Say the pattern out loud, then carry on.')],
  };
}

/* ===== MA 2 Konsep nombor ===== */
function oneToTen(r, T) {
  const kind = r.pick(['count', 'count', 'after', 'before']);
  if (kind === 'count') {
    const id = thing(r), n = r.int(1, 10);
    return {
      q: T(`Berapakah bilangan ${b(THINGS[id].ms)}?`, `How many ${b(THINGS[id].ens)} are there?`),
      say: T(`Berapakah bilangan ${THINGS[id].ms}?`, `How many ${THINGS[id].ens} are there?`),
      visual: group(id, n), choices: nums(r, n, 1, 10), answer: n,
      steps: [T('Tunjuk dan kira satu demi satu.', 'Point and count one at a time.'), Array.from({ length: n }, (_, i) => i + 1).join(', ')],
    };
  }
  const n = kind === 'after' ? r.int(1, 9) : r.int(2, 10), ans = kind === 'after' ? n + 1 : n - 1;
  return {
    q: kind === 'after' ? T(`Nombor apakah <b>selepas</b> ${b(n)}?`, `Which number comes <b>after</b> ${b(n)}?`) : T(`Nombor apakah <b>sebelum</b> ${b(n)}?`, `Which number comes <b>before</b> ${b(n)}?`),
    say: kind === 'after' ? T(`Nombor apakah selepas ${n}?`, `Which number comes after ${n}?`) : T(`Nombor apakah sebelum ${n}?`, `Which number comes before ${n}?`),
    visual: `<div class="numline">${Array.from({ length: 10 }, (_, i) => `<span class="${i + 1 === n ? 'on' : ''}">${i + 1 === ans ? '?' : i + 1}</span>`).join('')}</div>`,
    choices: nums(r, ans, 1, 10), answer: ans,
    steps: [kind === 'after' ? T(`Kira ke depan dari ${n}: ${n}, ${ans}.`, `Count on from ${n}: ${n}, ${ans}.`) : T(`Kira ke belakang dari ${n}: ${n}, ${ans}.`, `Count back from ${n}: ${n}, ${ans}.`)],
  };
}

function zero(r, T) {
  const id = thing(r), n = r.chance(0.6) ? 0 : r.int(1, 3);
  return {
    q: T(`Berapakah bilangan ${b(THINGS[id].ms)} di dalam kotak?`, `How many ${b(THINGS[id].ens)} are in the box?`),
    say: T(`Berapakah bilangan ${THINGS[id].ms} di dalam kotak?`, `How many ${THINGS[id].ens} are in the box?`),
    visual: n ? group(id, n) : group(id, 0, { label: T('Kotak kosong', 'An empty box') }),
    choices: [0, 1, 2, 3].map(numOpt), answer: n,
    steps: n ? [T(`Kira: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}.`, `Count: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}.`)] : [T('Kotak itu kosong. Tiada apa-apa bermaksud <b>sifar</b>, ditulis 0.', 'The box is empty. Nothing at all is <b>zero</b>, written 0.')],
  };
}

function elevenToTwenty(r, T) {
  if (r.chance(0.6)) {
    const id = thing(r), n = r.int(11, 20);
    return {
      q: T(`Berapakah bilangan ${b(THINGS[id].ms)}?`, `How many ${b(THINGS[id].ens)} are there?`),
      say: T(`Berapakah bilangan ${THINGS[id].ms}?`, `How many ${THINGS[id].ens} are there?`),
      visual: group(id, n, { size: 40, cols: 10 }), choices: nums(r, n, 11, 20), answer: n,
      steps: [T('Baris pertama ada 10.', 'The first row has 10.'), T(`Kira terus dari 10: ${Array.from({ length: n - 10 }, (_, i) => 11 + i).join(', ')}.`, `Count on from 10: ${Array.from({ length: n - 10 }, (_, i) => 11 + i).join(', ')}.`)],
    };
  }
  const after = r.chance(0.5), n = after ? r.int(10, 19) : r.int(12, 20), ans = after ? n + 1 : n - 1;
  return {
    q: after ? T(`Nombor apakah <b>selepas</b> ${b(n)}?`, `Which number comes <b>after</b> ${b(n)}?`) : T(`Nombor apakah <b>sebelum</b> ${b(n)}?`, `Which number comes <b>before</b> ${b(n)}?`),
    say: after ? T(`Nombor apakah selepas ${n}?`, `Which number comes after ${n}?`) : T(`Nombor apakah sebelum ${n}?`, `Which number comes before ${n}?`),
    visual: `<div class="numline">${Array.from({ length: 10 }, (_, i) => 11 + i).map(v => `<span class="${v === n ? 'on' : ''}">${v === ans ? '?' : v}</span>`).join('')}</div>`,
    choices: nums(r, ans, 10, 20), answer: ans,
    steps: [after ? T(`${n}, ${ans}: satu lagi.`, `${n}, ${ans}: one more.`) : T(`${ans}, ${n}: satu kurang.`, `${ans}, ${n}: one less.`)],
  };
}

function tens(r, T) {
  if (r.chance(0.5)) {
    const k = r.int(2, 5), id = thing(r);
    return {
      q: T(`Setiap baris ada 10. Berapakah semuanya?`, `Each row has 10. How many altogether?`),
      say: T('Setiap baris ada sepuluh. Berapakah semuanya?', 'Each row has ten. How many altogether?'),
      visual: group(id, k * 10, { size: 28, cols: 10 }),
      choices: [...new Set([k * 10, (k - 1) * 10, (k + 1) * 10, k + 10].filter(v => v > 0))].sort((x, y) => x - y).map(numOpt),
      answer: k * 10,
      steps: [T(`Kira sepuluh-sepuluh: ${Array.from({ length: k }, (_, i) => (i + 1) * 10).join(', ')}.`, `Count in tens: ${Array.from({ length: k }, (_, i) => (i + 1) * 10).join(', ')}.`)],
    };
  }
  const up = r.chance(0.6);
  const start = up ? r.int(1, 5) * 10 : r.int(5, 10) * 10;
  const seq = Array.from({ length: 5 }, (_, i) => start + (up ? 10 : -10) * i);
  const hole = r.int(1, 4);
  const ans = seq[hole];
  return {
    q: T('Nombor apakah yang hilang?', 'Which number is missing?'),
    say: T('Nombor apakah yang hilang?', 'Which number is missing?'),
    visual: `<div class="numline tens">${seq.map((v, i) => `<span>${i === hole ? '?' : v}</span>`).join('')}</div>`,
    choices: [...new Set([ans, ans - 10, ans + 10, ans + 1].filter(v => v > 0 && v <= 100))].sort((x, y) => x - y).map(numOpt),
    answer: ans,
    steps: [up ? T('Pola ini naik sepuluh-sepuluh.', 'This pattern goes up in tens.') : T('Pola ini turun sepuluh-sepuluh.', 'This pattern goes down in tens.'), seq.join(', ')],
  };
}

/* ===== MA 3 Operasi nombor (fakta asas, within 18) ===== */
function adding(r, T) {
  const a = r.int(1, 9), c = r.int(1, 9), id = thing(r);
  const story = r.chance(0.5);
  return {
    q: story ? T(`Ada ${b(a)} ${THINGS[id].ms}. Tambah ${b(c)} lagi. Berapakah semuanya?`, `There are ${b(a)} ${many(id, a, T)}. ${b(c)} more come. How many altogether?`) : `<span class="sum">${a} + ${c} = <span class="qmark">?</span></span>`,
    say: story ? T(`Ada ${a} ${THINGS[id].ms}. Tambah ${c} lagi. Berapakah semuanya?`, `There are ${a} ${many(id, a, T)}. ${c} more come. How many altogether?`) : T(`${a} tambah ${c} sama dengan berapa?`, `What is ${a} plus ${c}?`),
    visual: twoGroups(id, a, c), choices: nums(r, a + c, 2, 18), answer: a + c,
    steps: [T(`Mula dengan ${Math.max(a, c)}, kira terus: ${Array.from({ length: Math.min(a, c) }, (_, i) => Math.max(a, c) + i + 1).join(', ')}.`, `Start at ${Math.max(a, c)} and count on: ${Array.from({ length: Math.min(a, c) }, (_, i) => Math.max(a, c) + i + 1).join(', ')}.`), `${a} + ${c} = ${a + c}`],
  };
}

function subtracting(r, T) {
  const ans = r.int(0, 9), c = r.int(1, 9), a = ans + c, id = thing(r);
  if (a > 18) return subtracting(r, T);
  const story = r.chance(0.5);
  return {
    q: story ? T(`Ada ${b(a)} ${THINGS[id].ms}. ${b(c)} diambil. Tinggal berapa?`, `There are ${b(a)} ${many(id, a, T)}. ${b(c)} are taken away. How many are left?`) : `<span class="sum">${a} − ${c} = <span class="qmark">?</span></span>`,
    say: story ? T(`Ada ${a} ${THINGS[id].ms}. ${c} diambil. Tinggal berapa?`, `There are ${a} ${many(id, a, T)}. ${c} are taken away. How many are left?`) : T(`${a} tolak ${c} sama dengan berapa?`, `What is ${a} take away ${c}?`),
    visual: group(id, a, { size: a > 10 ? 38 : 48, cols: a > 10 ? 9 : 5, cross: c }), choices: nums(r, ans, 0, 18), answer: ans,
    steps: [T(`Pangkah ${c}, kemudian kira yang tinggal.`, `Cross out ${c}, then count the ones left.`), `${a} − ${c} = ${ans}`],
  };
}

/* ===== MA 4 Nilai wang ===== */
const COINS = ['5 sen', '10 sen', '20 sen', '50 sen'];
const NOTES = [1, 5, 10, 20, 50, 100];
const moneyPic = v => (typeof v === 'string' ? coin(parseInt(v, 10), 86) : note(v, 140));
const moneyName = v => (typeof v === 'string' ? v : `RM${v}`);
const moneyValue = v => (typeof v === 'string' ? parseInt(v, 10) : v * 100); // in sen

function knowMoney(r, T) {
  const pool = [...COINS, ...NOTES];
  const v = r.pick(pool);
  if (r.chance(0.5)) {
    const opts = [v, ...r.shuffle(pool.filter(x => x !== v)).slice(0, 3)];
    return {
      q: T('Berapakah nilai wang ini?', 'How much is this money worth?'),
      say: T('Berapakah nilai wang ini?', 'How much is this money worth?'),
      visual: `<div class="pre-row">${moneyPic(v)}</div>`,
      choices: r.shuffle(opts).map(x => wordOpt(`<span class="num">${moneyName(x)}</span>`, moneyName(x))), answer: moneyName(v),
      steps: [typeof v === 'string' ? T(`Ini syiling ${v}.`, `This is a ${v} coin.`) : T(`Ini wang kertas RM${v}.`, `This is a RM${v} note.`)],
    };
  }
  const opts = [v, ...r.shuffle(pool.filter(x => x !== v)).slice(0, 2)];
  return {
    q: T(`Tunjukkan ${b(moneyName(v))}.`, `Show ${b(moneyName(v))}.`),
    say: T(`Tunjukkan ${typeof v === 'string' ? v : `${v} ringgit`}.`, `Show ${typeof v === 'string' ? v : `${v} ringgit`}.`),
    choices: r.shuffle(opts).map(x => wordOpt(moneyPic(x), moneyName(x))), answer: moneyName(v),
    steps: [T(`Cari nombor ${moneyName(v).replace(' sen', '').replace('RM', '')} pada wang itu.`, `Look for the number ${moneyName(v).replace(' sen', '').replace('RM', '')} on the money.`)],
  };
}

function orderMoney(r, T) {
  const coins = r.chance(0.5);
  const pool = coins ? COINS : NOTES;
  const pick = r.shuffle(pool).slice(0, 3);
  const most = r.chance(0.5);
  const ans = pick.reduce((x, y) => ((moneyValue(y) > moneyValue(x)) === most ? y : x));
  return {
    q: most ? T('Yang manakah <b>paling banyak</b> nilainya?', 'Which one is worth <b>the most</b>?') : T('Yang manakah <b>paling sedikit</b> nilainya?', 'Which one is worth <b>the least</b>?'),
    say: most ? T('Yang manakah paling banyak nilainya?', 'Which one is worth the most?') : T('Yang manakah paling sedikit nilainya?', 'Which one is worth the least?'),
    choices: pick.map(x => wordOpt(moneyPic(x), moneyName(x))), answer: moneyName(ans),
    steps: [T('Susun ikut nilai:', 'Put them in order of value:') + ` ${[...pick].sort((x, y) => moneyValue(x) - moneyValue(y)).map(moneyName).join(', ')}`],
  };
}

function useMoney(r, T) {
  const id = thing(r);
  if (r.chance(0.5)) {
    const price = r.int(2, 10);
    return {
      q: T(`Harga sebiji ${THINGS[id].ms} ialah ${b(`RM${price}`)}. Berapa keping wang kertas RM1 perlu dibayar?`, `A ${THINGS[id].en} costs ${b(`RM${price}`)}. How many RM1 notes do you pay?`),
      say: T(`Harga sebiji ${THINGS[id].ms} ialah ${price} ringgit. Berapa keping wang kertas satu ringgit perlu dibayar?`, `A ${THINGS[id].en} costs ${price} ringgit. How many one ringgit notes do you pay?`),
      visual: `<div class="pre-row">${note(1, 110)}<span class="times">× ?</span></div>`,
      choices: nums(r, price, 1, 12), answer: price,
      steps: [T(`RM${price} = ${price} keping RM1.`, `RM${price} = ${price} notes of RM1.`)],
    };
  }
  const a = r.pick([1, 5]), c = r.pick([1, 1, 5, 10]);
  if (a + c > 18) return useMoney(r, T);
  return {
    q: T('Berapakah jumlah wang ini?', 'How much money is this altogether?'),
    say: T('Berapakah jumlah wang ini?', 'How much money is this altogether?'),
    visual: `<div class="pre-row">${note(a, 120)}<span class="times">+</span>${note(c, 120)}</div>`,
    choices: [...new Set([a + c, a + c - 1, a + c + 1, Math.max(a, c)])].filter(v => v > 0).sort((x, y) => x - y).map(v => wordOpt(`<span class="num">RM${v}</span>`, v)),
    answer: a + c,
    steps: [`RM${a} + RM${c} = RM${a + c}`],
  };
}

/* ===== MA 5 Masa dan waktu ===== */
const DAYS = { ms: ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'], en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] };
const MONTHS = { ms: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const DT = Object.keys(DAYTIMES);
function timesOfDay(r, T) {
  if (r.chance(0.5)) {
    const t = r.pick(DT);
    return {
      q: T('Waktu apakah ini?', 'What time of day is this?'),
      say: T('Waktu apakah ini?', 'What time of day is this?'),
      visual: sky(t), choices: DT.map(x => wordOpt(T(DAYTIMES[x].ms, DAYTIMES[x].en), x)), answer: t,
      steps: [{ pagi: T('Matahari baru terbit.', 'The sun is just coming up.'), tengahari: T('Matahari tinggi di atas kepala.', 'The sun is high up in the sky.'), petang: T('Matahari hendak terbenam.', 'The sun is going down.'), malam: T('Ada bulan dan bintang. Langit gelap.', 'There is a moon and stars. The sky is dark.') }[t]],
    };
  }
  const ev = r.pick([
    ['pagi', 'Bilakah kita bersarapan?', 'When do we eat breakfast?'],
    ['malam', 'Bilakah kita tidur?', 'When do we go to sleep?'],
    ['tengahari', 'Bilakah kita makan tengah hari?', 'When do we eat lunch?'],
    ['petang', 'Bilakah kita bermain di taman selepas sekolah?', 'When do we play in the park after school?'],
    ['pagi', 'Bilakah kita pergi ke sekolah?', 'When do we go to school?'],
  ]);
  return {
    q: T(ev[1], ev[2]), say: T(ev[1], ev[2]),
    choices: DT.map(x => wordOpt(`${sky(x)}<span>${T(DAYTIMES[x].ms, DAYTIMES[x].en)}</span>`, x)), answer: ev[0],
    steps: [T(`Kita biasanya melakukannya pada waktu ${DAYTIMES[ev[0]].ms}.`, `We usually do it in the ${DAYTIMES[ev[0]].en}.`)],
  };
}

function daysMonths(r, T, L) {
  const kind = r.pick(['dayAfter', 'dayBefore', 'tomorrow', 'monthAfter']);
  if (kind === 'monthAfter') {
    const m = r.int(0, 10), ans = MONTHS[L][m + 1];
    const opts = r.shuffle([ans, MONTHS[L][m], MONTHS[L][(m + 2) % 12], MONTHS[L][(m + 11) % 12]]);
    return {
      q: T(`Bulan apakah <b>selepas</b> ${b(MONTHS.ms[m])}?`, `Which month comes <b>after</b> ${b(MONTHS.en[m])}?`),
      say: T(`Bulan apakah selepas ${MONTHS.ms[m]}?`, `Which month comes after ${MONTHS.en[m]}?`),
      choices: [...new Set(opts)].map(x => wordOpt(x)), answer: ans,
      steps: [T('Ada 12 bulan dalam setahun.', 'There are 12 months in a year.'), MONTHS[L].slice(Math.max(0, m - 1), m + 3).join(', ')],
    };
  }
  const d = r.int(0, 6);
  const step = kind === 'dayBefore' ? -1 : 1;
  const ans = DAYS[L][(d + step + 7) % 7];
  const opts = [...new Set([ans, DAYS[L][d], DAYS[L][(d - step + 7) % 7], DAYS[L][(d + 2 * step + 7) % 7]])];
  const q = kind === 'dayAfter' ? T(`Hari apakah <b>selepas</b> ${b(DAYS.ms[d])}?`, `Which day comes <b>after</b> ${b(DAYS.en[d])}?`)
    : kind === 'dayBefore' ? T(`Hari apakah <b>sebelum</b> ${b(DAYS.ms[d])}?`, `Which day comes <b>before</b> ${b(DAYS.en[d])}?`)
      : T(`Hari ini hari ${b(DAYS.ms[d])}. <b>Esok</b> hari apa?`, `Today is ${b(DAYS.en[d])}. What day is it <b>tomorrow</b>?`);
  return {
    q, say: q.replace(/<[^>]+>/g, ''),
    choices: r.shuffle(opts).map(x => wordOpt(x)), answer: ans,
    steps: [T('Ada 7 hari dalam seminggu: Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad.', 'There are 7 days in a week: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.')],
  };
}

function oclock(r, T) {
  const h = r.int(1, 12);
  const set = new Set([h]);
  while (set.size < 3) set.add(r.pick([((h + 1) % 12) || 12, ((h + 11) % 12) || 12, ((h + 6) % 12) || 12, 12 - h || 12]));
  return {
    q: T('Pukul berapakah sekarang?', 'What time is it?'),
    say: T('Pukul berapakah sekarang?', 'What time is it?'),
    visual: clock(h),
    choices: [...set].sort((x, y) => x - y).map(x => wordOpt(T(`pukul ${x}`, `${x} o'clock`), x)), answer: h,
    steps: [T('Jarum panjang (merah) menunjuk ke 12.', 'The long hand (red) points to 12.'), T(`Jarum pendek menunjuk ke ${h}. Jadi, pukul ${h}.`, `The short hand points to ${h}. So it is ${h} o'clock.`)],
  };
}

/* ===== MA 6 Bentuk dan ruang ===== */
const POS = Object.keys(PLACES);
function positions(r, T) {
  const pos = r.pick(POS);
  // in the pictures "out of" and "next to" look alike, so they never appear together
  const pool = POS.filter(p => p !== pos && !(pos === 'luar' && p === 'sebelah') && !(pos === 'sebelah' && p === 'luar'));
  const opts = [pos, ...r.shuffle(pool).slice(0, 2)];
  if (pos === 'luar' && !opts.includes('dalam')) opts[1] = 'dalam';
  const thingWord = pos === 'bawah' ? T('meja', 'table') : T('kotak', 'box');
  return {
    q: T('Di manakah bola itu?', 'Where is the ball?'),
    say: T('Di manakah bola itu?', 'Where is the ball?'),
    visual: where(pos),
    choices: r.shuffle(opts).map(p => wordOpt(T(`di ${PLACES[p].ms}`, PLACES[p].en), p)), answer: pos,
    steps: [T(`Bola itu di ${PLACES[pos].ms} ${thingWord}.`, `The ball is ${PLACES[pos].en} the ${thingWord}.`)],
  };
}

function shapes(r, T) {
  const three = r.chance(0.5);
  const set = three ? SHAPES3 : SHAPES2;
  const ids = Object.keys(set), id = r.pick(ids);
  if (r.chance(0.5)) {
    const opts = [id, ...r.shuffle(ids.filter(x => x !== id)).slice(0, 2)];
    return {
      q: T('Apakah nama bentuk ini?', 'What is this shape called?'),
      say: T('Apakah nama bentuk ini?', 'What is this shape called?'),
      visual: `<div class="pre-row">${shape(set[id], 170)}</div>`,
      choices: r.shuffle(opts).map(x => wordOpt(T(set[x].ms, set[x].en), x)), answer: id,
      steps: [three ? T(`Ini bentuk tiga dimensi (3D): ${set[id].ms}.`, `This is a 3D shape: a ${set[id].en}.`) : T(`Ini bentuk dua dimensi (2D): ${set[id].ms}.`, `This is a 2D shape: a ${set[id].en}.`)],
    };
  }
  const opts = [id, ...r.shuffle(ids.filter(x => x !== id)).slice(0, 2)];
  return {
    q: T(`Yang manakah ${b(set[id].ms)}?`, `Which one is a ${b(set[id].en)}?`),
    say: T(`Yang manakah ${set[id].ms}?`, `Which one is a ${set[id].en}?`),
    choices: r.shuffle(opts).map(x => wordOpt(shape(set[x], 110), x)), answer: id,
    steps: [{ circle: T('Bulatan bulat dan tiada bucu.', 'A circle is round with no corners.'), triangle: T('Segi tiga ada 3 sisi.', 'A triangle has 3 sides.'), square: T('Segi empat sama ada 4 sisi yang sama panjang.', 'A square has 4 sides, all the same length.'), rectangle: T('Segi empat tepat ada 4 sisi: 2 panjang, 2 pendek.', 'A rectangle has 4 sides: 2 long, 2 short.'), sphere: T('Sfera bulat seperti bola.', 'A sphere is round like a ball.'), cube: T('Kubus seperti dadu. Semua mukanya segi empat sama.', 'A cube is like a dice. All its faces are squares.'), cuboid: T('Kuboid seperti kotak.', 'A cuboid is like a box.'), cone: T('Kon seperti topi hari jadi.', 'A cone is like a party hat.'), cylinder: T('Silinder seperti tin.', 'A cylinder is like a tin.') }[id]],
  };
}

const n = (ms, en) => ({ ms, en });
export const PRE_TOPICS = [
  {
    id: 'P1', num: 1, color: '#e86a92', title: n('Pranombor', 'Before Numbers'),
    subtopics: [
      { id: 'P1.1', label: '1.1', gen: matching, title: n('Memadankan', 'Matching'), notes: { ms: ['Padankan objek yang <b>sama</b>.', 'Padankan mengikut <b>warna</b>, <b>bentuk</b> dan <b>saiz</b>.'], en: ['Match things that are <b>the same</b>.', 'Match by <b>colour</b>, <b>shape</b> and <b>size</b>.'] } },
      { id: 'P1.2', label: '1.2', gen: compare, title: n('Membanding', 'Comparing'), notes: { ms: ['Bandingkan dua kumpulan: <b>lebih banyak</b>, <b>lebih sedikit</b> atau <b>sama banyak</b>.', 'Padankan satu dengan satu untuk membanding.'], en: ['Compare two groups: <b>more</b>, <b>fewer</b> or <b>the same</b>.', 'Match them one to one to compare.'] } },
      { id: 'P1.3', label: '1.3', gen: ordering, title: n('Menyusun mengikut saiz', 'Ordering by size'), notes: { ms: ['Susun dari <b>paling kecil</b> ke <b>paling besar</b>.'], en: ['Put things in order from <b>the smallest</b> to <b>the biggest</b>.'] } },
      { id: 'P1.4', label: '1.4', gen: patterns, title: n('Pola', 'Patterns'), notes: { ms: ['Pola ialah susunan yang <b>berulang</b>.', 'Sebut pola dengan kuat: merah, biru, merah, biru…'], en: ['A pattern is something that <b>repeats</b>.', 'Say the pattern out loud: red, blue, red, blue…'] } },
    ],
  },
  {
    id: 'P2', num: 2, color: '#4d7cfe', title: n('Konsep Nombor', 'Numbers'),
    subtopics: [
      { id: 'P2.1', label: '2.1', gen: oneToTen, title: n('Nombor 1 hingga 10', 'Numbers 1 to 10'), notes: { ms: ['Sebut, kenal dan tulis nombor 1 hingga 10.', 'Kira objek satu demi satu sambil menunjuk.', 'Kira secara menaik (1, 2, 3…) dan menurun (10, 9, 8…).'], en: ['Say, know and write the numbers 1 to 10.', 'Count things one at a time while pointing.', 'Count up (1, 2, 3…) and down (10, 9, 8…).'] } },
      { id: 'P2.2', label: '2.2', gen: zero, title: n('Sifar', 'Zero'), notes: { ms: ['<b>Sifar</b> (0) bermaksud tiada apa-apa.', 'Contoh: kotak kosong ada 0 bola.'], en: ['<b>Zero</b> (0) means nothing at all.', 'Example: an empty box has 0 balls.'] } },
      { id: 'P2.3', label: '2.3', gen: elevenToTwenty, title: n('Nombor 11 hingga 20', 'Numbers 11 to 20'), notes: { ms: ['11 hingga 20 ialah <b>10 dan beberapa lagi</b>. Contoh: 13 = 10 dan 3.', 'Kira 10 dahulu, kemudian kira terus.'], en: ['11 to 20 is <b>10 and some more</b>. Example: 13 = 10 and 3.', 'Count 10 first, then count on.'] } },
      { id: 'P2.4', label: '2.4', gen: tens, title: n('Siri 10 hingga 100', 'Counting in tens to 100'), notes: { ms: ['Kira sepuluh-sepuluh: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.', 'Kira menaik dan menurun.'], en: ['Count in tens: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.', 'Count up and down.'] } },
    ],
  },
  {
    id: 'P3', num: 3, color: '#2fb36d', title: n('Operasi Nombor', 'Adding and Taking Away'),
    subtopics: [
      { id: 'P3.1', label: '3.1', gen: adding, title: n('Tambah dalam lingkungan 18', 'Adding within 18'), notes: { ms: ['Tambah bermaksud <b>gabungkan</b> dua kumpulan.', 'Kira terus dari nombor yang lebih besar.', 'Simbol: + (tambah), = (sama dengan).'], en: ['Adding means <b>putting two groups together</b>.', 'Count on from the bigger number.', 'Symbols: + (plus), = (equals).'] } },
      { id: 'P3.2', label: '3.2', gen: subtracting, title: n('Tolak dalam lingkungan 18', 'Taking away within 18'), notes: { ms: ['Tolak bermaksud <b>keluarkan</b> sebahagian dan kira <b>baki</b>.', 'Pangkah yang diambil, kira yang tinggal.', 'Simbol: − (tolak).'], en: ['Taking away means <b>removing</b> some and counting <b>what is left</b>.', 'Cross out the ones taken, count the rest.', 'Symbol: − (minus).'] } },
    ],
  },
  {
    id: 'P4', num: 4, color: '#f2a516', title: n('Nilai Wang', 'Money'),
    subtopics: [
      { id: 'P4.1', label: '4.1', gen: knowMoney, title: n('Mengenal wang', 'Knowing our money'), notes: { ms: ['Syiling: 5 sen, 10 sen, 20 sen, 50 sen.', 'Wang kertas: RM1, RM5, RM10, RM20, RM50, RM100.'], en: ['Coins: 5 sen, 10 sen, 20 sen, 50 sen.', 'Notes: RM1, RM5, RM10, RM20, RM50, RM100.'] } },
      { id: 'P4.2', label: '4.2', gen: orderMoney, title: n('Menyusun nilai wang', 'Ordering money'), notes: { ms: ['Susun wang dari nilai <b>paling sedikit</b> ke <b>paling banyak</b>.', 'Nombor pada wang menunjukkan nilainya.'], en: ['Put money in order from <b>least</b> to <b>most</b>.', 'The number on the money shows its value.'] } },
      { id: 'P4.3', label: '4.3', gen: useMoney, title: n('Menggunakan wang', 'Using money'), notes: { ms: ['Bayar mengikut harga barang.', 'Tambah nilai wang untuk mendapat jumlah.'], en: ['Pay the price of the thing you buy.', 'Add the money to find the total.'] } },
    ],
  },
  {
    id: 'P5', num: 5, color: '#9b5de5', title: n('Masa dan Waktu', 'Time'),
    subtopics: [
      { id: 'P5.1', label: '5.1', gen: timesOfDay, title: n('Waktu dalam sehari', 'Times of the day'), notes: { ms: ['Pagi, tengah hari, petang, malam.', 'Kaitkan waktu dengan aktiviti harian: bersarapan pada waktu pagi, tidur pada waktu malam.'], en: ['Morning, noon, evening, night.', 'Link times with daily activities: breakfast in the morning, sleep at night.'] } },
      { id: 'P5.2', label: '5.2', gen: daysMonths, title: n('Hari dan bulan', 'Days and months'), notes: { ms: ['7 hari dalam seminggu: Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad.', '12 bulan dalam setahun: Januari hingga Disember.', 'Semalam, hari ini, esok.'], en: ['7 days in a week: Monday to Sunday.', '12 months in a year: January to December.', 'Yesterday, today, tomorrow.'] } },
      { id: 'P5.3', label: '5.3', gen: oclock, title: n('Waktu dalam jam', 'Telling the hour'), notes: { ms: ['Jarum panjang menunjuk ke 12.', 'Jarum pendek menunjuk ke jam. Contoh: pukul 3.'], en: ['The long hand points to 12.', 'The short hand points to the hour. Example: 3 o\'clock.'] } },
    ],
  },
  {
    id: 'P6', num: 6, color: '#ff6b4a', title: n('Bentuk dan Ruang', 'Shapes and Space'),
    subtopics: [
      { id: 'P6.1', label: '6.1', gen: positions, title: n('Kedudukan', 'Position'), notes: { ms: ['Atas, bawah, dalam, luar, depan, belakang, sebelah.'], en: ['On, under, in, out of, in front of, behind, next to.'] } },
      { id: 'P6.2', label: '6.2', gen: shapes, title: n('Bentuk 2D dan 3D', '2D and 3D shapes'), notes: { ms: ['2D: bulatan, segi tiga, segi empat sama, segi empat tepat.', '3D: sfera, kubus, kuboid, kon, silinder.'], en: ['2D: circle, triangle, square, rectangle.', '3D: sphere, cube, cuboid, cone, cylinder.'] } },
    ],
  },
];

// Shared with the Tahun 1 (KP2027) topics.
export { numOpt, wordOpt, nums, DAYS, MONTHS, COINS, moneyPic, moneyName };

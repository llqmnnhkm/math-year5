import { fmt, dec, fr, frac, mixed, gcd, NAMES, column } from '../core.js';

// Topik 2: Pecahan, Perpuluhan dan Peratus / Fractions, Decimals and Percentages (KSSR Tahun 5)

const b = s => `<b>${s}</b>`;
const proper = (r, dens = [2, 3, 4, 5, 6, 8, 10]) => {
  const d = r.pick(dens);
  let n = r.int(1, d - 1);
  while (gcd(n, d) !== 1) n = r.int(1, d - 1);
  return [n, d];
};
const simplifyStep = (n, d, T) => {
  const g = gcd(n, d);
  if (g === 1) return null;
  return T(`Permudahkan: bahagi pengangka dan penyebut dengan ${g}.`, `Simplify: divide the top and bottom by ${g}.`) + ` ${fr(n, d)} = ${fr(n / g, d / g)}`;
};
const toMixedStep = (n, d, T) => {
  const g = gcd(n, d); n /= g; d /= g;
  if (n < d || d === 1) return null;
  return T(`Tukar kepada nombor bercampur: ${n} ÷ ${d} = ${Math.floor(n / d)} baki ${n % d}.`, `Change to a mixed number: ${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`) + ` ${fr(n, d)} = ${frac(n, d)}`;
};

/* 2.1 Multiplying fractions */
function mulFractions(r, T) {
  const kind = r.pick(['ofWhole', 'whole', 'proper', 'mixedWhole', 'mixedProper']);
  if (kind === 'ofWhole') {
    const [n, d] = proper(r);
    const whole = d * r.int(2, 30);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fr(n, d)} × ${whole}`)}`,
      steps: [`${whole} ÷ ${d} = ${whole / d}`, `${whole / d} × ${n} = ${(whole / d) * n}`],
      ans: b((whole / d) * n),
    };
  }
  if (kind === 'whole') {
    const [n, d] = proper(r);
    const w = r.int(2, 9);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${w} × ${fr(n, d)}`)}`,
      steps: [T('Darab nombor bulat dengan pengangka.', 'Multiply the whole number by the numerator (top).') + ` ${w} × ${fr(n, d)} = ${fr(w * n, d)}`, simplifyStep(w * n, d, T), toMixedStep(w * n, d, T)].filter(Boolean),
      ans: b(frac(w * n, d)),
    };
  }
  if (kind === 'proper') {
    const [n1, d1] = proper(r), [n2, d2] = proper(r);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fr(n1, d1)} × ${fr(n2, d2)}`)}`,
      steps: [T('Darab pengangka dengan pengangka, penyebut dengan penyebut.', 'Multiply top × top and bottom × bottom.') + ` ${fr(`${n1} × ${n2}`, `${d1} × ${d2}`)} = ${fr(n1 * n2, d1 * d2)}`, simplifyStep(n1 * n2, d1 * d2, T)].filter(Boolean),
      ans: b(frac(n1 * n2, d1 * d2)),
    };
  }
  const [n, d] = proper(r, [2, 3, 4, 5, 6]);
  const w = r.int(1, 4), top = w * d + n;
  if (kind === 'mixedWhole') {
    const k = r.int(2, 6);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${mixed(w, n, d)} × ${k}`)}`,
      steps: [
        T('Tukar nombor bercampur kepada pecahan tak wajar.', 'Change the mixed number into an improper fraction.') + ` ${mixed(w, n, d)} = ${fr(`${w} × ${d} + ${n}`, d)} = ${fr(top, d)}`,
        `${fr(top, d)} × ${k} = ${fr(top * k, d)}`, simplifyStep(top * k, d, T), toMixedStep(top * k, d, T),
      ].filter(Boolean),
      ans: b(frac(top * k, d)),
    };
  }
  const [n2, d2] = proper(r);
  return {
    q: T('Hitung:', 'Work out:') + ` ${b(`${mixed(w, n, d)} × ${fr(n2, d2)}`)}`,
    steps: [
      T('Tukar nombor bercampur kepada pecahan tak wajar.', 'Change the mixed number into an improper fraction.') + ` ${mixed(w, n, d)} = ${fr(top, d)}`,
      `${fr(top, d)} × ${fr(n2, d2)} = ${fr(top * n2, d * d2)}`, simplifyStep(top * n2, d * d2, T), toMixedStep(top * n2, d * d2, T),
    ].filter(Boolean),
    ans: b(frac(top * n2, d * d2)),
  };
}

/* 2.2 Decimals */
function decimals(r, T) {
  const kind = r.pick(['round', 'add', 'sub', 'mulWhole', 'mul10', 'div', 'div10']);
  if (kind === 'round') {
    const dp = r.pick([1, 2]);
    const x = dec(r.int(1000, 99999) / 1000);
    const ans = (Math.round(x * 10 ** dp + 1e-9) / 10 ** dp).toFixed(dp);
    const nextDigit = String(x.toFixed(3)).split('.')[1][dp];
    return {
      q: T(`Bundarkan ${b(x.toFixed(3))} kepada ${dp} tempat perpuluhan.`, `Round ${b(x.toFixed(3))} to ${dp} decimal place${dp > 1 ? 's' : ''}.`),
      steps: [
        T(`Lihat digit di tempat perpuluhan ke-${dp + 1}: ${b(nextDigit)}.`, `Look at the digit in decimal place ${dp + 1}: ${b(nextDigit)}.`),
        nextDigit >= 5 ? T(`${nextDigit} ≥ 5, jadi tambah 1 pada digit sebelumnya.`, `${nextDigit} is 5 or more, so add 1 to the digit before it.`) : T(`${nextDigit} < 5, jadi kekalkan digit sebelumnya.`, `${nextDigit} is less than 5, so keep the digit before it.`),
      ],
      ans: b(ans),
    };
  }
  if (kind === 'add' || kind === 'sub') {
    let a = dec(r.int(100, 99999) / r.pick([10, 100, 1000])), c = dec(r.int(100, 99999) / r.pick([10, 100, 1000]));
    if (kind === 'sub' && a < c) [a, c] = [c, a];
    if (a === c) c = dec(c / 10);
    const res = kind === 'add' ? dec(a + c) : dec(a - c);
    const dp = Math.max(...[a, c].map(v => (String(v).split('.')[1] || '').length));
    const s = v => v.toFixed(dp);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} ${kind === 'add' ? '+' : '−'} ${fmt(c)}`)}`,
      steps: [T('Susun supaya titik perpuluhan sebaris. Isi tempat kosong dengan 0.', 'Line up the decimal points. Fill the empty places with 0.'), column([s(a), s(c)], kind === 'add' ? '+' : '−', s(res))],
      ans: b(fmt(res)),
    };
  }
  if (kind === 'mulWhole') {
    const a = dec(r.int(101, 9999) / 100), k = r.chance(0.5) ? r.int(2, 9) : r.int(11, 25);
    const res = dec(a * k);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} × ${k}`)}`,
      steps: [T(`Darab seperti nombor bulat: ${Math.round(a * 100)} × ${k} = ${fmt(Math.round(a * 100) * k)}.`, `Multiply as whole numbers: ${Math.round(a * 100)} × ${k} = ${fmt(Math.round(a * 100) * k)}.`), T('Letak semula titik perpuluhan: 2 tempat perpuluhan.', 'Put the decimal point back: 2 decimal places.')],
      ans: b(fmt(res)),
    };
  }
  if (kind === 'mul10' || kind === 'div10') {
    const m = r.pick([10, 100, 1000]), z = String(m).length - 1;
    let a, res;
    do { a = dec(r.int(1, 99999) / r.pick([10, 100, 1000])); res = kind === 'mul10' ? dec(a * m) : dec(a / m); } while (String(res).split('.')[1]?.length > 3 || res >= 100000);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} ${kind === 'mul10' ? '×' : '÷'} ${fmt(m)}`)}`,
      steps: [kind === 'mul10'
        ? T(`Darab dengan ${fmt(m)}: alihkan titik perpuluhan ${z} tempat ke <b>kanan</b>.`, `× ${fmt(m)}: move the decimal point ${z} place${z > 1 ? 's' : ''} to the <b>right</b>.`)
        : T(`Bahagi dengan ${fmt(m)}: alihkan titik perpuluhan ${z} tempat ke <b>kiri</b>.`, `÷ ${fmt(m)}: move the decimal point ${z} place${z > 1 ? 's' : ''} to the <b>left</b>.`)],
      ans: b(fmt(res)),
    };
  }
  // div by 1 or 2 digit, exact to at most 3 decimal places
  const k = r.chance(0.6) ? r.int(2, 9) : r.int(11, 20);
  const res = dec(r.int(101, 9999) / 100), a = dec(res * k);
  return {
    q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} ÷ ${k}`)}`,
    steps: [T('Bahagi seperti biasa. Letak titik perpuluhan pada jawapan tepat di atas titik perpuluhan nombor yang dibahagi.', 'Divide as usual. Put the decimal point in the answer straight above the decimal point of the number being divided.'), T(`Semak: ${fmt(res)} × ${k} = ${fmt(a)}`, `Check: ${fmt(res)} × ${k} = ${fmt(a)}`)],
    ans: b(fmt(res)),
  };
}

/* 2.3 Percentages (including over 100%) */
const PCT = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90]];
function percent(r, T) {
  const kind = r.pick(['toPct', 'toMixed', 'of', 'of']);
  const [n, d, p] = r.pick(PCT), w = r.int(1, 3), pct = w * 100 + p;
  if (kind === 'toPct') {
    return {
      q: T(`Tukar ${b(mixed(w, n, d))} kepada peratus.`, `Change ${b(mixed(w, n, d))} into a percentage.`),
      steps: [
        T(`${w} = ${w * 100}%`, `${w} whole${w > 1 ? 's' : ''} = ${w * 100}%`),
        `${fr(n, d)} = ${fr(n * (100 / d), 100)} = ${p}%`,
        `${w * 100}% + ${p}% = ${pct}%`,
      ],
      ans: b(`${pct}%`),
    };
  }
  if (kind === 'toMixed') {
    return {
      q: T(`Tukar ${b(`${pct}%`)} kepada nombor bercampur dalam bentuk termudah.`, `Change ${b(`${pct}%`)} into a mixed number in its simplest form.`),
      steps: [`${pct}% = ${fr(pct, 100)}`, `= ${mixed(w, p, 100)}`, simplifyStep(p, 100, T)].filter(Boolean),
      ans: b(mixed(w, n, d)),
    };
  }
  const big = r.chance(0.6);
  const P = big ? pct : p;
  const step = 100 / gcd(P, 100);
  const qty = step * r.int(2, Math.max(2, Math.floor(400 / step)));
  const ans = (P * qty) / 100;
  return {
    q: T(`Hitung ${b(`${P}%`)} daripada ${b(fmt(qty))}.`, `Work out ${b(`${P}%`)} of ${b(fmt(qty))}.`),
    steps: [`${P}% × ${fmt(qty)} = ${fr(P, 100)} × ${fmt(qty)}`, `= ${fr(P * qty, 100)} = ${fmt(ans)}`, ...(P > 100 ? [T(`Peratus melebihi 100%, jadi jawapan lebih besar daripada ${fmt(qty)}.`, `The percentage is more than 100%, so the answer is bigger than ${fmt(qty)}.`)] : [])],
    ans: b(fmt(ans)),
  };
}

/* 2.4 Problem solving */
function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 3);
  if (kind === 0) {
    const [n, d] = proper(r, [3, 4, 5, 8]);
    const total = d * r.int(6, 40);
    return {
      q: T(`${name} ada ${b(total)} biji manik. ${b(fr(n, d))} daripadanya berwarna merah. Berapakah manik yang <b>bukan</b> merah?`, `${name} has ${b(total)} beads. ${b(fr(n, d))} of them are red. How many beads are <b>not</b> red?`),
      steps: [`${fr(n, d)} × ${total} = ${(total / d) * n}`, `${total} − ${(total / d) * n} = ${total - (total / d) * n}`],
      ans: b(`${total - (total / d) * n} ${T('biji', 'beads')}`),
    };
  }
  if (kind === 1) {
    const each = dec(r.int(105, 950) / 100), k = r.int(3, 12);
    return {
      q: T(`Seutas reben panjangnya ${b(`${fmt(dec(each * k))} m`)}. Reben itu dipotong kepada ${b(k)} bahagian yang sama panjang. Berapakah panjang setiap bahagian?`, `A ribbon is ${b(`${fmt(dec(each * k))} m`)} long. It is cut into ${b(k)} equal pieces. How long is each piece?`),
      steps: [`${fmt(dec(each * k))} ÷ ${k} = ${fmt(each)}`],
      ans: b(`${fmt(each)} m`),
    };
  }
  if (kind === 2) {
    const [n, d, p] = r.pick(PCT);
    const pupils = (100 / gcd(p, 100)) * r.int(3, 12);
    return {
      q: T(`Terdapat ${b(pupils)} orang murid. ${b(`${p}%`)} daripada mereka menyertai kelab sains. Berapakah murid yang menyertai kelab sains?`, `There are ${b(pupils)} pupils. ${b(`${p}%`)} of them join the science club. How many pupils join the science club?`),
      steps: [`${p}% × ${pupils} = ${fr(p, 100)} × ${pupils} = ${(p * pupils) / 100}`],
      ans: b(`${(p * pupils) / 100} ${T('orang murid', 'pupils')}`),
    };
  }
  const kg = dec(r.int(12, 95) / 10), used = dec(r.int(2, Math.floor(kg * 10) - 2) / 10), bags = r.int(2, 5);
  return {
    q: T(`Ibu membeli ${b(bags)} beg tepung. Setiap beg ${b(`${fmt(kg)} kg`)}. Ibu menggunakan ${b(`${fmt(used)} kg`)} tepung. Berapakah tepung yang tinggal?`, `Mother buys ${b(bags)} bags of flour. Each bag is ${b(`${fmt(kg)} kg`)}. She uses ${b(`${fmt(used)} kg`)}. How much flour is left?`),
    steps: [`${fmt(kg)} × ${bags} = ${fmt(dec(kg * bags))}`, `${fmt(dec(kg * bags))} − ${fmt(used)} = ${fmt(dec(kg * bags - used))}`],
    ans: b(`${fmt(dec(kg * bags - used))} kg`),
  };
}

export default {
  id: 2,
  color: '#f4a261',
  title: { ms: 'Pecahan, Perpuluhan dan Peratus', en: 'Fractions, Decimals and Percentages' },
  subtopics: [
    {
      id: '2.1', gen: mulFractions,
      title: { ms: 'Darab pecahan', en: 'Multiplying fractions' },
      notes: {
        ms: ['Pecahan × nombor bulat: <b>darab pengangka</b> dengan nombor bulat. Contoh: 3 × ⅖ = ⁶⁄₅ = 1⅕.', 'Pecahan × pecahan: darab <b>pengangka × pengangka</b> dan <b>penyebut × penyebut</b>.', 'Nombor bercampur: tukar dahulu kepada <b>pecahan tak wajar</b>.', 'Tulis jawapan dalam <b>bentuk termudah</b>.'],
        en: ['Fraction × whole number: <b>multiply the numerator</b> by the whole number. Example: 3 × ⅖ = ⁶⁄₅ = 1⅕.', 'Fraction × fraction: multiply <b>top × top</b> and <b>bottom × bottom</b>.', 'Mixed numbers: change them into <b>improper fractions</b> first.', 'Give the answer in its <b>simplest form</b>.'],
      },
    },
    {
      id: '2.2', gen: decimals,
      title: { ms: 'Perpuluhan', en: 'Decimals' },
      notes: {
        ms: ['Bundarkan: lihat digit selepas tempat yang dikehendaki. 5 atau lebih, tambah 1.', 'Tambah dan tolak: susun supaya <b>titik perpuluhan sebaris</b>.', '× 10, 100, 1 000: titik perpuluhan bergerak 1, 2, 3 tempat ke <b>kanan</b>.', '÷ 10, 100, 1 000: titik perpuluhan bergerak 1, 2, 3 tempat ke <b>kiri</b>.'],
        en: ['Rounding: look at the digit after the place you want. 5 or more, add 1.', 'Adding and subtracting: <b>line up the decimal points</b>.', '× 10, 100, 1 000: the decimal point moves 1, 2, 3 places to the <b>right</b>.', '÷ 10, 100, 1 000: the decimal point moves 1, 2, 3 places to the <b>left</b>.'],
      },
    },
    {
      id: '2.3', gen: percent,
      title: { ms: 'Peratus', en: 'Percentages' },
      notes: {
        ms: ['Peratus bermaksud <b>per seratus</b>. 1 = 100%.', 'Nombor bercampur ke peratus: nombor bulat × 100%, tambah pecahan sebagai peratus. Contoh: 1¼ = 100% + 25% = 125%.', 'Peratus melebihi 100% bermaksud <b>lebih daripada satu keseluruhan</b>.', 'Peratus daripada kuantiti: tukar peratus kepada pecahan per 100, kemudian darab.'],
        en: ['Percent means <b>out of a hundred</b>. 1 whole = 100%.', 'Mixed number to percentage: wholes × 100%, plus the fraction as a percentage. Example: 1¼ = 100% + 25% = 125%.', 'A percentage over 100% means <b>more than one whole</b>.', 'Percentage of a quantity: write the percentage as a fraction over 100, then multiply.'],
      },
    },
    {
      id: '2.4', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['Kenal pasti sama ada soalan melibatkan pecahan, perpuluhan atau peratus.', '"Daripada" biasanya bermaksud <b>darab</b>.', 'Selesaikan langkah demi langkah dan tulis unit pada jawapan.'],
        en: ['Decide whether the question uses fractions, decimals or percentages.', '"Of" usually means <b>multiply</b>.', 'Solve it step by step and write the unit in the answer.'],
      },
    },
  ],
};

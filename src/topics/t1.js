import { fmt, column, longMul, longDiv, words, PLACES, NEAREST, isPrime, NAMES } from '../core.js';

// Topik 1: Nombor Bulat dan Operasi / Whole Numbers and Operations (KSSR Tahun 5)
// Every generator gets r (seeded random), T(ms, en) to pick the language, and L ('ms' | 'en').

const six = r => r.int(100000, 999999);
const b = s => `<b>${s}</b>`;

/* 1.1 Number values up to 1 000 000 */
function values(r, T, L) {
  const kind = r.pick(['words', 'numeral', 'digit', 'place', 'partition', 'order']);
  if (kind === 'words' || kind === 'numeral') {
    let n = six(r);
    if (r.chance(0.3)) n = Math.floor(n / 1000) * 1000 + r.int(0, 99); // zeros inside are the tricky ones
    if (r.chance(0.1)) n = 1000000;
    const th = Math.floor(n / 1000), rest = n % 1000;
    const steps = n === 1000000
      ? [T('1 000 000 dibaca <i>satu juta</i>.', '1 000 000 is read <i>one million</i>.')]
      : [
        T(`Bahagikan kepada dua bahagian: ${b(fmt(th))} ribu dan ${b(fmt(rest))}.`, `Split it into two parts: ${b(fmt(th))} thousand and ${b(fmt(rest))}.`),
        T(`${fmt(th)} ribu → <i>${words(th * 1000, 'ms')}</i>`, `${fmt(th)} thousand → <i>${words(th * 1000, 'en')}</i>`),
        ...(rest ? [`${fmt(rest)} → <i>${words(rest, L)}</i>`] : []),
      ];
    if (kind === 'words') {
      return {
        q: T(`Tulis nombor ini dalam perkataan: ${b(fmt(n))}`, `Write this number in words: ${b(fmt(n))}`),
        steps,
        ans: `<i>${words(n, L)}</i>`,
      };
    }
    return {
      q: T(`Tulis dalam angka: <i>${words(n, 'ms')}</i>`, `Write in numerals: <i>${words(n, 'en')}</i>`),
      steps: n === 1000000 ? steps : [
        T('Cari perkataan <i>ribu</i>. Bahagian sebelum <i>ribu</i> ialah bilangan ribu.', 'Find the word <i>thousand</i>. The part before it is the number of thousands.'),
        T(`<i>${words(th * 1000, 'ms')}</i> → ${fmt(th)} ribu`, `<i>${words(th * 1000, 'en')}</i> → ${fmt(th)} thousand`),
        ...(rest ? [`<i>${words(rest, L)}</i> → ${fmt(rest).padStart(3, '0')}`] : [T('Tiada bahagian selepas <i>ribu</i>, jadi tulis 000.', 'Nothing comes after <i>thousand</i>, so write 000.')]),
        T(`Gabungkan: ${fmt(th)} dan ${String(rest).padStart(3, '0')} → ${fmt(n)}`, `Put them together: ${fmt(th)} and ${String(rest).padStart(3, '0')} → ${fmt(n)}`),
      ],
      ans: b(fmt(n)),
    };
  }
  if (kind === 'digit' || kind === 'place') {
    let n, s, pos;
    do { n = six(r); s = String(n); pos = r.int(0, 5); } while (s.split(s[pos]).length !== 2 || s[pos] === '0');
    const d = s[pos], place = PLACES[5 - pos];
    if (kind === 'place') {
      return {
        q: T(`Nyatakan nilai tempat bagi digit ${b(d)} dalam ${b(fmt(n))}.`, `State the place value of the digit ${b(d)} in ${b(fmt(n))}.`),
        steps: [
          T('Dari kanan: sa, puluh, ratus, ribu, puluh ribu, ratus ribu.', 'From the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands.'),
          T(`Digit ${d} berada di tempat ke-${6 - pos} dari kanan.`, `The digit ${d} is in position ${6 - pos} from the right.`),
        ],
        ans: b(T(place.ms, place.en)),
      };
    }
    return {
      q: T(`Nyatakan nilai digit ${b(d)} dalam ${b(fmt(n))}.`, `State the value of the digit ${b(d)} in ${b(fmt(n))}.`),
      steps: [
        T(`Digit ${d} berada di tempat ${b(place.ms)}.`, `The digit ${d} is in the ${b(place.en)} place.`),
        `${d} × ${fmt(place.v)} = ${fmt(d * place.v)}`,
      ],
      ans: b(fmt(d * place.v)),
    };
  }
  if (kind === 'partition') {
    let n;
    do { n = six(r); } while (!String(n).includes('0'));
    const parts = String(n).split('').map((d, i) => d * 10 ** (5 - i)).filter(Boolean);
    return {
      q: T(`Cerakinkan ${b(fmt(n))} mengikut nilai tempat.`, `Partition ${b(fmt(n))} by place value.`),
      steps: [
        T('Tulis nilai setiap digit. Digit 0 tidak perlu ditulis.', 'Write the value of each digit. Digits that are 0 can be left out.'),
        ...String(n).split('').map((d, i) => `${d} → ${fmt(d * 10 ** (5 - i))}`),
      ],
      ans: b(parts.map(fmt).join(' + ')),
    };
  }
  // order
  const base = r.int(10, 98) * 10000;
  const ns = new Set();
  while (ns.size < 4) ns.add(base + r.int(0, 3) * 1000 + r.int(0, 9) * 100 + r.int(0, 99));
  const list = r.shuffle([...ns]);
  const up = r.chance(0.5);
  const sorted = [...list].sort((x, y) => (up ? x - y : y - x));
  return {
    q: T(`Susun nombor berikut mengikut tertib ${up ? 'menaik' : 'menurun'}:<br>${b(list.map(fmt).join(', &nbsp; '))}`, `Arrange these numbers in ${up ? 'ascending' : 'descending'} order:<br>${b(list.map(fmt).join(', &nbsp; '))}`),
    steps: [
      T('Bandingkan digit dari kiri: ratus ribu, kemudian puluh ribu, ribu dan seterusnya.', 'Compare digits from the left: hundred thousands first, then ten thousands, thousands and so on.'),
      T(`Semua nombor bermula dengan ${fmt(base).slice(0, 2)}, jadi bandingkan digit ribu, kemudian ratus.`, `All the numbers start with ${fmt(base).slice(0, 2)}, so compare the thousands digit, then the hundreds.`),
    ],
    ans: b(sorted.map(fmt).join(', &nbsp; ')),
  };
}

/* 1.2 Prime numbers up to 100 */
function primes(r, T) {
  if (r.chance(0.5)) {
    const lo = r.int(1, 8) * 10, hi = lo + r.pick([10, 20]);
    const ps = [];
    for (let k = lo + 1; k < hi; k++) if (isPrime(k)) ps.push(k);
    const odd = [];
    for (let k = lo + 1; k < hi; k++) if (k % 2 && !isPrime(k)) odd.push(k);
    return {
      q: T(`Senaraikan semua nombor perdana di antara ${b(lo)} dan ${b(hi)}.`, `List all the prime numbers between ${b(lo)} and ${b(hi)}.`),
      steps: [
        T('Nombor perdana hanya boleh dibahagi tepat dengan 1 dan nombor itu sendiri.', 'A prime number can only be divided exactly by 1 and itself.'),
        T('Nombor genap (kecuali 2) bukan nombor perdana. Semak nombor ganjil sahaja.', 'Even numbers (except 2) are not prime. Check the odd numbers only.'),
        ...(odd.length ? [T(`Bukan perdana: ${odd.map(k => `${k} = ${factor(k)}`).join(', ')}`, `Not prime: ${odd.map(k => `${k} = ${factor(k)}`).join(', ')}`)] : []),
      ],
      ans: b(ps.join(', ')),
    };
  }
  const n = r.chance(0.5) ? r.pick([...Array(98).keys()].map(k => k + 2).filter(isPrime).filter(k => k > 20)) : r.pick([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99]);
  const p = isPrime(n);
  return {
    q: T(`Adakah ${b(n)} nombor perdana?`, `Is ${b(n)} a prime number?`),
    steps: [
      T(`Cuba bahagi ${n} dengan 2, 3, 5 dan 7.`, `Try dividing ${n} by 2, 3, 5 and 7.`),
      p ? T(`Tiada yang boleh membahagi ${n} dengan tepat.`, `None of them divides ${n} exactly.`) : `${n} = ${factor(n)}`,
    ],
    ans: b(p ? T('Ya, nombor perdana', 'Yes, it is prime') : T(`Bukan. ${n} = ${factor(n)}`, `No. ${n} = ${factor(n)}`)),
  };
}
function factor(n) { for (const k of [2, 3, 5, 7]) if (n % k === 0) return `${k} × ${n / k}`; return `1 × ${n}`; }

/* 1.3 Rounding and estimation */
function rounding(r, T) {
  if (r.chance(0.65)) {
    const place = r.pick([10, 100, 1000, 10000, 100000]);
    let n = six(r);
    const ans = Math.round(n / place) * place;
    const look = place / 10, d = Math.floor((n % place) / look);
    const nm = NEAREST[place];
    return {
      q: T(`Bundarkan ${b(fmt(n))} kepada ${nm.ms}.`, `Round ${b(fmt(n))} to the ${nm.en}.`),
      steps: [
        T(`Lihat digit di sebelah kanan tempat yang dibundarkan: ${b(d)}.`, `Look at the digit to the right of the place you are rounding to: ${b(d)}.`),
        d >= 5 ? T(`${d} ≥ 5, jadi tambah 1 dan tukar digit di kanannya kepada 0.`, `${d} is 5 or more, so add 1 and change the digits after it to 0.`)
          : T(`${d} < 5, jadi kekalkan dan tukar digit di kanannya kepada 0.`, `${d} is less than 5, so keep it and change the digits after it to 0.`),
      ],
      ans: b(fmt(ans)),
    };
  }
  const place = r.pick([1000, 10000]);
  const a = r.int(11, 89) * place / 10 * 10 + r.int(1, place - 1), c = r.int(11, 89) * place / 10 * 10 + r.int(1, place - 1);
  const plus = r.chance(0.5);
  const [x, y] = plus ? [a, c] : [Math.max(a, c), Math.min(a, c)];
  const rx = Math.round(x / place) * place, ry = Math.round(y / place) * place;
  const est = plus ? rx + ry : rx - ry;
  return {
    q: T(`Anggarkan ${b(`${fmt(x)} ${plus ? '+' : '−'} ${fmt(y)}`)} dengan membundarkan setiap nombor kepada ${NEAREST[place].ms}.`, `Estimate ${b(`${fmt(x)} ${plus ? '+' : '−'} ${fmt(y)}`)} by rounding each number to the ${NEAREST[place].en}.`),
    steps: [`${fmt(x)} → ${fmt(rx)}`, `${fmt(y)} → ${fmt(ry)}`, `${fmt(rx)} ${plus ? '+' : '−'} ${fmt(ry)} = ${fmt(est)}`],
    ans: b(fmt(est)),
  };
}

/* 1.4 Number patterns */
function patterns(r, T) {
  const step = r.pick([1, 10, 100, 1000, 10000, 100000, 5, 50, 500, 5000, 25000, 2000, 20000, 250]);
  const up = r.chance(0.6);
  const len = 6;
  let start = step >= 100000 ? r.int(0, 3) * 100000 + r.int(0, 9) * 1000 : r.int(10000, 400000);
  if (!up) start += step * (len - 1);
  const seq = Array.from({ length: len }, (_, i) => start + (up ? 1 : -1) * step * i);
  const holes = r.shuffle([1, 2, 3, 4, 5]).slice(0, 2).sort();
  return {
    q: T('Lengkapkan pola nombor berikut:', 'Complete the number pattern:') + `<div class="seq">${seq.map((x, i) => (holes.includes(i) ? '<span class="blank">?</span>' : `<span>${fmt(x)}</span>`)).join('')}</div>`,
    steps: [
      T('Cari beza antara dua nombor bersebelahan yang diberi.', 'Find the difference between two given numbers that are next to each other.'),
      T(`Pola ini ${up ? 'menaik' : 'menurun'} ${fmt(step)} setiap kali.`, `The pattern goes ${up ? 'up' : 'down'} by ${fmt(step)} each time.`),
    ],
    ans: b(holes.map(i => fmt(seq[i])).join(T(' dan ', ' and '))),
  };
}

/* 1.5 Addition and subtraction (with unknowns) */
function addSub(r, T) {
  const kind = r.pick(['add3', 'sub2', 'unknownAdd', 'unknownSub']);
  if (kind === 'add3') {
    let a, c, d;
    do { a = r.int(10000, 600000); c = r.int(1000, 300000); d = r.int(100, 99999); } while (a + c + d > 1000000);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} + ${fmt(c)} + ${fmt(d)}`)}`,
      steps: [T('Susun dalam bentuk lazim. Tambah dari kanan (sa).', 'Write it in columns. Add from the right (ones).'), column([fmt(a), fmt(c), fmt(d)], '+', fmt(a + c + d))],
      ans: b(fmt(a + c + d)),
    };
  }
  if (kind === 'sub2') {
    const a = r.int(300000, 999999), c = r.int(10000, 200000), d = r.int(1000, a - c - 1000);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} − ${fmt(c)} − ${fmt(d)}`)}`,
      steps: [
        T('Tolak dari kiri ke kanan, satu demi satu.', 'Subtract from left to right, one at a time.'),
        column([fmt(a), fmt(c)], '−', fmt(a - c)),
        column([fmt(a - c), fmt(d)], '−', fmt(a - c - d)),
      ],
      ans: b(fmt(a - c - d)),
    };
  }
  if (kind === 'unknownAdd') {
    const x = r.int(10000, 500000), c = r.int(10000, 400000);
    return {
      q: T('Cari nilai', 'Find the value of') + ` <span class="blank">?</span>: ${b(`<span class="blank">?</span> + ${fmt(c)} = ${fmt(x + c)}`)}`,
      steps: [T('Nombor yang hilang = jumlah − nombor yang diberi.', 'Missing number = total − the number given.'), column([fmt(x + c), fmt(c)], '−', fmt(x))],
      ans: b(fmt(x)),
    };
  }
  const a = r.int(200000, 999999), x = r.int(10000, a - 10000);
  return {
    q: T('Cari nilai', 'Find the value of') + ` <span class="blank">?</span>: ${b(`${fmt(a)} − <span class="blank">?</span> = ${fmt(a - x)}`)}`,
    steps: [T(`Nombor yang ditolak = ${fmt(a)} − ${fmt(a - x)}.`, `The number taken away = ${fmt(a)} − ${fmt(a - x)}.`), column([fmt(a), fmt(a - x)], '−', fmt(x))],
    ans: b(fmt(x)),
  };
}

/* 1.6 Multiplication and division (with unknowns) */
function mulDiv(r, T) {
  const kind = r.pick(['mul2', 'mul10', 'div2', 'div10', 'unknownMul', 'unknownDiv']);
  if (kind === 'mul2') {
    let a, c;
    do { a = r.int(1000, 60000); c = r.int(12, 99); } while (a * c > 1000000 || c % 10 === 0);
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} × ${c}`)}`,
      steps: [T(`Darab dengan ${c % 10} dahulu, kemudian dengan ${c - (c % 10)}. Tambah kedua-duanya.`, `Multiply by ${c % 10} first, then by ${c - (c % 10)}. Add the two answers.`), longMul(a, c, T)],
      ans: b(fmt(a * c)),
    };
  }
  if (kind === 'mul10') {
    const m = r.pick([10, 100, 1000]);
    const a = r.int(10, Math.floor(999999 / m));
    const z = String(m).length - 1;
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} × ${fmt(m)}`)}`,
      steps: [T(`Darab dengan ${fmt(m)}: tambah ${z} sifar di hujung nombor.`, `Multiplying by ${fmt(m)}: add ${z} zero${z > 1 ? 's' : ''} to the end of the number.`)],
      ans: b(fmt(a * m)),
    };
  }
  if (kind === 'div2') {
    const c = r.int(12, 99), q = r.int(100, Math.floor(999999 / c));
    const rem = r.chance(0.35) ? r.int(1, c - 1) : 0;
    const a = q * c + rem;
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(a)} ÷ ${c}`)}`,
      steps: [
        T(`Bahagi panjang: bahagi ${c} ke dalam digit dari kiri. Darab, tolak, turunkan digit seterusnya.`, `Long division: divide ${c} into the digits from the left. Multiply, subtract, bring down the next digit.`),
        longDiv(a, c),
        T(`Semak: ${fmt(q)} × ${c}${rem ? ` + ${rem}` : ''} = ${fmt(a)}`, `Check: ${fmt(q)} × ${c}${rem ? ` + ${rem}` : ''} = ${fmt(a)}`),
      ],
      ans: b(rem ? `${fmt(q)} ${T('baki', 'remainder')} ${rem}` : fmt(q)),
    };
  }
  if (kind === 'div10') {
    const m = r.pick([10, 100, 1000]);
    const q = r.int(10, Math.floor(999999 / m));
    const z = String(m).length - 1;
    return {
      q: T('Hitung:', 'Work out:') + ` ${b(`${fmt(q * m)} ÷ ${fmt(m)}`)}`,
      steps: [T(`Bahagi dengan ${fmt(m)}: buang ${z} sifar di hujung nombor.`, `Dividing by ${fmt(m)}: remove ${z} zero${z > 1 ? 's' : ''} from the end of the number.`)],
      ans: b(fmt(q)),
    };
  }
  if (kind === 'unknownMul') {
    const c = r.int(12, 60), x = r.int(20, 9000);
    return {
      q: T('Cari nilai', 'Find the value of') + ` <span class="blank">?</span>: ${b(`<span class="blank">?</span> × ${c} = ${fmt(x * c)}`)}`,
      steps: [T('Nombor yang hilang = hasil darab ÷ nombor yang diberi.', 'Missing number = the product ÷ the number given.'), `${fmt(x * c)} ÷ ${c} = ${fmt(x)}`],
      ans: b(fmt(x)),
    };
  }
  const c = r.int(12, 60), x = r.int(20, 9000);
  return {
    q: T('Cari nilai', 'Find the value of') + ` <span class="blank">?</span>: ${b(`<span class="blank">?</span> ÷ ${c} = ${fmt(x)}`)}`,
    steps: [T('Nombor yang dibahagi = hasil bahagi × pembahagi.', 'The number divided = the answer × the divisor.'), `${fmt(x)} × ${c} = ${fmt(x * c)}`],
    ans: b(fmt(x * c)),
  };
}

/* 1.7 Mixed operations */
function mixedOps(r, T) {
  const kind = r.int(0, 5);
  let expr, steps, ans;
  if (kind === 0) { // a + b × c
    const a = r.int(1000, 90000), c = r.int(100, 9000), d = r.int(2, 9);
    ans = a + c * d; expr = `${fmt(a)} + ${fmt(c)} × ${d}`;
    steps = [`${fmt(c)} × ${d} = ${fmt(c * d)}`, `${fmt(a)} + ${fmt(c * d)} = ${fmt(ans)}`];
  } else if (kind === 1) { // a − b ÷ c
    const d = r.int(2, 9), c = r.int(100, 9000) * d, a = r.int(c / d + 1000, 99999);
    ans = a - c / d; expr = `${fmt(a)} − ${fmt(c)} ÷ ${d}`;
    steps = [`${fmt(c)} ÷ ${d} = ${fmt(c / d)}`, `${fmt(a)} − ${fmt(c / d)} = ${fmt(ans)}`];
  } else if (kind === 2) { // (a + b) × c
    const a = r.int(1000, 50000), c = r.int(1000, 40000), d = r.int(2, 9);
    ans = (a + c) * d; expr = `(${fmt(a)} + ${fmt(c)}) × ${d}`;
    steps = [`${fmt(a)} + ${fmt(c)} = ${fmt(a + c)}`, `${fmt(a + c)} × ${d} = ${fmt(ans)}`];
  } else if (kind === 3) { // (a − b) ÷ c
    const d = r.int(2, 9), diff = r.int(500, 20000) * d, c = r.int(1000, 50000);
    ans = diff / d; expr = `(${fmt(diff + c)} − ${fmt(c)}) ÷ ${d}`;
    steps = [`${fmt(diff + c)} − ${fmt(c)} = ${fmt(diff)}`, `${fmt(diff)} ÷ ${d} = ${fmt(ans)}`];
  } else if (kind === 4) { // a × b − c
    const a = r.int(100, 9999), d = r.int(2, 9), c = r.int(10, a * d - 10);
    ans = a * d - c; expr = `${fmt(a)} × ${d} − ${fmt(c)}`;
    steps = [`${fmt(a)} × ${d} = ${fmt(a * d)}`, `${fmt(a * d)} − ${fmt(c)} = ${fmt(ans)}`];
  } else { // a ÷ b + c × d
    const d1 = r.int(2, 9), a = r.int(100, 9000) * d1, c = r.int(100, 5000), d2 = r.int(2, 9);
    ans = a / d1 + c * d2; expr = `${fmt(a)} ÷ ${d1} + ${fmt(c)} × ${d2}`;
    steps = [`${fmt(a)} ÷ ${d1} = ${fmt(a / d1)}`, `${fmt(c)} × ${d2} = ${fmt(c * d2)}`, `${fmt(a / d1)} + ${fmt(c * d2)} = ${fmt(ans)}`];
  }
  return {
    q: T('Hitung:', 'Work out:') + ` ${b(expr)}`,
    steps: [
      expr.includes('(') ? T('Kira dalam kurungan dahulu.', 'Work out the brackets first.') : T('Darab dan bahagi dahulu, kemudian tambah dan tolak.', 'Multiply and divide first, then add and subtract.'),
      ...steps,
    ],
    ans: b(fmt(ans)),
  };
}

/* 1.8 Problem solving */
function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 3);
  if (kind === 0) {
    const boxes = r.int(12, 48), per = r.int(120, 950), sold = r.int(1000, boxes * per - 1000);
    return {
      q: T(`Sebuah kilang membungkus ${b(boxes)} kotak pensel. Setiap kotak mengandungi ${b(per)} batang pensel. Sebanyak ${b(fmt(sold))} batang pensel telah dijual. Berapakah pensel yang tinggal?`, `A factory packs ${b(boxes)} boxes of pencils. Each box holds ${b(per)} pencils. ${b(fmt(sold))} pencils were sold. How many pencils are left?`),
      steps: [T('Jumlah pensel:', 'Total pencils:') + ` ${boxes} × ${per} = ${fmt(boxes * per)}`, T('Pensel yang tinggal:', 'Pencils left:') + ` ${fmt(boxes * per)} − ${fmt(sold)} = ${fmt(boxes * per - sold)}`],
      ans: b(`${fmt(boxes * per - sold)} ${T('batang pensel', 'pencils')}`),
    };
  }
  if (kind === 1) {
    const classes = r.int(4, 12), each = r.int(150, 4000), kept = r.int(1000, 50000);
    return {
      q: T(`Sebuah sekolah mempunyai ${b(fmt(classes * each + kept))} helai kertas. ${b(fmt(kept))} helai disimpan dan bakinya dibahagi sama rata kepada ${b(classes)} kelas. Berapakah helai kertas yang diterima oleh setiap kelas?`, `A school has ${b(fmt(classes * each + kept))} sheets of paper. ${b(fmt(kept))} sheets are kept and the rest is shared equally among ${b(classes)} classes. How many sheets does each class get?`),
      steps: [`${fmt(classes * each + kept)} − ${fmt(kept)} = ${fmt(classes * each)}`, `${fmt(classes * each)} ÷ ${classes} = ${fmt(each)}`],
      ans: b(`${fmt(each)} ${T('helai', 'sheets')}`),
    };
  }
  if (kind === 2) {
    const sat = r.int(10000, 300000), sun = r.int(10000, 300000), ref = r.int(500, 9000);
    return {
      q: T(`Sebanyak ${b(fmt(sat))} tiket dijual pada hari Sabtu dan ${b(fmt(sun))} tiket pada hari Ahad. ${b(fmt(ref))} tiket dibatalkan. Berapakah tiket yang masih sah?`, `${b(fmt(sat))} tickets were sold on Saturday and ${b(fmt(sun))} on Sunday. ${b(fmt(ref))} tickets were cancelled. How many tickets are still valid?`),
      steps: [`${fmt(sat)} + ${fmt(sun)} = ${fmt(sat + sun)}`, `${fmt(sat + sun)} − ${fmt(ref)} = ${fmt(sat + sun - ref)}`],
      ans: b(`${fmt(sat + sun - ref)} ${T('tiket', 'tickets')}`),
    };
  }
  const per = r.int(120, 900), days = r.int(15, 31), more = r.int(1000, 20000);
  return {
    q: T(`${name} menanam ${b(per)} anak pokok setiap hari selama ${b(days)} hari. Kemudian dia menanam ${b(fmt(more))} anak pokok lagi. Berapakah jumlah anak pokok yang ditanam?`, `${name} plants ${b(per)} seedlings every day for ${b(days)} days. Then ${name} plants ${b(fmt(more))} more. How many seedlings are planted altogether?`),
    steps: [`${per} × ${days} = ${fmt(per * days)}`, `${fmt(per * days)} + ${fmt(more)} = ${fmt(per * days + more)}`],
    ans: b(`${fmt(per * days + more)} ${T('anak pokok', 'seedlings')}`),
  };
}

export default {
  id: 1,
  color: '#5b6cf9',
  title: { ms: 'Nombor Bulat dan Operasi', en: 'Whole Numbers and Operations' },
  subtopics: [
    {
      id: '1.1', gen: values,
      title: { ms: 'Nilai nombor hingga 1 000 000', en: 'Numbers up to 1 000 000' },
      notes: {
        ms: ['Nilai tempat dari kanan: <b>sa, puluh, ratus, ribu, puluh ribu, ratus ribu, juta</b>.', 'Nilai digit = digit × nilai tempatnya. Contoh: dalam 352 140, nilai digit 5 ialah 50 000.', 'Baca nombor dalam dua bahagian: bahagian <b>ribu</b> dahulu, kemudian tiga digit terakhir.', 'Untuk membanding, lihat digit dari kiri. Digit pertama yang berbeza menentukan nombor yang lebih besar.'],
        en: ['Place values from the right: <b>ones, tens, hundreds, thousands, ten thousands, hundred thousands, millions</b>.', 'Value of a digit = the digit × its place value. Example: in 352 140, the value of the digit 5 is 50 000.', 'Read numbers in two parts: the <b>thousands</b> part first, then the last three digits.', 'To compare, look at the digits from the left. The first digit that is different tells you which number is bigger.'],
      },
    },
    {
      id: '1.2', gen: primes,
      title: { ms: 'Nombor perdana', en: 'Prime numbers' },
      notes: {
        ms: ['Nombor perdana ialah nombor yang hanya boleh dibahagi tepat dengan <b>1</b> dan <b>nombor itu sendiri</b>.', '1 bukan nombor perdana. 2 ialah satu-satunya nombor perdana genap.', 'Nombor perdana hingga 100: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97.', 'Untuk menyemak, cuba bahagi dengan 2, 3, 5 dan 7.'],
        en: ['A prime number can only be divided exactly by <b>1</b> and <b>itself</b>.', '1 is not a prime number. 2 is the only even prime number.', 'Prime numbers up to 100: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97.', 'To check, try dividing by 2, 3, 5 and 7.'],
      },
    },
    {
      id: '1.3', gen: rounding,
      title: { ms: 'Pembundaran dan anggaran', en: 'Rounding and estimation' },
      notes: {
        ms: ['Lihat digit di <b>sebelah kanan</b> tempat yang hendak dibundarkan.', 'Jika digit itu <b>5 atau lebih</b>, tambah 1. Jika <b>kurang daripada 5</b>, kekalkan.', 'Semua digit di sebelah kanannya menjadi 0.', 'Untuk menganggar, bundarkan setiap nombor dahulu, kemudian kira.'],
        en: ['Look at the digit to the <b>right</b> of the place you are rounding to.', 'If that digit is <b>5 or more</b>, add 1. If it is <b>less than 5</b>, keep it.', 'All the digits to its right become 0.', 'To estimate, round each number first, then work it out.'],
      },
    },
    {
      id: '1.4', gen: patterns,
      title: { ms: 'Pola nombor', en: 'Number patterns' },
      notes: {
        ms: ['Cari beza antara dua nombor bersebelahan.', 'Pola <b>menaik</b>: tambah beza itu. Pola <b>menurun</b>: tolak beza itu.', 'Selang pola boleh jadi 1, 10, 100, 1 000, 10 000 atau 100 000, dan juga nombor lain seperti 5 000 atau 25 000.'],
        en: ['Find the difference between two numbers next to each other.', '<b>Increasing</b> pattern: add the difference. <b>Decreasing</b> pattern: subtract it.', 'The step can be 1, 10, 100, 1 000, 10 000 or 100 000, or other numbers like 5 000 or 25 000.'],
      },
    },
    {
      id: '1.5', gen: addSub,
      title: { ms: 'Tambah dan tolak', en: 'Addition and subtraction' },
      notes: {
        ms: ['Susun nombor dalam <b>bentuk lazim</b>: sa di bawah sa, puluh di bawah puluh.', 'Tambah atau tolak bermula dari kanan. Ingat <b>mengumpul semula</b>.', 'Untuk tolak berturut-turut, tolak satu demi satu dari kiri.', 'Nombor yang hilang dalam tambah: jumlah − nombor yang diberi.'],
        en: ['Write the numbers in <b>columns</b>: ones under ones, tens under tens.', 'Add or subtract starting from the right. Remember to <b>regroup</b>.', 'For two subtractions in a row, subtract one at a time from the left.', 'Missing number in an addition: total − the number given.'],
      },
    },
    {
      id: '1.6', gen: mulDiv,
      title: { ms: 'Darab dan bahagi', en: 'Multiplication and division' },
      notes: {
        ms: ['Darab dengan nombor dua digit: darab dengan <b>sa</b>, kemudian dengan <b>puluh</b>, dan tambah.', '× 10, × 100, × 1 000: tambah 1, 2 atau 3 sifar.', '÷ 10, ÷ 100, ÷ 1 000: buang 1, 2 atau 3 sifar.', 'Bahagi panjang: bahagi, darab, tolak, turunkan. Semak dengan darab.'],
        en: ['Multiplying by a 2 digit number: multiply by the <b>ones</b>, then by the <b>tens</b>, and add.', '× 10, × 100, × 1 000: add 1, 2 or 3 zeros.', '÷ 10, ÷ 100, ÷ 1 000: take away 1, 2 or 3 zeros.', 'Long division: divide, multiply, subtract, bring down. Check with multiplication.'],
      },
    },
    {
      id: '1.7', gen: mixedOps,
      title: { ms: 'Operasi bergabung', en: 'Mixed operations' },
      notes: {
        ms: ['Kira dalam <b>kurungan</b> dahulu.', 'Kemudian <b>darab dan bahagi</b> dari kiri ke kanan.', 'Akhir sekali, <b>tambah dan tolak</b> dari kiri ke kanan.'],
        en: ['Work out the <b>brackets</b> first.', 'Then <b>multiply and divide</b> from left to right.', 'Last, <b>add and subtract</b> from left to right.'],
      },
    },
    {
      id: '1.8', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['<b>Fahami</b> soalan: apa yang diberi, apa yang ditanya.', '<b>Rancang</b>: pilih operasi (tambah, tolak, darab atau bahagi).', '<b>Selesaikan</b> langkah demi langkah.', '<b>Semak</b> jawapan dan tulis unitnya.'],
        en: ['<b>Understand</b> the question: what is given, what is asked.', '<b>Plan</b>: choose the operation (add, subtract, multiply or divide).', '<b>Solve</b> it step by step.', '<b>Check</b> the answer and write the unit.'],
      },
    },
  ],
};

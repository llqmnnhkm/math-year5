import { fmt, dec, fr, mixed, gcd, NAMES } from '../core.js';

// Topik 5: Ukuran dan Sukatan / Measurement (KSSR Tahun 5): length, mass and volume of liquid,
// changing units with fractions and decimals, and the four operations.

const b = s => `<b>${s}</b>`;
const LEN = [
  { big: 'km', small: 'm', k: 1000 },
  { big: 'm', small: 'cm', k: 100 },
  { big: 'cm', small: 'mm', k: 10 },
];
const MASS = [{ big: 'kg', small: 'g', k: 1000 }];
const VOL = [{ big: 'ℓ', small: 'mℓ', k: 1000 }];
const DENS = { 1000: [2, 4, 5, 8, 10], 100: [2, 4, 5, 10], 10: [2, 5, 10] };

function convert(r, T, pairs) {
  const p = r.pick(pairs);
  const kind = r.pick(['frac', 'mixed', 'dec', 'toBig', 'two']);
  const rel = `1 ${p.big} = ${fmt(p.k)} ${p.small}`;
  if (kind === 'frac' || kind === 'mixed') {
    const d = r.pick(DENS[p.k]);
    let n = r.int(1, d - 1);
    while (gcd(n, d) !== 1) n = r.int(1, d - 1);
    const w = kind === 'mixed' ? r.int(1, 9) : 0;
    const ans = w * p.k + (p.k / d) * n;
    return {
      q: `${w ? mixed(w, n, d) : fr(n, d)} ${p.big} = <span class="blank">?</span> ${p.small}`,
      steps: [rel, `${fr(n, d)} ${p.big} = ${fmt(p.k)} ÷ ${d} × ${n} = ${fmt((p.k / d) * n)} ${p.small}`, ...(w ? [`${w} ${p.big} = ${fmt(w * p.k)} ${p.small}`, `${fmt(w * p.k)} + ${fmt((p.k / d) * n)} = ${fmt(ans)} ${p.small}`] : [])],
      ans: b(`${fmt(ans)} ${p.small}`),
    };
  }
  if (kind === 'dec') {
    const dp = p.k === 10 ? 1 : r.pick([1, 2, 3].filter(x => 10 ** x <= p.k));
    const x = dec(r.int(1, 99 * 10 ** dp) / 10 ** dp);
    const ans = Math.round(x * p.k);
    return {
      q: `${fmt(x)} ${p.big} = <span class="blank">?</span> ${p.small}`,
      steps: [rel, T(`Darab dengan ${fmt(p.k)}:`, `Multiply by ${fmt(p.k)}:`) + ` ${fmt(x)} × ${fmt(p.k)} = ${fmt(ans)}`],
      ans: b(`${fmt(ans)} ${p.small}`),
    };
  }
  if (kind === 'toBig') {
    const small = r.int(1, 99) * (p.k / 10) + (p.k >= 100 ? r.int(0, 9) * (p.k / 100) : 0);
    const ans = dec(small / p.k);
    return {
      q: `${fmt(small)} ${p.small} = <span class="blank">?</span> ${p.big}`,
      steps: [rel, T(`Bahagi dengan ${fmt(p.k)}:`, `Divide by ${fmt(p.k)}:`) + ` ${fmt(small)} ÷ ${fmt(p.k)} = ${fmt(ans)}`],
      ans: b(`${fmt(ans)} ${p.big}`),
    };
  }
  const a = r.int(1, 30), m = r.int(1, p.k - 1);
  return {
    q: `${a} ${p.big} ${fmt(m)} ${p.small} = <span class="blank">?</span> ${p.small}`,
    steps: [rel, `${a} × ${fmt(p.k)} = ${fmt(a * p.k)}`, `${fmt(a * p.k)} + ${fmt(m)} = ${fmt(a * p.k + m)}`],
    ans: b(`${fmt(a * p.k + m)} ${p.small}`),
  };
}

function operate(r, T, pairs) {
  const p = r.pick(pairs);
  const kind = r.pick(['add', 'sub', 'mul', 'div']);
  const q = T('Hitung:', 'Work out:');
  if (kind === 'add' || kind === 'sub') {
    let a = dec(r.int(11, 999) / 100), c = dec(r.int(11, 999) / 100);
    if (kind === 'sub' && a < c) [a, c] = [c, a];
    if (a === c) a = dec(a + 1);
    const res = kind === 'add' ? dec(a + c) : dec(a - c);
    const mixUnits = r.chance(0.5);
    const cs = Math.round(c * p.k);
    return {
      q: `${q} ${b(`${fmt(a)} ${p.big} ${kind === 'add' ? '+' : '−'} ${mixUnits ? `${fmt(cs)} ${p.small}` : `${fmt(c)} ${p.big}`}`)}`,
      steps: [...(mixUnits ? [T(`Tukar kepada unit yang sama: ${fmt(cs)} ${p.small} = ${fmt(c)} ${p.big}`, `Change to the same unit: ${fmt(cs)} ${p.small} = ${fmt(c)} ${p.big}`)] : []), `${fmt(a)} ${kind === 'add' ? '+' : '−'} ${fmt(c)} = ${fmt(res)}`],
      ans: b(`${fmt(res)} ${p.big}`),
    };
  }
  if (kind === 'mul') {
    const a = dec(r.int(11, 999) / 100), k = r.int(2, 9);
    return { q: `${q} ${b(`${fmt(a)} ${p.big} × ${k}`)}`, steps: [`${fmt(a)} × ${k} = ${fmt(dec(a * k))}`], ans: b(`${fmt(dec(a * k))} ${p.big}`) };
  }
  const k = r.int(2, 9), res = dec(r.int(11, 999) / 100);
  return {
    q: `${q} ${b(`${fmt(dec(res * k))} ${p.big} ÷ ${k}`)}`,
    steps: [`${fmt(dec(res * k))} ÷ ${k} = ${fmt(res)}`, T(`Semak: ${fmt(res)} × ${k} = ${fmt(dec(res * k))}`, `Check: ${fmt(res)} × ${k} = ${fmt(dec(res * k))}`)],
    ans: b(`${fmt(res)} ${p.big}`),
  };
}

const measure = pairs => (r, T) => (r.chance(0.55) ? convert(r, T, pairs) : operate(r, T, pairs));

function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 3);
  if (kind === 0) {
    const laps = r.int(3, 12), lap = r.int(250, 800);
    return {
      q: T(`${name} berlari mengelilingi padang sebanyak ${b(laps)} pusingan. Satu pusingan ialah ${b(`${lap} m`)}. Berapa kilometerkah jarak yang dilarinya?`, `${name} runs ${b(laps)} laps around a field. One lap is ${b(`${lap} m`)}. How many kilometres does ${name} run?`),
      steps: [`${lap} × ${laps} = ${fmt(lap * laps)} m`, `${fmt(lap * laps)} m ÷ 1 000 = ${fmt(dec((lap * laps) / 1000))} km`],
      ans: b(`${fmt(dec((lap * laps) / 1000))} km`),
    };
  }
  if (kind === 1) {
    const bottle = r.pick([250, 330, 500, 600, 750]), k = r.int(3, 12), jug = r.int(Math.ceil((bottle * k) / 1000) + 1, 12);
    return {
      q: T(`Sebuah bekas mengandungi ${b(`${jug} ℓ`)} jus. ${b(k)} botol ${b(`${bottle} mℓ`)} diisi dengan jus itu. Berapa liter jus yang tinggal?`, `A container holds ${b(`${jug} ℓ`)} of juice. ${b(k)} bottles of ${b(`${bottle} mℓ`)} are filled from it. How many litres of juice are left?`),
      steps: [`${bottle} × ${k} = ${fmt(bottle * k)} mℓ = ${fmt(dec((bottle * k) / 1000))} ℓ`, `${jug} − ${fmt(dec((bottle * k) / 1000))} = ${fmt(dec(jug - (bottle * k) / 1000))} ℓ`],
      ans: b(`${fmt(dec(jug - (bottle * k) / 1000))} ℓ`),
    };
  }
  if (kind === 2) {
    const bags = r.int(3, 9), each = dec(r.int(12, 95) / 10), [n, d] = r.pick([[1, 2], [1, 4], [3, 4], [2, 5]]);
    const total = dec(bags * each), given = dec((total * n) / d);
    if (Math.abs(given * 1000 - Math.round(given * 1000)) > 1e-6) return problems(r, T);
    return {
      q: T(`Seorang peniaga ada ${b(bags)} karung beras. Setiap karung ${b(`${fmt(each)} kg`)}. Dia memberi ${b(fr(n, d))} daripada beras itu kepada rumah kebajikan. Berapa kilogramkah beras yang diberi?`, `A trader has ${b(bags)} sacks of rice. Each sack is ${b(`${fmt(each)} kg`)}. ${b(fr(n, d))} of the rice is given to a charity home. How many kilograms of rice are given?`),
      steps: [`${fmt(each)} × ${bags} = ${fmt(total)} kg`, `${fr(n, d)} × ${fmt(total)} = ${fmt(given)} kg`],
      ans: b(`${fmt(given)} kg`),
    };
  }
  const total = dec(r.int(30, 150) / 10), pieces = r.int(3, 8), cut = dec(r.int(5, 30) / 100);
  const left = dec(total - pieces * cut);
  if (left <= 0) return problems(r, T);
  return {
    q: T(`Seutas tali panjangnya ${b(`${fmt(total)} m`)}. ${b(pieces)} keping tali sepanjang ${b(`${Math.round(cut * 100)} cm`)} dipotong daripadanya. Berapa meterkah panjang tali yang tinggal?`, `A rope is ${b(`${fmt(total)} m`)} long. ${b(pieces)} pieces of ${b(`${Math.round(cut * 100)} cm`)} are cut from it. How many metres of rope are left?`),
    steps: [`${Math.round(cut * 100)} × ${pieces} = ${Math.round(cut * 100) * pieces} cm = ${fmt(dec(cut * pieces))} m`, `${fmt(total)} − ${fmt(dec(cut * pieces))} = ${fmt(left)} m`],
    ans: b(`${fmt(left)} m`),
  };
}

export default {
  id: 5,
  color: '#0b8c9e',
  title: { ms: 'Ukuran dan Sukatan', en: 'Measurement' },
  subtopics: [
    {
      id: '5.1', gen: measure(LEN),
      title: { ms: 'Panjang', en: 'Length' },
      notes: {
        ms: ['1 km = 1 000 m. 1 m = 100 cm. 1 cm = 10 mm.', 'Unit besar ke unit kecil: <b>darab</b>. Contoh: ¾ km = 1 000 ÷ 4 × 3 = 750 m.', 'Unit kecil ke unit besar: <b>bahagi</b>. Contoh: 2 350 m = 2.35 km.', 'Sebelum tambah atau tolak, tukar kepada <b>unit yang sama</b>.'],
        en: ['1 km = 1 000 m. 1 m = 100 cm. 1 cm = 10 mm.', 'Big unit to small unit: <b>multiply</b>. Example: ¾ km = 1 000 ÷ 4 × 3 = 750 m.', 'Small unit to big unit: <b>divide</b>. Example: 2 350 m = 2.35 km.', 'Before adding or subtracting, change to <b>the same unit</b>.'],
      },
    },
    {
      id: '5.2', gen: measure(MASS),
      title: { ms: 'Jisim', en: 'Mass' },
      notes: {
        ms: ['1 kg = 1 000 g.', 'kg ke g: darab dengan 1 000. g ke kg: bahagi dengan 1 000.', 'Contoh: 2.4 kg = 2 400 g. 1⅕ kg = 1 200 g.'],
        en: ['1 kg = 1 000 g.', 'kg to g: multiply by 1 000. g to kg: divide by 1 000.', 'Example: 2.4 kg = 2 400 g. 1⅕ kg = 1 200 g.'],
      },
    },
    {
      id: '5.3', gen: measure(VOL),
      title: { ms: 'Isi padu cecair', en: 'Volume of liquid' },
      notes: {
        ms: ['1 ℓ = 1 000 mℓ.', 'ℓ ke mℓ: darab dengan 1 000. mℓ ke ℓ: bahagi dengan 1 000.', 'Contoh: 3.25 ℓ = 3 250 mℓ. ½ ℓ = 500 mℓ.'],
        en: ['1 ℓ = 1 000 mℓ.', 'ℓ to mℓ: multiply by 1 000. mℓ to ℓ: divide by 1 000.', 'Example: 3.25 ℓ = 3 250 mℓ. ½ ℓ = 500 mℓ.'],
      },
    },
    {
      id: '5.4', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['Lihat unit yang diminta dalam soalan.', 'Tukar semua nilai kepada unit yang sama sebelum mengira.', 'Tulis unit pada jawapan akhir.'],
        en: ['Check which unit the question asks for.', 'Change all the values to the same unit before working it out.', 'Write the unit in the final answer.'],
      },
    },
  ],
};

import { fr, mixed, gcd, NAMES } from '../core.js';

// Topik 4: Masa dan Waktu / Time (KSSR Tahun 5): relationships between units of time
// (century, decade, year, month, week, day, hour, minute) including fractions and decimals,
// adding and subtracting time, and durations.

const b = s => `<b>${s}</b>`;
// big unit, small unit, how many small in one big, fractions that give whole answers, decimals likewise
const PAIRS = [
  { big: { ms: 'abad', en: 'century', ens: 'centuries' }, small: { ms: 'tahun', en: 'year', ens: 'years' }, k: 100, dens: [2, 4, 5, 10], decs: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9] },
  { big: { ms: 'abad', en: 'century', ens: 'centuries' }, small: { ms: 'dekad', en: 'decade', ens: 'decades' }, k: 10, dens: [2, 5, 10], decs: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9] },
  { big: { ms: 'dekad', en: 'decade', ens: 'decades' }, small: { ms: 'tahun', en: 'year', ens: 'years' }, k: 10, dens: [2, 5, 10], decs: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9] },
  { big: { ms: 'tahun', en: 'year', ens: 'years' }, small: { ms: 'bulan', en: 'month', ens: 'months' }, k: 12, dens: [2, 3, 4, 6, 12], decs: [0.25, 0.5, 0.75] },
  { big: { ms: 'minggu', en: 'week', ens: 'weeks' }, small: { ms: 'hari', en: 'day', ens: 'days' }, k: 7, dens: [7], decs: [] },
  { big: { ms: 'hari', en: 'day', ens: 'days' }, small: { ms: 'jam', en: 'hour', ens: 'hours' }, k: 24, dens: [2, 3, 4, 6, 8, 12], decs: [0.25, 0.5, 0.75] },
  { big: { ms: 'jam', en: 'hour', ens: 'hours' }, small: { ms: 'minit', en: 'minute', ens: 'minutes' }, k: 60, dens: [2, 3, 4, 5, 6, 10, 12], decs: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9] },
];
const unit = (u, n, T) => T(u.ms, n === 1 ? u.en : u.ens);
const amount = (u, n, T) => `${n} ${unit(u, n, T)}`;
const two = (p, total, T) => {
  const a = Math.floor(total / p.k), c = total % p.k;
  return [a ? amount(p.big, a, T) : '', c ? amount(p.small, c, T) : ''].filter(Boolean).join(' ');
};
const decStr = x => String(+x.toFixed(2));

/* 4.1 Relationships between units of time */
function units(r, T) {
  const p = r.pick(PAIRS);
  const kind = r.pick(['frac', 'dec', 'mixed', 'back']);
  const rel = T(`1 ${p.big.ms} = ${p.k} ${p.small.ms}`, `1 ${p.big.en} = ${p.k} ${p.small.ens}`);
  if (kind === 'frac') {
    const d = r.pick(p.dens);
    let n = r.int(1, d - 1);
    while (gcd(n, d) !== 1) n = r.int(1, d - 1);
    const ans = (p.k / d) * n;
    const w = r.chance(0.4) ? r.int(1, 5) : 0;
    return {
      q: T(`${w ? mixed(w, n, d) : fr(n, d)} ${p.big.ms} = <span class="blank">?</span> ${p.small.ms}`, `${w ? mixed(w, n, d) : fr(n, d)} ${w ? p.big.ens : p.big.en} = <span class="blank">?</span> ${p.small.ens}`),
      steps: [rel, `${fr(n, d)} × ${p.k} = ${p.k} ÷ ${d} × ${n} = ${ans}`, ...(w ? [`${w} × ${p.k} = ${w * p.k}`, `${w * p.k} + ${ans} = ${w * p.k + ans}`] : [])],
      ans: b(amount(p.small, w * p.k + ans, T)),
    };
  }
  if ((kind === 'dec' || kind === 'mixed') && p.decs.length) {
    const x = r.int(kind === 'dec' ? 0 : 1, 9) + r.pick(p.decs);
    const ans = Math.round(x * p.k);
    return {
      q: T(`${decStr(x)} ${p.big.ms} = <span class="blank">?</span> ${p.small.ms}`, `${decStr(x)} ${p.big.ens} = <span class="blank">?</span> ${p.small.ens}`),
      steps: [rel, `${decStr(x)} × ${p.k} = ${ans}`],
      ans: b(amount(p.small, ans, T)),
    };
  }
  // back: small units into big and small
  const n = r.int(1, 9), m = r.int(1, p.k - 1), total = n * p.k + m;
  return {
    q: T(`${total} ${p.small.ms} = <span class="blank">?</span> ${p.big.ms} <span class="blank">?</span> ${p.small.ms}`, `${total} ${p.small.ens} = <span class="blank">?</span> ${p.big.ens} <span class="blank">?</span> ${p.small.ens}`),
    steps: [rel, T(`${total} ÷ ${p.k} = ${n} baki ${m}`, `${total} ÷ ${p.k} = ${n} remainder ${m}`)],
    ans: b(two(p, total, T)),
  };
}

/* 4.2 Adding and subtracting time */
function addSub(r, T) {
  const p = r.pick(PAIRS.filter(x => x.k !== 100 || r.chance(0.3)));
  const mk = () => r.int(1, 9) * p.k + r.int(1, p.k - 1);
  let a = mk(), c = mk();
  const plus = r.chance(0.5);
  if (!plus && a < c) [a, c] = [c, a];
  if (!plus && a === c) a += p.k;
  const res = plus ? a + c : a - c;
  const [a1, a2] = [Math.floor(a / p.k), a % p.k], [c1, c2] = [Math.floor(c / p.k), c % p.k];
  const steps = plus
    ? [
      T(`Tambah ${p.small.ms}: ${a2} + ${c2} = ${a2 + c2}`, `Add the ${p.small.ens}: ${a2} + ${c2} = ${a2 + c2}`),
      ...(a2 + c2 >= p.k ? [T(`${a2 + c2} ${p.small.ms} = ${two(p, a2 + c2, T)} (kumpul semula)`, `${a2 + c2} ${p.small.ens} = ${two(p, a2 + c2, T)} (regroup)`)] : []),
      T(`Tambah ${p.big.ms}: ${a1} + ${c1}${a2 + c2 >= p.k ? ' + 1' : ''} = ${Math.floor(res / p.k)}`, `Add the ${p.big.ens}: ${a1} + ${c1}${a2 + c2 >= p.k ? ' + 1' : ''} = ${Math.floor(res / p.k)}`),
    ]
    : [
      ...(a2 < c2 ? [T(`${a2} < ${c2}, jadi tukar 1 ${p.big.ms} kepada ${p.k} ${p.small.ms}: ${a2} + ${p.k} = ${a2 + p.k}`, `${a2} is less than ${c2}, so change 1 ${p.big.en} into ${p.k} ${p.small.ens}: ${a2} + ${p.k} = ${a2 + p.k}`)] : []),
      T(`Tolak ${p.small.ms}: ${a2 < c2 ? a2 + p.k : a2} − ${c2} = ${res % p.k}`, `Subtract the ${p.small.ens}: ${a2 < c2 ? a2 + p.k : a2} − ${c2} = ${res % p.k}`),
      T(`Tolak ${p.big.ms}: ${a2 < c2 ? a1 - 1 : a1} − ${c1} = ${Math.floor(res / p.k)}`, `Subtract the ${p.big.ens}: ${a2 < c2 ? a1 - 1 : a1} − ${c1} = ${Math.floor(res / p.k)}`),
    ];
  return {
    q: T('Hitung:', 'Work out:') + `<div class="sum">${two(p, a, T)}<br>${plus ? '+' : '−'} ${two(p, c, T)}</div>`,
    steps,
    ans: b(two(p, res, T) || `0 ${unit(p.small, 0, T)}`),
  };
}

/* 4.3 Durations */
const MONTHS = { ms: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const clock12 = m => {
  const h24 = Math.floor(m / 60) % 24, mm = m % 60;
  const h = h24 % 12 || 12;
  return `${h}:${String(mm).padStart(2, '0')} ${h24 < 12 ? 'a.m.' : 'p.m.'}`;
};
function durations(r, T, L) {
  const kind = r.pick(['clockDur', 'clockEnd', 'months']);
  if (kind === 'months') {
    const y1 = r.int(1990, 2020), m1 = r.int(0, 11), len = r.int(14, 120);
    const y2 = y1 + Math.floor((m1 + len) / 12), m2 = (m1 + len) % 12;
    const ev = r.pick([{ ms: 'Sebuah projek pembinaan', en: 'A building project' }, { ms: 'Sebuah kedai', en: 'A shop' }, { ms: 'Satu kajian', en: 'A study' }]);
    return {
      q: T(`${ev.ms} bermula pada ${b(`${MONTHS.ms[m1]} ${y1}`)} dan tamat pada ${b(`${MONTHS.ms[m2]} ${y2}`)}. Berapa lamakah tempoh itu?`, `${ev.en} started in ${b(`${MONTHS.en[m1]} ${y1}`)} and ended in ${b(`${MONTHS.en[m2]} ${y2}`)}. How long did it last?`),
      steps: [
        T(`${MONTHS.ms[m1]} ${y1} hingga ${MONTHS.ms[m1]} ${y1 + Math.floor(len / 12)} = ${Math.floor(len / 12)} tahun`, `${MONTHS.en[m1]} ${y1} to ${MONTHS.en[m1]} ${y1 + Math.floor(len / 12)} = ${Math.floor(len / 12)} years`),
        ...(len % 12 ? [T(`${MONTHS.ms[m1]} hingga ${MONTHS.ms[m2]} = ${len % 12} bulan`, `${MONTHS.en[m1]} to ${MONTHS.en[m2]} = ${len % 12} months`)] : []),
      ],
      ans: b(two(PAIRS[3], len, T)),
    };
  }
  const start = r.int(6 * 12, 17 * 12) * 5; // 6:00 a.m. to 5:00 p.m., 5 minute steps
  const dur = r.int(5, 60) * 5 + r.int(0, 3) * 60; // 25 min to about 4 h 55 min
  const end = start + dur;
  const hm = d => `${Math.floor(d / 60) ? `${Math.floor(d / 60)} ${T('jam', Math.floor(d / 60) === 1 ? 'hour' : 'hours')} ` : ''}${d % 60 ? `${d % 60} ${T('minit', 'minutes')}` : ''}`.trim();
  const ev = r.pick([{ ms: 'Pertandingan bola sepak', en: 'A football match' }, { ms: 'Rombongan sekolah', en: 'A school trip' }, { ms: 'Kelas tuisyen', en: 'A tuition class' }, { ms: 'Majlis hari guru', en: 'A Teachers\' Day event' }]);
  const toHour = Math.ceil(start / 60) * 60;
  if (kind === 'clockDur') {
    return {
      q: T(`${ev.ms} bermula pada ${b(clock12(start))} dan tamat pada ${b(clock12(end))}. Berapa lamakah ${ev.ms.toLowerCase()} itu?`, `${ev.en} starts at ${b(clock12(start))} and ends at ${b(clock12(end))}. How long does it last?`),
      steps: start % 60 && end > toHour
        ? [`${clock12(start)} → ${clock12(toHour)} = ${hm(toHour - start)}`, `${clock12(toHour)} → ${clock12(end)} = ${hm(end - toHour)}`, `${T('Jumlah', 'Total')}: ${hm(dur)}`]
        : [`${clock12(start)} → ${clock12(end)} = ${hm(dur)}`],
      ans: b(hm(dur)),
    };
  }
  return {
    q: T(`${ev.ms} bermula pada ${b(clock12(start))} dan mengambil masa ${b(hm(dur))}. Pukul berapakah ${ev.ms.toLowerCase()} itu tamat?`, `${ev.en} starts at ${b(clock12(start))} and lasts ${b(hm(dur))}. What time does it end?`),
    steps: [
      ...(Math.floor(dur / 60) ? [`${clock12(start)} + ${hm(Math.floor(dur / 60) * 60)} = ${clock12(start + Math.floor(dur / 60) * 60)}`] : []),
      ...(dur % 60 ? [`${clock12(start + Math.floor(dur / 60) * 60)} + ${dur % 60} ${T('minit', 'minutes')} = ${clock12(end)}`] : []),
    ],
    ans: b(clock12(end)),
  };
}

/* 4.4 Problem solving */
function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 2);
  if (kind === 0) {
    const built = r.int(1700, 1950), now = 2026, age = now - built;
    return {
      q: T(`Sebuah bangunan dibina pada tahun ${b(built)}. Berapa abad dan tahunkah usia bangunan itu pada tahun ${b(now)}?`, `A building was built in ${b(built)}. How old is it in ${b(now)}, in centuries and years?`),
      steps: [`${now} − ${built} = ${age} ${T('tahun', 'years')}`, T(`${age} tahun = ${Math.floor(age / 100)} abad ${age % 100} tahun`, `${age} years = ${Math.floor(age / 100)} ${Math.floor(age / 100) === 1 ? 'century' : 'centuries'} ${age % 100} years`)],
      ans: b(two(PAIRS[0], age, T)),
    };
  }
  if (kind === 1) {
    const perDay = r.pick([15, 20, 25, 30, 40, 45]), days = r.int(5, 14), total = perDay * days;
    return {
      q: T(`${name} membaca buku selama ${b(perDay)} minit setiap hari selama ${b(days)} hari. Berapa jam dan minitkah jumlah masa dia membaca?`, `${name} reads for ${b(perDay)} minutes every day for ${b(days)} days. How long is that altogether, in hours and minutes?`),
      steps: [`${perDay} × ${days} = ${total} ${T('minit', 'minutes')}`, T(`${total} ÷ 60 = ${Math.floor(total / 60)} baki ${total % 60}`, `${total} ÷ 60 = ${Math.floor(total / 60)} remainder ${total % 60}`)],
      ans: b(two(PAIRS[6], total, T)),
    };
  }
  const years = r.int(2, 6), months = r.int(1, 11), extra = r.int(1, 3), em = r.int(1, 11);
  const total = (years + extra) * 12 + months + em;
  return {
    q: T(`${name} tinggal di Johor selama ${b(`${years} tahun ${months} bulan`)}, kemudian di Pulau Pinang selama ${b(`${extra} tahun ${em} bulan`)}. Berapa lamakah dia tinggal di kedua-dua negeri itu?`, `${name} lived in Johor for ${b(`${years} years ${months} months`)}, then in Penang for ${b(`${extra} year${extra > 1 ? 's' : ''} ${em} months`)}. How long did ${name} live in the two states altogether?`),
    steps: [T(`Bulan: ${months} + ${em} = ${months + em}`, `Months: ${months} + ${em} = ${months + em}`), ...(months + em >= 12 ? [T(`${months + em} bulan = 1 tahun ${months + em - 12} bulan`, `${months + em} months = 1 year ${months + em - 12} months`)] : []), T(`Tahun: ${years} + ${extra}${months + em >= 12 ? ' + 1' : ''} = ${Math.floor(total / 12)}`, `Years: ${years} + ${extra}${months + em >= 12 ? ' + 1' : ''} = ${Math.floor(total / 12)}`)],
    ans: b(two(PAIRS[3], total, T)),
  };
}

export default {
  id: 4,
  color: '#7547d6',
  title: { ms: 'Masa dan Waktu', en: 'Time' },
  subtopics: [
    {
      id: '4.1', gen: units,
      title: { ms: 'Hubungan unit masa', en: 'Units of time' },
      notes: {
        ms: ['1 abad = 100 tahun = 10 dekad. 1 dekad = 10 tahun.', '1 tahun = 12 bulan. 1 minggu = 7 hari. 1 hari = 24 jam. 1 jam = 60 minit.', 'Unit besar ke unit kecil: <b>darab</b>. Unit kecil ke unit besar: <b>bahagi</b>.', 'Pecahan: ¾ jam = 60 ÷ 4 × 3 = 45 minit. Perpuluhan: 2.5 dekad = 2.5 × 10 = 25 tahun.'],
        en: ['1 century = 100 years = 10 decades. 1 decade = 10 years.', '1 year = 12 months. 1 week = 7 days. 1 day = 24 hours. 1 hour = 60 minutes.', 'Big unit to small unit: <b>multiply</b>. Small unit to big unit: <b>divide</b>.', 'Fractions: ¾ hour = 60 ÷ 4 × 3 = 45 minutes. Decimals: 2.5 decades = 2.5 × 10 = 25 years.'],
      },
    },
    {
      id: '4.2', gen: addSub,
      title: { ms: 'Tambah dan tolak masa', en: 'Adding and subtracting time' },
      notes: {
        ms: ['Tambah atau tolak unit kecil dahulu, kemudian unit besar.', 'Tambah: jika unit kecil cukup untuk satu unit besar, <b>kumpul semula</b>. Contoh: 14 bulan = 1 tahun 2 bulan.', 'Tolak: jika unit kecil tidak cukup, tukar 1 unit besar kepada unit kecil.'],
        en: ['Add or subtract the small unit first, then the big unit.', 'Adding: if the small units make a whole big unit, <b>regroup</b>. Example: 14 months = 1 year 2 months.', 'Subtracting: if there are not enough small units, change 1 big unit into small units.'],
      },
    },
    {
      id: '4.3', gen: durations,
      title: { ms: 'Tempoh masa', en: 'Duration' },
      notes: {
        ms: ['Tempoh masa = masa tamat − masa mula.', 'Kira hingga jam yang genap dahulu, kemudian kira jam dan minit yang selebihnya.', 'a.m. ialah tengah malam hingga tengah hari. p.m. ialah tengah hari hingga tengah malam.'],
        en: ['Duration = end time − start time.', 'Count up to the next whole hour first, then count the hours and minutes left.', 'a.m. is from midnight to noon. p.m. is from noon to midnight.'],
      },
    },
    {
      id: '4.4', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['Tukar semua masa kepada unit yang sama jika perlu.', 'Gunakan hubungan unit masa untuk menulis jawapan dalam dua unit, contoh 2 abad 15 tahun.'],
        en: ['Change all the times to the same unit if needed.', 'Use the units of time to write the answer in two units, for example 2 centuries 15 years.'],
      },
    },
  ],
};

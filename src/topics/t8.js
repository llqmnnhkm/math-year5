import { NAMES } from '../core.js';

// Topik 8: Pengurusan Data / Data Handling (KSSR Tahun 5): pie charts, and mode, median, mean and range.

const b = s => `<b>${s}</b>`;
const INK = '#2d3540';
const COLORS = ['#5b6cf9', '#f2b600', '#2fb36d', '#ff7a59', '#9b5de5'];
const SURVEYS = [
  { ms: 'Minuman kegemaran murid', en: "Pupils' favourite drinks", items: { ms: ['Teh tarik', 'Milo', 'Sirap', 'Kopi'], en: ['Teh tarik', 'Milo', 'Rose syrup', 'Coffee'] } },
  { ms: 'Sukan kegemaran murid', en: "Pupils' favourite sports", items: { ms: ['Bola sepak', 'Badminton', 'Bola jaring', 'Renang'], en: ['Football', 'Badminton', 'Netball', 'Swimming'] } },
  { ms: 'Buah kegemaran murid', en: "Pupils' favourite fruits", items: { ms: ['Durian', 'Mangga', 'Rambutan', 'Betik'], en: ['Durian', 'Mango', 'Rambutan', 'Papaya'] } },
  { ms: 'Cara murid ke sekolah', en: 'How pupils get to school', items: { ms: ['Bas', 'Kereta', 'Berjalan', 'Basikal'], en: ['Bus', 'Car', 'Walking', 'Bicycle'] } },
];

function percents(r) {
  for (;;) {
    const a = r.int(2, 9) * 5, c = r.int(2, 8) * 5, d = r.int(1, 6) * 5, e = 100 - a - c - d;
    if (e >= 5 && new Set([a, c, d, e]).size === 4) return r.shuffle([a, c, d, e]);
  }
}
function pie(title, names, pcts, hide = -1) {
  const cx = 105, cy = 115, R = 85;
  let a0 = -Math.PI / 2, g = '';
  pcts.forEach((p, i) => {
    const a1 = a0 + (p / 100) * 2 * Math.PI, mid = (a0 + a1) / 2;
    g += `<path d="M${cx},${cy} L${(cx + R * Math.cos(a0)).toFixed(1)},${(cy + R * Math.sin(a0)).toFixed(1)} A${R},${R} 0 ${p > 50 ? 1 : 0} 1 ${(cx + R * Math.cos(a1)).toFixed(1)},${(cy + R * Math.sin(a1)).toFixed(1)} Z" fill="${COLORS[i]}" stroke="#fff" stroke-width="2"/>`;
    const out = p <= 10, lr = out ? R + 18 : R * 0.62;
    g += `<text x="${(cx + lr * Math.cos(mid)).toFixed(1)}" y="${(cy + lr * Math.sin(mid) + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="${out ? INK : '#fff'}">${i === hide ? '?' : `${p}%`}</text>`;
    a0 = a1;
  });
  const key = names.map((n, i) => `<rect x="225" y="${60 + i * 30}" width="18" height="18" rx="4" fill="${COLORS[i]}"/><text x="250" y="${74 + i * 30}" font-size="15" font-weight="700" fill="${INK}">${n}</text>`).join('');
  return `<svg class="fig" viewBox="0 0 360 230" role="img" aria-label="${title}: ${names.map((n, i) => `${n} ${i === hide ? 'unknown' : `${pcts[i]} percent`}`).join(', ')}"><text x="180" y="18" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${title}</text>${g}${key}</svg>`;
}

function pieChart(r, T, L) {
  const s = r.pick(SURVEYS), names = s.items[L], pcts = percents(r), title = T(s.ms, s.en);
  const i = r.int(0, 3), nm = names[i];
  const kind = r.pick(['missing', 'count', 'total', 'compare']);
  if (kind === 'missing') {
    const others = pcts.filter((_, k) => k !== i);
    return {
      q: T(`Carta pai menunjukkan ${s.ms.toLowerCase()}. Berapakah peratus murid yang memilih ${b(nm)}?`, `The pie chart shows ${s.en.toLowerCase()}. What percentage of pupils chose ${b(nm)}?`),
      visual: pie(title, names, pcts, i),
      steps: [T('Seluruh carta pai = 100%.', 'The whole pie chart = 100%.'), `${others.join('% + ')}% = ${100 - pcts[i]}%`, `100% − ${100 - pcts[i]}% = ${pcts[i]}%`],
      ans: b(`${pcts[i]}%`),
    };
  }
  if (kind === 'count') {
    const total = r.pick([20, 40, 60, 80, 100, 200, 300, 400, 500, 600, 800, 1000]);
    if ((pcts[i] * total) % 100) return pieChart(r, T, L);
    return {
      q: T(`Seramai ${b(total)} orang murid telah ditinjau. Berapakah murid yang memilih ${b(nm)}?`, `${b(total)} pupils were surveyed. How many pupils chose ${b(nm)}?`),
      visual: pie(title, names, pcts),
      steps: [`${pcts[i]}% × ${total} = ${pcts[i]} ÷ 100 × ${total} = ${(pcts[i] * total) / 100}`],
      ans: b(T(`${(pcts[i] * total) / 100} orang murid`, `${(pcts[i] * total) / 100} pupils`)),
    };
  }
  if (kind === 'total') {
    const total = r.pick([100, 200, 400, 500, 1000]), n = (pcts[i] * total) / 100;
    return {
      q: T(`Seramai ${b(n)} orang murid memilih ${b(nm)}. Berapakah jumlah murid yang ditinjau?`, `${b(n)} pupils chose ${b(nm)}. How many pupils were surveyed altogether?`),
      visual: pie(title, names, pcts),
      steps: [T(`${pcts[i]}% → ${n} orang murid`, `${pcts[i]}% → ${n} pupils`), `1% → ${n} ÷ ${pcts[i]} = ${n / pcts[i]}`, `100% → ${n / pcts[i]} × 100 = ${total}`],
      ans: b(T(`${total} orang murid`, `${total} pupils`)),
    };
  }
  const j = (i + 1 + r.int(0, 2)) % 4, total = r.pick([200, 400, 500, 1000]);
  const diff = Math.abs(pcts[i] - pcts[j]), more = pcts[i] > pcts[j] ? i : j, less = more === i ? j : i;
  return {
    q: T(`Seramai ${b(total)} orang murid telah ditinjau. Berapa orang lebih ramai yang memilih ${b(names[more])} berbanding ${b(names[less])}?`, `${b(total)} pupils were surveyed. How many more pupils chose ${b(names[more])} than ${b(names[less])}?`),
    visual: pie(title, names, pcts),
    steps: [`${pcts[more]}% − ${pcts[less]}% = ${diff}%`, `${diff}% × ${total} = ${(diff * total) / 100}`],
    ans: b(T(`${(diff * total) / 100} orang`, `${(diff * total) / 100} more pupils`)),
  };
}

const SETS = [
  { ms: 'Bilangan buku yang dibaca oleh murid', en: 'Number of books read by pupils' },
  { ms: 'Markah ujian ejaan', en: 'Spelling test marks' },
  { ms: 'Bilangan durian yang dijual setiap hari', en: 'Durians sold each day' },
  { ms: 'Bilangan gol dalam setiap perlawanan', en: 'Goals scored in each match' },
];
function averages(r, T) {
  const set = r.pick(SETS);
  const kind = r.pick(['mode', 'median', 'mean', 'range']);
  let vals, ans, steps;
  if (kind === 'mode') {
    for (;;) {
      const m = r.int(1, 30);
      vals = r.shuffle([m, m, m, ...Array.from({ length: r.int(3, 6) }, () => r.int(1, 30))]);
      const c = {}; vals.forEach(v => { c[v] = (c[v] || 0) + 1; });
      const top = Math.max(...Object.values(c));
      if (Object.values(c).filter(x => x === top).length === 1) { ans = Number(Object.keys(c).find(k => c[k] === top)); steps = [T('Mod ialah nilai yang paling kerap muncul.', 'The mode is the value that appears most often.'), T(`${ans} muncul ${top} kali.`, `${ans} appears ${top} times.`)]; break; }
    }
  } else if (kind === 'range') {
    do { vals = Array.from({ length: r.int(5, 8) }, () => r.int(1, 60)); } while (new Set(vals).size < 4);
    ans = Math.max(...vals) - Math.min(...vals);
    steps = [T('Julat = nilai terbesar − nilai terkecil', 'Range = largest value − smallest value'), `${Math.max(...vals)} − ${Math.min(...vals)} = ${ans}`];
  } else if (kind === 'median') {
    for (;;) {
      vals = Array.from({ length: r.pick([5, 6, 7, 8, 9]) }, () => r.int(1, 50));
      const s = [...vals].sort((x, y) => x - y), k = s.length;
      ans = k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2;
      if (Number.isInteger(ans)) {
        steps = [T('Susun data mengikut tertib menaik:', 'Arrange the data in ascending order:') + ` ${s.join(', ')}`, k % 2 ? T(`Nilai di tengah: ${ans}`, `The middle value: ${ans}`) : T(`Dua nilai di tengah: ${s[k / 2 - 1]} dan ${s[k / 2]}. (${s[k / 2 - 1]} + ${s[k / 2]}) ÷ 2 = ${ans}`, `The two middle values: ${s[k / 2 - 1]} and ${s[k / 2]}. (${s[k / 2 - 1]} + ${s[k / 2]}) ÷ 2 = ${ans}`)];
        break;
      }
    }
  } else {
    const n = r.int(4, 8);
    for (;;) {
      vals = Array.from({ length: n }, () => r.int(5, 99));
      const sum = vals.reduce((x, y) => x + y, 0);
      if (sum % n === 0) { ans = sum / n; steps = [T('Min = jumlah nilai ÷ bilangan nilai', 'Mean = total of the values ÷ number of values'), `${vals.join(' + ')} = ${sum}`, `${sum} ÷ ${n} = ${ans}`]; break; }
    }
  }
  const word = { mode: ['mod', 'mode'], median: ['median', 'median'], mean: ['min', 'mean'], range: ['julat', 'range'] }[kind];
  return {
    q: T(`${set.ms}:`, `${set.en}:`) + `<div class="data">${vals.map(v => `<span>${v}</span>`).join('')}</div>` + T(`Cari ${b(word[0])} bagi data ini.`, `Find the ${b(word[1])} of the data.`),
    steps,
    ans: b(ans),
  };
}

function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 1);
  if (kind === 0) {
    const n = r.int(4, 6), mean = r.int(40, 85);
    const known = Array.from({ length: n - 1 }, () => r.int(Math.max(10, mean - 25), Math.min(100, mean + 25)));
    const last = n * mean - known.reduce((x, y) => x + y, 0);
    if (last < 0 || last > 100) return problems(r, T);
    return {
      q: T(`Min markah ${b(n)} ujian ${name} ialah ${b(mean)}. Markah ${n - 1} ujian pertama ialah ${b(known.join(', '))}. Berapakah markah ujian terakhir?`, `The mean mark of ${name}'s ${b(n)} tests is ${b(mean)}. The marks of the first ${n - 1} tests are ${b(known.join(', '))}. What is the mark of the last test?`),
      steps: [T('Jumlah markah = min × bilangan ujian:', 'Total marks = mean × number of tests:') + ` ${mean} × ${n} = ${mean * n}`, `${known.join(' + ')} = ${known.reduce((x, y) => x + y, 0)}`, `${mean * n} − ${known.reduce((x, y) => x + y, 0)} = ${last}`],
      ans: b(last),
    };
  }
  const days = r.int(5, 7), per = Array.from({ length: days }, () => r.int(20, 90));
  const sum = per.reduce((x, y) => x + y, 0);
  if (sum % days) return problems(r, T);
  return {
    q: T(`Sebuah kedai menjual ${b(per.join(', '))} biji kelapa dalam ${b(days)} hari. Berapakah purata (min) kelapa yang dijual sehari?`, `A shop sells ${b(per.join(', '))} coconuts over ${b(days)} days. What is the mean number of coconuts sold per day?`),
    steps: [`${per.join(' + ')} = ${sum}`, `${sum} ÷ ${days} = ${sum / days}`],
    ans: b(T(`${sum / days} biji`, `${sum / days} coconuts`)),
  };
}

export default {
  id: 8,
  color: '#3a86ff',
  title: { ms: 'Pengurusan Data', en: 'Data Handling' },
  subtopics: [
    {
      id: '8.1', gen: pieChart,
      title: { ms: 'Carta pai', en: 'Pie charts' },
      notes: {
        ms: ['Carta pai ialah bulatan yang dibahagikan kepada beberapa sektor. Seluruh bulatan = <b>100%</b>.', 'Peratus yang hilang = 100% − jumlah peratus yang lain.', 'Bilangan = peratus × jumlah keseluruhan. Contoh: 25% daripada 200 = 50.'],
        en: ['A pie chart is a circle split into sectors. The whole circle = <b>100%</b>.', 'A missing percentage = 100% − the total of the other percentages.', 'Number = percentage × the total. Example: 25% of 200 = 50.'],
      },
    },
    {
      id: '8.2', gen: averages,
      title: { ms: 'Mod, median, min dan julat', en: 'Mode, median, mean and range' },
      notes: {
        ms: ['<b>Mod</b>: nilai yang paling kerap muncul.', '<b>Median</b>: nilai di tengah selepas data disusun. Jika ada dua nilai di tengah, cari purata kedua-duanya.', '<b>Min</b>: jumlah semua nilai ÷ bilangan nilai.', '<b>Julat</b>: nilai terbesar − nilai terkecil.'],
        en: ['<b>Mode</b>: the value that appears most often.', '<b>Median</b>: the middle value after the data is put in order. If there are two middle values, find the value halfway between them.', '<b>Mean</b>: the total of all the values ÷ the number of values.', '<b>Range</b>: the largest value − the smallest value.'],
      },
    },
    {
      id: '8.3', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['Jumlah nilai = min × bilangan nilai.', 'Gunakan ini untuk mencari nilai yang hilang.'],
        en: ['Total of the values = mean × the number of values.', 'Use this to find a missing value.'],
      },
    },
  ],
};

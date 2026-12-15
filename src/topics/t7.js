import { rm, NAMES } from '../core.js';

// Topik 7: Koordinat, Nisbah dan Kadaran / Coordinates, Ratio and Proportion (KSSR Tahun 5)

const b = s => `<b>${s}</b>`;
const INK = '#2d3540';

/** A first-quadrant grid with lettered points. */
function grid(n, points) {
  const c = Math.min(30, 270 / n), ox = 34, oy = 34 + n * c;
  let g = '';
  for (let i = 0; i <= n; i++) {
    g += `<line x1="${ox + i * c}" y1="${oy}" x2="${ox + i * c}" y2="${oy - n * c}" stroke="#d5dce6"/><line x1="${ox}" y1="${oy - i * c}" x2="${ox + n * c}" y2="${oy - i * c}" stroke="#d5dce6"/>`;
    g += `<text x="${ox + i * c}" y="${oy + 18}" text-anchor="middle" font-size="13" font-weight="700" fill="#5b6470">${i}</text><text x="${ox - 8}" y="${oy - i * c + 5}" text-anchor="end" font-size="13" font-weight="700" fill="#5b6470">${i}</text>`;
  }
  g += `<line x1="${ox}" y1="${oy}" x2="${ox + n * c + 8}" y2="${oy}" stroke="${INK}" stroke-width="2.5"/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - n * c - 8}" stroke="${INK}" stroke-width="2.5"/>`;
  g += `<text x="${ox + n * c + 14}" y="${oy + 5}" font-size="14" font-weight="800" fill="${INK}">x</text><text x="${ox - 4}" y="${oy - n * c - 12}" font-size="14" font-weight="800" fill="${INK}">y</text>`;
  points.forEach(([name, x, y]) => {
    g += `<circle cx="${ox + x * c}" cy="${oy - y * c}" r="6" fill="#e8384f"/><text x="${ox + x * c + 9}" y="${oy - y * c - 8}" font-size="16" font-weight="900" fill="#e8384f">${name}</text>`;
  });
  return `<svg class="fig" viewBox="0 0 ${ox + n * c + 30} ${oy + 30}" role="img" aria-label="Grid with points ${points.map(p => `${p[0]} at (${p[1]}, ${p[2]})`).join(', ')}">${g}</svg>`;
}

function coords(r, T) {
  const n = r.pick([6, 8, 10]);
  const pts = [];
  const used = new Set();
  for (const name of ['A', 'B', 'C', 'D']) {
    let x, y;
    do { x = r.int(0, n); y = r.int(0, n); } while (used.has(`${x},${y}`));
    used.add(`${x},${y}`);
    pts.push([name, x, y]);
  }
  const kind = r.pick(['read', 'which', 'hdist', 'vdist']);
  if (kind === 'read') {
    const [nm, x, y] = r.pick(pts);
    return { q: T(`Nyatakan koordinat titik ${b(nm)}.`, `State the coordinates of point ${b(nm)}.`), visual: grid(n, pts), steps: [T(`Dari asalan (0, 0), gerak <b>mengufuk</b> ${x} unit (paksi-x), kemudian <b>mencancang</b> ${y} unit (paksi-y).`, `From the origin (0, 0), move <b>across</b> ${x} units (x axis), then <b>up</b> ${y} units (y axis).`), T('Tulis (koordinat-x, koordinat-y).', 'Write (x, y).')], ans: b(`(${x}, ${y})`) };
  }
  if (kind === 'which') {
    const [nm, x, y] = r.pick(pts);
    return { q: T(`Titik manakah berada pada koordinat ${b(`(${x}, ${y})`)}?`, `Which point is at ${b(`(${x}, ${y})`)}?`), visual: grid(n, pts), steps: [T(`Gerak ${x} unit ke kanan, kemudian ${y} unit ke atas.`, `Move ${x} units right, then ${y} units up.`)], ans: b(nm) };
  }
  // distances: make two points on the same row or column
  const horiz = kind === 'hdist';
  const fixed = r.int(0, n), p1 = r.int(0, n - 2), p2 = r.int(p1 + 2, n);
  const A = horiz ? ['P', p1, fixed] : ['P', fixed, p1], B = horiz ? ['Q', p2, fixed] : ['Q', fixed, p2];
  return {
    q: horiz ? T(`Hitung jarak <b>mengufuk</b> di antara titik P dan titik Q.`, `Work out the <b>horizontal</b> distance between points P and Q.`) : T(`Hitung jarak <b>mencancang</b> di antara titik P dan titik Q.`, `Work out the <b>vertical</b> distance between points P and Q.`),
    visual: grid(n, [A, B]),
    steps: [`P (${A[1]}, ${A[2]}), Q (${B[1]}, ${B[2]})`, horiz ? T(`Jarak mengufuk = beza koordinat-x: ${p2} − ${p1} = ${p2 - p1}`, `Horizontal distance = difference of the x values: ${p2} − ${p1} = ${p2 - p1}`) : T(`Jarak mencancang = beza koordinat-y: ${p2} − ${p1} = ${p2 - p1}`, `Vertical distance = difference of the y values: ${p2} − ${p1} = ${p2 - p1}`)],
    ans: b(T(`${p2 - p1} unit`, `${p2 - p1} units`)),
  };
}

const THINGS = [
  { ms: ['guli merah', 'guli biru'], en: ['red marbles', 'blue marbles'], c: ['#e8384f', '#3a7bd5'] },
  { ms: ['epal', 'oren'], en: ['apples', 'oranges'], c: ['#e8384f', '#f4a261'] },
  { ms: ['murid lelaki', 'murid perempuan'], en: ['boys', 'girls'], c: ['#3a7bd5', '#e05aa0'] },
  { ms: ['bintang', 'bulatan'], en: ['stars', 'circles'], c: ['#f2b600', '#2fb36d'] },
];
const dots = (a, c, cols) => `<div class="dots">${Array.from({ length: a }, () => `<i style="background:${cols[0]}"></i>`).join('')}${Array.from({ length: c }, () => `<i style="background:${cols[1]}"></i>`).join('')}</div>`;

function ratio(r, T) {
  const th = r.pick(THINGS);
  let a = r.int(1, 10), c = r.int(1, 10);
  if (a === c) c = c === 10 ? 9 : c + 1;
  const kind = r.pick(['part', 'part', 'whole']);
  if (kind === 'part') {
    const flip = r.chance(0.5);
    const [x, y, nx, ny] = flip ? [c, a, 1, 0] : [a, c, 0, 1];
    return {
      q: T(`Terdapat ${b(a)} ${th.ms[0]} dan ${b(c)} ${th.ms[1]}. Nyatakan nisbah bilangan ${b(th.ms[nx])} kepada bilangan ${b(th.ms[ny])}.`, `There are ${b(a)} ${th.en[0]} and ${b(c)} ${th.en[1]}. State the ratio of the number of ${b(th.en[nx])} to the number of ${b(th.en[ny])}.`),
      visual: dots(a, c, th.c),
      steps: [T('Nisbah a : b ditulis mengikut susunan dalam soalan.', 'Write the ratio a : b in the order the question asks.'), T(`${th.ms[nx]} : ${th.ms[ny]} = ${x} : ${y}`, `${th.en[nx]} : ${th.en[ny]} = ${x} : ${y}`)],
      ans: b(`${x} : ${y}`),
    };
  }
  return {
    q: T(`Terdapat ${b(a)} ${th.ms[0]} dan ${b(c)} ${th.ms[1]}. Nyatakan nisbah bilangan ${b(th.ms[0])} kepada <b>jumlah</b> semuanya.`, `There are ${b(a)} ${th.en[0]} and ${b(c)} ${th.en[1]}. State the ratio of the number of ${b(th.en[0])} to the <b>total</b>.`),
    visual: dots(a, c, th.c),
    steps: [T('Jumlah:', 'Total:') + ` ${a} + ${c} = ${a + c}`, `${a} : ${a + c}`],
    ans: b(`${a} : ${a + c}`),
  };
}

function proportion(r, T) {
  const name = r.pick(NAMES);
  const kind = r.pick(['price', 'ratio', 'recipe']);
  if (kind === 'price') {
    const item = r.pick([{ ms: 'batang pen', en: 'pens', lo: 5, hi: 50 }, { ms: 'buah buku', en: 'books', lo: 30, hi: 300 }, { ms: 'botol air', en: 'bottles of water', lo: 10, hi: 40 }, { ms: 'biji kek cawan', en: 'cupcakes', lo: 15, hi: 60 }]);
    const n1 = r.int(2, 6), unit = r.int(item.lo, item.hi) * 10, n2 = r.int(n1 + 1, 15);
    return {
      q: T(`Harga ${b(`${n1} ${item.ms}`)} ialah ${b(rm(unit * n1))}. Berapakah harga ${b(`${n2} ${item.ms}`)}?`, `${b(`${n1} ${item.en}`)} cost ${b(rm(unit * n1))}. How much do ${b(`${n2} ${item.en}`)} cost?`),
      steps: [T('Cari harga untuk 1 unit dahulu (kaedah unitari).', 'Find the price of 1 first (unitary method).') + ` ${rm(unit * n1)} ÷ ${n1} = ${rm(unit)}`, `${rm(unit)} × ${n2} = ${rm(unit * n2)}`],
      ans: b(rm(unit * n2)),
    };
  }
  if (kind === 'ratio') {
    const a = r.int(1, 5), k = r.int(2, 9);
    let c = r.int(1, 6);
    if (c === a) c = a + 1;
    const th = r.pick(THINGS);
    return {
      q: T(`Nisbah bilangan ${th.ms[0]} kepada bilangan ${th.ms[1]} ialah ${b(`${a} : ${c}`)}. Jika terdapat ${b(a * k)} ${th.ms[0]}, berapakah bilangan ${th.ms[1]}?`, `The ratio of ${th.en[0]} to ${th.en[1]} is ${b(`${a} : ${c}`)}. If there are ${b(a * k)} ${th.en[0]}, how many ${th.en[1]} are there?`),
      steps: [T(`${a} bahagian = ${a * k}, jadi 1 bahagian = ${a * k} ÷ ${a} = ${k}`, `${a} part${a > 1 ? 's' : ''} = ${a * k}, so 1 part = ${a * k} ÷ ${a} = ${k}`), T(`${c} bahagian = ${c} × ${k} = ${c * k}`, `${c} part${c > 1 ? 's' : ''} = ${c} × ${k} = ${c * k}`)],
      ans: b(c * k),
    };
  }
  const serves = r.pick([2, 4, 5]), flour = r.int(1, 5) * 50 * serves, want = serves * r.int(2, 4);
  return {
    q: T(`${name} memerlukan ${b(`${flour} g`)} tepung untuk membuat kek bagi ${b(serves)} orang. Berapa gram tepung diperlukan untuk ${b(want)} orang?`, `${name} needs ${b(`${flour} g`)} of flour to make a cake for ${b(serves)} people. How many grams of flour are needed for ${b(want)} people?`),
    steps: [T(`Untuk 1 orang: ${flour} ÷ ${serves} = ${flour / serves} g`, `For 1 person: ${flour} ÷ ${serves} = ${flour / serves} g`), T(`Untuk ${want} orang: ${flour / serves} × ${want} = ${(flour / serves) * want} g`, `For ${want} people: ${flour / serves} × ${want} = ${(flour / serves) * want} g`)],
    ans: b(`${(flour / serves) * want} g`),
  };
}

export default {
  id: 7,
  color: '#e05aa0',
  title: { ms: 'Koordinat, Nisbah dan Kadaran', en: 'Coordinates, Ratio and Proportion' },
  subtopics: [
    {
      id: '7.1', gen: coords,
      title: { ms: 'Koordinat', en: 'Coordinates' },
      notes: {
        ms: ['Koordinat ditulis sebagai <b>(x, y)</b>: x ialah jarak mengufuk, y ialah jarak mencancang dari asalan (0, 0).', 'Baca paksi-x dahulu (ke kanan), kemudian paksi-y (ke atas).', 'Jarak mengufuk = beza koordinat-x. Jarak mencancang = beza koordinat-y.'],
        en: ['Coordinates are written as <b>(x, y)</b>: x is the distance across, y is the distance up from the origin (0, 0).', 'Read the x axis first (across), then the y axis (up).', 'Horizontal distance = difference of the x values. Vertical distance = difference of the y values.'],
      },
    },
    {
      id: '7.2', gen: ratio,
      title: { ms: 'Nisbah', en: 'Ratio' },
      notes: {
        ms: ['Nisbah membandingkan dua kuantiti. Ditulis <b>a : b</b> dan dibaca "a kepada b".', 'Susunan penting: nisbah lelaki kepada perempuan berbeza daripada perempuan kepada lelaki.', 'Nisbah boleh membandingkan bahagian dengan bahagian, atau bahagian dengan keseluruhan.'],
        en: ['A ratio compares two amounts. It is written <b>a : b</b> and read "a to b".', 'The order matters: boys to girls is different from girls to boys.', 'A ratio can compare part to part, or part to whole.'],
      },
    },
    {
      id: '7.3', gen: proportion,
      title: { ms: 'Kadaran', en: 'Proportion' },
      notes: {
        ms: ['<b>Kaedah unitari</b>: cari nilai untuk 1 unit dahulu, kemudian darab.', 'Dengan nisbah: cari nilai 1 bahagian, kemudian darab dengan bilangan bahagian yang ditanya.'],
        en: ['<b>Unitary method</b>: find the value for 1 first, then multiply.', 'With a ratio: find the value of 1 part, then multiply by the number of parts asked for.'],
      },
    },
  ],
};

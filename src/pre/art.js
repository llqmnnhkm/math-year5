// Pictures for the Prasekolah (6 year old) mode. All drawn here as simple SVG so they work offline.

const INK = '#18233b';

/* ---------- Things to count ---------- */
// Each drawing fits a 64 x 64 box.
export const THINGS = {
  apple: { ms: 'epal', en: 'apple', ens: 'apples', svg: '<path d="M32 18c-6-6-20-4-22 10-2 16 10 30 22 26 12 4 24-10 22-26-2-14-16-16-22-10z" fill="#e8384f"/><path d="M32 18c0-6 2-10 6-12" stroke="#6b4423" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M34 12c6-6 14-4 16 0-6 4-12 4-16 0z" fill="#2fb36d"/><ellipse cx="22" cy="30" rx="4" ry="7" fill="#fff" opacity=".35"/>' },
  star: { ms: 'bintang', en: 'star', ens: 'stars', svg: '<path d="M32 6l7.6 16 17.4 2.2-12.8 12 3.4 17.3L32 45l-15.6 8.5 3.4-17.3L7 24.2 24.4 22z" fill="#ffc83d" stroke="#e0a100" stroke-width="2.5" stroke-linejoin="round"/>' },
  fish: { ms: 'ikan', en: 'fish', ens: 'fish', svg: '<path d="M6 32c8-14 30-16 42 0-12 16-34 14-42 0z" fill="#4d96ff"/><path d="M46 32l12-10v20z" fill="#3a7bd5"/><circle cx="18" cy="29" r="3.5" fill="#fff"/><circle cx="18" cy="29" r="1.8" fill="' + INK + '"/>' },
  ball: { ms: 'bola', en: 'ball', ens: 'balls', svg: '<circle cx="32" cy="32" r="24" fill="#ff7a59"/><path d="M8 32h48M32 8c-10 8-10 40 0 48M32 8c10 8 10 40 0 48" stroke="#fff" stroke-width="3" fill="none"/>' },
  flower: { ms: 'bunga', en: 'flower', ens: 'flowers', svg: '<g fill="#f15bb5"><circle cx="32" cy="16" r="10"/><circle cx="47" cy="28" r="10"/><circle cx="41" cy="45" r="10"/><circle cx="23" cy="45" r="10"/><circle cx="17" cy="28" r="10"/></g><circle cx="32" cy="32" r="8" fill="#ffc83d"/>' },
  car: { ms: 'kereta', en: 'car', ens: 'cars', svg: '<path d="M8 40v-8l8-12h28l10 12h4v8z" fill="#2fb36d"/><path d="M20 22h10v10H14zM34 22h8l7 10H34z" fill="#cdeffd"/><circle cx="20" cy="42" r="7" fill="' + INK + '"/><circle cx="46" cy="42" r="7" fill="' + INK + '"/><circle cx="20" cy="42" r="3" fill="#ccc"/><circle cx="46" cy="42" r="3" fill="#ccc"/>' },
  egg: { ms: 'telur', en: 'egg', ens: 'eggs', svg: '<ellipse cx="32" cy="34" rx="18" ry="24" fill="#fff4df" stroke="#d9b87c" stroke-width="3"/>' },
  balloon: { ms: 'belon', en: 'balloon', ens: 'balloons', svg: '<ellipse cx="32" cy="26" rx="17" ry="20" fill="#9b5de5"/><path d="M32 46l-3 5h6z" fill="#9b5de5"/><path d="M32 51c-4 4 4 6 0 11" stroke="#888" stroke-width="2" fill="none"/><ellipse cx="25" cy="18" rx="4" ry="7" fill="#fff" opacity=".35"/>' },
};
export const THING_IDS = Object.keys(THINGS);

const one = (id, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${THINGS[id].svg}</svg>`;
const wrap = (w, h, body, label) => `<svg class="fig pre" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;

/** A neat group of things, in rows of five (like a ten frame), so it is easy to count. */
export function group(id, n, { size = 52, cols = 5, cross = 0, label = '' } = {}) {
  if (n === 0) return wrap(cols * size + 20, size + 20, `<rect x="6" y="6" width="${cols * size + 8}" height="${size + 8}" rx="14" fill="none" stroke="#b8c2d3" stroke-width="3" stroke-dasharray="8 6"/>`, label || 'Nothing here');
  const rows = Math.ceil(n / cols);
  let body = '';
  for (let i = 0; i < n; i++) {
    const x = 10 + (i % cols) * size, y = 10 + Math.floor(i / cols) * size;
    body += one(id, x + 3, y + 3, size - 6);
    // crossed out things (taking away) are the last ones
    if (i >= n - cross) body += `<path d="M${x + 6} ${y + 6}L${x + size - 6} ${y + size - 6}M${x + size - 6} ${y + 6}L${x + 6} ${y + size - 6}" stroke="#e0453c" stroke-width="5" stroke-linecap="round"/>`;
  }
  return wrap(Math.min(n, cols) * size + 20, rows * size + 20, body, label || `${n} ${THINGS[id].ens}`);
}
/** Two groups side by side with a plus between them. */
export function twoGroups(id, a, b, id2 = id) {
  const s = 40, cols = 5;
  const w = (n) => Math.min(Math.max(n, 1), cols) * s;
  const h = (n) => Math.max(1, Math.ceil(n / cols)) * s;
  const H = Math.max(h(a), h(b)) + 20;
  let body = '';
  for (let i = 0; i < a; i++) body += one(id, 10 + (i % cols) * s + 2, 10 + Math.floor(i / cols) * s + 2, s - 4);
  const px = 10 + w(a) + 14;
  body += `<text x="${px + 14}" y="${H / 2 + 12}" text-anchor="middle" font-size="40" font-weight="800" fill="${INK}">+</text>`;
  const bx = px + 36;
  for (let i = 0; i < b; i++) body += one(id2, bx + (i % cols) * s + 2, 10 + Math.floor(i / cols) * s + 2, s - 4);
  return wrap(bx + w(b) + 10, H, body, `${a} and ${b}`);
}

/* ---------- Money (simple drawings showing the value, not copies of real notes) ---------- */
const NOTE_COLORS = { 1: '#3a7bd5', 5: '#2fb36d', 10: '#e8384f', 20: '#f08c00', 50: '#1aa3a3', 100: '#7a4cd9' };
export function coin(sen, size = 70) {
  const r = size / 2;
  return `<svg class="money coin" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${sen} sen"><circle cx="${r}" cy="${r}" r="${r - 2}" fill="${sen === 50 || sen === 10 ? '#d7dbe2' : '#e9c46a'}" stroke="#8a8f99" stroke-width="3"/><circle cx="${r}" cy="${r}" r="${r - 8}" fill="none" stroke="#8a8f99" stroke-width="1.5" stroke-dasharray="2 3"/><text x="${r}" y="${r + 2}" text-anchor="middle" font-size="${size * 0.32}" font-weight="800" fill="${INK}">${sen}</text><text x="${r}" y="${r + size * 0.24}" text-anchor="middle" font-size="${size * 0.15}" font-weight="700" fill="${INK}">sen</text></svg>`;
}
export function note(rm, w = 120) {
  const h = w * 0.5, c = NOTE_COLORS[rm];
  return `<svg class="money note" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="RM${rm}"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="${c}"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="4" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><circle cx="${w * 0.72}" cy="${h / 2}" r="${h * 0.26}" fill="#fff" opacity=".25"/><text x="${w * 0.34}" y="${h / 2 + h * 0.16}" text-anchor="middle" font-size="${h * 0.44}" font-weight="800" fill="#fff">RM${rm}</text></svg>`;
}
export const money = v => (typeof v === 'string' && v.endsWith('sen') ? coin(parseInt(v, 10)) : note(v));

/* ---------- Clock showing an hour (pukul 3) ---------- */
export function clock(h, size = 200) {
  const c = size / 2, R = c - 8;
  let ticks = '';
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    ticks += `<text x="${(c + (R - 22) * Math.sin(a)).toFixed(1)}" y="${(c - (R - 22) * Math.cos(a) + 8).toFixed(1)}" text-anchor="middle" font-size="${size * 0.11}" font-weight="800" fill="${INK}">${i}</text>`;
  }
  const ha = (h % 12) * 30;
  return wrap(size, size, `<circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="6"/>${ticks}
    <line x1="${c}" y1="${c}" x2="${c}" y2="${c - R * 0.48}" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${ha} ${c} ${c})"/>
    <line x1="${c}" y1="${c}" x2="${c}" y2="${c - R * 0.74}" stroke="#e0453c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="${c}" cy="${c}" r="7" fill="${INK}"/>`, `A clock showing ${h} o'clock`);
}

/* ---------- 2D and 3D shapes ---------- */
export const SHAPES2 = {
  circle: { ms: 'bulatan', en: 'circle', svg: '<circle cx="50" cy="50" r="40" fill="#ffc83d" stroke="#18233b" stroke-width="4"/>' },
  triangle: { ms: 'segi tiga', en: 'triangle', svg: '<polygon points="50,10 92,88 8,88" fill="#4d96ff" stroke="#18233b" stroke-width="4" stroke-linejoin="round"/>' },
  square: { ms: 'segi empat sama', en: 'square', svg: '<rect x="12" y="12" width="76" height="76" fill="#2fb36d" stroke="#18233b" stroke-width="4"/>' },
  rectangle: { ms: 'segi empat tepat', en: 'rectangle', svg: '<rect x="4" y="26" width="92" height="50" fill="#ff7a59" stroke="#18233b" stroke-width="4"/>' },
};
export const SHAPES3 = {
  sphere: { ms: 'sfera', en: 'sphere', svg: '<defs><radialGradient id="gs" cx="35%" cy="35%"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#e0a100"/></radialGradient></defs><circle cx="50" cy="50" r="40" fill="url(#gs)" stroke="#18233b" stroke-width="3"/>' },
  cube: { ms: 'kubus', en: 'cube', svg: '<polygon points="18,32 62,32 62,82 18,82" fill="#4d96ff" stroke="#18233b" stroke-width="3"/><polygon points="18,32 36,16 80,16 62,32" fill="#a9cdf7" stroke="#18233b" stroke-width="3"/><polygon points="62,32 80,16 80,66 62,82" fill="#3a7bd5" stroke="#18233b" stroke-width="3"/>' },
  cuboid: { ms: 'kuboid', en: 'cuboid', svg: '<polygon points="6,40 70,40 70,80 6,80" fill="#2fb36d" stroke="#18233b" stroke-width="3"/><polygon points="6,40 24,24 88,24 70,40" fill="#9de0bb" stroke="#18233b" stroke-width="3"/><polygon points="70,40 88,24 88,64 70,80" fill="#1d8a52" stroke="#18233b" stroke-width="3"/>' },
  cone: { ms: 'kon', en: 'cone', svg: '<path d="M50 8L16 78a34 12 0 0 0 68 0z" fill="#ff7a59" stroke="#18233b" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="78" rx="34" ry="12" fill="#e05f3f" stroke="#18233b" stroke-width="3"/>' },
  cylinder: { ms: 'silinder', en: 'cylinder', svg: '<path d="M18 22v56a32 11 0 0 0 64 0V22" fill="#9b5de5" stroke="#18233b" stroke-width="3"/><ellipse cx="50" cy="22" rx="32" ry="11" fill="#c9a8f2" stroke="#18233b" stroke-width="3"/>' },
};
export const shape = (s, size = 150) => `<svg class="fig pre" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${s.en}">${s.svg}</svg>`;

/* ---------- Where is the ball? ---------- */
export const PLACES = {
  atas: { ms: 'atas', en: 'on', enLong: 'on the box' },
  bawah: { ms: 'bawah', en: 'under', enLong: 'under the table' },
  dalam: { ms: 'dalam', en: 'in', enLong: 'in the box' },
  luar: { ms: 'luar', en: 'out of', enLong: 'out of the box' },
  depan: { ms: 'depan', en: 'in front of', enLong: 'in front of the box' },
  belakang: { ms: 'belakang', en: 'behind', enLong: 'behind the box' },
  sebelah: { ms: 'sebelah', en: 'next to', enLong: 'next to the box' },
};
export function where(pos) {
  const box = '<rect x="90" y="90" width="120" height="80" fill="#e8b36a" stroke="#8a5a1d" stroke-width="4"/><path d="M90 90l20-22h120l-20 22z" fill="#f4cf94" stroke="#8a5a1d" stroke-width="4" stroke-linejoin="round"/><path d="M210 90l20-22v80l-20 22z" fill="#c98f45" stroke="#8a5a1d" stroke-width="4" stroke-linejoin="round"/>';
  const ball = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8384f" stroke="#18233b" stroke-width="3"/><path d="M${x - r} ${y}h${2 * r}" stroke="#fff" stroke-width="3"/>`;
  const floor = '<line x1="10" y1="172" x2="290" y2="172" stroke="#b8c2d3" stroke-width="4"/>';
  let body;
  if (pos === 'bawah') {
    body = `${floor}<rect x="70" y="70" width="170" height="14" rx="4" fill="#a0703c"/><rect x="82" y="84" width="12" height="88" fill="#8a5a1d"/><rect x="216" y="84" width="12" height="88" fill="#8a5a1d"/>${ball(155, 148)}`;
  } else if (pos === 'dalam') {
    body = `${floor}<rect x="90" y="90" width="120" height="80" fill="#c98f45" stroke="#8a5a1d" stroke-width="4"/>${ball(150, 112)}<rect x="90" y="122" width="120" height="48" fill="#e8b36a" stroke="#8a5a1d" stroke-width="4"/><path d="M90 90l-22-20M210 90l22-20" stroke="#8a5a1d" stroke-width="4"/>`;
  } else if (pos === 'atas') body = `${floor}${box}${ball(155, 56)}`;
  else if (pos === 'luar' || pos === 'sebelah') body = `${floor}${box}${ball(pos === 'luar' ? 266 : 258, 150)}`;
  else if (pos === 'depan') body = `${floor}${box}${ball(150, 152, 26)}`;
  else body = `${floor}${ball(170, 70, 22)}${box}`; // belakang: the ball peeks out behind the box
  return wrap(300, 185, body, `The ball is ${PLACES[pos].enLong}`);
}

/* ---------- Times of the day ---------- */
export const DAYTIMES = {
  pagi: { ms: 'pagi', en: 'morning' },
  tengahari: { ms: 'tengah hari', en: 'noon' },
  petang: { ms: 'petang', en: 'evening' },
  malam: { ms: 'malam', en: 'night' },
};
export function sky(t) {
  const bg = { pagi: '#bfe6ff', tengahari: '#7cc8ff', petang: '#ffb38a', malam: '#1d2b53' }[t];
  const sun = { pagi: [60, 120], tengahari: [150, 42], petang: [240, 120] }[t];
  const sunSvg = sun ? `<circle cx="${sun[0]}" cy="${sun[1]}" r="26" fill="${t === 'petang' ? '#ff7a3d' : '#ffd23f'}"/>` : '<path d="M170 40a28 28 0 1 0 22 46 22 22 0 1 1-22-46z" fill="#fff4c2"/><circle cx="60" cy="40" r="2.5" fill="#fff"/><circle cx="100" cy="70" r="2" fill="#fff"/><circle cx="230" cy="30" r="2.5" fill="#fff"/><circle cx="260" cy="80" r="2" fill="#fff"/>';
  return wrap(300, 180, `<rect width="300" height="180" rx="14" fill="${bg}"/>${sunSvg}<path d="M0 150q75-30 150 0t150 0v30H0z" fill="${t === 'malam' ? '#2a5c3a' : '#5cbf6b'}"/><rect x="40" y="128" width="40" height="30" fill="#fff4df" stroke="#8a5a1d" stroke-width="2"/><path d="M36 130l24-20 24 20z" fill="#e0453c"/><rect x="54" y="140" width="12" height="18" fill="${t === 'malam' ? '#ffd23f' : '#8a5a1d'}"/>`, `The sky in the ${DAYTIMES[t].en}`);
}

/* ---------- Pre-number pictures ---------- */
export const COLORS = { red: ['merah', 'red', '#e8384f'], blue: ['biru', 'blue', '#3a7bd5'], yellow: ['kuning', 'yellow', '#ffc83d'], green: ['hijau', 'green', '#2fb36d'] };
/** A simple shape in a colour and size, for matching, sorting and patterns. */
export function token(kind, color, size = 1) {
  const c = COLORS[color][2], s = 40 * size;
  const inner = kind === 'circle' ? `<circle cx="50" cy="50" r="${s}" fill="${c}" stroke="#18233b" stroke-width="3"/>`
    : kind === 'square' ? `<rect x="${50 - s}" y="${50 - s}" width="${2 * s}" height="${2 * s}" fill="${c}" stroke="#18233b" stroke-width="3"/>`
      : kind === 'triangle' ? `<polygon points="50,${50 - s} ${50 + s},${50 + s * 0.8} ${50 - s},${50 + s * 0.8}" fill="${c}" stroke="#18233b" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M50 ${50 - s}l${s * 0.24} ${s * 0.6} ${s * 0.66} ${s * 0.06}-${s * 0.5} ${s * 0.42} ${s * 0.16} ${s * 0.66}L50 ${50 + s * 0.46}l-${s * 0.56} ${s * 0.34} ${s * 0.16}-${s * 0.66}-${s * 0.5}-${s * 0.42} ${s * 0.66}-${s * 0.06}z" fill="${c}" stroke="#18233b" stroke-width="3" stroke-linejoin="round"/>`;
  return `<svg class="token" viewBox="0 0 100 100" width="90" height="90" role="img" aria-label="${COLORS[color][1]} ${kind}">${inner}</svg>`;
}
export const row = items => `<div class="pre-row">${items.join('')}</div>`;

// Pictures for the Tahun 1 (KP2027) topics in the 6 year old mode. Simple SVG and HTML, so they work offline.
import { THINGS } from './art.js';

const INK = '#18233b';
const wrap = (w, h, body, label) => `<svg class="fig pre" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const icon = (id, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${THINGS[id].svg}</svg>`;

/* ---------- Base ten blocks: rods of ten (puluh) and single cubes (sa) ---------- */
export function blocks(n, u = 16) {
  const t = Math.floor(n / 10), o = n % 10;
  let body = '', x = 10;
  for (let i = 0; i < t; i++) {
    body += `<rect x="${x}" y="10" width="${u}" height="${u * 10}" rx="3" fill="#4d96ff" stroke="${INK}" stroke-width="2"/>`;
    for (let k = 1; k < 10; k++) body += `<line x1="${x}" x2="${x + u}" y1="${10 + k * u}" y2="${10 + k * u}" stroke="${INK}" stroke-width="1" opacity=".45"/>`;
    x += u + 7;
  }
  if (t && o) x += 14;
  // single cubes stand in columns of five from the bottom, so 7 is easy to see as 5 and 2
  for (let i = 0; i < o; i++) {
    const col = Math.floor(i / 5), row = i % 5;
    body += `<rect x="${x + col * (u + 6)}" y="${10 + u * 10 - u - row * (u + 6)}" width="${u}" height="${u}" rx="3" fill="#ffc83d" stroke="${INK}" stroke-width="2"/>`;
  }
  const w = x + (o ? Math.ceil(o / 5) * (u + 6) : 0) + 4;
  return wrap(Math.max(w, 40), u * 10 + 20, body, `${t} tens and ${o} ones`);
}

/* ---------- Number bond: the whole on top, two parts below ---------- */
export function bond(total, a, b, hide) {
  const v = { total, a, b };
  const c = (x, y, k, fill) => {
    const h = hide === k;
    return `<circle cx="${x}" cy="${y}" r="38" fill="${h ? '#fff' : fill}" stroke="${h ? '#e0453c' : INK}" stroke-width="4"${h ? ' stroke-dasharray="9 6"' : ''}/>
      <text x="${x}" y="${y + 15}" text-anchor="middle" font-size="42" font-weight="800" fill="${h ? '#e0453c' : INK}">${h ? '?' : v[k]}</text>`;
  };
  return wrap(300, 230, `<line x1="150" y1="60" x2="70" y2="170" stroke="${INK}" stroke-width="4"/><line x1="150" y1="60" x2="230" y2="170" stroke="${INK}" stroke-width="4"/>
    ${c(150, 50, 'total', '#ffe08a')}${c(70, 180, 'a', '#cfe0ff')}${c(230, 180, 'b', '#cfe0ff')}`, 'A number bond');
}

/* ---------- Things to measure ---------- */
export const OBJECTS = {
  pencil: { ms: 'pensel', en: 'pencil' },
  ribbon: { ms: 'reben', en: 'ribbon' },
  straw: { ms: 'straw', en: 'straw' },
  crayon: { ms: 'krayon', en: 'crayon' },
};
const RIBBON = ['#e8384f', '#9b5de5', '#2fb36d', '#f08c00'];
function object(kind, x, y, w, h, tone = 0) {
  if (kind === 'pencil') {
    const tip = Math.min(h * 1.1, w * 0.25), rub = Math.min(h * 0.8, w * 0.15);
    return `<rect x="${x}" y="${y}" width="${rub}" height="${h}" rx="4" fill="#f4a3b5" stroke="${INK}" stroke-width="2"/>
      <rect x="${x + rub}" y="${y}" width="${w - rub - tip}" height="${h}" fill="#ffc83d" stroke="${INK}" stroke-width="2"/>
      <polygon points="${x + w - tip},${y} ${x + w},${y + h / 2} ${x + w - tip},${y + h}" fill="#f2d8a7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${x + w - tip * 0.3},${y + h * 0.35} ${x + w},${y + h / 2} ${x + w - tip * 0.3},${y + h * 0.65}" fill="${INK}"/>`;
  }
  if (kind === 'crayon') {
    const tip = Math.min(h, w * 0.2), c = RIBBON[tone % RIBBON.length];
    return `<rect x="${x}" y="${y}" width="${w - tip}" height="${h}" rx="5" fill="${c}" stroke="${INK}" stroke-width="2"/>
      <rect x="${x + (w - tip) * 0.2}" y="${y}" width="${(w - tip) * 0.5}" height="${h}" fill="#fff" opacity=".35"/>
      <polygon points="${x + w - tip},${y + h * 0.12} ${x + w},${y + h / 2} ${x + w - tip},${y + h * 0.88}" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  if (kind === 'straw') {
    let stripes = '';
    for (let sx = x + 6; sx < x + w - 6; sx += 18) stripes += `<line x1="${sx}" y1="${y + h}" x2="${sx + 10}" y2="${y}" stroke="#e8384f" stroke-width="5"/>`;
    return `<clipPath id="st${x}${y}${w}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff"/><g clip-path="url(#st${x}${y}${w})">${stripes}</g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${RIBBON[tone % RIBBON.length]}" stroke="${INK}" stroke-width="2"/>`;
}

/** An object with paper clips or cubes laid end to end underneath it. */
const UNIT = { clip: { ms: 'klip kertas', en: 'paper clips', w: 40 }, cube: { ms: 'kiub', en: 'cubes', w: 32 } };
export const UNITS = UNIT;
function unitRow(unit, n, x, y) {
  const u = UNIT[unit].w;
  let s = '';
  for (let i = 0; i < n; i++) {
    const ux = x + i * u;
    s += unit === 'clip'
      ? `<rect x="${ux + 2}" y="${y + 4}" width="${u - 4}" height="18" rx="9" fill="none" stroke="#5c6b84" stroke-width="3"/><rect x="${ux + 8}" y="${y + 9}" width="${u - 14}" height="8" rx="4" fill="none" stroke="#5c6b84" stroke-width="2.5"/>`
      : `<rect x="${ux + 1}" y="${y}" width="${u - 2}" height="${u - 2}" rx="3" fill="${i % 2 ? '#4d96ff' : '#ffc83d'}" stroke="${INK}" stroke-width="2"/>`;
  }
  return s;
}
export function measured(rows, unit) {
  // rows: [{ kind, n, tone, tag }]
  const u = UNIT[unit].w, max = Math.max(...rows.map(r => r.n));
  const rowH = unit === 'clip' ? 70 : 78, tagW = rows.some(r => r.tag) ? 40 : 0;
  let body = '';
  rows.forEach((r, i) => {
    const y = 10 + i * rowH, x = 14 + tagW;
    if (r.tag) body += `<text x="16" y="${y + 30}" font-size="26" font-weight="800" fill="${INK}">${r.tag}</text>`;
    body += object(r.kind, x, y, r.n * u, 26, r.tone);
    body += `<line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + rowH - 12}" stroke="#b8c2d3" stroke-width="2" stroke-dasharray="4 4"/>`;
    body += unitRow(unit, r.n, x, y + 32);
  });
  return wrap(14 + tagW + max * u + 16, rows.length * rowH + 8, body, `measured in ${UNIT[unit].en}`);
}

/** An object lying on a centimetre ruler, from `start` to `start + len`. */
export function ruler(kind, start, len, tone = 0, maxCm = 15) {
  const s = 34, x0 = 26, W = x0 * 2 + maxCm * s;
  let body = object(kind, x0 + start * s, 22, len * s, 30, tone);
  body += `<line x1="${x0 + start * s}" y1="14" x2="${x0 + start * s}" y2="80" stroke="#e0453c" stroke-width="2" stroke-dasharray="4 3"/><line x1="${x0 + (start + len) * s}" y1="14" x2="${x0 + (start + len) * s}" y2="80" stroke="#e0453c" stroke-width="2" stroke-dasharray="4 3"/>`;
  body += `<rect x="${x0 - 18}" y="80" width="${maxCm * s + 36}" height="62" rx="6" fill="#fff3c4" stroke="${INK}" stroke-width="2.5"/>`;
  for (let i = 0; i <= maxCm; i++) {
    const x = x0 + i * s;
    body += `<line x1="${x}" x2="${x}" y1="80" y2="${i % 5 === 0 ? 106 : 98}" stroke="${INK}" stroke-width="2"/><text x="${x}" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">${i}</text>`;
    if (i < maxCm) body += `<line x1="${x + s / 2}" x2="${x + s / 2}" y1="80" y2="90" stroke="${INK}" stroke-width="1.2"/>`;
  }
  body += `<text x="${x0 + maxCm * s + 4}" y="98" font-size="13" font-weight="700" fill="#5c6b84">cm</text>`;
  return wrap(W, 150, body, `${OBJECTS[kind].en} on a ruler`);
}

/** Up to three ribbons drawn to scale, each with its length written on it. */
export function ribbons(lens, tags) {
  const s = 30;
  let body = '';
  lens.forEach((l, i) => {
    const y = 10 + i * 62;
    body += `<text x="10" y="${y + 32}" font-size="26" font-weight="800" fill="${INK}">${tags[i]}</text>`;
    body += object('ribbon', 50, y + 6, l * s, 36, i + 1);
    body += `<text x="${50 + l * s + 12}" y="${y + 33}" font-size="24" font-weight="800" fill="${INK}">${l} cm</text>`;
  });
  return wrap(50 + Math.max(...lens) * s + 100, lens.length * 62 + 10, body, 'Ribbons');
}

/* ---------- Pictures made of basic shapes ---------- */
const S = (fill) => `fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
export const COMPOSITES = {
  house: {
    ms: 'rumah', en: 'house', parts: { square: 2, triangle: 1, rectangle: 1 },
    svg: `<rect x="50" y="95" width="100" height="100" ${S('#ffd6a5')}/><polygon points="38,95 100,32 162,95" ${S('#e8384f')}/><rect x="60" y="112" width="26" height="26" ${S('#cdeffd')}/><rect x="108" y="140" width="28" height="55" ${S('#9b5de5')}/>`,
  },
  rocket: {
    ms: 'roket', en: 'rocket', parts: { rectangle: 1, triangle: 3, circle: 1 },
    svg: `<polygon points="75,118 42,170 75,165" ${S('#e8384f')}/><polygon points="125,118 158,170 125,165" ${S('#e8384f')}/><rect x="75" y="55" width="50" height="115" ${S('#d7dbe2')}/><polygon points="75,55 100,12 125,55" ${S('#e8384f')}/><circle cx="100" cy="92" r="15" ${S('#4d96ff')}/>`,
  },
  lorry: {
    ms: 'lori', en: 'lorry', parts: { rectangle: 1, square: 2, circle: 2 },
    svg: `<rect x="12" y="58" width="112" height="78" ${S('#2fb36d')}/><rect x="128" y="86" width="50" height="50" ${S('#ffc83d')}/><rect x="140" y="94" width="24" height="24" ${S('#cdeffd')}/><circle cx="48" cy="146" r="19" ${S('#5c6b84')}/><circle cx="150" cy="146" r="19" ${S('#5c6b84')}/>`,
  },
  icecream: {
    ms: 'aiskrim', en: 'ice cream', parts: { triangle: 1, circle: 2 },
    svg: `<polygon points="66,98 134,98 100,192" ${S('#e9c46a')}/><circle cx="100" cy="78" r="34" ${S('#f4a3b5')}/><circle cx="100" cy="34" r="24" ${S('#8ad1a7')}/>`,
  },
  robot: {
    ms: 'robot', en: 'robot', parts: { square: 1, circle: 2, rectangle: 5 },
    svg: `<rect x="70" y="14" width="60" height="60" ${S('#cfe0ff')}/><circle cx="88" cy="40" r="8" ${S('#ffc83d')}/><circle cx="112" cy="40" r="8" ${S('#ffc83d')}/><rect x="54" y="80" width="92" height="70" ${S('#4d96ff')}/><rect x="28" y="84" width="20" height="56" ${S('#9b5de5')}/><rect x="152" y="84" width="20" height="56" ${S('#9b5de5')}/><rect x="70" y="154" width="20" height="38" ${S('#5c6b84')}/><rect x="110" y="154" width="20" height="38" ${S('#5c6b84')}/>`,
  },
};
export const composite = (c, size = 230) => `<svg class="fig pre" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${c.en} made of shapes">${c.svg}</svg>`;

/* ---------- Things in a line, for first, second, third ---------- */
export function queue(ids, startWord) {
  const s = 62, x0 = 96;
  let body = `<path d="M10 44h58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M58 32l14 12-14 12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="38" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#e0453c">${startWord}</text>`;
  ids.forEach((id, i) => { body += icon(id, x0 + i * s, 14, s - 8); });
  return wrap(x0 + ids.length * s + 6, 94, body, `A line of ${ids.length} things`);
}

/* ---------- Calendar page (Monday first) ---------- */
export function calendar(year, month, title, dayShort, mark) {
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // Monday = 0
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push('');
  let rows = '';
  for (let i = 0; i < cells.length; i += 7) rows += `<tr>${cells.slice(i, i + 7).map((d, k) => `<td class="${k === 6 ? 'sun' : ''}${d && d === mark ? ' mark' : ''}">${d}</td>`).join('')}</tr>`;
  return `<table class="cal"><caption>${title}</caption><thead><tr>${dayShort.map((d, k) => `<th class="${k === 6 ? 'sun' : ''}">${d}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

/* ---------- Pictograph: one smiley stands for 1 (or 10) pupils ---------- */
const FACE = `<circle cx="32" cy="32" r="27" fill="#ffc83d" stroke="${INK}" stroke-width="4"/><circle cx="23" cy="27" r="4" fill="${INK}"/><circle cx="41" cy="27" r="4" fill="${INK}"/><path d="M20 39c6 8 18 8 24 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
const face = () => `<svg viewBox="0 0 64 64" aria-hidden="true">${FACE}</svg>`;
export function pictograph(title, rows, keyText) {
  return `<div class="picto"><div class="picto-title">${title}</div>
    ${rows.map(r => `<div class="picto-row"><span class="picto-label"><svg viewBox="0 0 64 64" aria-hidden="true">${THINGS[r.icon].svg}</svg>${r.label}</span><span class="picto-icons">${Array.from({ length: r.n }, face).join('')}</span></div>`).join('')}
    <div class="picto-key">${face()}<span>${keyText}</span></div></div>`;
}

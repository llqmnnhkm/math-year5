import { fmt } from '../core.js';

// Topik 6: Ruang / Space (KSSR Tahun 5): regular polygons up to 8 sides, interior angles,
// perimeter and area of combined shapes, volume of cubes, cuboids and combined cuboids.

const b = s => `<b>${s}</b>`;
const INK = '#2d3540', FILL = '#ffe7b3', EDGE = '#c47a1a', FILL2 = '#cfe5ff', EDGE2 = '#2f6fd0';
const svg = (w, h, body, label) => `<svg class="fig" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="${label}">${body}</svg>`;
const t = (x, y, s, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${o.a || 'middle'}" font-size="${o.size || 15}" font-weight="800" fill="${o.fill || INK}">${s}</text>`;
const P = pts => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export const POLY = {
  3: { ms: 'segi tiga sama sisi', en: 'equilateral triangle', angle: 60 },
  4: { ms: 'segi empat sama', en: 'square', angle: 90 },
  5: { ms: 'pentagon sekata', en: 'regular pentagon', angle: 108 },
  6: { ms: 'heksagon sekata', en: 'regular hexagon', angle: 120 },
  7: { ms: 'heptagon sekata', en: 'regular heptagon', angle: null },
  8: { ms: 'oktagon sekata', en: 'regular octagon', angle: 135 },
};
const corners = (n, cx = 110, cy = 105, r = 80) => {
  const s = Math.PI / 2 + Math.PI / n;
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos(s + (i * 2 * Math.PI) / n), cy + r * Math.sin(s + (i * 2 * Math.PI) / n)]);
};
/** An arc at corner v from ray va to ray vc, going the way that passes through 'via' (default: the short way). */
const arc = (v, a, c, r = 20, color = '#e8384f', via = null) => {
  const TAU = 2 * Math.PI, ang = p => Math.atan2(p[1] - v[1], p[0] - v[0]);
  const a1 = ang(a), a2 = ang(c);
  const d = (((a2 - a1) % TAU) + TAU) % TAU; // going in the +angle direction (clockwise on screen)
  let sweep, large;
  if (via) {
    const dv = (((ang(via) - a1) % TAU) + TAU) % TAU;
    if (dv < d) { sweep = 1; large = d > Math.PI ? 1 : 0; } else { sweep = 0; large = TAU - d > Math.PI ? 1 : 0; }
  } else { sweep = d < Math.PI ? 1 : 0; large = 0; }
  return `<path d="M${(v[0] + r * Math.cos(a1)).toFixed(1)},${(v[1] + r * Math.sin(a1)).toFixed(1)} A${r},${r} 0 ${large} ${sweep} ${(v[0] + r * Math.cos(a2)).toFixed(1)},${(v[1] + r * Math.sin(a2)).toFixed(1)}" fill="none" stroke="${color}" stroke-width="3.5"/>`;
};
function polygonFig(n, { angle = false, side = null, diag = false, sym = false } = {}) {
  const c = corners(n);
  let extra = '';
  if (diag) for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) extra += `<line x1="${c[i][0].toFixed(1)}" y1="${c[i][1].toFixed(1)}" x2="${c[j][0].toFixed(1)}" y2="${c[j][1].toFixed(1)}" stroke="${EDGE2}" stroke-width="2" stroke-dasharray="5 4"/>`;
  if (sym) for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n + Math.PI / 2 + (n % 2 ? 0 : Math.PI / n);
    extra += `<line x1="${(110 - 96 * Math.cos(a)).toFixed(1)}" y1="${(105 - 96 * Math.sin(a)).toFixed(1)}" x2="${(110 + 96 * Math.cos(a)).toFixed(1)}" y2="${(105 + 96 * Math.sin(a)).toFixed(1)}" stroke="#2fb36d" stroke-width="2" stroke-dasharray="7 4"/>`;
  }
  if (angle) extra += arc(c[0], c[1], c[n - 1]);
  if (side) extra += t((c[0][0] + c[n - 1][0]) / 2, Math.max(c[0][1], c[n - 1][1]) + 22, `${side} cm`);
  return svg(220, side ? 220 : 205, `<polygon points="${P(c)}" fill="${FILL}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/>${extra}`, POLY[n].en);
}
/** Two regular polygons with equal sides joined along one side. */
function joinedFig(n1, n2, label, { markAngle = false } = {}) {
  const k = 62;
  const walk = (p, q, n) => {
    const out = [p, q]; let [x, y] = q, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let i = 0; i < n - 2; i++) { ang -= (2 * Math.PI) / n; x += k * Math.cos(ang); y += k * Math.sin(ang); out.push([x, y]); }
    return out;
  };
  const A = walk([0, 0], [k, 0], n1), B = walk([k, 0], [0, 0], n2);
  const all = [...A, ...B];
  const mx = Math.min(...all.map(p => p[0])), my = Math.min(...all.map(p => p[1]));
  const W = Math.max(...all.map(p => p[0])) - mx + 60, H = Math.max(...all.map(p => p[1])) - my + 56;
  const sh = l => l.map(([x, y]) => [x - mx + 30, y - my + 24]);
  const a = sh(A), c = sh(B);
  let extra = `<line x1="${a[0][0].toFixed(1)}" y1="${a[0][1].toFixed(1)}" x2="${a[1][0].toFixed(1)}" y2="${a[1][1].toFixed(1)}" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>`;
  if (markAngle) {
    // the angle at the shared corner a[1], from a[2] (first polygon) round to c[n2-1] (second polygon)
    extra += arc(a[1], a[2], c[n2 - 1], 22, '#e8384f', a[0]);
    // put the x just outside the middle of its arc, with a white outline so it reads over the lines
    const TAU = 2 * Math.PI, ang = q => Math.atan2(q[1] - a[1][1], q[0] - a[1][0]);
    const a1 = ang(a[2]), a2 = ang(c[n2 - 1]), av = ang(a[0]);
    const d = (((a2 - a1) % TAU) + TAU) % TAU, dv = (((av - a1) % TAU) + TAU) % TAU;
    // a third of the way round the arc: inside the first shape, clear of the shared edge
    const mid = dv < d ? a1 + d / 3 : a1 - (TAU - d) / 3;
    extra += `<text x="${(a[1][0] + 36 * Math.cos(mid)).toFixed(1)}" y="${(a[1][1] + 36 * Math.sin(mid) + 7).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="800" fill="#e8384f" stroke="#fff" stroke-width="5" paint-order="stroke">x</text>`;
  }
  return svg(W, H, `<polygon points="${P(a)}" fill="${FILL}" stroke="${EDGE}" stroke-width="4" stroke-linejoin="round"/><polygon points="${P(c)}" fill="${FILL2}" stroke="${EDGE2}" stroke-width="4" stroke-linejoin="round"/>${extra}${label ? t(W / 2, H - 8, label, { size: 13 }) : ''}`, `${POLY[n1].en} and ${POLY[n2].en} joined along one side`);
}

/* 6.1 Regular polygons */
function polygons(r, T) {
  const n = r.int(3, 8), nm = POLY[n];
  const kind = r.pick(['name', 'sides', 'symmetry', 'diagonals']);
  if (kind === 'name') {
    return { q: T('Namakan poligon sekata ini dan nyatakan bilangan sisi serta bucunya.', 'Name this regular polygon and state its number of sides and vertices.'), visual: polygonFig(n), steps: [T(`Kira sisi: ${n}. Semua sisi dan sudut sama.`, `Count the sides: ${n}. All the sides and angles are equal.`)], ans: b(T(`${nm.ms}: ${n} sisi, ${n} bucu`, `${nm.en}: ${n} sides, ${n} vertices`)) };
  }
  if (kind === 'sides') {
    return { q: T(`Berapakah bilangan sisi dan bucu bagi ${b(nm.ms)}?`, `How many sides and vertices does a ${b(nm.en)} have?`), visual: polygonFig(n), steps: [T('Bilangan bucu sama dengan bilangan sisi.', 'The number of vertices is the same as the number of sides.')], ans: b(T(`${n} sisi, ${n} bucu`, `${n} sides, ${n} vertices`)) };
  }
  if (kind === 'symmetry') {
    return { q: T(`Berapakah bilangan paksi simetri bagi ${b(nm.ms)}?`, `How many lines of symmetry does a ${b(nm.en)} have?`), visual: polygonFig(n, { sym: true }), steps: [T('Bilangan paksi simetri poligon sekata = bilangan sisinya.', 'A regular polygon has as many lines of symmetry as sides.')], ans: b(n) };
  }
  const d = (n * (n - 3)) / 2;
  return {
    q: T(`Berapakah bilangan pepenjuru bagi ${b(nm.ms)}?`, `How many diagonals does a ${b(nm.en)} have?`),
    visual: polygonFig(n, { diag: true }),
    steps: [T(`Dari setiap bucu, boleh lukis ${n - 3} pepenjuru (bukan ke bucu sebelah).`, `From each vertex you can draw ${n - 3} diagonal${n - 3 === 1 ? '' : 's'} (not to the vertices next to it).`), `${n} × ${n - 3} ÷ 2 = ${d}`, T('Bahagi 2 kerana setiap pepenjuru dikira dua kali.', 'Divide by 2 because each diagonal is counted twice.')],
    ans: b(d),
  };
}

/* 6.2 Interior angles */
function angles(r, T) {
  if (r.chance(0.55)) {
    const n = r.pick([3, 4, 5, 6, 8]), a = POLY[n].angle;
    return {
      q: T(`Berapakah saiz sudut yang ditanda dalam ${b(POLY[n].ms)} ini?`, `What is the size of the marked angle in this ${b(POLY[n].en)}?`),
      visual: polygonFig(n, { angle: true }),
      steps: [T('Semua sudut pedalaman poligon sekata adalah sama.', 'All the interior angles of a regular polygon are equal.'), T('Sudut pedalaman: segi tiga 60°, segi empat sama 90°, pentagon 108°, heksagon 120°, oktagon 135°.', 'Interior angles: triangle 60°, square 90°, pentagon 108°, hexagon 120°, octagon 135°.')],
      ans: b(`${a}°`),
    };
  }
  const n1 = r.pick([4, 5, 6, 8]), n2 = r.pick([3, 4, 5, 6].filter(x => x !== n1 && POLY[x].angle + POLY[n1].angle < 360));
  const x = POLY[n1].angle + POLY[n2].angle;
  return {
    q: T(`Sebuah ${b(POLY[n1].ms)} dan sebuah ${b(POLY[n2].ms)} dicantumkan. Hitung saiz sudut ${b('x')}.`, `A ${b(POLY[n1].en)} and a ${b(POLY[n2].en)} are joined. Work out the size of angle ${b('x')}.`),
    visual: joinedFig(n1, n2, '', { markAngle: true }),
    steps: [T(`Sudut pedalaman ${POLY[n1].ms} = ${POLY[n1].angle}°`, `Interior angle of the ${POLY[n1].en} = ${POLY[n1].angle}°`), T(`Sudut pedalaman ${POLY[n2].ms} = ${POLY[n2].angle}°`, `Interior angle of the ${POLY[n2].en} = ${POLY[n2].angle}°`), `x = ${POLY[n1].angle}° + ${POLY[n2].angle}° = ${x}°`],
    ans: b(`${x}°`),
  };
}

/** An L shaped figure (a big rectangle with a corner cut off), with the side lengths written on it. */
function lShape(W, H, cw, ch, { hide = [] } = {}) {
  const k = Math.min(200 / W, 150 / H), x0 = 40, y0 = 20;
  const pts = [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]];
  const sides = [[W - cw, 'top'], [ch, 'right1'], [cw, 'top2'], [H - ch, 'right2'], [W, 'bottom'], [H, 'left']];
  const S = pts.map(([x, y]) => [x0 + x * k, y0 + y * k]);
  let labels = '';
  sides.forEach(([len, id], i) => {
    if (hide.includes(i)) return;
    const [ax, ay] = S[i], [bx, by] = S[(i + 1) % 6];
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const horiz = Math.abs(ay - by) < 1;
    const out = horiz ? (id === 'bottom' ? 20 : -8) : 0;
    // The inner wall of the notch is labelled inside the shape, so it does not crowd the notch's other label.
    const inside = id === 'left' || id === 'right1';
    labels += horiz ? t(mx, my + out, `${len} cm`, { size: 14 }) : t(mx + (inside ? -8 : 8), my + 5, `${len} cm`, { size: 14, a: inside ? 'end' : 'start' });
  });
  return svg(x0 + W * k + 80, y0 + H * k + 32, `<polygon points="${P(S)}" fill="${FILL}" stroke="${EDGE}" stroke-width="3.5" stroke-linejoin="round"/>${labels}`, `An L shape ${W} cm by ${H} cm with a ${cw} cm by ${ch} cm corner removed`);
}

/* 6.3 Perimeter of combined shapes */
function perimeter(r, T) {
  if (r.chance(0.5)) {
    const n1 = r.pick([4, 5, 6, 8]), n2 = r.pick([3, 4, 5, 6].filter(x => x !== n1)), s = r.int(3, 15);
    const sides = n1 + n2 - 2;
    return {
      q: T(`Sebuah ${b(POLY[n1].ms)} dan sebuah ${b(POLY[n2].ms)} dicantumkan. Setiap sisi ialah ${b(`${s} cm`)}. Hitung perimeter seluruh rajah.`, `A ${b(POLY[n1].en)} and a ${b(POLY[n2].en)} are joined. Every side is ${b(`${s} cm`)}. Work out the perimeter of the whole shape.`),
      visual: joinedFig(n1, n2, T(`Setiap sisi ${s} cm`, `Every side is ${s} cm`)),
      steps: [T('Sisi yang dicantum (garis putus-putus) berada di dalam, jadi tidak dikira.', 'The joined side (dashed) is inside, so it is not counted.'), T(`Bilangan sisi di luar: ${n1} + ${n2} − 2 = ${sides}`, `Sides on the outside: ${n1} + ${n2} − 2 = ${sides}`), `${sides} × ${s} = ${sides * s} cm`],
      ans: b(`${sides * s} cm`),
    };
  }
  const W = r.int(8, 20), H = r.int(6, 16), cw = r.int(3, W - 4), ch = r.int(3, H - 3);
  return {
    q: T('Hitung perimeter rajah ini.', 'Work out the perimeter of this shape.'),
    visual: lShape(W, H, cw, ch),
    steps: [T('Tambah panjang semua sisi di luar.', 'Add the lengths of all the outside sides.'), `${W - cw} + ${ch} + ${cw} + ${H - ch} + ${W} + ${H} = ${2 * (W + H)} cm`],
    ans: b(`${2 * (W + H)} cm`),
  };
}

/* 6.4 Area */
function triFig(base, h, off) {
  const k = Math.min(190 / base, 130 / h), x0 = 30, y0 = 16, B = base * k, Hh = h * k, apex = x0 + off * k;
  return svg(B + 90, Hh + 52, `<polygon points="${P([[x0, y0 + Hh], [x0 + B, y0 + Hh], [apex, y0]])}" fill="${FILL2}" stroke="${EDGE2}" stroke-width="3.5" stroke-linejoin="round"/><line x1="${apex}" y1="${y0}" x2="${apex}" y2="${y0 + Hh}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/><rect x="${apex}" y="${y0 + Hh - 10}" width="10" height="10" fill="none" stroke="${INK}" stroke-width="1.5"/>${t(x0 + B / 2, y0 + Hh + 22, `${base} cm`)}${off > base / 2 ? t(apex - 8, y0 + Hh * 0.7, `${h} cm`, { a: 'end' }) : t(apex + 8, y0 + Hh * 0.7, `${h} cm`, { a: 'start' })}`, `Triangle with base ${base} cm and height ${h} cm`);
}
function houseFig(w, h, th) {
  const k = Math.min(180 / w, 150 / (h + th)), x0 = 30, W = w * k, H = h * k, Th = th * k, y0 = 16 + Th;
  return svg(W + 120, H + Th + 50, `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${FILL}" stroke="${EDGE}" stroke-width="3.5"/><polygon points="${P([[x0, y0], [x0 + W / 2, y0 - Th], [x0 + W, y0]])}" fill="${FILL2}" stroke="${EDGE2}" stroke-width="3.5"/><line x1="${x0 + W / 2}" y1="${y0 - Th}" x2="${x0 + W / 2}" y2="${y0}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>${t(x0 + W / 2, y0 + H + 22, `${w} cm`)}${t(x0 + W + 8, y0 + H / 2 + 5, `${h} cm`, { a: 'start' })}<line x1="${x0 + W / 2}" y1="${y0 - Th}" x2="${x0 + W + 6}" y2="${y0 - Th}" stroke="#8a94a6" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="${x0 + W + 2}" y1="${y0 - Th}" x2="${x0 + W + 2}" y2="${y0}" stroke="${INK}" stroke-width="2"/>${t(x0 + W + 10, y0 - Th / 2 + 5, `${th} cm`, { a: 'start' })}`, `A rectangle ${w} cm by ${h} cm with a triangle of height ${th} cm on top`);
}
function area(r, T) {
  const kind = r.pick(['tri', 'house', 'L']);
  if (kind === 'tri') {
    const base = 2 * r.int(2, 12), h = r.int(3, 15), off = r.int(1, base - 1);
    return {
      q: T('Hitung luas segi tiga ini.', 'Work out the area of this triangle.'),
      visual: triFig(base, h, off),
      steps: [T('Luas segi tiga = ½ × tapak × tinggi', 'Area of a triangle = ½ × base × height'), `½ × ${base} × ${h} = ${(base * h) / 2} cm²`],
      ans: b(`${(base * h) / 2} cm²`),
    };
  }
  if (kind === 'house') {
    const w = 2 * r.int(2, 8), h = r.int(3, 12), th = r.int(2, 8);
    return {
      q: T('Rajah ini terdiri daripada sebuah segi empat tepat dan sebuah segi tiga. Hitung luas seluruh rajah.', 'This shape is made of a rectangle and a triangle. Work out the area of the whole shape.'),
      visual: houseFig(w, h, th),
      steps: [T('Segi empat tepat:', 'Rectangle:') + ` ${w} × ${h} = ${w * h} cm²`, T('Segi tiga:', 'Triangle:') + ` ½ × ${w} × ${th} = ${(w * th) / 2} cm²`, `${w * h} + ${(w * th) / 2} = ${w * h + (w * th) / 2} cm²`],
      ans: b(`${w * h + (w * th) / 2} cm²`),
    };
  }
  const W = r.int(8, 18), H = r.int(6, 14), cw = r.int(3, W - 4), ch = r.int(3, H - 3);
  return {
    q: T('Hitung luas rajah ini.', 'Work out the area of this shape.'),
    visual: lShape(W, H, cw, ch),
    steps: [T('Bahagikan kepada dua segi empat tepat.', 'Split it into two rectangles.'), `${W - cw} × ${ch} = ${(W - cw) * ch} cm²`, `${W} × ${H - ch} = ${W * (H - ch)} cm²`, `${(W - cw) * ch} + ${W * (H - ch)} = ${(W - cw) * ch + W * (H - ch)} cm²`],
    ans: b(`${(W - cw) * ch + W * (H - ch)} cm²`),
  };
}

/* 6.5 Volume */
function cuboidFig(list) {
  // list of {l, w, h}, drawn side by side touching
  const total = list.reduce((s, c) => s + c.l, 0) + Math.max(...list.map(c => c.w)) * 0.5;
  const u = Math.min(20, 230 / total, 130 / (Math.max(...list.map(c => c.h)) + Math.max(...list.map(c => c.w)) * 0.35));
  const base = 20 + Math.max(...list.map(c => c.h + c.w * 0.35)) * u;
  let x = 20, body = '', labels = '';
  const order = list.map((c, i) => ({ ...c, i, x0: 0 }));
  order.forEach(c => { c.x0 = x; x += c.l * u; });
  // draw the taller one last so its side face shows
  [...order].sort((p, q) => p.h - q.h).forEach(c => {
    const L = c.l * u, Hh = c.h * u, dx = c.w * u * 0.5, dy = c.w * u * 0.35, x0 = c.x0;
    body += `<polygon points="${P([[x0, base - Hh], [x0 + dx, base - Hh - dy], [x0 + L + dx, base - Hh - dy], [x0 + L, base - Hh]])}" fill="#e3f0ff" stroke="${EDGE2}" stroke-width="2.5"/>`;
    body += `<polygon points="${P([[x0 + L, base - Hh], [x0 + L + dx, base - Hh - dy], [x0 + L + dx, base - dy], [x0 + L, base]])}" fill="#a9cdf7" stroke="${EDGE2}" stroke-width="2.5"/>`;
    body += `<rect x="${x0.toFixed(1)}" y="${(base - Hh).toFixed(1)}" width="${L.toFixed(1)}" height="${Hh.toFixed(1)}" fill="${FILL2}" stroke="${EDGE2}" stroke-width="2.5"/>`;
    if (list.length > 1) body += t(x0 + L / 2, base - Hh / 2 + 6, String.fromCharCode(65 + c.i), { size: 18, fill: EDGE2 });
  });
  list.forEach((c, i) => { labels += t(150, base + 26 + i * 20, `${list.length > 1 ? `${String.fromCharCode(65 + i)}: ` : ''}${c.l} cm × ${c.w} cm × ${c.h} cm`, { size: 14 }); });
  return svg(Math.max(300, x + 60), base + 20 + list.length * 20 + 6, body + labels, list.map((c, i) => `cuboid ${String.fromCharCode(65 + i)} ${c.l} by ${c.w} by ${c.h} cm`).join(', '));
}
function volume(r, T) {
  if (r.chance(0.4)) {
    const cube = r.chance(0.3);
    const l = r.int(2, 12), w = cube ? l : r.int(2, 10), h = cube ? l : r.int(2, 12);
    return {
      q: cube ? T('Hitung isi padu kubus ini.', 'Work out the volume of this cube.') : T('Hitung isi padu kuboid ini.', 'Work out the volume of this cuboid.'),
      visual: cuboidFig([{ l, w, h }]),
      steps: [T('Isi padu = panjang × lebar × tinggi', 'Volume = length × width × height'), `${l} × ${w} × ${h} = ${fmt(l * w * h)} cm³`],
      ans: b(`${fmt(l * w * h)} cm³`),
    };
  }
  const w = r.int(2, 8);
  const A = { l: r.int(2, 9), w, h: r.int(2, 10) }, B = { l: r.int(2, 9), w, h: r.int(2, 10) };
  const va = A.l * A.w * A.h, vb = B.l * B.w * B.h;
  return {
    q: T('Rajah ini terdiri daripada dua kuboid, A dan B. Hitung jumlah isi padu rajah ini.', 'This solid is made of two cuboids, A and B. Work out its total volume.'),
    visual: cuboidFig([A, B]),
    steps: [`A: ${A.l} × ${A.w} × ${A.h} = ${va} cm³`, `B: ${B.l} × ${B.w} × ${B.h} = ${vb} cm³`, `${va} + ${vb} = ${va + vb} cm³`],
    ans: b(`${fmt(va + vb)} cm³`),
  };
}

export default {
  id: 6,
  color: '#d33b3b',
  title: { ms: 'Ruang', en: 'Space' },
  subtopics: [
    {
      id: '6.1', gen: polygons,
      title: { ms: 'Poligon sekata', en: 'Regular polygons' },
      notes: {
        ms: ['Poligon sekata mempunyai <b>semua sisi sama panjang</b> dan <b>semua sudut sama besar</b>.', 'Segi tiga sama sisi (3), segi empat sama (4), pentagon (5), heksagon (6), heptagon (7), oktagon (8).', 'Bilangan <b>paksi simetri</b> = bilangan sisi.', '<b>Pepenjuru</b>: garis lurus yang menyambung dua bucu yang tidak bersebelahan. Bilangan = n × (n − 3) ÷ 2.'],
        en: ['A regular polygon has <b>all sides equal</b> and <b>all angles equal</b>.', 'Equilateral triangle (3), square (4), pentagon (5), hexagon (6), heptagon (7), octagon (8).', 'Number of <b>lines of symmetry</b> = number of sides.', 'A <b>diagonal</b> joins two vertices that are not next to each other. Number = n × (n − 3) ÷ 2.'],
      },
    },
    {
      id: '6.2', gen: angles,
      title: { ms: 'Sudut pedalaman poligon sekata', en: 'Interior angles of regular polygons' },
      notes: {
        ms: ['Segi tiga sama sisi 60°, segi empat sama 90°, pentagon sekata 108°, heksagon sekata 120°, oktagon sekata 135°.', 'Lebih banyak sisi, lebih besar sudut pedalamannya.', 'Apabila dua poligon dicantum, sudut di bucu yang dikongsi ialah hasil tambah sudut-sudut itu.'],
        en: ['Equilateral triangle 60°, square 90°, regular pentagon 108°, regular hexagon 120°, regular octagon 135°.', 'More sides means a bigger interior angle.', 'When two polygons are joined, the angle at the shared vertex is the sum of their angles.'],
      },
    },
    {
      id: '6.3', gen: perimeter,
      title: { ms: 'Perimeter gabungan bentuk', en: 'Perimeter of combined shapes' },
      notes: {
        ms: ['Perimeter ialah jumlah panjang <b>semua sisi di luar</b>.', 'Sisi yang dicantum berada di dalam dan <b>tidak dikira</b>.', 'Poligon sekata: perimeter = bilangan sisi × panjang satu sisi.'],
        en: ['Perimeter is the total length of <b>all the outside edges</b>.', 'A side where two shapes join is inside and is <b>not counted</b>.', 'Regular polygon: perimeter = number of sides × length of one side.'],
      },
    },
    {
      id: '6.4', gen: area,
      title: { ms: 'Luas', en: 'Area' },
      notes: {
        ms: ['Luas segi empat tepat = panjang × lebar.', 'Luas segi tiga = ½ × tapak × tinggi. Tinggi diukur tegak dari tapak.', 'Gabungan bentuk: bahagikan kepada bentuk yang mudah, kira luas setiap satu, kemudian tambah.', 'Unit luas: cm² atau m².'],
        en: ['Area of a rectangle = length × width.', 'Area of a triangle = ½ × base × height. The height is measured straight up from the base.', 'Combined shapes: split into simple shapes, work out each area, then add.', 'Units of area: cm² or m².'],
      },
    },
    {
      id: '6.5', gen: volume,
      title: { ms: 'Isi padu', en: 'Volume' },
      notes: {
        ms: ['Isi padu kuboid = panjang × lebar × tinggi.', 'Isi padu kubus = sisi × sisi × sisi.', 'Gabungan kuboid: kira isi padu setiap kuboid, kemudian tambah.', 'Unit isi padu: cm³ atau m³.'],
        en: ['Volume of a cuboid = length × width × height.', 'Volume of a cube = side × side × side.', 'Combined cuboids: work out the volume of each, then add.', 'Units of volume: cm³ or m³.'],
      },
    },
  ],
};

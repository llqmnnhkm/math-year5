// Checks every subtopic: questions build in both languages, the same seed gives the same numbers,
// nothing prints "undefined" or "NaN", and plain calculations are worked out again here to check the answer.
import assert from 'node:assert/strict';
import { TOPICS, PRE_TOPICS, Y1_TOPICS, make } from '../src/topics/index.js';
import { words } from '../src/core.js';

const text = h => h.replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '($1/$2)').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const num = s => Number(String(s).replace(/[\s,]/g, '').replace('−', '-'));
const digits = s => (text(s).match(/\d/g) || []).join('');
const evalExpr = s => Function(`return ${s.replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')}`)();

let checked = 0;
const N = 400;
for (const tp of TOPICS) {
  assert.ok(tp.title.ms && tp.title.en && tp.subtopics.length >= 3, `topic ${tp.id}`);
  for (const sub of tp.subtopics) {
    assert.ok(sub.notes.ms.length && sub.notes.ms.length === sub.notes.en.length, `${sub.id} notes in both languages`);
    for (let seed = 1; seed <= N; seed++) {
      const ms = make(sub, seed, 'ms'), en = make(sub, seed, 'en');
      for (const [L, q] of [['ms', ms], ['en', en]]) {
        const all = [q.q, ...(q.steps || []), q.ans, q.visual || ''].join(' ');
        assert.ok(!/undefined|NaN|\[object|Infinity/.test(all), `${sub.id} seed ${seed} ${L}: ${text(all).slice(0, 200)}`);
        assert.ok(text(q.ans).length > 0, `${sub.id} has an answer`);
        assert.ok(Array.isArray(q.steps) && q.steps.length >= 1, `${sub.id} has working`);
      }
      assert.equal(digits(ms.ans), digits(en.ans), `${sub.id} seed ${seed}: the same numbers in both languages`);
      const Q = text(en.q), A = text(en.ans);
      let m;
      // Plain calculations: work them out again.
      if ((m = Q.match(/^Work out: ([\d ]+(?:\.\d+)? [+−×÷] [\d ]+(?:\.\d+)?(?: [+−×÷] [\d ]+(?:\.\d+)?)*|\(?[\d ()+−×÷.]+)$/)) && !Q.includes('RM') && !/\(\d+\/\d+\)/.test(Q)) {
        const got = A.includes('remainder') ? null : num(A);
        if (got != null) { assert.ok(Math.abs(evalExpr(m[1]) - got) < 1e-9, `${sub.id}: ${Q} = ${A}`); checked++; }
      }
      if ((m = Q.match(/^Work out: RM([\d .]+) ([+−×÷]) (?:RM)?([\d .]+)$/))) {
        const a = num(m[1]), c = num(m[3]), got = num(A.replace('RM', ''));
        const want = { '+': a + c, '−': a - c, '×': a * c, '÷': a / c }[m[2]];
        assert.ok(Math.abs(want - got) < 0.005, `${sub.id}: ${Q} = ${A}`); checked++;
      }
      if ((m = Q.match(/^Round ([\d ]+) to the nearest (ten|hundred|thousand|ten thousand|hundred thousand)\.$/))) {
        const p = { ten: 10, hundred: 100, thousand: 1000, 'ten thousand': 10000, 'hundred thousand': 100000 }[m[2]];
        assert.equal(num(A), Math.round(num(m[1]) / p) * p, `${sub.id}: ${Q}`); checked++;
      }
      if ((m = Q.match(/^Write this number in words: ([\d ]+)$/))) { assert.equal(A, words(num(m[1]), 'en')); checked++; }
      if ((m = Q.match(/^Find the (mode|median|mean|range) of the data\.$/))) {
        const xs = text(en.q).replace(/^[^:]+:/, '').match(/\d+/g).map(Number);
        const s = [...xs].sort((a, b) => a - b), k = s.length;
        const want = {
          range: s[k - 1] - s[0],
          mean: xs.reduce((a, b) => a + b, 0) / k,
          median: k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2,
          mode: (() => { const c = {}; xs.forEach(x => { c[x] = (c[x] || 0) + 1; }); const top = Math.max(...Object.values(c)); const ms = Object.keys(c).filter(x => c[x] === top); assert.equal(ms.length, 1, 'one mode'); return Number(ms[0]); })(),
        }[m[1]];
        assert.equal(num(A), want, `${sub.id}: ${Q} ${xs}`); checked++;
      }
      if ((m = Q.match(/^([\d .]+) (km|m|cm|mm|kg|g|ℓ|mℓ) = \? (km|m|cm|mm|kg|g|ℓ|mℓ)$/))) {
        const K = { 'km-m': 1000, 'm-cm': 100, 'cm-mm': 10, 'kg-g': 1000, 'ℓ-mℓ': 1000 };
        const k = K[`${m[2]}-${m[3]}`] || 1 / K[`${m[3]}-${m[2]}`];
        assert.ok(Math.abs(num(m[1]) * k - num(A.split(' ').slice(0, -1).join(''))) < 1e-6, `${sub.id}: ${Q} = ${A}`); checked++;
      }
      if ((m = Q.match(/^State the coordinates of point (\w)\.$/))) {
        const pt = en.visual.match(new RegExp(`${m[1]} at \\((\\d+), (\\d+)\\)`));
        assert.equal(A, `(${pt[1]}, ${pt[2]})`); checked++;
      }
    }
  }
}
// Prasekolah: every question has 2 to 4 different answers to tap, the right one exactly once,
// in the same place in both languages, and the counting pictures show the number they ask about.
let pre = 0;
for (const tp of [...PRE_TOPICS, ...Y1_TOPICS]) {
  for (const sub of tp.subtopics) {
    assert.ok(sub.notes.ms.length === sub.notes.en.length, `${sub.id} notes`);
    for (let seed = 1; seed <= N; seed++) {
      const ms = make(sub, seed, 'ms'), en = make(sub, seed, 'en');
      for (const [L, q] of [['ms', ms], ['en', en]]) {
        const all = [q.q, q.say, ...(q.steps || []), q.visual || '', ...q.choices.map(c => c.html)].join(' ');
        assert.ok(!/undefined|NaN|\[object|Infinity/.test(all), `${sub.id} seed ${seed} ${L}: ${text(all).slice(0, 160)}`);
        const vals = q.choices.map(c => String(c.value));
        assert.ok(vals.length >= 2 && vals.length <= 4, `${sub.id} has 2 to 4 answers`);
        assert.equal(new Set(vals).size, vals.length, `${sub.id} seed ${seed}: answers are all different ${vals}`);
        assert.equal(vals.filter(v => v === String(q.answer)).length, 1, `${sub.id} seed ${seed} ${L}: the answer ${q.answer} is a choice ${vals}`);
        assert.ok(q.say && !q.say.includes('<'), `${sub.id} has plain words to read aloud`);
      }
      const idx = q => q.choices.findIndex(c => String(c.value) === String(q.answer));
      assert.equal(idx(ms), idx(en), `${sub.id} seed ${seed}: same answer place in both languages`);
      // counting: the picture's label says how many things are drawn
      const m = en.visual?.match(/aria-label="(\d+) [a-z]+"/);
      if (m && /^How many .* are there\?$/.test(text(en.q))) { assert.equal(Number(m[1]), en.answer, `${sub.id}: counted picture`); pre++; }
      // every worked line like "17 + 11 = 28" or "23 − 8 = 15" in the steps is right
      for (const st of en.steps.map(text)) {
        const m2 = st.match(/^(\d+) ([+−]) (\d+) = (\d+)$/);
        if (m2) { const [, x, op, y, z] = m2; assert.equal(op === '+' ? +x + +y : x - y, +z, `${sub.id} seed ${seed}: ${st}`); pre++; }
      }
      if (tp.level === 'y1' && sub.id.startsWith('PT2')) {
        const last = text(en.steps.at(-1)).match(/^(\d+) ([+−]) (\d+) = (\d+)$/);
        assert.ok(last && +last[4] === en.answer, `${sub.id}: the working ends with the answer`);
        assert.ok(+last[1] <= 30 && +last[4] <= 30 && en.answer >= 0, `${sub.id}: KP2027 Tahun 1 works within 30`);
      }
      if (/^\d+ \+ \d+ = \?$/.test(text(en.q))) { const [a, c] = text(en.q).match(/\d+/g).map(Number); assert.equal(a + c, en.answer); pre++; }
      if (/^\d+ − \d+ = \?$/.test(text(en.q))) { const [a, c] = text(en.q).match(/\d+/g).map(Number); assert.equal(a - c, en.answer); assert.ok(a <= 18 && en.answer <= 9, 'KSPK: within 18, one digit answer'); pre++; }
    }
  }
}
console.log(`age 6 tests passed (${[...PRE_TOPICS, ...Y1_TOPICS].reduce((a, t) => a + t.subtopics.length, 0)} subtopics, ${pre} answers worked out again)`);

// Number words, spot checks
assert.equal(words(604020, 'ms'), 'enam ratus empat ribu dua puluh');
assert.equal(words(111111, 'ms'), 'seratus sebelas ribu seratus sebelas');
assert.equal(words(1000, 'ms'), 'seribu');
assert.equal(words(604020, 'en'), 'six hundred and four thousand and twenty');
assert.equal(words(250315, 'en'), 'two hundred and fifty thousand three hundred and fifteen');
assert.equal(words(1000000, 'ms'), 'satu juta');
console.log(`topic tests passed (${TOPICS.reduce((a, t) => a + t.subtopics.length, 0)} subtopics, ${checked} answers worked out again)`);

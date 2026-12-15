import { TOPICS, PRE_TOPICS, Y1_TOPICS, topic, subtopic, topicOf, make } from './topics/index.js';
import { newSeed, rng } from './core.js';
import { UI } from './i18n.js';

// Screens: home (8 topics), topic (subtopics), notes (key ideas + worked example),
// practice (one question, working revealed step by step), quiz (10 questions, teacher marks, score).
// Made for a big screen: the teacher shows a question, pupils work in their notebooks, then the teacher reveals.

const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(`my5:${k}`); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`my5:${k}`, JSON.stringify(v)); } catch { /* private mode */ } },
};

const S = {
  L: store.get('lang', 'ms'),
  size: store.get('size', 1),
  mode: store.get('mode', 'y5'), // 'y5' (Tahun 5, KSSR) or 'pre' (Prasekolah 6 tahun, KSPK)
  view: null, // current screen state, re-rendered when the language changes
};
const t = () => UI[S.L];
const name = o => o[S.L];

/* ---------- Header ---------- */
function header(crumbs = '') {
  return `<header class="bar">
    <a class="brand" href="#/">${icon('home')}<span>${t().app}</span></a>
    <div class="crumbs">${crumbs}</div>
    <div class="tools">
      <div class="lang" role="group" aria-label="Bahasa / Language">
        <button data-lang="ms" class="${S.L === 'ms' ? 'on' : ''}">BM</button><button data-lang="en" class="${S.L === 'en' ? 'on' : ''}">EN</button>
      </div>
      <button class="tool" data-size="-1" aria-label="${t().textSize} −">A−</button>
      <button class="tool" data-size="1" aria-label="${t().textSize} +">A+</button>
      <button class="tool" id="fs" aria-label="${t().fullscreen}">${icon('full')}</button>
    </div>
  </header>`;
}
function bindHeader() {
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { S.L = b.dataset.lang; store.set('lang', S.L); document.documentElement.lang = S.L; route(); });
  document.querySelectorAll('[data-size]').forEach(b => b.onclick = () => {
    S.size = Math.min(1.6, Math.max(0.8, +(S.size + 0.1 * b.dataset.size).toFixed(1)));
    store.set('size', S.size); applySize();
  });
  $('#fs').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
}
const applySize = () => document.documentElement.style.setProperty('--scale', S.size);

function icon(n) {
  const P = {
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    back: '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM6 19h13v2H6"/>',
    pencil: '<path d="m4 20 1-5L15 5l4 4L9 19zM14 6l4 4" />',
    trophy: '<path d="M7 3h10v4a5 5 0 0 1-10 0zM5 4H3v2a4 4 0 0 0 4 4M19 4h2v2a4 4 0 0 1-4 4M10 14h4v3h3v3H7v-3h3z"/>',
    check: '<path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="#fff"/>',
    star: '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="8.5" r="1.7"/><circle cx="15.5" cy="15.5" r="1.7"/><circle cx="12" cy="12" r="1.7"/>',
  };
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${P[n]}</svg>`;
}

/* ---------- Home ---------- */
const num = tp => tp.num ?? tp.id;
const label = sub => sub.label ?? sub.id;
const isPre = x => String(x.id).startsWith('P');
const topicName = tp => (tp.level === 'y1' ? `${t().y1} ${t().topic} ${num(tp)}` : `${t().topic} ${num(tp)}`);
function home() {
  S.view = { name: 'home' };
  const pre = S.mode === 'pre', list = pre ? PRE_TOPICS : TOPICS;
  $('#app').innerHTML = `${header()}
    <main class="home ${pre ? 'is-pre' : ''}">
      <div class="modes" role="tablist" aria-label="${t().modeLabel}">
        <button role="tab" data-mode="y5" aria-selected="${!pre}">${t().modeY5}</button>
        <button role="tab" data-mode="pre" aria-selected="${pre}">${t().modePre}</button>
      </div>
      <div class="intro">
        <h1>${pre ? t().preTitle : t().app}</h1>
        <p class="lead">${pre ? t().preSub : t().sub}</p>
      </div>
      ${pre ? `
      <section class="level"><h2>${t().levelPre}</h2><p>${t().levelPreSub}</p>${shelf(PRE_TOPICS)}</section>
      <section class="level"><h2>${t().levelY1}</h2><p>${t().levelY1Sub}</p>${shelf(Y1_TOPICS)}</section>` : shelf(list)}
    </main>`;
  bindHeader();
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; store.set('mode', S.mode); home(); });
}
function shelf(list) {
  return `<div class="shelf">${list.map(tp => `
        <a class="book" href="#/t/${tp.id}" style="--c:${tp.color}">
          <span class="spine" aria-hidden="true"></span>
          <span class="label">
            <span class="label-top"><span>${t().topic}</span><b>${num(tp)}</b></span>
            <span class="tt">${name(tp.title)}</span>
            <span class="meta">${t().subtopics(tp.subtopics.length)}</span>
            ${best(tp.id) != null ? `<span class="best">${t().best} ${best(tp.id)}/10</span>` : ''}
          </span>
        </a>`).join('')}
      </div>`;
}
const best = id => store.get(`best${id}`, null);

/* ---------- Topic ---------- */
function topicView(id) {
  const tp = topic(id);
  if (!tp) return home();
  S.view = { name: 'topic', id };
  if (isPre(tp) !== (S.mode === 'pre')) { S.mode = isPre(tp) ? 'pre' : 'y5'; store.set('mode', S.mode); }
  $('#app').innerHTML = `${header(`<span>${topicName(tp)}</span>`)}
    <main class="topic" style="--c:${tp.color}">
      <div class="cover">
        <span class="spine" aria-hidden="true"></span>
        <div class="label wide">
          <span class="label-top"><span>${tp.level === 'y1' ? t().levelY1 : isPre(tp) ? t().levelPre : t().topic}</span><b>${num(tp)}</b></span>
          <h1>${name(tp.title)}</h1>
        </div>
      </div>
      <ol class="lines">${tp.subtopics.map(s => `
        <li>
          <span class="no">${label(s)}</span>
          <span class="st">${name(s.title)}</span>
          <span class="go">
            <a class="btn soft" href="#/s/${s.id}/notes">${icon('book')}${t().notes}</a>
            <a class="btn" href="#/s/${s.id}/practice">${icon(isPre(tp) ? 'star' : 'pencil')}${isPre(tp) ? t().play : t().practice}</a>
          </span>
        </li>`).join('')}
      </ol>
      <a class="quiz-link" href="#/t/${tp.id}/quiz">
        <span class="qi">${icon('trophy')}</span>
        <span class="qt"><b>${t().quizOf(num(tp))}</b><small>${isPre(tp) ? t().quizInfoPre : t().quizInfo}</small></span>
        ${best(tp.id) != null ? `<span class="qb">${t().best}<b>${best(tp.id)}/10</b></span>` : ''}
      </a>
    </main>`;
  bindHeader();
}

/* ---------- A question with step by step working ---------- */
function questionBlock(q, shown, label) {
  const steps = q.steps || [];
  const all = shown > steps.length;
  return `<section class="page">
      <p class="qlabel">${label}</p>
      <div class="qtext">${q.q}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      ${shown > 0 ? `<div class="work">
        <p class="qlabel">${t().working}</p>
        <ol class="steps">${steps.slice(0, shown).map((s, i) => `<li${i === shown - 1 && !all ? ' class="new"' : ''}>${s}</li>`).join('')}</ol>
        ${all ? `<p class="answer"><span class="al">${t().answer}</span><span class="av">${q.ans}</span></p>` : ''}
      </div>` : `<p class="hint">${icon('pencil')}${t().writeNow}</p>`}
    </section>`;
}
const crumbsFor = sub => {
  const tp = topicOf(sub);
  return `<a href="#/t/${tp.id}">${topicName(tp)}</a><span>›</span><span>${label(sub)}</span>`;
};

/* ---------- Prasekolah: a picture question with big answers to tap ---------- */
function choiceBlock(q, st, title) {
  const done = st.solved || st.final;
  return `<section class="page pre-page">
      <div class="pre-q"><button class="say" id="say" aria-label="${t().listen}">${icon('sound')}</button><div class="qtext">${q.q}</div></div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="choices n${q.choices.length}">${q.choices.map((c, i) => {
    const right = String(c.value) === String(q.answer);
    const cls = done && right ? 'right' : st.tried.includes(String(c.value)) ? 'wrong' : '';
    return `<button class="choice ${cls}" data-v="${String(c.value).replace(/"/g, '&quot;')}" ${done ? 'disabled' : ''}><span class="key">${i + 1}</span>${c.html}</button>`;
  }).join('')}</div>
      ${st.solved ? `<p class="praise">${icon('star')}${t().praise[st.praise % t().praise.length]}</p>` : ''}
      ${(st.tried.length || done) && q.steps?.length ? `<div class="pre-help"><ul>${q.steps.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
    </section>`;
}
/** Read text aloud in the app's language. Malay falls back to an Indonesian voice, which reads Malay well. */
function speak(text) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ''));
    const voices = synth.getVoices();
    const want = S.L === 'ms' ? ['ms', 'id'] : ['en'];
    u.voice = voices.find(v => want.some(w => v.lang.toLowerCase().startsWith(w))) || null;
    u.lang = S.L === 'ms' ? 'ms-MY' : 'en-GB';
    u.rate = 0.9;
    synth.speak(u);
  } catch { /* no speech on this device */ }
}
/** A short happy or gentle sound. */
function chime(good) {
  try {
    const ctx = chime.ctx || (chime.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const notes = good ? [523, 659, 784] : [300, 240];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = good ? 'triangle' : 'sine';
      const at = ctx.currentTime + i * 0.11;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.18, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
      o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.3);
    });
  } catch { /* no sound */ }
}
/** Wire up the tap answers. onPick(correct) runs after each tap. */
function bindChoices(q, st, redraw, onPick) {
  $('#say').onclick = () => speak(q.say || q.q);
  if (st.spoke !== st.key) { st.spoke = st.key; setTimeout(() => speak(q.say || q.q), 250); }
  const pick = v => {
    if (st.solved || st.final || st.tried.includes(v)) return;
    const ok = v === String(q.answer);
    if (ok) { st.solved = true; st.praise = (st.praise || 0) + 1; } else st.tried.push(v);
    chime(ok);
    onPick?.(ok);
    redraw();
    if (ok) speak(t().praise[st.praise % t().praise.length]);
    else if (st.tried.length === 1) speak(q.steps?.[0] || '');
  };
  document.querySelectorAll('.choice').forEach(btn => btn.onclick = () => pick(btn.dataset.v));
  return pick;
}

/* ---------- Notes ---------- */
function notesView(id) {
  const sub = subtopic(id);
  if (!sub) return home();
  if (isPre(sub)) return preView(sub, 'notes');
  if (S.view?.name !== 'notes' || S.view.id !== id) S.view = { name: 'notes', id, seed: hash(id), shown: 0 };
  const v = S.view, tp = topicOf(sub);
  const q = make(sub, v.seed, S.L);
  const total = q.steps.length + 1;
  $('#app').innerHTML = `${header(crumbsFor(sub))}
    <main class="lesson" style="--c:${tp.color}">
      <h1 class="sub-title"><span class="no">${label(sub)}</span>${name(sub.title)}</h1>
      <section class="notes"><h2>${t().keyIdeas}</h2><ul>${sub.notes[S.L].map(n => `<li>${n}</li>`).join('')}</ul></section>
      ${questionBlock(q, v.shown, t().example)}
      <div class="actions">
        ${v.shown < total ? `<button class="btn big" id="step">${icon('next')}${t().nextStep}</button><button class="btn soft" id="all">${icon('eye')}${t().showAll}</button>` : ''}
        <button class="btn soft" id="new">${icon('dice')}${t().another}</button>
        <a class="btn" href="#/s/${sub.id}/practice">${icon('pencil')}${t().practice}</a>
      </div>
      <p class="keys">${t().keys}</p>
    </main>`;
  bindHeader();
  bindSteps(total, () => notesView(id));
}

/* ---------- Practice ---------- */
function practiceView(id) {
  const sub = subtopic(id);
  if (!sub) return home();
  if (isPre(sub)) return preView(sub, 'practice');
  if (S.view?.name !== 'practice' || S.view.id !== id) S.view = { name: 'practice', id, seed: newSeed(), shown: 0, n: 1 };
  const v = S.view, tp = topicOf(sub);
  const q = make(sub, v.seed, S.L);
  const total = q.steps.length + 1;
  $('#app').innerHTML = `${header(crumbsFor(sub))}
    <main class="practice" style="--c:${tp.color}">
      <h1 class="sub-title"><span class="no">${label(sub)}</span>${name(sub.title)}</h1>
      ${questionBlock(q, v.shown, `${t().question} ${v.n}`)}
      <div class="actions">
        ${v.shown < total ? `<button class="btn big" id="step">${icon('next')}${t().nextStep}</button><button class="btn soft" id="all">${icon('eye')}${t().showAll}</button>` : ''}
        <button class="btn ${v.shown >= total ? 'big' : 'soft'}" id="new">${icon('dice')}${t().newQ}</button>
        <a class="btn soft" href="#/s/${sub.id}/notes">${icon('book')}${t().notes}</a>
      </div>
      <p class="keys">${t().keys}</p>
    </main>`;
  bindHeader();
  bindSteps(total, () => practiceView(id), () => { v.seed = newSeed(); v.shown = 0; v.n++; });
}

/** Prasekolah notes (key ideas and a question to try) and practice (one tap question after another). */
function preView(sub, kind) {
  if (S.view?.name !== kind || S.view.id !== sub.id) S.view = { name: kind, id: sub.id, seed: kind === 'notes' ? hash(sub.id) : newSeed(), n: 1, st: { tried: [], key: 1 } };
  const v = S.view, tp = topicOf(sub), q = make(sub, v.seed, S.L);
  $('#app').innerHTML = `${header(crumbsFor(sub))}
    <main class="${kind} pre" style="--c:${tp.color}">
      <h1 class="sub-title"><span class="no">${label(sub)}</span>${name(sub.title)}</h1>
      ${kind === 'notes' ? `<section class="notes"><h2>${t().keyIdeas}</h2><ul>${sub.notes[S.L].map(x => `<li>${x}</li>`).join('')}</ul></section>` : ''}
      ${choiceBlock(q, v.st)}
      <div class="actions">
        <button class="btn ${v.st.solved ? 'big' : 'soft'}" id="new">${icon('dice')}${kind === 'notes' ? t().another : t().newQ}</button>
        ${kind === 'notes' ? `<a class="btn" href="#/s/${sub.id}/practice">${icon('star')}${t().play}</a>` : `<a class="btn soft" href="#/s/${sub.id}/notes">${icon('book')}${t().notes}</a>`}
      </div>
      <p class="keys">${t().keysPre}</p>
    </main>`;
  bindHeader();
  const redraw = () => preView(sub, kind);
  const pick = bindChoices(q, v.st, redraw);
  const fresh = () => { v.seed = newSeed(); v.n++; v.st = { tried: [], key: v.n, praise: v.st.praise }; redraw(); window.scrollTo(0, 0); };
  $('#new').onclick = fresh;
  keys = e => {
    if (/^[1-4]$/.test(e.key) && q.choices[e.key - 1]) pick(String(q.choices[e.key - 1].value));
    else if (/^n$/i.test(e.key) || (e.key === 'Enter' && v.st.solved)) fresh();
    else if (e.key === ' ') { e.preventDefault(); speak(q.say || q.q); }
  };
}

/** Buttons and keys for revealing steps one at a time. */
function bindSteps(total, redraw, onNew) {
  const v = S.view;
  const step = () => { if (v.shown < total) { v.shown++; redraw(); scrollDown(); } };
  const all = () => { v.shown = total; redraw(); scrollDown(); };
  const fresh = () => { if (onNew) onNew(); else { v.seed = newSeed(); v.shown = 0; } redraw(); window.scrollTo(0, 0); };
  $('#step') && ($('#step').onclick = step);
  $('#all') && ($('#all').onclick = all);
  $('#new').onclick = fresh;
  keys = e => {
    if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); step(); }
    else if (/^[aj]$/i.test(e.key)) all();
    else if (/^n$/i.test(e.key)) fresh();
  };
}
const scrollDown = () => requestAnimationFrame(() => $('.work')?.scrollIntoView({ behavior: 'smooth', block: 'end' }));

/* ---------- Quiz ---------- */
function quizView(id, restart = false) {
  const tp = topic(id);
  if (!tp) return home();
  if (restart || S.view?.name !== 'quiz' || S.view.id !== id) {
    const seed = newSeed(), r = rng(seed);
    // 10 questions spread over every subtopic, in syllabus order
    const subs = [];
    while (subs.length < 10) subs.push(...r.shuffle(tp.subtopics));
    const pickList = subs.slice(0, 10).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    S.view = { name: 'quiz', id, list: pickList.map(s => ({ sub: s.id, seed: newSeed() })), i: 0, revealed: false, marks: [], started: Date.now() };
  }
  const v = S.view;
  if (v.i >= v.list.length) return quizEnd(tp);
  const item = v.list[v.i], sub = subtopic(item.sub), q = make(sub, item.seed, S.L);
  if (isPre(tp)) return preQuiz(tp, v, sub, q);
  $('#app').innerHTML = `${header(`<a href="#/t/${tp.id}">${topicName(tp)}</a><span>›</span><span>${t().quiz}</span>`)}
    <main class="quiz" style="--c:${tp.color}">
      <div class="progress">${v.list.map((_, k) => `<i class="${k < v.i ? (v.marks[k] ? 'ok' : 'no') : k === v.i ? 'now' : ''}"></i>`).join('')}</div>
      ${questionBlock(q, v.revealed ? q.steps.length + 1 : 0, `${t().question} ${v.i + 1} / ${v.list.length}, ${label(sub)} ${name(sub.title)}`)}
      <div class="actions">
        ${v.revealed
    ? `<span class="mark-q">${t().markPrompt}</span><button class="btn good big" id="ok">${icon('check')}${t().correct}</button><button class="btn bad big" id="no">${icon('x')}${t().wrong}</button>`
    : `<button class="btn big" id="reveal">${icon('eye')}${t().showAll}</button><span class="timer" id="timer"></span>`}
      </div>
      <p class="keys">${t().keysQuiz}</p>
    </main>`;
  bindHeader();
  const reveal = () => { v.revealed = true; quizView(id); scrollDown(); };
  const mark = good => { v.marks[v.i] = good; v.i++; v.revealed = false; v.qStart = Date.now(); quizView(id); window.scrollTo(0, 0); };
  if (v.revealed) { $('#ok').onclick = () => mark(true); $('#no').onclick = () => mark(false); }
  else {
    $('#reveal').onclick = reveal;
    v.qStart = v.qStart || Date.now();
    const tick = () => { const el = $('#timer'); if (!el) return; const s = Math.floor((Date.now() - v.qStart) / 1000); el.textContent = `${t().time} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    tick(); clearInterval(timer); timer = setInterval(tick, 1000);
  }
  keys = e => {
    if (!v.revealed && (e.key === ' ' || e.key === 'Enter' || /^[aj]$/i.test(e.key))) { e.preventDefault(); reveal(); }
    else if (v.revealed && /^[bc]$/i.test(e.key)) mark(true);
    else if (v.revealed && /^[sw]$/i.test(e.key)) mark(false);
  };
}
function preQuiz(tp, v, sub, q) {
  v.st = v.st && v.st.key === v.i + 1 ? v.st : { tried: [], key: v.i + 1 };
  const answered = v.marks[v.i] != null;
  $('#app').innerHTML = `${header(`<a href="#/t/${tp.id}">${topicName(tp)}</a><span>›</span><span>${t().quiz}</span>`)}
    <main class="quiz pre" style="--c:${tp.color}">
      <div class="progress">${v.list.map((_, k) => `<i class="${k < v.i || (k === v.i && answered) ? (v.marks[k] ? 'ok' : 'no') : k === v.i ? 'now' : ''}"></i>`).join('')}</div>
      ${choiceBlock(q, v.st)}
      <div class="actions">${answered ? `<button class="btn big" id="next">${icon('next')}${v.i + 1 < v.list.length ? t().next : t().finish}</button>` : ''}</div>
      <p class="keys">${t().keysPre}</p>
    </main>`;
  bindHeader();
  const redraw = () => preQuiz(tp, v, sub, q);
  // In a quiz the first tap is the answer: a wrong tap shows the right one straight away.
  const pick = bindChoices(q, v.st, redraw, ok => { if (v.marks[v.i] == null) { v.marks[v.i] = ok; if (!ok) v.st.final = true; } });
  const next = () => { v.i++; v.st = null; quizView(tp.id); window.scrollTo(0, 0); };
  if (answered) $('#next').onclick = next;
  keys = e => {
    if (!answered && /^[1-4]$/.test(e.key) && q.choices[e.key - 1]) pick(String(q.choices[e.key - 1].value));
    else if (answered && (e.key === 'Enter' || e.key === 'ArrowRight')) next();
    else if (e.key === ' ') { e.preventDefault(); speak(q.say || q.q); }
  };
}
let timer = 0;
function quizEnd(tp) {
  clearInterval(timer);
  queueMicrotask(refreshBanner);
  const v = S.view, score = v.marks.filter(Boolean).length;
  if (!v.saved) { v.saved = true; if (score > (best(tp.id) ?? -1)) store.set(`best${tp.id}`, score); }
  const msg = score >= 8 ? t().great : score >= 5 ? t().good : t().tryAgain;
  $('#app').innerHTML = `${header(`<a href="#/t/${tp.id}">${topicName(tp)}</a><span>›</span><span>${t().quiz}</span>`)}
    <main class="quiz end ${isPre(tp) ? 'pre' : ''}" style="--c:${tp.color}">
      <div class="score">
        <div class="mark" aria-label="${t().score} ${score} / ${v.list.length}"><b>${score}</b><span>/${v.list.length}</span></div>
        <p>${msg}</p>
      </div>
      <h2>${(isPre(tp) ? t().answersPre : t().answers)}</h2>
      <ol class="anslist">${v.list.map((it, k) => {
    const sub = subtopic(it.sub), q = make(sub, it.seed, S.L);
    const ans = isPre(sub) ? q.choices.find(c => String(c.value) === String(q.answer)).html : q.ans;
    return `<li class="${v.marks[k] ? 'ok' : 'no'}"><span class="qn">${k + 1}.</span><span class="mk">${icon(v.marks[k] ? 'check' : 'x')}</span><span class="sid">${label(sub)}</span><span class="a">${ans}</span></li>`;
  }).join('')}</ol>
      <div class="actions"><button class="btn big" id="again">${icon('dice')}${t().again}</button><a class="btn soft" href="#/t/${tp.id}">${icon('back')}${t().back}</a></div>
    </main>`;
  bindHeader();
  $('#again').onclick = () => quizView(tp.id, true);
  keys = null;
}

/* ---------- Routing ---------- */
let keys = null;
document.addEventListener('keydown', e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) keys(e); });

function route() {
  keys = null;
  queueMicrotask(() => typeof refreshBanner === 'function' && refreshBanner());
  clearInterval(timer);
  document.documentElement.lang = S.L;
  document.title = t().app;
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (h[0] === 't' && h[2] === 'quiz') return quizView(h[1]);
  if (h[0] === 't') return topicView(h[1]);
  if (h[0] === 's' && h[2] === 'notes') return notesView(h[1]);
  if (h[0] === 's' && h[2] === 'practice') return practiceView(h[1]);
  return home();
}
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

window.addEventListener('hashchange', () => { S.view = null; route(); });
applySize();
route();

/* ---------- Updates ---------- */
// A new version downloads in the background. The banner waits for a tap, and stays hidden
// during a quiz so a reload never wipes the class's marks.
let waitingWorker = null;
const banner = document.createElement('button');
banner.type = 'button';
banner.className = 'update-banner';
banner.hidden = true;
banner.onclick = () => {
  if (!waitingWorker) return;
  banner.disabled = true;
  banner.innerHTML = t().updating;
  waitingWorker.postMessage('SKIP_WAITING');
};
document.body.prepend(banner);
function refreshBanner() {
  if (!banner.disabled) banner.innerHTML = t().update;
  banner.hidden = !waitingWorker || (S.view?.name === 'quiz' && S.view.i < S.view.list.length);
}
function watchForUpdates(reg) {
  const found = w => {
    if (!w) return;
    const ready = () => {
      // Only an update if a version is already running (not the very first install).
      if (w.state === 'installed' && navigator.serviceWorker.controller) { waitingWorker = w; refreshBanner(); }
    };
    ready();
    w.addEventListener('statechange', ready);
  };
  found(reg.waiting);
  reg.addEventListener('updatefound', () => found(reg.installing));
  const check = () => reg.update().catch(() => {});
  // A class laptop may keep the app open for hours, so check when it comes back into view and every 30 minutes.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  setInterval(check, 30 * 60 * 1000);
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !waitingWorker) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(watchForUpdates).catch(() => {});
}

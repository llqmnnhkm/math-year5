import t1 from './t1.js';
import t2 from './t2.js';
import t3 from './t3.js';
import t4 from './t4.js';
import t5 from './t5.js';
import t6 from './t6.js';
import t7 from './t7.js';
import t8 from './t8.js';
import { rng } from '../core.js';
import { PRE_TOPICS } from '../pre/topics.js';
import { Y1_TOPICS } from '../pre/year1.js';

/** The eight topics of KSSR Matematik Tahun 5, in syllabus order. */
export const TOPICS = [t1, t2, t3, t4, t5, t6, t7, t8];

/** The Prasekolah (6 year old) topics, following KSPK Matematik Awal. */
/** Tahun 1 topics for 6 year olds, following Kurikulum Persekolahan 2027 (KP2027). */
export { PRE_TOPICS, Y1_TOPICS };
const ALL = [...TOPICS, ...PRE_TOPICS, ...Y1_TOPICS];
export const topic = id => ALL.find(t => String(t.id) === String(id));
export const subtopic = id => ALL.flatMap(t => t.subtopics).find(s => s.id === id);
export const topicOf = sub => ALL.find(t => t.subtopics.includes(sub));

/** Make the question for a subtopic and seed, in a language ('ms' or 'en'). Same seed, same numbers. */
export function make(sub, seed, L) {
  const T = (ms, en) => (L === 'ms' ? ms : en);
  return sub.gen(rng(seed), T, L);
}

# Matematik Tahun 5 / Year 5 Mathematics

A teaching app for KSSR Year 5 Mathematics, made for tuition classes. The teacher shows it on a big screen, pupils work each question in their notebooks, and the teacher reveals the working step by step.

**Live:** https://llqmnnhkm.github.io/math-year5/

## What's inside

Eight topics in KSSR syllabus order, each split into subtopics:

1. **Nombor Bulat dan Operasi / Whole Numbers and Operations**: numbers to 1 000 000, prime numbers, rounding and estimation, number patterns, the four operations with unknowns, mixed operations, problem solving
2. **Pecahan, Perpuluhan dan Peratus / Fractions, Decimals and Percentages**: multiplying fractions and mixed numbers, decimal operations and rounding, percentages including over 100%, problem solving
3. **Wang / Money**: operations up to RM1 000 000, savings and investment, simple and compound interest, credit and debt, problem solving
4. **Masa dan Waktu / Time**: centuries, decades, years, months, weeks, days, hours and minutes with fractions and decimals, adding and subtracting time, durations, problem solving
5. **Ukuran dan Sukatan / Measurement**: length, mass and volume of liquid, problem solving
6. **Ruang / Space**: regular polygons, interior angles, perimeter and area of combined shapes, volume of cubes and cuboids
7. **Koordinat, Nisbah dan Kadaran / Coordinates, Ratio and Proportion**
8. **Pengurusan Data / Data Handling**: pie charts, mode, median, mean and range

Each subtopic has:

* **Nota / Notes**: the key ideas and a worked example, revealed one step at a time
* **Latihan / Practice**: a new question every time, with the full working (column sums, long multiplication, long division)

Each topic has a **Kuiz / Quiz**: 10 questions from all its subtopics. The teacher reveals each answer and marks whether the class got it right; the score and an answer list come at the end.

## For the teacher

* **BM / EN** switches the language at any time. The question stays the same, only the words change.
* **A− / A+** changes the text size for the room. The full screen button hides the browser bars.
* Keyboard: **Space** next step, **J** or **A** show the answer, **N** new question. In a quiz, **Space** shows the answer, **B** or **C** correct, **S** or **W** wrong.
* Works offline after the first visit.

## Development

Plain HTML, CSS and JavaScript modules, no build step. Questions come from seeded generators in `src/topics/`, so the same seed gives the same numbers in both languages.

```
python3 -m http.server   # then open http://localhost:8000
node test/topics.test.mjs
```

The tests build thousands of questions in both languages and work the plain calculations out again to check every answer.

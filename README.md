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

## 6 tahun mode

Switch at the top of the home page. It has two shelves.

**Prasekolah.** Six topics follow KSPK Matematik Awal (5+): Pranombor, Konsep Nombor (1 to 20, sifar, puluh hingga 100), Operasi Nombor (tambah dan tolak dalam lingkungan 18), Nilai Wang, Masa dan Waktu, Bentuk dan Ruang.

**Tahun 1.** Seven topics follow the Dokumen Kurikulum Matematik Tahun 1 of Kurikulum Persekolahan 2027 (KP2027), which replaces KSSR for Year 1 from 2027: Nombor Bulat hingga 100 (naming, comparing, order, first to tenth, number bonds), Operasi Asas (tambah dan tolak dalam lingkungan 30, with puluh and sa columns), Wang (RM1, RM5, RM10 and 5 to 50 sen: value, exchange, compare), Ruang (2D shapes, features, patterns, shapes inside pictures), Masa (the hour, order of the day, calendar), Ukuran Panjang (non-standard units, centimetres), Pengurusan Data (pictographs, key of 1 or 10).

Both shelves work the same way:

- Every question is a picture with 2 to 4 big answers to tap, for a tablet or the big screen.
- The question is read aloud (speaker button or Space). Malay uses a Malay or Indonesian voice if the device has one.
- A wrong tap shakes and shows a hint; a right tap turns green with a short sound.
- The 10 question quiz marks itself: the first tap counts.
- Keys for the teacher: 1 to 4 pick an answer, Space reads the question, N gives a new question, Enter goes on.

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

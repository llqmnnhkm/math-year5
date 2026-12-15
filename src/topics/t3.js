import { rm, fmt, NAMES } from '../core.js';

// Topik 3: Wang / Money (KSSR Tahun 5): operations up to RM1 000 000, savings and investment,
// simple and compound interest, credit and debt.
// All amounts are kept in sen so the arithmetic is exact.

const b = s => `<b>${s}</b>`;
const ITEMS = [
  { ms: 'basikal', en: 'bicycle', lo: 300, hi: 1200 },
  { ms: 'komputer riba', en: 'laptop', lo: 1800, hi: 4500 },
  { ms: 'peti sejuk', en: 'fridge', lo: 1200, hi: 3500 },
  { ms: 'motosikal', en: 'motorcycle', lo: 4000, hi: 9000 },
  { ms: 'televisyen', en: 'television', lo: 900, hi: 3000 },
  { ms: 'mesin basuh', en: 'washing machine', lo: 900, hi: 2500 },
];

/* 3.1 Operations with money */
function operations(r, T) {
  const kind = r.pick(['add', 'sub', 'mul', 'div', 'mixed']);
  if (kind === 'add') {
    const a = r.int(100000, 40000000), c = r.int(10000, 20000000);
    return { q: T('Hitung:', 'Work out:') + ` ${b(`${rm(a)} + ${rm(c)}`)}`, steps: [T('Susun titik perpuluhan sebaris, kemudian tambah.', 'Line up the decimal points, then add.')], ans: b(rm(a + c)) };
  }
  if (kind === 'sub') {
    const a = r.int(5000000, 100000000), c = r.int(10000, a - 10000);
    return { q: T('Hitung:', 'Work out:') + ` ${b(`${rm(a)} − ${rm(c)}`)}`, steps: [T('Susun titik perpuluhan sebaris, kemudian tolak.', 'Line up the decimal points, then subtract.')], ans: b(rm(a - c)) };
  }
  if (kind === 'mul') {
    const a = r.int(1000, 5000000), k = r.chance(0.5) ? r.int(2, 9) : r.int(11, 20);
    return { q: T('Hitung:', 'Work out:') + ` ${b(`${rm(a)} × ${k}`)}`, steps: [T(`Darab seperti nombor bulat dalam sen: ${fmt(a)} sen × ${k} = ${fmt(a * k)} sen.`, `Multiply as whole numbers in sen: ${fmt(a)} sen × ${k} = ${fmt(a * k)} sen.`), `= ${rm(a * k)}`], ans: b(rm(a * k)) };
  }
  if (kind === 'div') {
    const k = r.chance(0.5) ? r.int(2, 9) : r.int(11, 25), ans = r.int(100, 4000000), a = ans * k;
    return { q: T('Hitung:', 'Work out:') + ` ${b(`${rm(a)} ÷ ${k}`)}`, steps: [T(`Tukar kepada sen: ${fmt(a)} sen ÷ ${k} = ${fmt(ans)} sen.`, `Change to sen: ${fmt(a)} sen ÷ ${k} = ${fmt(ans)} sen.`), `= ${rm(ans)}`], ans: b(rm(ans)) };
  }
  const a = r.int(100, 50000) * 10, k = r.int(2, 6), c = r.int(1000, 200000);
  return {
    q: T('Hitung:', 'Work out:') + ` ${b(`${rm(c)} + ${rm(a)} × ${k}`)}`,
    steps: [T('Darab dahulu.', 'Multiply first.') + ` ${rm(a)} × ${k} = ${rm(a * k)}`, `${rm(c)} + ${rm(a * k)} = ${rm(c + a * k)}`],
    ans: b(rm(c + a * k)),
  };
}

/* 3.2 Savings and investment */
function savings(r, T) {
  const name = r.pick(NAMES);
  const kind = r.pick(['concept', 'save', 'profit']);
  if (kind === 'concept') {
    const inv = r.chance(0.5);
    return {
      q: inv
        ? T('Namakan <b>tiga</b> contoh pelaburan. Apakah risiko pelaburan?', 'Name <b>three</b> examples of investment. What is the risk of investing?')
        : T('Namakan <b>dua</b> contoh simpanan. Mengapa kita perlu menyimpan wang?', 'Name <b>two</b> examples of savings. Why should we save money?'),
      steps: [T('<b>Simpanan</b>: wang disimpan di tempat yang selamat, risiko rendah, pulangan kecil.', '<b>Savings</b>: money kept somewhere safe, low risk, small return.'), T('<b>Pelaburan</b>: wang digunakan untuk mendapat keuntungan, pulangan lebih tinggi tetapi boleh rugi.', '<b>Investment</b>: money used to make a profit, higher return but you can lose money.')],
      ans: inv ? T('Saham, unit amanah, hartanah (rumah sewa), emas. Risiko: nilai boleh turun dan wang boleh rugi.', 'Shares, unit trusts, property (a house to rent), gold. Risk: the value can go down and money can be lost.')
        : T('Akaun simpanan bank, simpanan tetap, tabung. Untuk kegunaan masa depan dan kecemasan.', 'Bank savings account, fixed deposit, piggy bank. For future needs and emergencies.'),
    };
  }
  if (kind === 'save') {
    const per = r.int(5, 80) * 100, months = r.pick([6, 10, 12, 18, 24]), start = r.int(0, 50) * 1000;
    return {
      q: T(`${name} mempunyai ${b(rm(start))} dalam akaun simpanan. Dia menyimpan ${b(rm(per))} setiap bulan selama ${b(months)} bulan. Berapakah jumlah simpanannya?`, `${name} has ${b(rm(start))} in a savings account and saves ${b(rm(per))} every month for ${b(months)} months. How much is in the account now?`),
      steps: [`${rm(per)} × ${months} = ${rm(per * months)}`, `${rm(start)} + ${rm(per * months)} = ${rm(start + per * months)}`],
      ans: b(rm(start + per * months)),
    };
  }
  const buy = r.int(10, 200) * 10000, up = r.chance(0.7), ch = r.int(1, 30) * 5000;
  const sell = up ? buy + ch : buy - ch;
  return {
    q: T(`${name} membeli saham bernilai ${b(rm(buy))}. Setahun kemudian, dia menjual saham itu dengan harga ${b(rm(sell))}. Adakah dia untung atau rugi? Berapa?`, `${name} buys shares worth ${b(rm(buy))}. A year later the shares are sold for ${b(rm(sell))}. Is it a profit or a loss? How much?`),
    steps: [up ? `${rm(sell)} − ${rm(buy)} = ${rm(ch)}` : `${rm(buy)} − ${rm(sell)} = ${rm(ch)}`, up ? T('Harga jual lebih tinggi, jadi untung.', 'The selling price is higher, so it is a profit.') : T('Harga jual lebih rendah, jadi rugi. Ini risiko pelaburan.', 'The selling price is lower, so it is a loss. This is the risk of investing.')],
    ans: b(`${up ? T('Untung', 'Profit') : T('Rugi', 'Loss')} ${rm(ch)}`),
  };
}

/* 3.3 Simple and compound interest */
function interest(r, T) {
  const name = r.pick(NAMES);
  if (r.chance(0.55)) {
    const p = r.int(2, 100) * 10000, rate = r.int(2, 6), years = r.int(1, 5);
    const yearly = (p * rate) / 100;
    return {
      q: T(`${name} menyimpan ${b(rm(p))} di sebuah bank. Bank membayar <b>faedah mudah</b> ${b(`${rate}%`)} setahun. Berapakah faedah yang diterima selepas ${b(years)} tahun?`, `${name} saves ${b(rm(p))} in a bank. The bank pays <b>simple interest</b> of ${b(`${rate}%`)} a year. How much interest is received after ${b(years)} year${years > 1 ? 's' : ''}?`),
      steps: [T('Faedah setahun:', 'Interest for one year:') + ` ${rate}% × ${rm(p)} = ${rm(yearly)}`, ...(years > 1 ? [T(`Faedah ${years} tahun:`, `Interest for ${years} years:`) + ` ${rm(yearly)} × ${years} = ${rm(yearly * years)}`] : [])],
      ans: b(rm(yearly * years)),
    };
  }
  const p = r.int(1, 10) * 100000, rate = r.pick([2, 4, 5, 10]);
  const y1 = p + (p * rate) / 100, y2 = y1 + (y1 * rate) / 100;
  return {
    q: T(`${name} menyimpan ${b(rm(p))} di sebuah bank yang membayar <b>faedah kompaun</b> ${b(`${rate}%`)} setahun. Berapakah jumlah wang dalam akaun selepas ${b(2)} tahun?`, `${name} saves ${b(rm(p))} in a bank that pays <b>compound interest</b> of ${b(`${rate}%`)} a year. How much money is in the account after ${b(2)} years?`),
    steps: [
      T('Tahun 1:', 'Year 1:') + ` ${rm(p)} + ${rate}% × ${rm(p)} = ${rm(p)} + ${rm((p * rate) / 100)} = ${rm(y1)}`,
      T('Tahun 2 (faedah dikira atas jumlah baharu):', 'Year 2 (interest is worked out on the new amount):') + ` ${rm(y1)} + ${rm((y1 * rate) / 100)} = ${rm(y2)}`,
    ],
    ans: b(rm(y2)),
  };
}

/* 3.4 Credit and debt */
function credit(r, T) {
  if (r.chance(0.6)) {
    const it = r.pick(ITEMS);
    const cash = r.int(it.lo / 10, it.hi / 10) * 1000; // whole tens of ringgit, in sen
    const months = r.pick([6, 10, 12, 18, 24]);
    const deposit = Math.round(cash / 10 / 1000) * 1000;
    // Monthly payment in whole ringgit, a little more than an even share of the rest.
    const monthly = Math.ceil((cash - deposit) / months / 100) * 100 + r.int(2, 8) * 500;
    const creditPrice = deposit + monthly * months;
    return {
      q: T(`Harga tunai sebuah ${it.ms} ialah ${b(rm(cash))}. Harga ansuran: bayaran pendahuluan ${b(rm(deposit))} dan ${b(rm(monthly))} sebulan selama ${b(months)} bulan. Berapakah beza harga ansuran dengan harga tunai?`, `The cash price of a ${it.en} is ${b(rm(cash))}. On instalments, you pay a deposit of ${b(rm(deposit))} and ${b(rm(monthly))} a month for ${b(months)} months. How much more is the instalment price than the cash price?`),
      steps: [
        T('Harga ansuran:', 'Instalment price:') + ` ${rm(deposit)} + ${rm(monthly)} × ${months} = ${rm(deposit)} + ${rm(monthly * months)} = ${rm(creditPrice)}`,
        `${rm(creditPrice)} − ${rm(cash)} = ${rm(creditPrice - cash)}`,
        T('Membeli secara tunai lebih murah.', 'Paying cash is cheaper.'),
      ],
      ans: b(rm(creditPrice - cash)),
    };
  }
  const name = r.pick(NAMES);
  const pay = r.pick([50, 80, 100, 120, 150, 200, 250]) * 100, months = r.int(3, 24), debt = pay * months;
  return {
    q: T(`${name} berhutang ${b(rm(debt))}. Dia membayar balik ${b(rm(pay))} setiap bulan. Berapa bulankah masa yang diambil untuk menjelaskan hutang itu?`, `${name} owes ${b(rm(debt))} and pays back ${b(rm(pay))} every month. How many months does it take to clear the debt?`),
    steps: [`${rm(debt)} ÷ ${rm(pay)} = ${months}`, T('Berhutang hanya apabila perlu dan mampu membayar balik.', 'Only borrow when you need to and can pay it back.')],
    ans: b(`${months} ${T('bulan', 'months')}`),
  };
}

/* 3.5 Problem solving */
function problems(r, T) {
  const name = r.pick(NAMES);
  const kind = r.int(0, 2);
  if (kind === 0) {
    const price = r.int(150, 9000) * 10, k = r.int(3, 12), paid = Math.ceil((price * k) / 10000) * 10000 + r.pick([5000, 10000, 20000]);
    return {
      q: T(`${name} membeli ${b(k)} buah kerusi. Harga sebuah kerusi ialah ${b(rm(price))}. Dia membayar ${b(rm(paid))}. Berapakah baki wangnya?`, `${name} buys ${b(k)} chairs at ${b(rm(price))} each and pays ${b(rm(paid))}. How much change is given?`),
      steps: [`${rm(price)} × ${k} = ${rm(price * k)}`, `${rm(paid)} − ${rm(price * k)} = ${rm(paid - price * k)}`],
      ans: b(rm(paid - price * k)),
    };
  }
  if (kind === 1) {
    const people = r.int(3, 12), each = r.int(1000, 300000), cost = people * each;
    const fee = r.int(1, 50) * 1000;
    return {
      q: T(`Kos lawatan ialah ${b(rm(cost + fee))}, termasuk yuran tempahan ${b(rm(fee))}. Baki kos dikongsi sama rata oleh ${b(people)} orang. Berapakah bayaran setiap orang?`, `A trip costs ${b(rm(cost + fee))}, including a ${b(rm(fee))} booking fee. The rest is shared equally by ${b(people)} people. How much does each person pay?`),
      steps: [`${rm(cost + fee)} − ${rm(fee)} = ${rm(cost)}`, `${rm(cost)} ÷ ${people} = ${rm(each)}`],
      ans: b(rm(each)),
    };
  }
  const sales = [r.int(100000, 9000000), r.int(100000, 9000000), r.int(100000, 9000000)];
  const target = Math.ceil((sales[0] + sales[1] + sales[2]) / 10000000 + 0.5) * 10000000;
  return {
    q: T(`Jualan sebuah kedai dalam tiga bulan ialah ${b(rm(sales[0]))}, ${b(rm(sales[1]))} dan ${b(rm(sales[2]))}. Sasaran jualan ialah ${b(rm(target))}. Berapa lagi jualan diperlukan untuk mencapai sasaran?`, `A shop's sales for three months are ${b(rm(sales[0]))}, ${b(rm(sales[1]))} and ${b(rm(sales[2]))}. The sales target is ${b(rm(target))}. How much more is needed to reach the target?`),
    steps: [`${rm(sales[0])} + ${rm(sales[1])} + ${rm(sales[2])} = ${rm(sales[0] + sales[1] + sales[2])}`, `${rm(target)} − ${rm(sales[0] + sales[1] + sales[2])} = ${rm(target - sales[0] - sales[1] - sales[2])}`],
    ans: b(rm(target - sales[0] - sales[1] - sales[2])),
  };
}

export default {
  id: 3,
  color: '#2fb36d',
  title: { ms: 'Wang', en: 'Money' },
  subtopics: [
    {
      id: '3.1', gen: operations,
      title: { ms: 'Operasi wang hingga RM1 000 000', en: 'Money operations up to RM1 000 000' },
      notes: {
        ms: ['Susun nilai wang supaya <b>titik perpuluhan sebaris</b>.', 'Untuk darab dan bahagi, mudah jika tukar kepada <b>sen</b> dahulu. RM1 = 100 sen.', 'Jawapan wang ditulis dengan <b>2 tempat perpuluhan</b>, contoh RM45.50.'],
        en: ['Line up money amounts so the <b>decimal points are in line</b>.', 'For multiplying and dividing, it is easier to change to <b>sen</b> first. RM1 = 100 sen.', 'Write money answers with <b>2 decimal places</b>, for example RM45.50.'],
      },
    },
    {
      id: '3.2', gen: savings,
      title: { ms: 'Simpanan dan pelaburan', en: 'Savings and investment' },
      notes: {
        ms: ['<b>Simpanan</b>: akaun simpanan, simpanan tetap. Selamat, risiko rendah, pulangan kecil.', '<b>Pelaburan</b>: saham, unit amanah, hartanah. Pulangan lebih tinggi tetapi <b>berisiko</b>.', 'Untung = harga jual − harga beli. Rugi = harga beli − harga jual.'],
        en: ['<b>Savings</b>: savings account, fixed deposit. Safe, low risk, small return.', '<b>Investment</b>: shares, unit trusts, property. Higher return but <b>risky</b>.', 'Profit = selling price − buying price. Loss = buying price − selling price.'],
      },
    },
    {
      id: '3.3', gen: interest,
      title: { ms: 'Faedah mudah dan faedah kompaun', en: 'Simple and compound interest' },
      notes: {
        ms: ['<b>Faedah mudah</b> = simpanan × kadar faedah × bilangan tahun. Faedah sama setiap tahun.', '<b>Faedah kompaun</b>: faedah tahun pertama ditambah kepada simpanan, dan tahun berikutnya faedah dikira atas jumlah baharu.', 'Faedah kompaun memberi wang lebih banyak daripada faedah mudah.'],
        en: ['<b>Simple interest</b> = amount saved × interest rate × number of years. The interest is the same every year.', '<b>Compound interest</b>: the first year\'s interest is added to the savings, and the next year\'s interest is worked out on the new total.', 'Compound interest gives more money than simple interest.'],
      },
    },
    {
      id: '3.4', gen: credit,
      title: { ms: 'Kredit dan hutang', en: 'Credit and debt' },
      notes: {
        ms: ['<b>Harga tunai</b>: bayar penuh sekali gus.', '<b>Harga ansuran (kredit)</b> = bayaran pendahuluan + (bayaran bulanan × bilangan bulan). Biasanya lebih mahal.', '<b>Hutang</b> mesti dibayar balik. Berhutang secara bijak.'],
        en: ['<b>Cash price</b>: pay the full amount at once.', '<b>Instalment (credit) price</b> = deposit + (monthly payment × number of months). It is usually more expensive.', 'A <b>debt</b> must be paid back. Borrow wisely.'],
      },
    },
    {
      id: '3.5', gen: problems,
      title: { ms: 'Penyelesaian masalah', en: 'Problem solving' },
      notes: {
        ms: ['Senaraikan maklumat wang yang diberi.', 'Pilih operasi: jumlah (tambah), baki (tolak), harga beberapa barang (darab), kongsi sama rata (bahagi).', 'Tulis jawapan dalam RM dengan 2 tempat perpuluhan.'],
        en: ['List the money information given.', 'Choose the operation: total (add), change or balance (subtract), price of several items (multiply), share equally (divide).', 'Write the answer in RM with 2 decimal places.'],
      },
    },
  ],
};

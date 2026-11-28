import type { ModuleMeta } from '../types/lesson';

export const COURSE_MODULES: ModuleMeta[] = [
  {
    id: 'm01',
    number: '01',
    title: {
      en: 'First Lines, print() & Arithmetic',
      uz: 'Ilk qatorlar, print() va Arifmetika',
    },
    description: {
      en: 'Start from absolute zero: run your first Python line, control output order on a live board, decode syntax clues, and calculate with numbers.',
      uz: "Mutlaq noldan boshlang: birinchi Python qatorini ishga tushiring, jonli tablo tartibini boshqaring, xato ishoralarini o'qing va sonlar bilan hisoblang.",
    },
    topics: [
      { en: 'print()', uz: 'print()' },
      { en: 'Text & quotes', uz: "Matn va qo'shtirnoq" },
      { en: 'Line order', uz: 'Qatorlar tartibi' },
      { en: 'Arithmetic', uz: 'Arifmetika' },
    ],
    status: 'active',
  },
  {
    id: 'm02',
    number: '02',
    title: {
      en: 'Variables, Types & Input',
      uz: "O'zgaruvchilar, Turlar va Kiritma",
    },
    description: {
      en: 'Store values in named variables, read user input safely, and apply type conversion in currency exchange and compound interest labs.',
      uz: "Qiymatlarni o'zgaruvchilarda saqlang, foydalanuvchi kiritmasini xavfsiz o'qing hamda valyuta konvertori va murakkab foiz laboratoriyasida qo'llang.",
    },
    topics: [
      { en: 'int, float, str', uz: 'int, float, str' },
      { en: 'input() & float()', uz: 'input() va float()' },
      { en: 'FX converter & compound interest lab', uz: 'Konvertor va murakkab foiz laboratoriyasi' },
    ],
    status: 'extended',
  },
  {
    id: 'm03',
    number: '03',
    title: {
      en: 'Comparisons & Conditionals',
      uz: 'Taqqoslashlar va Shart operatorlari',
    },
    description: {
      en: 'Make programs choose different paths using comparisons, boolean expressions, and if / elif / else branches.',
      uz: "Taqqoslashlar, mantiqiy ifodalar va if / elif / else tarmoqlari yordamida dasturlarga qaror qabul qilishni o'rgating.",
    },
    topics: [
      { en: '==, <, >', uz: '==, <, >' },
      { en: 'and / or / not', uz: 'and / or / not' },
      { en: 'if / elif / else', uz: 'if / elif / else' },
    ],
    status: 'coming-soon',
  },
  {
    id: 'm04',
    number: '04',
    title: {
      en: 'Loops: for, range() & while',
      uz: 'Sikllar: for, range() va while',
    },
    description: {
      en: 'Repeat steps cleanly with counted loops, build multi-period tables, and prevent infinite while loops.',
      uz: "Sanoqli sikllar bilan takroriy amallarni yozing, ko'p davrli jadvallar tuzing va cheksiz while sikllaridan himoyalaning.",
    },
    topics: [
      { en: 'for & range()', uz: 'for va range()' },
      { en: 'while & stop guards', uz: 'while va to‘xtash sharti' },
      { en: 'Accumulators', uz: 'Yig‘uvchilar' },
    ],
    status: 'coming-soon',
  },
  {
    id: 'm05',
    number: '05',
    title: {
      en: 'Lists & Strings',
      uz: "Ro'yxatlar va Matnlar",
    },
    description: {
      en: 'Work with ordered collections, indexing, slicing, and text cleaning methods on real datasets.',
      uz: "Tartiblangan to'plamlar, indekslash, kesib olish va matnni tozalash metodlari bilan real ma'lumotlarda ishlang.",
    },
    topics: [
      { en: 'Indexing & slicing', uz: 'Indekslash va kesish' },
      { en: 'List methods', uz: "Ro'yxat metodlari" },
      { en: 'String parsing', uz: 'Matnni ajratish' },
    ],
    status: 'coming-soon',
  },
  {
    id: 'm06',
    number: '06',
    title: {
      en: 'Dictionaries, Sets & Tuples',
      uz: "Lug'atlar, To'plamlar va Kortejlar",
    },
    description: {
      en: 'Map keys to values with dictionaries, deduplicate entries with sets, and keep fixed records in tuples.',
      uz: "Lug'atlar orqali kalit-qiymat bog'lang, to'plamlar bilan takrorlarni olib tashlang va o'zgarmas yozuvlarni kortejlarda saqlang.",
    },
    topics: [
      { en: 'dict key-value', uz: 'dict kalit-qiymat' },
      { en: 'set uniqueness', uz: "set yagonaligi" },
      { en: 'tuple unpacking', uz: 'kortejni yoyish' },
    ],
    status: 'coming-soon',
  },
  {
    id: 'm07',
    number: '07',
    title: {
      en: 'Functions, Parameters & return',
      uz: 'Funksiyalar, Parametrlar va return',
    },
    description: {
      en: 'Break problems into reusable functions with clear inputs, return values, and modular tests.',
      uz: "Masalalarni aniq kirish, return qiymati va testlarga ega qayta ishlatiladigan funksiyalarga ajrating.",
    },
    topics: [
      { en: 'def & parameters', uz: 'def va parametrlar' },
      { en: 'return vs print', uz: 'return va print farqi' },
      { en: 'Scope', uz: "Ko'rinish sohasi" },
    ],
    status: 'coming-soon',
  },
  {
    id: 'm08',
    number: '08',
    title: {
      en: 'Files, CSV & Error Handling',
      uz: 'Fayllar, CSV va Xatolarni Boshqarish',
    },
    description: {
      en: 'Read and write structured CSV data, handle messy inputs with try / except, and prepare for real-world automation.',
      uz: "CSV jadvallarini o'qing va yozing, noto'g'ri kiritmalarni try / except bilan boshqaring va amaliy avtomatlashtirishga tayyorlaning.",
    },
    topics: [
      { en: 'CSV files', uz: 'CSV fayllar' },
      { en: 'try / except', uz: 'try / except' },
      { en: 'Clean scripts', uz: 'Toza skriptlar' },
    ],
    status: 'coming-soon',
    footnote: {
      en: 'Optional extension after Module 08: Introduction to OOP & Data Analysis.',
      uz: "08-moduldan keyingi qo'shimcha yo'nalish: OOP va Ma'lumotlar tahlili asoslari.",
    },
  },
];

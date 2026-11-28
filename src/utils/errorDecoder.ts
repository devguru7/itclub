import type { Language, LocalizedText } from '../types/lesson';

export interface DecodedError {
  errorType: string;
  title: LocalizedText;
  explanation: LocalizedText;
  fixTip: LocalizedText;
  lineNumber?: number;
}

const ERROR_CATALOG: Record<
  string,
  { title: LocalizedText; explanation: LocalizedText; fixTip: LocalizedText }
> = {
  TimeoutError: {
    title: {
      en: 'Execution Stopped (5s Limit)',
      uz: "Ijro to'xtatildi (5 soniya limiti)",
    },
    explanation: {
      en: 'Your program ran longer than 5 seconds. This usually happens when a while-loop never becomes False (an infinite loop).',
      uz: "Dasturingiz 5 soniyadan ko'proq ishladi. Bu odatda while sikli hech qachon False bo'lmaganda (cheksiz sikl) sodir bo'ladi.",
    },
    fixTip: {
      en: 'Check every while loop and make sure the counter or condition changes inside the loop (for example, i += 1). Your code is still saved in the editor.',
      uz: "Har bir while siklini tekshiring va hisoblagich yoki shart sikl ichida o'zgarayotganiga ishonch hosil qiling (masalan, i += 1). Kodingiz muharrirda saqlanib qoldi.",
    },
  },
  SyntaxError: {
    title: {
      en: 'Syntax Error — Grammar Mistake',
      uz: 'SyntaxError — Yozuv (grammatika) xatosi',
    },
    explanation: {
      en: 'Python could not read this line because a symbol is missing or misplaced, such as a closing quote, parenthesis, or colon (:).',
      uz: "Python bu qatorni o'qiy olmadi, chunki biror belgi (yopuvchi qo'shtirnoq, qavs yoki ikki nuqta :) tushib qolgan yoki noto'g'ri qo'yilgan.",
    },
    fixTip: {
      en: 'Inspect the highlighted line and the line just above it: count matching (, ), ", and \', and check colons after if/for/def.',
      uz: "Ko'rsatilgan qator va undan bitta oldingi qatorni tekshiring: (, ), \" va ' juftligini hamda if/for/def dan keyingi : belgisini qarang.",
    },
  },
  IndentationError: {
    title: {
      en: 'Indentation Error — Spacing Misaligned',
      uz: "IndentationError — Bo'sh joy (surish) xatosi",
    },
    explanation: {
      en: 'Python uses exact 4-space indentation to group blocks of code. One of your lines has extra or missing leading spaces.',
      uz: "Python kod bloklarini ajratish uchun qat'iy 4 ta bo'sh joy (probel) ishlatadi. Qatorlaringizdan birida boshlang'ich bo'sh joy ortiqcha yoki kam.",
    },
    fixTip: {
      en: 'Align lines inside the same block to multiples of 4 spaces and avoid mixing Tab with spaces.',
      uz: "Bir blokdagi qatorlarni 4 probel karralisiga tekislang va Tab bilan probellarni aralashtirmang.",
    },
  },
  TypeError: {
    title: {
      en: 'Type Error — Incompatible Data Types',
      uz: 'TypeError — Mos kelmaydigan ma’lumot turlari',
    },
    explanation: {
      en: 'You tried to combine or calculate two incompatible types — most commonly multiplying or adding text (str) from input() with a number (int/float).',
      uz: "Bir-biriga mos kelmaydigan ikki turni qo'shish yoki ko'paytirishga urindingiz — ko'pincha input() dan kelgan matn (str) bilan son (int/float) aralashtiriladi.",
    },
    fixTip: {
      en: 'Convert input text to a number using float(input()) or int(input()), and use str(x) or f-strings when joining with text.',
      uz: "Kiritilgan matnni float(input()) yoki int(input()) orqali songa aylantiring, matn bilan birlashtirishda esa f-string yoki str(x) ishlating.",
    },
  },
  NameError: {
    title: {
      en: 'Name Error — Variable Not Defined',
      uz: "NameError — O'zgaruvchi topilmadi",
    },
    explanation: {
      en: 'Python found a variable or function name that has not been created yet, or was spelled differently (Python is case-sensitive).',
      uz: "Python hali yaratilmagan yoki boshqacha yozilgan o'zgaruvchi/funksiya nomiga duch keldi (Python katta-kichik harflarni farqlaydi).",
    },
    fixTip: {
      en: 'Check spelling and capitalization (e.g., print vs Print, rate vs Rate), and make sure text is wrapped in quotes.',
      uz: "Imlo va katta-kichik harflarni tekshiring (masalan, print va Print, rate va Rate), matnni esa qo'shtirnoqqa oling.",
    },
  },
  ZeroDivisionError: {
    title: {
      en: 'Zero Division Error — Divided by 0',
      uz: "ZeroDivisionError — Nolga bo'lish xatosi",
    },
    explanation: {
      en: 'A division (/ or //) or remainder (%) operation tried to divide by zero, which is mathematically undefined.',
      uz: "Bo'lish (/ yoki //) yoki qoldiq (%) amali 0 ga bo'lishga urindi, bu matematikada aniqlanmagan.",
    },
    fixTip: {
      en: 'Check your denominator variable (like exchange_rate or n) and ensure it is non-zero before dividing.',
      uz: "Maxrajdagi o'zgaruvchini (masalan, exchange_rate yoki n) tekshiring va bo'lishdan oldin 0 emasligiga ishonch hosil qiling.",
    },
  },
  ValueError: {
    title: {
      en: 'Value Error — Invalid Value Format',
      uz: "ValueError — Noto'g'ri qiymat formati",
    },
    explanation: {
      en: 'A function received the right data type, but its value cannot be converted — for example, float("12,500") with a comma or float("abc").',
      uz: 'Funksiya to‘g‘ri turdagi ma’lumot oldi, lekin qiymatni aylantirib bo‘lmadi — masalan, vergulli float("12,500") yoki float("abc").',
    },
    fixTip: {
      en: 'Use a dot (.) for decimals and remove commas or currency symbols from numbers in your Test Inputs box.',
      uz: "O'nlik kasr uchun nuqta (.) ishlating hamda Test Inputs qutisidagi sonlardan vergul va valyuta belgilarini olib tashlang.",
    },
  },
  IndexError: {
    title: {
      en: 'Index Error — Position Out of Range',
      uz: "IndexError — Indeks chegaradan chiqdi",
    },
    explanation: {
      en: 'You tried to access an item at an index that does not exist in the list or string. Remember Python starts counting at 0.',
      uz: "Ro'yxat yoki matnda mavjud bo'lmagan indeksga murojaat qildingiz. Eslatma: Python sanashni 0 dan boshlaydi.",
    },
    fixTip: {
      en: 'For a list of length N, valid indices are 0 through N - 1 (or -1 for the last element).',
      uz: "Uzunligi N bo'lgan ro'yxat uchun ruxsat etilgan indekslar 0 dan N - 1 gacha (yoki oxirgi element uchun -1).",
    },
  },
  EOFError: {
    title: {
      en: 'Missing Input Value for input()',
      uz: 'input() uchun kiritma qiymat yetishmadi',
    },
    explanation: {
      en: 'Your code called input() more times than the number of lines provided in the Test Inputs box.',
      uz: "Kodingiz Test Inputs qutisida berilgan qatorlar sonidan ko'proq marta input() funksiyasini chaqirdi.",
    },
    fixTip: {
      en: 'Open "Test Inputs (one per line)" above the console and enter one value per line for every input() call.',
      uz: 'Konsol ustidagi "Test kiritmalari" bo‘limini oching va har bir input() chaqiruvi uchun alohida qatorda qiymat kiriting.',
    },
  },
};

export function extractLineNumber(
  traceback: string,
  explicitLine?: number | null
): number | undefined {
  if (typeof explicitLine === 'number' && explicitLine > 0) {
    return explicitLine;
  }
  const cleanLineMatches = [...traceback.matchAll(/^Line (\d+)/gm)];
  if (cleanLineMatches.length > 0) {
    return Number(cleanLineMatches[cleanLineMatches.length - 1][1]);
  }
  const studentMatches = [...traceback.matchAll(/File "<student>", line (\d+)/g)];
  if (studentMatches.length > 0) {
    return Number(studentMatches[studentMatches.length - 1][1]);
  }
  const execMatches = [...traceback.matchAll(/File "<exec>", line (\d+)/g)];
  if (execMatches.length > 0) {
    return Number(execMatches[execMatches.length - 1][1]);
  }
  const fallback = traceback.match(/line (\d+)/i);
  return fallback ? Number(fallback[1]) : undefined;
}

export function detectErrorType(traceback: string, explicitType?: string): string {
  if (explicitType && ERROR_CATALOG[explicitType]) {
    return explicitType;
  }
  const knownTypes = Object.keys(ERROR_CATALOG);
  for (const errType of knownTypes) {
    const regex = new RegExp(`\\b${errType}\\b`);
    if (regex.test(traceback)) {
      return errType;
    }
  }
  const lastLineMatch = traceback.trim().match(/^([A-Z][A-Za-z]+Error):/m);
  if (lastLineMatch) {
    return lastLineMatch[1];
  }
  return explicitType || 'RuntimeError';
}

export function decodeTraceback(
  stderr: string,
  options?: { errorType?: string; timedOut?: boolean; errorLine?: number | null }
): DecodedError | null {
  if (options?.timedOut) {
    return {
      errorType: 'TimeoutError',
      ...ERROR_CATALOG.TimeoutError,
    };
  }

  const trimmed = stderr.trim();
  if (!trimmed && !options?.errorType) {
    return null;
  }

  const detected = detectErrorType(trimmed, options?.errorType);
  const lineNumber = extractLineNumber(trimmed, options?.errorLine);

  // Beginner-friendly specialized hint for missing closing quote
  if (
    detected === 'SyntaxError' &&
    /unterminated string literal|EOL while scanning string literal/i.test(trimmed)
  ) {
    return {
      errorType: 'SyntaxError',
      title: {
        en: 'SyntaxError — Missing Closing Quote',
        uz: "SyntaxError — Yopuvchi qo'shtirnoq yetishmayapti",
      },
      explanation: {
        en: 'Python saw the opening quote for your text, but reached the end of the line without finding the matching closing quote.',
        uz: "Python matn boshidagi qo'shtirnoqni ko'rdi, lekin qator oxirigacha mos yopuvchi qo'shtirnoqni topolmadi.",
      },
      fixTip: {
        en: 'Add the matching closing quote " right after your text and before the closing parenthesis ).',
        uz: 'Matningiz tugagan joyga, yopuvchi qavs ) dan oldin mos qo‘shtirnoq " qo‘ying.',
      },
      lineNumber,
    };
  }

  const entry = ERROR_CATALOG[detected];

  if (entry) {
    return {
      errorType: detected,
      ...entry,
      lineNumber,
    };
  }

  return {
    errorType: detected,
    title: {
      en: `${detected} — Runtime Issue`,
      uz: `${detected} — Dastur ishlashida xatolik`,
    },
    explanation: {
      en: 'Python encountered an unexpected error while running your code. Read the last line of the error message for the exact reason.',
      uz: "Dasturni ishga tushirishda kutilmagan xatolik yuz berdi. Aniq sababini bilish uchun xato xabarining oxirgi qatorini o'qing.",
    },
    fixTip: {
      en: 'Start checking from the line number shown above and verify each value with print().',
      uz: "Yuqorida ko'rsatilgan qator raqamidan boshlab tekshiring va qiymatlarni print() bilan ko'rib chiqing.",
    },
    lineNumber,
  };
}

export function formatErrorLineLabel(lineNumber: number, lang: Language): string {
  return lang === 'uz' ? `${lineNumber}-qator` : `line ${lineNumber}`;
}

export function getLocalizedErrorMessage(
  decoded: DecodedError,
  lang: Language
): { title: string; explanation: string; fixTip: string } {
  return {
    title: decoded.title[lang],
    explanation: decoded.explanation[lang],
    fixTip: decoded.fixTip[lang],
  };
}

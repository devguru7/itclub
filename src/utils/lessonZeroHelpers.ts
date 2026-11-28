import type {
  ExecutionResult,
  GuidedLessonData,
  GuidedLessonStep,
  LessonCompletionRecord,
  LocalizedText,
} from '../types/lesson';

export interface RunSnapshot {
  runId: number;
  stepId: string;
  code: string;
  inputs: string;
  result: ExecutionResult;
}

export function isSnapshotStale(
  snapshot: RunSnapshot | null,
  currentStepId: string,
  currentCode: string,
  currentInputs = ''
): boolean {
  if (!snapshot) return false;
  if (snapshot.stepId !== currentStepId) return true;
  return snapshot.code !== currentCode || snapshot.inputs !== currentInputs;
}

export function swapFirstTwoCodeLines(code: string): string {
  const lines = code.split('\n');
  const nonEmptyIndices: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed && !trimmed.startsWith('#')) {
      nonEmptyIndices.push(i);
      if (nonEmptyIndices.length === 2) break;
    }
  }
  if (nonEmptyIndices.length < 2) {
    return code;
  }
  const [firstIdx, secondIdx] = nonEmptyIndices;
  const next = [...lines];
  const temp = next[firstIdx];
  next[firstIdx] = next[secondIdx];
  next[secondIdx] = temp;
  return next.join('\n');
}

export interface CloakroomCheckOutcome {
  passed: boolean;
  firstLine: string | null;
  secondLine: string | null;
  reason: 'ok' | 'error' | 'too-few-lines' | 'wrong-order';
  message: LocalizedText;
}

export function evaluateCloakroomOutput(
  result: ExecutionResult
): CloakroomCheckOutcome {
  if (!result.ok) {
    return {
      passed: false,
      firstLine: null,
      secondLine: null,
      reason: 'error',
      message: {
        en: 'Fix the Python error first so both lines print on the cloakroom board.',
        uz: "Ikkala qator garderob tablosida chiqishi uchun avval Python xatosini tuzating.",
      },
    };
  }

  const outputLines = result.events
    .filter((ev) => ev.kind === 'output')
    .map((ev) => ev.text.trim())
    .filter((line) => line.length > 0);

  if (outputLines.length < 2) {
    return {
      passed: false,
      firstLine: outputLines[0] ?? null,
      secondLine: null,
      reason: 'too-few-lines',
      message: {
        en: 'Print two separate lines: the ticket number first, and the status message second.',
        uz: "Ikki alohida qator chiqaring: avval talon raqami, keyin xabar.",
      },
    };
  }

  const first = outputLines[0];
  const second = outputLines[1];
  const firstHasDigit = /\d/.test(first);
  const secondHasLetters = /[A-Za-zÀ-ž‘'ʻ]/.test(second);
  const secondLooksOnlyTicket = /^(ticket|talon|#|№)?\s*\d+\s*$/i.test(second);

  if (!firstHasDigit || !secondHasLetters || secondLooksOnlyTicket) {
    return {
      passed: false,
      firstLine: first,
      secondLine: second,
      reason: 'wrong-order',
      message: {
        en: `Right now "${first}" appears first and "${second}" appears second. Put the ticket number on the first print() line and the message on the second line.`,
        uz: `Hozir "${first}" birinchi, "${second}" ikkinchi chiqdi. Talon raqamini birinchi print() qatoriga, xabarni esa ikkinchi qatorga qo'ying.`,
      },
    };
  }

  return {
    passed: true,
    firstLine: first,
    secondLine: second,
    reason: 'ok',
    message: {
      en: `Nice work! Your code printed "${first}" first and "${second}" second — the cloakroom board now shows the ticket number above the message.`,
      uz: `Ajoyib! Kodingiz avval "${first}", keyin "${second}" ni chiqardi — garderob tablosida talon raqami xabardan yuqorida ko'rindi.`,
    },
  };
}

export function checkGuidedStepSuccess(
  step: GuidedLessonStep,
  result: ExecutionResult
): { completed: boolean; feedback?: LocalizedText } {
  const outputLines = result.events
    .filter((ev) => ev.kind === 'output')
    .map((ev) => ev.text.trim())
    .filter((t) => t.length > 0);

  switch (step.kind) {
    case 'first-run':
      if (result.ok && outputLines.length >= 1) {
        return {
          completed: true,
          feedback: {
            en: `You ran Python and sent "${outputLines[0]}" straight to the coffee shop board.`,
            uz: `Siz Python kodini ishga tushirdingiz va "${outputLines[0]}" yozuvini to'g'ridan-to'g'ri qahvaxona tablosiga chiqardingiz.`,
          },
        };
      }
      return { completed: false };

    case 'first-edit':
      if (result.ok && outputLines.length >= 1) {
        const changed = outputLines.some((line) => line !== 'Order 07');
        if (changed) {
          return {
            completed: true,
            feedback: {
              en: `Your own edit worked! The board updated immediately to "${outputLines[0]}".`,
              uz: `O'zingiz kiritgan o'zgartirish ishladi! Tablo darhol "${outputLines[0]}" ga yangilandi.`,
            },
          };
        }
        return {
          completed: false,
          feedback: {
            en: 'Change "07" (or the whole text) inside the quotes and click Run to see your own message.',
            uz: 'Qo‘shtirnoq ichidagi "07" ni (yoki butun matnni) o‘zgartiring va Ishga tushirish tugmasini bosing.',
          },
        };
      }
      return { completed: false };

    case 'two-lines':
      if (result.ok && outputLines.length >= 2) {
        return {
          completed: true,
          feedback: {
            en: `Python executed top to bottom: "${outputLines[0]}" appeared first, then "${outputLines[1]}". Try swapping the two lines too!`,
            uz: `Python yuqoridan pastga bajardi: avval "${outputLines[0]}", keyin "${outputLines[1]}" chiqdi. Qatorlarni almashtirib ham ko'ring!`,
          },
        };
      }
      return { completed: false };

    case 'anatomy':
      if (result.ok && outputLines.length >= 1) {
        return {
          completed: true,
          feedback: {
            en: `Notice how "${outputLines[0]}" appears on the board without the quotes.`,
            uz: `E'tibor bering: tablo ekranida "${outputLines[0]}" qo'shtirnoqlarsiz chiqdi.`,
          },
        };
      }
      return { completed: false };

    case 'first-error':
      if (result.ok && outputLines.length >= 1) {
        return {
          completed: true,
          feedback: {
            en: `Error fixed! With the closing quote restored, Python printed "${outputLines[0]}".`,
            uz: `Xato tuzatildi! Yopuvchi qo'shtirnoq tiklangach, Python "${outputLines[0]}" ni chiqardi.`,
          },
        };
      }
      return { completed: false };

    case 'cloakroom-task': {
      const outcome = evaluateCloakroomOutput(result);
      return {
        completed: outcome.passed,
        feedback: outcome.message,
      };
    }
  }
}

export function computeGuidedLessonProgress(
  lesson: GuidedLessonData,
  record?: LessonCompletionRecord
): { completed: number; total: number; percent: number } {
  const total = lesson.steps.length;
  if (!record || !record.completedSteps) {
    return { completed: 0, total, percent: 0 };
  }
  const validIds = new Set(lesson.steps.map((s) => s.id));
  const completedSet = new Set(
    record.completedSteps.filter((id) => validIds.has(id))
  );
  const completed = completedSet.size;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}

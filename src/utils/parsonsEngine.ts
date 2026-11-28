import type { ParsonsLine } from '../types/lesson';

export interface ParsonsStateItem {
  id: string;
  code: string;
  indent: number;
  isDistractor?: boolean;
}

export type LineStatus = 'correct' | 'wrong-indent' | 'wrong-position' | 'distractor';

export interface ParsonsLineFeedback {
  id: string;
  status: LineStatus;
  expectedIndent?: number;
}

export interface ParsonsCheckResult {
  passed: boolean;
  score: number;
  totalRequired: number;
  lineFeedback: Record<string, ParsonsLineFeedback>;
  missingCount: number;
  distractorCount: number;
}

export const MAX_INDENT_LEVEL = 3;

export function createInitialParsonsState(lines: ParsonsLine[]): {
  tray: ParsonsStateItem[];
  solution: ParsonsStateItem[];
} {
  // Deterministic shuffle so SSR/tests/students always get a meaningful scrambled puzzle
  const scrambled = [...lines];
  for (let i = scrambled.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    const tmp = scrambled[i];
    scrambled[i] = scrambled[j];
    scrambled[j] = tmp;
  }

  // Ensure scrambled order differs from exact canonical order when possible
  if (
    scrambled.length > 1 &&
    scrambled.every((line, idx) => line.id === lines[idx].id)
  ) {
    const first = scrambled.shift()!;
    scrambled.push(first);
  }

  return {
    tray: [],
    solution: scrambled.map((l) => ({
      id: l.id,
      code: l.code,
      indent: 0,
      isDistractor: l.isDistractor,
    })),
  };
}

export function moveItem(
  items: ParsonsStateItem[],
  index: number,
  direction: -1 | 1
): ParsonsStateItem[] {
  const target = index + direction;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export function reorderItems(
  items: ParsonsStateItem[],
  fromIndex: number,
  toIndex: number
): ParsonsStateItem[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function adjustIndent(
  items: ParsonsStateItem[],
  index: number,
  delta: -1 | 1
): ParsonsStateItem[] {
  if (index < 0 || index >= items.length) {
    return items;
  }
  return items.map((item, i) => {
    if (i !== index) return item;
    const nextIndent = Math.max(0, Math.min(MAX_INDENT_LEVEL, item.indent + delta));
    return { ...item, indent: nextIndent };
  });
}

export function evaluateParsonsSolution(
  canonicalLines: ParsonsLine[],
  submittedItems: ParsonsStateItem[]
): ParsonsCheckResult {
  const required = canonicalLines.filter((l) => !l.isDistractor);
  const lineFeedback: Record<string, ParsonsLineFeedback> = {};

  let distractorCount = 0;
  const nonDistractorSubmitted: ParsonsStateItem[] = [];

  for (const item of submittedItems) {
    const orig = canonicalLines.find((l) => l.id === item.id);
    if (orig?.isDistractor) {
      distractorCount += 1;
      lineFeedback[item.id] = { id: item.id, status: 'distractor' };
    } else {
      nonDistractorSubmitted.push(item);
    }
  }

  let correctCount = 0;
  for (let idx = 0; idx < nonDistractorSubmitted.length; idx++) {
    const item = nonDistractorSubmitted[idx];
    const expected = required[idx];
    if (expected && expected.id === item.id) {
      if (item.indent === expected.correctIndent) {
        correctCount += 1;
        lineFeedback[item.id] = { id: item.id, status: 'correct' };
      } else {
        lineFeedback[item.id] = {
          id: item.id,
          status: 'wrong-indent',
          expectedIndent: expected.correctIndent,
        };
      }
    } else {
      const targetDef = required.find((l) => l.id === item.id);
      lineFeedback[item.id] = {
        id: item.id,
        status: 'wrong-position',
        expectedIndent: targetDef?.correctIndent,
      };
    }
  }

  const submittedIds = new Set(nonDistractorSubmitted.map((i) => i.id));
  const missingCount = required.filter((r) => !submittedIds.has(r.id)).length;
  const passed =
    distractorCount === 0 &&
    missingCount === 0 &&
    nonDistractorSubmitted.length === required.length &&
    correctCount === required.length;

  return {
    passed,
    score: correctCount,
    totalRequired: required.length,
    lineFeedback,
    missingCount,
    distractorCount,
  };
}

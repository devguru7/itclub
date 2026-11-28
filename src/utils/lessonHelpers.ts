import {
  isGuidedLesson,
  type AnyLessonData,
  type Language,
  type LessonCompletionRecord,
} from '../types/lesson';
import { computeGuidedLessonProgress } from './lessonZeroHelpers';

export function getCodeStorageKey(lessonId: string, exerciseId: string): string {
  return `code:${lessonId}:${exerciseId}`;
}

export function buildPythonTutorUrl(code: string): string {
  const encoded = encodeURIComponent(code);
  return `https://pythontutor.com/render.html#code=${encoded}&cumulative=false&curInstr=0&heapPrimitives=nevernest&mode=display&origin=opt-frontend.js&py=311&rawInputLstJSON=%5B%5D&textReferences=false`;
}

export function stripTeacherParam(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    url.searchParams.delete('teacher');
    return url.toString();
  } catch {
    return rawUrl.replace(/([?&])teacher=[^&]*(&|$)/, (_, p1, p2) =>
      p1 === '?' && p2 === '&' ? '?' : p2 === '&' ? p1 : ''
    );
  }
}

export function formatTelegramHelpText(params: {
  lessonTitle: string;
  exerciseTitle: string;
  code: string;
  consoleOutput: string;
  errorText?: string;
  lang: Language;
}): string {
  const header =
    params.lang === 'uz'
      ? '🆘 Python yordam so‘rovi (PyStudio UDEA)'
      : '🆘 Python Help Request (PyStudio UDEA)';
  const lessonLabel = params.lang === 'uz' ? 'Dars' : 'Lesson';
  const taskLabel = params.lang === 'uz' ? 'Topshiriq' : 'Task';
  const codeLabel = params.lang === 'uz' ? 'Mening kodim' : 'My Code';
  const outputLabel = params.lang === 'uz' ? 'Natija / Xato' : 'Output / Error';

  const diagnostics = [params.consoleOutput.trim(), params.errorText?.trim()]
    .filter(Boolean)
    .join('\n---\n');

  return [
    header,
    `${lessonLabel}: ${params.lessonTitle}`,
    `${taskLabel}: ${params.exerciseTitle}`,
    '',
    `${codeLabel}:`,
    '```python',
    params.code.trim(),
    '```',
    '',
    `${outputLabel}:`,
    '```',
    diagnostics ||
      (params.lang === 'uz' ? '(Hali ishga tushirilmagan)' : '(Not run yet)'),
    '```',
  ].join('\n');
}

export function computeLessonProgress(
  lesson: AnyLessonData,
  record?: LessonCompletionRecord
): { completed: number; total: number; percent: number } {
  if (isGuidedLesson(lesson)) {
    return computeGuidedLessonProgress(lesson, record);
  }

  const total = 2 + lesson.exercises.length; // PRIMM + Parsons + exercises
  if (!record) {
    return { completed: 0, total, percent: 0 };
  }
  const uniqueSolved = new Set(
    record.solvedExercises.filter((id) =>
      lesson.exercises.some((ex) => ex.id === id)
    )
  );
  const completed =
    (record.primmSolved ? 1 : 0) +
    (record.parsonsSolved ? 1 : 0) +
    uniqueSolved.size;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}

export function computeCourseProgress(
  lessons: AnyLessonData[],
  records: Record<string, LessonCompletionRecord>
): { completedSteps: number; totalSteps: number; percent: number } {
  let completedSteps = 0;
  let totalSteps = 0;
  for (const lesson of lessons) {
    const p = computeLessonProgress(lesson, records[lesson.id]);
    completedSteps += p.completed;
    totalSteps += p.total;
  }
  const percent =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  return { completedSteps, totalSteps, percent };
}

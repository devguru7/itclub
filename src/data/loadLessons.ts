import type { AnyLessonData } from '../types/lesson';

interface LessonModuleExport {
  default: AnyLessonData;
}

// Auto-discovery: drop any new `mXX-lYY.json` into `src/data/lessons/` and Vite bundles it automatically.
const rawLessonModules = import.meta.glob<LessonModuleExport>('./lessons/*.json', {
  eager: true,
});

const allLessons: AnyLessonData[] = Object.values(rawLessonModules)
  .map((mod) => mod.default)
  .filter((lesson): lesson is AnyLessonData => Boolean(lesson && lesson.id))
  .sort((a, b) => {
    if (a.moduleId !== b.moduleId) {
      return a.moduleId.localeCompare(b.moduleId);
    }
    return a.order - b.order;
  });

export function getAllLessons(): AnyLessonData[] {
  return allLessons;
}

export function getLessonById(lessonId: string): AnyLessonData | undefined {
  return allLessons.find((l) => l.id === lessonId);
}

export function getLessonsByModule(moduleId: string): AnyLessonData[] {
  return allLessons.filter((l) => l.moduleId === moduleId);
}

export function getPrimaryEntryLesson(): AnyLessonData | undefined {
  return getLessonById('m01-l00') ?? allLessons[0];
}

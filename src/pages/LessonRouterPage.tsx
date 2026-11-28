import { useParams } from 'react-router-dom';
import { getAllLessons, getLessonById } from '../data/loadLessons';
import { isGuidedLesson } from '../types/lesson';
import { LessonZeroPage } from './LessonZeroPage';
import { LessonStudioPage } from './LessonStudioPage';

export function LessonRouterPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const allLessons = getAllLessons();
  const lesson = getLessonById(lessonId ?? '') ?? allLessons[0];

  if (!lesson) {
    return null;
  }

  if (isGuidedLesson(lesson)) {
    return <LessonZeroPage lesson={lesson} />;
  }

  return <LessonStudioPage lesson={lesson} />;
}

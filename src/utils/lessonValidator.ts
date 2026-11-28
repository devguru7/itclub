import type { GuidedLessonData, LocalizedText } from '../types/lesson';

export interface LessonValidationIssue {
  path: string;
  message: string;
}

function checkLocalized(
  val: LocalizedText | undefined,
  path: string,
  issues: LessonValidationIssue[]
) {
  if (!val || typeof val.en !== 'string' || !val.en.trim()) {
    issues.push({ path: `${path}.en`, message: 'Missing non-empty English text' });
  }
  if (!val || typeof val.uz !== 'string' || !val.uz.trim()) {
    issues.push({ path: `${path}.uz`, message: 'Missing non-empty Uzbek Latin text' });
  }
}

export function validateGuidedLesson(
  lesson: GuidedLessonData
): LessonValidationIssue[] {
  const issues: LessonValidationIssue[] = [];

  if (!lesson.id.trim()) {
    issues.push({ path: 'id', message: 'Lesson id is required' });
  }
  checkLocalized(lesson.title, 'title', issues);
  checkLocalized(lesson.subtitle, 'subtitle', issues);
  checkLocalized(lesson.goal, 'goal', issues);

  const snippetIds = new Set(Object.keys(lesson.snippets));
  if (snippetIds.size === 0) {
    issues.push({ path: 'snippets', message: 'At least one named snippet is required' });
  }

  const conceptIds = new Set<string>();
  lesson.concepts.forEach((concept, idx) => {
    const base = `concepts[${idx}]`;
    if (conceptIds.has(concept.conceptId)) {
      issues.push({
        path: `${base}.conceptId`,
        message: `Duplicate conceptId "${concept.conceptId}"`,
      });
    }
    conceptIds.add(concept.conceptId);
    checkLocalized(concept.lifeExample, `${base}.lifeExample`, issues);
    checkLocalized(concept.explanation, `${base}.explanation`, issues);
    checkLocalized(concept.tryIt, `${base}.tryIt`, issues);
    if (!snippetIds.has(concept.snippetRef)) {
      issues.push({
        path: `${base}.snippetRef`,
        message: `Unknown snippetRef "${concept.snippetRef}"`,
      });
    }
  });

  const stepIds = new Set<string>();
  lesson.steps.forEach((step, idx) => {
    const base = `steps[${idx}]`;
    if (stepIds.has(step.id)) {
      issues.push({
        path: `${base}.id`,
        message: `Duplicate step id "${step.id}"`,
      });
    }
    stepIds.add(step.id);
    checkLocalized(step.title, `${base}.title`, issues);
    checkLocalized(step.question, `${base}.question`, issues);
    checkLocalized(step.actionPrompt, `${base}.actionPrompt`, issues);
    checkLocalized(step.takeaway, `${base}.takeaway`, issues);
    if (!snippetIds.has(step.snippetRef)) {
      issues.push({
        path: `${base}.snippetRef`,
        message: `Unknown snippetRef "${step.snippetRef}"`,
      });
    }
    if (step.conceptRef && !conceptIds.has(step.conceptRef)) {
      issues.push({
        path: `${base}.conceptRef`,
        message: `Unknown conceptRef "${step.conceptRef}"`,
      });
    }
    if (step.prediction) {
      checkLocalized(step.prediction.prompt, `${base}.prediction.prompt`, issues);
      checkLocalized(
        step.prediction.feedbackCorrect,
        `${base}.prediction.feedbackCorrect`,
        issues
      );
      checkLocalized(
        step.prediction.feedbackWrong,
        `${base}.prediction.feedbackWrong`,
        issues
      );
      step.prediction.choices.forEach((c, cIdx) =>
        checkLocalized(c, `${base}.prediction.choices[${cIdx}]`, issues)
      );
    }
    step.hints?.forEach((h, hIdx) =>
      checkLocalized(h, `${base}.hints[${hIdx}]`, issues)
    );
  });

  checkLocalized(lesson.instructorNotes.hook, 'instructorNotes.hook', issues);
  checkLocalized(lesson.instructorNotes.pacingCue, 'instructorNotes.pacingCue', issues);
  checkLocalized(
    lesson.instructorNotes.intentionalError.title,
    'instructorNotes.intentionalError.title',
    issues
  );
  checkLocalized(
    lesson.instructorNotes.intentionalError.takeaway,
    'instructorNotes.intentionalError.takeaway',
    issues
  );

  return issues;
}

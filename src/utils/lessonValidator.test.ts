import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { GuidedLessonData } from '../types/lesson';
import { validateGuidedLesson } from './lessonValidator';

function loadLessonZero(): GuidedLessonData {
  const filePath = path.resolve(process.cwd(), 'src/data/lessons/m01-l00.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as GuidedLessonData;
}

test('m01-l00.json passes guided lesson content validation with zero issues', () => {
  const lesson = loadLessonZero();
  const issues = validateGuidedLesson(lesson);
  assert.deepEqual(issues, []);
  assert.equal(lesson.steps.length, 6);
  assert.ok(lesson.concepts.length >= 1);
});

test('validateGuidedLesson flags duplicate IDs, bad snippetRef, and missing UZ text', () => {
  const broken = structuredClone(loadLessonZero());
  broken.steps[1].id = broken.steps[0].id;
  broken.steps[0].snippetRef = 'non-existent-snippet';
  broken.steps[2].title.uz = '   ';

  const issues = validateGuidedLesson(broken);
  assert.ok(issues.some((i) => i.message.includes('Duplicate step id')));
  assert.ok(issues.some((i) => i.message.includes('Unknown snippetRef')));
  assert.ok(issues.some((i) => i.path.includes('steps[2].title.uz')));
});

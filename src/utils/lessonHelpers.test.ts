import test from 'node:test';
import assert from 'node:assert/strict';
import lesson1Raw from '../data/lessons/m01-l01.json';
import type { LessonData } from '../types/lesson';
import {
  buildPythonTutorUrl,
  computeLessonProgress,
  formatTelegramHelpText,
  getCodeStorageKey,
  stripTeacherParam,
} from './lessonHelpers';

const LESSON_1 = lesson1Raw as LessonData;

test('getCodeStorageKey is independent of language', () => {
  assert.equal(getCodeStorageKey('m01-l01', 'ex-1-fx'), 'code:m01-l01:ex-1-fx');
});

test('stripTeacherParam removes ?teacher=1 while keeping other params', () => {
  assert.equal(
    stripTeacherParam('https://pystudio.vercel.app/lesson/m01-l01?teacher=1'),
    'https://pystudio.vercel.app/lesson/m01-l01'
  );
  assert.equal(
    stripTeacherParam('https://pystudio.vercel.app/lesson/m01-l01?teacher=1&tab=2'),
    'https://pystudio.vercel.app/lesson/m01-l01?tab=2'
  );
});

test('buildPythonTutorUrl encodes Python code safely', () => {
  const url = buildPythonTutorUrl('x = 10\nprint(x)');
  assert.ok(url.startsWith('https://pythontutor.com/render.html#code='));
  assert.ok(url.includes(encodeURIComponent('x = 10\nprint(x)')));
});

test('formatTelegramHelpText builds clean EN and UZ clipboard blocks', () => {
  const enText = formatTelegramHelpText({
    lessonTitle: 'Compound Interest',
    exerciseTitle: 'FX Converter',
    code: 'print(1/0)',
    consoleOutput: '',
    errorText: 'ZeroDivisionError',
    lang: 'en',
  });
  assert.match(enText, /Python Help Request/);
  assert.match(enText, /ZeroDivisionError/);

  const uzText = formatTelegramHelpText({
    lessonTitle: 'Murakkab Foiz',
    exerciseTitle: 'Konvertor',
    code: 'print(1/0)',
    consoleOutput: '',
    errorText: 'ZeroDivisionError',
    lang: 'uz',
  });
  assert.match(uzText, /Python yordam/);
});

test('computeLessonProgress calculates exact completion percentage', () => {
  // Lesson 1 has PRIMM + Parsons + 3 exercises = 5 milestones
  const empty = computeLessonProgress(LESSON_1);
  assert.equal(empty.total, 5);
  assert.equal(empty.percent, 0);

  const partial = computeLessonProgress(LESSON_1, {
    primmSolved: true,
    parsonsSolved: true,
    solvedExercises: ['ex-1-fx'],
  });
  assert.equal(partial.completed, 3);
  assert.equal(partial.percent, 60);

  const full = computeLessonProgress(LESSON_1, {
    primmSolved: true,
    parsonsSolved: true,
    solvedExercises: ['ex-1-fx', 'ex-2-compound', 'ex-3-fisher'],
  });
  assert.equal(full.completed, 5);
  assert.equal(full.percent, 100);
});

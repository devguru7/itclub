import test from 'node:test';
import assert from 'node:assert/strict';
import type { ParsonsLine } from '../types/lesson';
import {
  adjustIndent,
  createInitialParsonsState,
  evaluateParsonsSolution,
  MAX_INDENT_LEVEL,
  moveItem,
  reorderItems,
} from './parsonsEngine';

const SAMPLE_LINES: ParsonsLine[] = [
  { id: 'a', code: 'def calc(x):', correctIndent: 0 },
  { id: 'b', code: 'y = x * 2', correctIndent: 1 },
  { id: 'c', code: 'return y', correctIndent: 1 },
  { id: 'd', code: 'y = x ^ 2', correctIndent: 1, isDistractor: true },
];

test('createInitialParsonsState scrambles order and starts at indent 0', () => {
  const { solution } = createInitialParsonsState(SAMPLE_LINES);
  assert.equal(solution.length, SAMPLE_LINES.length);
  assert.ok(solution.every((item) => item.indent === 0));
});

test('moveItem and reorderItems update order without mutating input', () => {
  const items = SAMPLE_LINES.map((l) => ({ id: l.id, code: l.code, indent: 0 }));
  const movedDown = moveItem(items, 0, 1);
  assert.equal(movedDown[0].id, 'b');
  assert.equal(movedDown[1].id, 'a');
  assert.equal(items[0].id, 'a');

  const reordered = reorderItems(items, 3, 0);
  assert.equal(reordered[0].id, 'd');
});

test('adjustIndent clamps between 0 and MAX_INDENT_LEVEL', () => {
  let items = [{ id: 'a', code: 'x = 1', indent: 0 }];
  items = adjustIndent(items, 0, -1);
  assert.equal(items[0].indent, 0);

  for (let i = 0; i < 6; i++) {
    items = adjustIndent(items, 0, 1);
  }
  assert.equal(items[0].indent, MAX_INDENT_LEVEL);
});

test('evaluateParsonsSolution detects exact pass, wrong indent, and distractors', () => {
  const perfect = [
    { id: 'a', code: 'def calc(x):', indent: 0 },
    { id: 'b', code: 'y = x * 2', indent: 1 },
    { id: 'c', code: 'return y', indent: 1 },
  ];
  const passRes = evaluateParsonsSolution(SAMPLE_LINES, perfect);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.score, 3);
  assert.equal(passRes.distractorCount, 0);

  const badIndent = [
    { id: 'a', code: 'def calc(x):', indent: 0 },
    { id: 'b', code: 'y = x * 2', indent: 0 },
    { id: 'c', code: 'return y', indent: 1 },
  ];
  const indentRes = evaluateParsonsSolution(SAMPLE_LINES, badIndent);
  assert.equal(indentRes.passed, false);
  assert.equal(indentRes.lineFeedback.b.status, 'wrong-indent');
  assert.equal(indentRes.lineFeedback.b.expectedIndent, 1);

  const withDistractor = [
    ...perfect,
    { id: 'd', code: 'y = x ^ 2', indent: 1, isDistractor: true },
  ];
  const distRes = evaluateParsonsSolution(SAMPLE_LINES, withDistractor);
  assert.equal(distRes.passed, false);
  assert.equal(distRes.distractorCount, 1);
  assert.equal(distRes.lineFeedback.d.status, 'distractor');
});

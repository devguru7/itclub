import test from 'node:test';
import assert from 'node:assert/strict';
import type { ExecutionResult, GuidedLessonData, GuidedLessonStep } from '../types/lesson';
import {
  checkGuidedStepSuccess,
  computeGuidedLessonProgress,
  evaluateCloakroomOutput,
  isSnapshotStale,
  swapFirstTwoCodeLines,
  type RunSnapshot,
} from './lessonZeroHelpers';

function makeResult(
  lines: string[],
  overrides: Partial<ExecutionResult> = {}
): ExecutionResult {
  return {
    ok: true,
    stdout: lines.length ? `${lines.join('\n')}\n` : '',
    stderr: '',
    durationMs: 12,
    events: lines.map((text, idx) => ({
      id: `ev-${idx}`,
      sequence: idx + 1,
      kind: 'output',
      text,
      sourceLine: idx + 1,
      ambiguous: false,
    })),
    truncatedEventsCount: 0,
    errorLine: null,
    ...overrides,
  };
}

function makeStep(kind: GuidedLessonStep['kind'], id = `step-${kind}`): GuidedLessonStep {
  return {
    id,
    order: 1,
    kind,
    title: { en: 'Title', uz: 'Sarlavha' },
    question: { en: 'Question', uz: 'Savol' },
    actionPrompt: { en: 'Action', uz: 'Harakat' },
    takeaway: { en: 'Takeaway', uz: 'Xulosa' },
    snippetRef: 's1',
    scene: kind === 'cloakroom-task' ? 'cloakroom-board' : 'coffee-board',
  };
}

test('swapFirstTwoCodeLines swaps the first two non-empty non-comment lines', () => {
  const code = 'print("Order 07")\nprint("Ready")';
  assert.equal(swapFirstTwoCodeLines(code), 'print("Ready")\nprint("Order 07")');

  const withBlankAndComment = '# header\n\nprint("A")\n\nprint("B")\nprint("C")';
  assert.equal(
    swapFirstTwoCodeLines(withBlankAndComment),
    '# header\n\nprint("B")\n\nprint("A")\nprint("C")'
  );

  assert.equal(swapFirstTwoCodeLines('print("Only one")'), 'print("Only one")');
});

test('isSnapshotStale detects code, inputs, or step changes', () => {
  const snap: RunSnapshot = {
    runId: 1,
    stepId: 's1',
    code: 'print("Order 07")',
    inputs: '',
    result: makeResult(['Order 07']),
  };

  assert.equal(isSnapshotStale(null, 's1', 'print("Order 07")'), false);
  assert.equal(isSnapshotStale(snap, 's1', 'print("Order 07")'), false);
  assert.equal(isSnapshotStale(snap, 's1', 'print("Order 12")'), true);
  assert.equal(isSnapshotStale(snap, 's2', 'print("Order 07")'), true);
  assert.equal(isSnapshotStale(snap, 's1', 'print("Order 07")', '123'), true);
});

test('evaluateCloakroomOutput validates ticket-first then message order', () => {
  const okRes = evaluateCloakroomOutput(makeResult(['Ticket 14', 'Coat ready']));
  assert.equal(okRes.passed, true);
  assert.equal(okRes.reason, 'ok');

  const uzOkRes = evaluateCloakroomOutput(makeResult(['Talon 22', 'Tayyor']));
  assert.equal(uzOkRes.passed, true);

  const wrongOrder = evaluateCloakroomOutput(makeResult(['Coat ready', 'Ticket 14']));
  assert.equal(wrongOrder.passed, false);
  assert.equal(wrongOrder.reason, 'wrong-order');

  const tooFew = evaluateCloakroomOutput(makeResult(['Ticket 14']));
  assert.equal(tooFew.passed, false);
  assert.equal(tooFew.reason, 'too-few-lines');

  const errorRes = evaluateCloakroomOutput(
    makeResult([], { ok: false, stderr: 'SyntaxError' })
  );
  assert.equal(errorRes.passed, false);
  assert.equal(errorRes.reason, 'error');
});

test('checkGuidedStepSuccess checks each guided step kind accurately', () => {
  assert.equal(
    checkGuidedStepSuccess(makeStep('first-run'), makeResult(['Order 07'])).completed,
    true
  );

  // first-edit requires changing away from "Order 07"
  assert.equal(
    checkGuidedStepSuccess(makeStep('first-edit'), makeResult(['Order 07'])).completed,
    false
  );
  assert.equal(
    checkGuidedStepSuccess(makeStep('first-edit'), makeResult(['Order 12'])).completed,
    true
  );

  // two-lines requires at least 2 printed lines
  assert.equal(
    checkGuidedStepSuccess(makeStep('two-lines'), makeResult(['Order 07'])).completed,
    false
  );
  assert.equal(
    checkGuidedStepSuccess(makeStep('two-lines'), makeResult(['Ready', 'Order 07']))
      .completed,
    true
  );

  // first-error completes only after error is fixed
  assert.equal(
    checkGuidedStepSuccess(
      makeStep('first-error'),
      makeResult([], { ok: false, stderr: 'SyntaxError' })
    ).completed,
    false
  );
  assert.equal(
    checkGuidedStepSuccess(makeStep('first-error'), makeResult(['Order 07'])).completed,
    true
  );
});

test('computeGuidedLessonProgress counts unique valid completed steps', () => {
  const lesson = {
    id: 'm01-l00',
    steps: [makeStep('first-run', 's1'), makeStep('first-edit', 's2'), makeStep('two-lines', 's3')],
  } as unknown as GuidedLessonData;

  assert.deepEqual(computeGuidedLessonProgress(lesson, undefined), {
    completed: 0,
    total: 3,
    percent: 0,
  });

  assert.deepEqual(
    computeGuidedLessonProgress(lesson, {
      primmSolved: false,
      parsonsSolved: false,
      solvedExercises: [],
      completedSteps: ['s1', 's1', 'unknown-step', 's3'],
    }),
    { completed: 2, total: 3, percent: 67 }
  );
});

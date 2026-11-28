import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeTraceback,
  extractLineNumber,
  formatErrorLineLabel,
  getLocalizedErrorMessage,
} from './errorDecoder';

test('decodes TypeError with line number in EN and UZ', () => {
  const stderr = `Traceback (most recent call last):
  File "<exec>", line 4, in <module>
TypeError: can't multiply sequence by non-int of type 'float'`;

  const decoded = decodeTraceback(stderr);
  assert.ok(decoded);
  assert.equal(decoded.errorType, 'TypeError');
  assert.equal(decoded.lineNumber, 4);

  const en = getLocalizedErrorMessage(decoded, 'en');
  const uz = getLocalizedErrorMessage(decoded, 'uz');
  assert.match(en.title, /Type Error/);
  assert.match(uz.explanation, /input\(\)/);
});

test('decodes SyntaxError missing closing quote cleanly on Line 1', () => {
  const stderr = `Line 1:
  print("Order 07)
        ^
SyntaxError: unterminated string literal (detected at line 1)`;

  const decoded = decodeTraceback(stderr, { errorType: 'SyntaxError', errorLine: 1 });
  assert.ok(decoded);
  assert.equal(decoded.errorType, 'SyntaxError');
  assert.equal(decoded.lineNumber, 1);
  assert.match(decoded.title.en, /Missing Closing Quote/i);
  assert.match(decoded.title.uz, /Yopuvchi qo'shtirnoq/i);
  assert.equal(formatErrorLineLabel(1, 'en'), 'line 1');
  assert.equal(formatErrorLineLabel(1, 'uz'), '1-qator');
});

test('decodes TimeoutError when timedOut flag is set', () => {
  const decoded = decodeTraceback('', { timedOut: true });
  assert.ok(decoded);
  assert.equal(decoded.errorType, 'TimeoutError');
  assert.match(decoded.explanation.en, /5 seconds/);
  assert.match(decoded.explanation.uz, /5 soniyadan/);
});

test('decodes EOFError for exhausted Test Inputs', () => {
  const decoded = decodeTraceback('EOFError: input() requested a value');
  assert.ok(decoded);
  assert.equal(decoded.errorType, 'EOFError');
  assert.match(decoded.fixTip.en, /Test Inputs/);
});

test('extractLineNumber prefers student Line N or <student> frame over legacy frames', () => {
  assert.equal(extractLineNumber('Line 2:\n  print(1/0)\nZeroDivisionError: division by zero'), 2);
  const tb = 'File "<student>", line 3, in <module>\nZeroDivisionError: division by zero';
  assert.equal(extractLineNumber(tb), 3);
  const legacy = 'File "<exec>", line 2\nFile "<exec>", line 9, in helper\nZeroDivisionError: division by zero';
  assert.equal(extractLineNumber(legacy), 9);
});

test('returns null when stderr is empty and no errorType', () => {
  assert.equal(decodeTraceback('   '), null);
});

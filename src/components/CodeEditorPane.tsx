import { useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  Square,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { ExecutionResult, ExerciseTest } from '../types/lesson';
import { useApp } from '../context/AppContext';
import { usePyodide } from '../hooks/usePyodide';
import {
  decodeTraceback,
  formatErrorLineLabel,
  getLocalizedErrorMessage,
} from '../utils/errorDecoder';
import { formatTelegramHelpText } from '../utils/lessonHelpers';
import { CheckDraw } from './CheckDraw';

interface CodeEditorPaneProps {
  lessonTitle: string;
  activeLabel: string;
  code: string;
  onChangeCode: (nextCode: string) => void;
  onResetCode: () => void;
  inputs: string;
  onChangeInputs: (nextInputs: string) => void;
  tests?: ExerciseTest[];
  result: ExecutionResult | null;
  onRun: () => void;
  onClearConsole: () => void;
  shakeKey: number;
  projectorMode: boolean;
}

export function CodeEditorPane({
  lessonTitle,
  activeLabel,
  code,
  onChangeCode,
  onResetCode,
  inputs,
  onChangeInputs,
  tests,
  result,
  onRun,
  onClearConsole,
  shakeKey,
  projectorMode,
}: CodeEditorPaneProps) {
  const { lang, t, theme } = useApp();
  const { status, stopExecution } = usePyodide();

  const [inputsOpen, setInputsOpen] = useState<boolean>(() => Boolean(inputs.trim()));
  const [copiedHelp, setCopiedHelp] = useState(false);

  const isRunning = status === 'running';
  const hasTests = Boolean(tests && tests.length > 0);

  const decodedError = useMemo(() => {
    if (!result || result.ok || result.aborted) return null;
    return decodeTraceback(result.stderr, {
      errorType: result.errorType,
      timedOut: result.timedOut,
      errorLine: result.errorLine,
    });
  }, [result]);

  const editorExtensions = useMemo(() => {
    const runShortcut = Prec.highest(
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            onRun();
            return true;
          },
        },
      ])
    );

    const fontTheme = EditorView.theme({
      '&': {
        fontSize: projectorMode ? '23px' : '14.5px',
        backgroundColor: theme === 'dark' ? '#0B0D12' : '#FFFFFF',
      },
      '.cm-content': {
        padding: '12px 0',
      },
      '.cm-gutters': {
        backgroundColor: theme === 'dark' ? '#0E111A' : '#F8FAFC',
        color: theme === 'dark' ? '#64748B' : '#94A3B8',
      },
    });

    return [python(), runShortcut, fontTheme, EditorView.lineWrapping];
  }, [onRun, projectorMode, theme]);

  const handleCopyTelegram = async () => {
    const payload = formatTelegramHelpText({
      lessonTitle,
      exerciseTitle: activeLabel,
      code,
      consoleOutput: result?.stdout ?? '',
      errorText: result?.stderr ?? '',
      lang,
    });

    try {
      await navigator.clipboard.writeText(payload);
      setCopiedHelp(true);
      setTimeout(() => setCopiedHelp(false), 2400);
    } catch {
      // Fallback copy via temporary textarea
      const ta = document.createElement('textarea');
      ta.value = payload;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedHelp(true);
      setTimeout(() => setCopiedHelp(false), 2400);
    }
  };

  const allTestsPassed = Boolean(
    hasTests &&
      result?.ok &&
      result.testResults &&
      result.testResults.length > 0 &&
      result.testResults.every((r) => r.passed)
  );

  const passedCount =
    result?.testResults?.filter((r) => r.passed).length ?? 0;

  return (
    <section
      aria-label="Python code editor and console"
      className="flex flex-col h-full min-h-[520px] lg:min-h-0 rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] overflow-hidden"
    >
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
            main.py
          </span>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate hidden sm:inline">
            · {activeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetCode}
            title={`${t.resetCode} (Shift+R)`}
            aria-label={t.resetCode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.resetCode}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyTelegram}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedHelp ? (
              <Check className="w-3.5 h-3.5 text-[#10B981]" />
            ) : (
              <HelpCircle className="w-3.5 h-3.5" />
            )}
            <span>{copiedHelp ? t.copiedTelegram : t.copyTelegram}</span>
          </button>

          {isRunning ? (
            <button
              type="button"
              onClick={stopExecution}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{t.stopCode}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              data-testid="run-python-btn"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{hasTests ? t.runAndCheck : t.runCode}</span>
              <kbd className="hidden md:inline-block ml-1 px-1 py-0.5 text-[10px] font-mono rounded bg-white/15">
                Ctrl+↵
              </kbd>
            </button>
          )}
        </div>
      </div>

      {/* CodeMirror 6 Editor */}
      <div
        className="flex-1 min-h-[240px] overflow-auto bg-[#FFFFFF] dark:bg-[#0B0D12]"
        data-testid="code-editor-container"
      >
        <CodeMirror
          value={code}
          height="100%"
          minHeight="240px"
          theme={theme === 'dark' ? oneDark : 'light'}
          extensions={editorExtensions}
          onChange={onChangeCode}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            highlightActiveLine: true,
            foldGutter: false,
            autocompletion: true,
            indentOnInput: true,
            tabSize: 4,
          }}
        />
      </div>

      {/* Collapsible Test Inputs Box for input() support */}
      <div className="border-t border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A]">
        <button
          type="button"
          onClick={() => setInputsOpen((o) => !o)}
          aria-expanded={inputsOpen}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-medium text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            {inputsOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
            <span>{t.testInputsLabel}</span>
            {inputs.trim() && (
              <span className="font-mono text-[11px] text-[#6E5BFF] dark:text-[#818CF8]">
                ({inputs.trim().split('\n').length})
              </span>
            )}
          </span>
          <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] hidden sm:inline truncate">
            {t.testInputsHint}
          </span>
        </button>

        {inputsOpen && (
          <div className="px-3.5 pb-3">
            <label htmlFor="python-test-inputs" className="sr-only">
              {t.testInputsLabel}
            </label>
            <textarea
              id="python-test-inputs"
              rows={2}
              value={inputs}
              onChange={(e) => onChangeInputs(e.target.value)}
              placeholder={'25700000\n12850'}
              className="w-full rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#0B0D12] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6E5BFF] resize-y"
            />
          </div>
        )}
      </div>

      {/* Console Output & Auto-Grader Panel */}
      <div
        key={shakeKey}
        className={`border-t border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] max-h-[44%] overflow-y-auto ${
          result && (!result.ok || (result.testResults && result.testResults.some((r) => !r.passed)))
            ? 'animate-gentle-shake'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[#E2E8F0] dark:border-[#1E2433]">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" />
            <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.consoleTitle}
            </span>
            {result && (
              <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                · {result.durationMs} ms
              </span>
            )}
          </div>
          {result && (
            <button
              type="button"
              onClick={onClearConsole}
              aria-label={t.clearConsole}
              className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{t.clearConsole}</span>
            </button>
          )}
        </div>

        <div className="p-3.5 space-y-3" data-testid="console-output">
          {!result ? (
            <p className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
              {t.consoleEmpty}
            </p>
          ) : (
            <>
              {result.stdout && (
                <pre
                  className={`font-mono whitespace-pre-wrap break-words text-[#0F172A] dark:text-[#E2E8F0] bg-[#FFFFFF] dark:bg-[#0B0D12] border border-[#E2E8F0] dark:border-[#252B3B] rounded-lg p-3 ${
                    projectorMode ? 'text-[17px]' : 'text-xs leading-relaxed'
                  }`}
                >
                  {result.stdout}
                </pre>
              )}

              {result.stderr && (
                <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2A1215] border border-[#FECACA] dark:border-[#7F1D1D]/60 rounded-lg p-3">
                  {result.stderr}
                </pre>
              )}

              {/* Bilingual Friendly Traceback Decoder Card */}
              {decodedError && (
                <div
                  role="alert"
                  data-testid="traceback-decoder"
                  className="rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] dark:bg-[#231B0E] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-[#B45309] dark:text-[#FBBF24]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-bold">
                      {getLocalizedErrorMessage(decodedError, lang).title}
                      {decodedError.lineNumber
                        ? ` (${formatErrorLineLabel(decodedError.lineNumber, lang)})`
                        : ''}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A]">
                    {getLocalizedErrorMessage(decodedError, lang).explanation}
                  </p>
                  <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
                    {getLocalizedErrorMessage(decodedError, lang).fixTip}
                  </p>
                </div>
              )}

              {/* Structured Per-Test Auto-Grader Report */}
              {hasTests && result.testResults && result.testResults.length > 0 && (
                <div
                  data-testid="autograder-results"
                  className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {allTestsPassed && <CheckDraw celebrate size={22} />}
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {allTestsPassed ? t.allTestsPassed : t.autoCheckTitle}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#475569] dark:text-[#A8B5C8]">
                      {passedCount}/{result.testResults.length} {t.testsPassedCount}
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {tests!.map((testDef) => {
                      const outcome = result.testResults?.find(
                        (r) => r.id === testDef.id
                      );
                      const passed = Boolean(outcome?.passed);
                      return (
                        <li
                          key={testDef.id}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            passed
                              ? 'border-[#10B981]/40 bg-[#10B981]/8 text-[#065F46] dark:text-[#A7F3D0]'
                              : 'border-[#F59E0B]/40 bg-[#F59E0B]/8 text-[#92400E] dark:text-[#FDE68A]'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {passed ? (
                              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5 min-w-0">
                              <div className="font-semibold">{testDef.label[lang]}</div>
                              {!passed && (
                                <div className="opacity-90">
                                  {testDef.failHint[lang]}
                                </div>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

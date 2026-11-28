import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  HelpCircle,
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  QrCode,
  RotateCcw,
  Square,
  Sun,
  Terminal,
} from 'lucide-react';
import type { ExecutionEvent, GuidedLessonData } from '../types/lesson';
import { useApp } from '../context/AppContext';
import { usePyodide } from '../hooks/usePyodide';
import {
  checkGuidedStepSuccess,
  computeGuidedLessonProgress,
  isSnapshotStale,
  swapFirstTwoCodeLines,
  type RunSnapshot,
} from '../utils/lessonZeroHelpers';
import { SlidingPill } from '../components/SlidingPill';
import { RuntimeStatusIndicator } from '../components/BouncingDots';
import { HighlightedCodeEditor } from '../components/HighlightedCodeEditor';
import { LiveBoardScene } from '../components/LiveBoardScene';
import { LineAnatomyVisual } from '../components/LineAnatomyVisual';
import { InstructorNotesDrawer } from '../components/InstructorNotesDrawer';
import { BilingualBlock, renderInlineCode } from '../components/BilingualBlock';
import { CheckDraw } from '../components/CheckDraw';
import { OdometerCounter } from '../components/OdometerCounter';

interface LessonZeroPageProps {
  lesson: GuidedLessonData;
}

const FRAME_INTERVAL_MS = 650;

export function LessonZeroPage({ lesson }: LessonZeroPageProps) {
  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    instructorMode,
    projectorMode,
    toggleProjectorMode,
    progress,
    markStepCompleted,
    getSavedCode,
    saveCode,
    resetSavedCode,
    setGlossaryOpen,
    setQrOpen,
    setNotesOpen,
    setShortcutsOpen,
  } = useApp();

  const { status, runCode, stopExecution, retryInit } = usePyodide();
  const prefersReducedMotion = useReducedMotion();

  const [stepIdx, setStepIdx] = useState(0);
  const activeStep = lesson.steps[stepIdx] ?? lesson.steps[0];
  const starterSnippet = lesson.snippets[activeStep.snippetRef]?.code ?? '';

  // Separate draft per step (`code:m01-l00:<step.id>`) — independent of language!
  const currentCode = getSavedCode(lesson.id, activeStep.id, starterSnippet);

  // Per-step saved prediction selection & progressive hint count
  const [predictions, setPredictions] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});

  // Run snapshot per step + race-condition protection
  const [snapshotsByStep, setSnapshotsByStep] = useState<Record<string, RunSnapshot>>({});
  const [stepFeedback, setStepFeedback] = useState<
    Record<string, { ok: boolean; en: string; uz: string }>
  >({});

  // Playback state for the live board
  const [visibleCount, setVisibleCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pauseBetweenLines, setPauseBetweenLines] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ line: number; token: number } | null>(
    null
  );
  const [rawConsoleOpen, setRawConsoleOpen] = useState(false);

  const activeStepIdRef = useRef(activeStep.id);
  activeStepIdRef.current = activeStep.id;
  const snapshotsRef = useRef(snapshotsByStep);
  snapshotsRef.current = snapshotsByStep;
  const runTokenRef = useRef(0);
  const playbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSnapshot = snapshotsByStep[activeStep.id] ?? null;
  const activeResult = activeSnapshot?.result ?? null;
  const isStale = isSnapshotStale(activeSnapshot, activeStep.id, currentCode, '');
  const outputEvents = useMemo(
    () => (activeResult?.events ?? []).filter((e) => e.kind === 'output'),
    [activeResult]
  );

  const clearPlaybackTimer = useCallback(() => {
    if (playbackTimerRef.current) {
      clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
  }, []);

  // Restore visible count cleanly when switching steps (no stale run injection)
  useEffect(() => {
    clearPlaybackTimer();
    setIsPlaying(false);
    setIsPaused(false);
    const snap = snapshotsRef.current[activeStep.id];
    if (snap) {
      const evs = snap.result.events.filter((e) => e.kind === 'output');
      setVisibleCount(evs.length);
      setSelectedEventId(evs.length > 0 ? evs[evs.length - 1].id : null);
    } else {
      setVisibleCount(0);
      setSelectedEventId(null);
    }
  }, [activeStep.id, clearPlaybackTimer]);

  // Frame-by-frame playback scheduler
  useEffect(() => {
    clearPlaybackTimer();
    if (!isPlaying || isPaused) return;
    if (visibleCount >= outputEvents.length) {
      setIsPlaying(false);
      return;
    }

    playbackTimerRef.current = setTimeout(() => {
      const nextCount = visibleCount + 1;
      setVisibleCount(nextCount);
      const latestEv = outputEvents[nextCount - 1];
      if (latestEv) {
        setSelectedEventId(latestEv.id);
      }
      if (nextCount >= outputEvents.length) {
        setIsPlaying(false);
      } else if (pauseBetweenLines && instructorMode) {
        setIsPaused(true);
      }
    }, FRAME_INTERVAL_MS);

    return clearPlaybackTimer;
  }, [
    isPlaying,
    isPaused,
    visibleCount,
    outputEvents,
    pauseBetweenLines,
    instructorMode,
    clearPlaybackTimer,
  ]);

  const startPlaybackForEvents = useCallback(
    (events: ExecutionEvent[]) => {
      clearPlaybackTimer();
      const out = events.filter((e) => e.kind === 'output');
      if (out.length === 0) {
        setVisibleCount(0);
        setSelectedEventId(null);
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }

      if (prefersReducedMotion || out.length === 1) {
        setVisibleCount(out.length);
        setSelectedEventId(out[out.length - 1].id);
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }

      // Show frame 1 immediately so change is visible within <300ms
      setVisibleCount(1);
      setSelectedEventId(out[0].id);
      if (pauseBetweenLines && instructorMode) {
        setIsPlaying(true);
        setIsPaused(true);
      } else {
        setIsPlaying(true);
        setIsPaused(false);
      }
    },
    [clearPlaybackTimer, prefersReducedMotion, pauseBetweenLines, instructorMode]
  );

  const handleRun = useCallback(async () => {
    const stepAtLaunch = activeStep;
    const stepIdAtLaunch = stepAtLaunch.id;
    const codeAtLaunch = currentCode;
    const myRunToken = ++runTokenRef.current;

    const result = await runCode({
      code: codeAtLaunch,
      inputs: '',
    });

    // Race-condition guard: discard stale result if user switched steps or triggered another run
    if (
      runTokenRef.current !== myRunToken ||
      activeStepIdRef.current !== stepIdAtLaunch
    ) {
      return;
    }

    const snapshot: RunSnapshot = {
      runId: myRunToken,
      stepId: stepIdAtLaunch,
      code: codeAtLaunch,
      inputs: '',
      result,
    };

    setSnapshotsByStep((prev) => ({ ...prev, [stepIdAtLaunch]: snapshot }));
    startPlaybackForEvents(result.events);

    const check = checkGuidedStepSuccess(stepAtLaunch, result);
    if (check.completed) {
      markStepCompleted(lesson.id, stepIdAtLaunch);
    }
    if (check.feedback) {
      setStepFeedback((prev) => ({
        ...prev,
        [stepIdAtLaunch]: {
          ok: check.completed,
          en: check.feedback!.en,
          uz: check.feedback!.uz,
        },
      }));
    } else {
      setStepFeedback((prev) => {
        const next = { ...prev };
        delete next[stepIdAtLaunch];
        return next;
      });
    }
  }, [activeStep, currentCode, runCode, startPlaybackForEvents, markStepCompleted, lesson.id]);

  const handleReplay = useCallback(() => {
    if (!activeResult) return;
    startPlaybackForEvents(activeResult.events);
  }, [activeResult, startPlaybackForEvents]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  const handleStepNextFrame = useCallback(() => {
    if (visibleCount >= outputEvents.length) return;
    const nextCount = visibleCount + 1;
    setVisibleCount(nextCount);
    const nextEv = outputEvents[nextCount - 1];
    if (nextEv) {
      setSelectedEventId(nextEv.id);
    }
    if (nextCount >= outputEvents.length) {
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, [visibleCount, outputEvents]);

  const handleSelectBoardEvent = useCallback((ev: ExecutionEvent) => {
    setSelectedEventId(ev.id);
    if (ev.sourceLine !== null && !ev.ambiguous) {
      setFocusRequest({ line: ev.sourceLine, token: Date.now() });
    }
  }, []);

  const handleSwapLines = useCallback(() => {
    const swapped = swapFirstTwoCodeLines(currentCode);
    saveCode(lesson.id, activeStep.id, swapped);
  }, [currentCode, saveCode, lesson.id, activeStep.id]);

  const handleResetStep = useCallback(() => {
    resetSavedCode(lesson.id, activeStep.id);
    setSnapshotsByStep((prev) => {
      const next = { ...prev };
      delete next[activeStep.id];
      return next;
    });
    setStepFeedback((prev) => {
      const next = { ...prev };
      delete next[activeStep.id];
      return next;
    });
    setVisibleCount(0);
    setSelectedEventId(null);
  }, [resetSavedCode, lesson.id, activeStep.id]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (e.defaultPrevented) return;
        e.preventDefault();
        handleRun();
        return;
      }

      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('.cm-editor') !== null);

      if (isEditing) return;

      if (e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const key = e.key.toUpperCase();
        if (key === 'L') {
          e.preventDefault();
          toggleTheme();
        } else if (key === 'G') {
          e.preventDefault();
          setGlossaryOpen(true);
        } else if (key === 'R') {
          e.preventDefault();
          handleResetStep();
        } else if (key === 'P') {
          e.preventDefault();
          toggleProjectorMode();
        } else if (key === 'Q') {
          e.preventDefault();
          setQrOpen(true);
        } else if (key === 'N' && instructorMode) {
          e.preventDefault();
          setNotesOpen(true);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleRun,
    handleResetStep,
    toggleTheme,
    toggleProjectorMode,
    setGlossaryOpen,
    setQrOpen,
    setNotesOpen,
    instructorMode,
  ]);

  // Compute current CodeMirror highlighted line (never highlight stale lines)
  const { highlightedLine, highlightKind } = useMemo(() => {
    if (isStale || !activeResult) {
      return { highlightedLine: null as number | null, highlightKind: 'active' as const };
    }
    if (!activeResult.ok && activeResult.errorLine) {
      return { highlightedLine: activeResult.errorLine, highlightKind: 'error' as const };
    }
    const activeEvent = outputEvents.find((e) => e.id === selectedEventId);
    if (activeEvent && activeEvent.sourceLine !== null && !activeEvent.ambiguous) {
      return { highlightedLine: activeEvent.sourceLine, highlightKind: 'active' as const };
    }
    return { highlightedLine: null as number | null, highlightKind: 'active' as const };
  }, [isStale, activeResult, outputEvents, selectedEventId]);

  const lessonRecord = progress[lesson.id];
  const completedSteps = lessonRecord?.completedSteps ?? [];
  const stepIsDone = completedSteps.includes(activeStep.id);
  const lessonProgress = computeGuidedLessonProgress(lesson, lessonRecord);
  const activeConcept = activeStep.conceptRef
    ? lesson.concepts.find((c) => c.conceptId === activeStep.conceptRef)
    : undefined;
  const activeFeedback = stepFeedback[activeStep.id];
  const activeHintCount = revealedHints[activeStep.id] ?? 0;
  const totalHints = activeStep.hints?.length ?? 0;
  const isRunning = status === 'running';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0D12] dark:text-[#F8FAFC]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#FFFFFF]/95 dark:bg-[#131620]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              aria-label={t.navHub}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.navHub}</span>
            </Link>

            <div className="h-4 w-px bg-[#CBD5E1] dark:bg-[#252B3B] hidden sm:block" />

            <h1 className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
              {t.navLesson}: {lesson.title[lang]}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            <SlidingPill
              layoutId="l0-lang-pill"
              ariaLabel={lang === 'uz' ? 'Tilni tanlash' : 'Language switcher'}
              size="sm"
              value={lang}
              onChange={setLang}
              options={[
                { value: 'en', label: 'EN' },
                { value: 'uz', label: 'UZ' },
              ]}
            />

            <button
              type="button"
              onClick={toggleTheme}
              title={`${theme === 'dark' ? t.lightTheme : t.darkTheme} (Shift+L)`}
              aria-label={theme === 'dark' ? t.lightTheme : t.darkTheme}
              className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              title={`${t.navGlossary} (Shift+G)`}
              aria-label={t.navGlossary}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.navGlossary}</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title={t.shortcutsTitle}
              aria-label={t.shortcutsTitle}
              className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {instructorMode && (
              <div
                data-testid="instructor-toolbar"
                className="flex items-center gap-1.5 pl-2 border-l border-[#CBD5E1] dark:border-[#252B3B]"
              >
                <button
                  type="button"
                  onClick={toggleProjectorMode}
                  title={`${t.projectorMode} (Shift+P)`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    projectorMode
                      ? 'bg-[#6E5BFF] text-white'
                      : 'border border-[#6E5BFF]/50 text-[#6E5BFF] dark:text-[#818CF8]'
                  }`}
                >
                  {projectorMode ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden lg:inline">
                    {projectorMode ? t.exitProjector : t.projectorMode}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  aria-label={t.showQr}
                  title={`${t.showQr} (Shift+Q)`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5E1] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{t.showQr}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setNotesOpen(true)}
                  aria-label={t.instructorNotes}
                  title={`${t.instructorNotes} (Shift+N)`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#F59E0B]/15 border border-[#F59E0B]/50 text-[#B45309] dark:text-[#FBBF24] cursor-pointer whitespace-nowrap"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{t.instructorNotes}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-5">
        {/* Step Progress Strip */}
        <nav
          aria-label={lang === 'uz' ? 'Dars bosqichlari' : 'Lesson steps'}
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0] dark:border-[#252B3B]"
        >
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
            {lesson.steps.map((step, idx) => {
              const active = idx === stepIdx;
              const done = completedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  aria-current={active ? 'step' : undefined}
                  data-testid={`step-btn-${idx + 1}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#6E5BFF] bg-[#6E5BFF] text-white'
                      : done
                        ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#065F46] dark:text-[#A7F3D0]'
                        : 'border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#475569] dark:text-[#A8B5C8] hover:border-[#6E5BFF]/60'
                  }`}
                >
                  <span className="font-mono tabular-nums">{step.order}.</span>
                  <span>{step.title[lang]}</span>
                  {done && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#475569] dark:text-[#A8B5C8] shrink-0">
            <OdometerCounter
              value={lessonProgress.percent}
              className="font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            />
            <span>
              ({lessonProgress.completed}/{lessonProgress.total})
            </span>
          </div>
        </nav>

        {/* Responsive 2-Zone Stage: Mobile = Question -> Code -> Run -> Result; Desktop = Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT ZONE: Question + Editor + Primary Run Action */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            {/* Step Question & Action Card */}
            <section className="rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                <span>
                  {t.lessonZero.stepOf} {activeStep.order}/{lesson.steps.length} ·{' '}
                  {activeStep.title[lang]}
                </span>
                {stepIsDone && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#059669] dark:text-[#10B981]">
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.lessonZero.stepCompleteBadge}</span>
                  </span>
                )}
              </div>

              <h2
                className={`font-display font-bold text-[#0F172A] dark:text-[#F8FAFC] ${
                  projectorMode ? 'text-2xl leading-snug' : 'text-lg sm:text-xl leading-snug'
                }`}
              >
                {renderInlineCode(activeStep.question[lang])}
              </h2>

              <BilingualBlock
                text={activeStep.actionPrompt}
                className={`text-[#475569] dark:text-[#A8B5C8] ${
                  projectorMode ? 'text-lg' : 'text-sm sm:text-[15px]'
                }`}
              />

              {/* Optional Prediction Check (Step 3) */}
              {activeStep.prediction && (
                <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#252B3B] space-y-2.5">
                  <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeStep.prediction.prompt[lang]}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeStep.prediction.choices.map((choice, cIdx) => {
                      const chosen = predictions[activeStep.id] === cIdx;
                      const isCorrect = cIdx === activeStep.prediction!.correctIndex;
                      let style =
                        'border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] hover:border-[#6E5BFF]';
                      if (chosen && isCorrect) {
                        style = 'border-[#10B981] bg-[#10B981]/12';
                      } else if (chosen && !isCorrect) {
                        style = 'border-[#F59E0B] bg-[#F59E0B]/12';
                      }
                      return (
                        <button
                          key={choice.en}
                          type="button"
                          onClick={() =>
                            setPredictions((p) => ({ ...p, [activeStep.id]: cIdx }))
                          }
                          className={`text-left px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] transition-colors cursor-pointer ${style}`}
                        >
                          {choice[lang]}
                        </button>
                      );
                    })}
                  </div>
                  {predictions[activeStep.id] !== undefined && (
                    <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
                      {predictions[activeStep.id] === activeStep.prediction.correctIndex
                        ? activeStep.prediction.feedbackCorrect[lang]
                        : activeStep.prediction.feedbackWrong[lang]}
                    </p>
                  )}
                </div>
              )}

              {/* Step 4 Line Anatomy Concept Visual */}
              {activeConcept && (
                <div className="pt-2">
                  <LineAnatomyVisual
                    concept={activeConcept}
                    projectorMode={projectorMode}
                  />
                </div>
              )}
            </section>

            {/* Code Editor + Primary Run Controls */}
            <section className="rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  main.py
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {activeStep.allowSwapLines && (
                    <button
                      type="button"
                      onClick={handleSwapLines}
                      data-testid="swap-lines-btn"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#6E5BFF]/50 bg-[#6E5BFF]/10 text-[#4338CA] dark:text-[#A5B4FC] hover:bg-[#6E5BFF]/20 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" />
                      <span>{t.lessonZero.swapLines}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetStep}
                    aria-label={t.resetCode}
                    title={`${t.resetCode} (Shift+R)`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.resetCode}</span>
                  </button>
                </div>
              </div>

              <HighlightedCodeEditor
                code={currentCode}
                onChange={(next) => saveCode(lesson.id, activeStep.id, next)}
                onRun={handleRun}
                theme={theme}
                projectorMode={projectorMode}
                highlightedLine={highlightedLine}
                highlightKind={highlightKind}
                focusRequest={focusRequest}
              />

              {/* Primary Run Bar + Python Runtime Status right next to Run */}
              <div className="px-3.5 py-3 border-t border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {isRunning ? (
                    <button
                      type="button"
                      onClick={stopExecution}
                      data-testid="stop-python-btn"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      <span>{t.stopCode}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRun}
                      data-testid="run-python-btn"
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t.runCode}</span>
                      <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/15">
                        Ctrl+↵
                      </kbd>
                    </button>
                  )}

                  <RuntimeStatusIndicator status={status} onRetry={retryInit} />
                </div>

                {/* Progressive Hints button */}
                {totalHints > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHints((prev) => ({
                        ...prev,
                        [activeStep.id]:
                          activeHintCount >= totalHints ? 0 : activeHintCount + 1,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>
                      {activeHintCount === 0
                        ? t.showHint
                        : activeHintCount < totalHints
                          ? `${t.nextHint} (${activeHintCount}/${totalHints})`
                          : t.hideHint}
                    </span>
                  </button>
                )}
              </div>

              {/* Instructor Projector Step-Pause Option */}
              {instructorMode && (
                <div className="px-3.5 py-2 border-t border-[#E2E8F0] dark:border-[#252B3B] bg-[#6E5BFF]/6 flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-[#334155] dark:text-[#CBD5E1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pauseBetweenLines}
                      onChange={(e) => setPauseBetweenLines(e.target.checked)}
                      className="rounded border-[#6E5BFF] accent-[#6E5BFF]"
                    />
                    <span>{t.lessonZero.pauseBetweenLinesHint}</span>
                  </label>
                </div>
              )}

              {/* Progressive Hints Drawer */}
              {activeHintCount > 0 && activeStep.hints && (
                <div className="px-4 py-3 border-t border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] space-y-2">
                  {activeStep.hints.slice(0, activeHintCount).map((hint, hIdx) => (
                    <p
                      key={hIdx}
                      className="text-xs sm:text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                    >
                      {renderInlineCode(hint[lang])}
                    </p>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT ZONE: Live Board Scene + Step Feedback + Raw Console */}
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <LiveBoardScene
              scene={activeStep.scene}
              result={activeResult}
              visibleCount={visibleCount}
              selectedEventId={selectedEventId}
              isStale={isStale}
              isPlaying={isPlaying}
              isPaused={isPaused}
              onSelectEvent={handleSelectBoardEvent}
              onReplay={handleReplay}
              onTogglePause={handleTogglePause}
              onStepNext={handleStepNextFrame}
              projectorMode={projectorMode}
              instructorMode={instructorMode}
              goalLines={
                activeStep.goalLines
                  ? {
                      first: activeStep.goalLines.first[lang],
                      second: activeStep.goalLines.second[lang],
                    }
                  : undefined
              }
            />

            {/* Step Outcome Feedback & Short Takeaway */}
            {activeFeedback && (
              <div
                role="status"
                aria-live="polite"
                data-testid="step-outcome-feedback"
                className={`rounded-2xl border p-4 space-y-2 ${
                  activeFeedback.ok
                    ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#065F46] dark:text-[#A7F3D0]'
                    : 'border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#92400E] dark:text-[#FDE68A]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {activeFeedback.ok && <CheckDraw celebrate size={22} />}
                  <p className={`font-medium ${projectorMode ? 'text-base' : 'text-sm'}`}>
                    {activeFeedback[lang]}
                  </p>
                </div>
                {activeFeedback.ok && (
                  <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                    {renderInlineCode(activeStep.takeaway[lang])}
                  </p>
                )}
              </div>
            )}

            {/* Collapsible Raw Python Console (single source of truth) */}
            <div className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] overflow-hidden">
              <button
                type="button"
                onClick={() => setRawConsoleOpen((o) => !o)}
                aria-expanded={rawConsoleOpen}
                className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  {rawConsoleOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{t.lessonZero.consoleToggle}</span>
                </span>
                {activeResult && (
                  <span className="font-mono tabular-nums">
                    {activeResult.durationMs} ms
                  </span>
                )}
              </button>

              {rawConsoleOpen && (
                <div
                  data-testid="lesson-zero-raw-console"
                  className="px-4 pb-3.5 pt-1 border-t border-[#E2E8F0] dark:border-[#252B3B]"
                >
                  {activeResult?.stdout ? (
                    <pre className="font-mono text-xs whitespace-pre-wrap break-words text-[#0F172A] dark:text-[#E2E8F0] bg-[#F8FAFC] dark:bg-[#0B0D12] border border-[#E2E8F0] dark:border-[#252B3B] rounded-lg p-3">
                      {activeResult.stdout}
                    </pre>
                  ) : (
                    <p className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {t.consoleEmpty}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Step Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.lessonZero.prevStep}</span>
              </button>

              {stepIdx < lesson.steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStepIdx((i) => Math.min(lesson.steps.length - 1, i + 1))
                  }
                  data-testid="next-step-btn"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.lessonZero.nextStep}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to="/lesson/m01-l01"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#10B981] to-[#059669] hover:opacity-95 whitespace-nowrap"
                >
                  <span>{t.lessonZero.continueToExtended}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Instructor Notes Drawer */}
      <InstructorNotesDrawer
        notes={lesson.instructorNotes}
        onLoadIntentionalError={(demoCode) => {
          saveCode(lesson.id, activeStep.id, demoCode);
        }}
      />
    </div>
  );
}

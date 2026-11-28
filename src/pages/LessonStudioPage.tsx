import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  QrCode,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getAllLessons, getLessonById } from '../data/loadLessons';
import {
  isGuidedLesson,
  type ExecutionResult,
  type LessonData,
  type StudioTab,
} from '../types/lesson';
import { useApp } from '../context/AppContext';
import { usePyodide } from '../hooks/usePyodide';
import { buildPythonTutorUrl } from '../utils/lessonHelpers';
import { SlidingPill } from '../components/SlidingPill';
import { RuntimeStatusIndicator } from '../components/BouncingDots';
import { BeadProgressRail } from '../components/BeadProgressRail';
import { CodeEditorPane } from '../components/CodeEditorPane';
import { ParsonsWidget } from '../components/ParsonsWidget';
import { PeerTimer } from '../components/PeerTimer';
import { InstructorNotesDrawer } from '../components/InstructorNotesDrawer';
import { BilingualBlock, renderInlineCode } from '../components/BilingualBlock';
import { CheckDraw } from '../components/CheckDraw';

interface LessonStudioPageProps {
  lesson?: LessonData;
}

export function LessonStudioPage({ lesson: lessonProp }: LessonStudioPageProps) {
  const { lessonId } = useParams<{ lessonId: string }>();
  const [searchParams] = useSearchParams();

  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    instructorMode,
    setInstructorMode,
    projectorMode,
    toggleProjectorMode,
    progress,
    markPrimmSolved,
    markParsonsSolved,
    markExerciseSolved,
    getSavedCode,
    saveCode,
    resetSavedCode,
    setGlossaryOpen,
    setQrOpen,
    setNotesOpen,
    setShortcutsOpen,
  } = useApp();

  const { status, runCode, retryInit } = usePyodide();

  const resolved = lessonProp ?? getLessonById(lessonId ?? '');
  const fallbackStudio = getAllLessons().find((l): l is LessonData => !isGuidedLesson(l))!;
  const lesson: LessonData =
    resolved && !isGuidedLesson(resolved) ? resolved : fallbackStudio;

  // Activate instructor mode when `?teacher=1` is present in URL
  useEffect(() => {
    if (searchParams.get('teacher') === '1') {
      setInstructorMode(true);
    }
  }, [searchParams, setInstructorMode]);

  const [activeTab, setActiveTab] = useState<StudioTab>('predict');
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [pollAnswerLocked, setPollAnswerLocked] = useState(false);

  // Active editor slot ID (`ex-1-fx`, `ex-2-compound`, `demo-...`, `bonus`, `sandbox`)
  const activeExercise = lesson.exercises[activeExerciseIdx] ?? lesson.exercises[0];
  const [editorTargetId, setEditorTargetId] = useState<string>(activeExercise.id);
  const [editorLabel, setEditorLabel] = useState<string>(activeExercise.title[lang]);
  const [starterFallback, setStarterFallback] = useState<string>(activeExercise.starterCode);
  const [inputsText, setInputsText] = useState<string>(activeExercise.sampleInputs ?? '');

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const runTokenRef = useRef(0);
  const targetIdRef = useRef(editorTargetId);
  targetIdRef.current = editorTargetId;

  // Update label cleanly on language change WITHOUT touching code state!
  useEffect(() => {
    const matchedEx = lesson.exercises.find((e) => e.id === editorTargetId);
    if (matchedEx) {
      setEditorLabel(matchedEx.title[lang]);
      return;
    }
    const matchedDemo = lesson.liveExamples.find((e) => e.id === editorTargetId);
    if (matchedDemo) {
      setEditorLabel(matchedDemo.title[lang]);
      return;
    }
    if (editorTargetId === 'bonus') {
      setEditorLabel(lesson.bonusChallenge.title[lang]);
    }
  }, [lang, lesson, editorTargetId]);

  const currentCode = getSavedCode(lesson.id, editorTargetId, starterFallback);

  const selectExercise = useCallback(
    (idx: number) => {
      const ex = lesson.exercises[idx];
      if (!ex) return;
      setActiveExerciseIdx(idx);
      setEditorTargetId(ex.id);
      setEditorLabel(ex.title[lang]);
      setStarterFallback(ex.starterCode);
      setInputsText(ex.sampleInputs ?? '');
      setShowHint(false);
      setShowSolution(false);
      setExecResult(null);
    },
    [lesson.exercises, lang]
  );

  const loadCustomSnippetIntoEditor = useCallback(
    (id: string, label: string, snippetCode: string, sampleInputs = '') => {
      setEditorTargetId(id);
      setEditorLabel(label);
      setStarterFallback(snippetCode);
      saveCode(lesson.id, id, snippetCode);
      setInputsText(sampleInputs);
      setExecResult(null);
    },
    [lesson.id, saveCode]
  );

  const activeTests = useMemo(() => {
    const matched = lesson.exercises.find((e) => e.id === editorTargetId);
    return matched?.tests;
  }, [lesson.exercises, editorTargetId]);

  const handleRun = useCallback(async () => {
    const token = ++runTokenRef.current;
    const launchedTarget = editorTargetId;

    const res = await runCode({
      code: currentCode,
      inputs: inputsText,
      tests: activeTests,
    });

    if (runTokenRef.current !== token || targetIdRef.current !== launchedTarget) {
      return;
    }

    setExecResult(res);

    const hasTestFailures = Boolean(
      res.testResults && res.testResults.some((r) => !r.passed)
    );
    if (!res.ok || hasTestFailures) {
      setShakeKey((k) => k + 1);
    } else if (
      activeTests &&
      activeTests.length > 0 &&
      res.testResults &&
      res.testResults.every((r) => r.passed)
    ) {
      markExerciseSolved(lesson.id, launchedTarget);
    }
  }, [
    runCode,
    currentCode,
    inputsText,
    activeTests,
    markExerciseSolved,
    lesson.id,
    editorTargetId,
  ]);

  const handleReset = useCallback(() => {
    resetSavedCode(lesson.id, editorTargetId);
    setExecResult(null);
  }, [resetSavedCode, lesson.id, editorTargetId]);

  // Global Studio Keyboard Shortcuts (safely ignored inside inputs/CodeMirror except Ctrl+Enter)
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
          handleReset();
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
    handleReset,
    toggleTheme,
    toggleProjectorMode,
    setGlossaryOpen,
    setQrOpen,
    setNotesOpen,
    instructorMode,
  ]);

  const lessonRecord = progress[lesson.id];

  const handleTabChange = (tab: StudioTab) => {
    setActiveTab(tab);
    if (tab === 'practice') {
      selectExercise(activeExerciseIdx);
    } else if (tab === 'bonus') {
      setEditorTargetId('bonus');
      setEditorLabel(lesson.bonusChallenge.title[lang]);
      setStarterFallback(lesson.bonusChallenge.starterCode);
      setInputsText(lesson.bonusChallenge.sampleInputs ?? '');
      setExecResult(null);
    }
  };

  const handlePrimmChoice = (choiceIdx: number) => {
    setSelectedChoice(choiceIdx);
    if (choiceIdx === lesson.primm.correctIndex) {
      markPrimmSolved(lesson.id);
    }
  };

  const handleSelectStepFromRail = (tab: StudioTab, exIdx?: number) => {
    setActiveTab(tab);
    if (tab === 'practice' && typeof exIdx === 'number') {
      selectExercise(exIdx);
    }
  };

  const proseSizeClass = projectorMode ? 'text-[19px] leading-relaxed' : 'text-[15.5px] leading-relaxed';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0D12] dark:text-[#F8FAFC]">
      {/* Studio Workspace Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#FFFFFF]/95 dark:bg-[#131620]/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Lesson Title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label={t.navHub}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.navHub}</span>
            </Link>

            <div className="h-4 w-px bg-[#CBD5E1] dark:bg-[#252B3B] hidden sm:block" />

            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                {t.lessonUnit} {lesson.order}: {lesson.title[lang]}
              </h1>
            </div>
          </div>

          {/* Right: Runtime Status, Language Pill, Theme, Glossary, Instructor Tools */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden xl:block">
              <RuntimeStatusIndicator status={status} onRetry={retryInit} />
            </div>

            <SlidingPill
              layoutId="studio-lang-pill"
              ariaLabel="Language switcher"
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
              className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              title={`${t.navGlossary} (Shift+G)`}
              aria-label={t.navGlossary}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.navGlossary}</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title={t.shortcutsTitle}
              aria-label={t.shortcutsTitle}
              className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {/* Instructor Live Teaching Controls (only shown when ?teacher=1 or Shift+Alt+T) */}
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
                      : 'border border-[#6E5BFF]/50 text-[#6E5BFF] dark:text-[#818CF8] hover:bg-[#6E5BFF]/10'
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
                  title={`${t.showQr} (Shift+Q)`}
                  aria-label={t.showQr}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5E1] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#6E5BFF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{t.showQr}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setNotesOpen(true)}
                  title={`${t.instructorNotes} (Shift+N)`}
                  aria-label={t.instructorNotes}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#F59E0B]/15 border border-[#F59E0B]/50 text-[#B45309] dark:text-[#FBBF24] hover:bg-[#F59E0B]/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">{t.instructorNotes}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Split-Pane Studio Body */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100vh-57px)] lg:overflow-hidden">
        {/* Column 1: Bead Line Progress Sidebar (hidden on mobile & in Projector Mode) */}
        {!projectorMode && (
          <div className="hidden xl:flex xl:flex-col xl:col-span-2 min-h-0 overflow-y-auto rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-4">
            <BeadProgressRail
              lesson={lesson}
              record={lessonRecord}
              activeTab={activeTab}
              activeExerciseIndex={activeExerciseIdx}
              onSelectStep={handleSelectStepFromRail}
            />
          </div>
        )}

        {/* Column 2: Pedagogy & Tasks Pane */}
        <section
          aria-label="Lesson instructions and interactive tasks"
          className={`${
            projectorMode ? 'lg:col-span-5' : 'lg:col-span-6 xl:col-span-5'
          } flex flex-col min-h-0 rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] overflow-hidden`}
        >
          {/* PRIMM Step Tabs */}
          <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] overflow-x-auto">
            <SlidingPill<StudioTab>
              layoutId="studio-step-tabs"
              ariaLabel="Lesson workflow steps"
              size="sm"
              value={activeTab}
              onChange={handleTabChange}
              options={[
                {
                  value: 'predict',
                  label: t.tabs.predict,
                  done: Boolean(lessonRecord?.primmSolved),
                },
                { value: 'examples', label: t.tabs.examples },
                {
                  value: 'parsons',
                  label: t.tabs.parsons,
                  done: Boolean(lessonRecord?.parsonsSolved),
                },
                {
                  value: 'practice',
                  label: t.tabs.practice,
                  done:
                    lesson.exercises.length > 0 &&
                    lesson.exercises.every((ex) =>
                      lessonRecord?.solvedExercises.includes(ex.id)
                    ),
                },
                { value: 'bonus', label: t.tabs.bonus },
              ]}
            />
          </div>

          {/* Scrollable Tab Content */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* TAB 1: PREDICT (PRIMM + Math Bridge) */}
            {activeTab === 'predict' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <BilingualBlock
                    text={lesson.subtitle}
                    className={`${proseSizeClass} text-[#475569] dark:text-[#A8B5C8]`}
                  />
                </div>

                {/* Math / Economics Bridge */}
                <div className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
                    {t.mathBridgeHeading}
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                    {lesson.mathBridge.formula}
                  </div>
                  <div className="font-mono text-xs text-[#059669] dark:text-[#2DD4BF] break-words">
                    {lesson.mathBridge.formulaCaption[lang]}
                  </div>
                  <BilingualBlock
                    text={lesson.mathBridge.explanation}
                    className={`${proseSizeClass} text-[#334155] dark:text-[#CBD5E1]`}
                  />
                </div>

                {/* Instructor Peer Instruction Timer */}
                {instructorMode && (
                  <PeerTimer
                    answerLocked={pollAnswerLocked}
                    onToggleLock={() => setPollAnswerLocked((l) => !l)}
                  />
                )}

                {/* PRIMM Predict Challenge */}
                <div className="space-y-3.5">
                  <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {t.predictTitle}
                  </h2>
                  <p className={`${proseSizeClass} text-[#334155] dark:text-[#CBD5E1]`}>
                    {lesson.primm.question[lang]}
                  </p>

                  <pre
                    className={`rounded-xl bg-[#0B0D12] text-[#E2E8F0] border border-[#252B3B] p-4 font-mono overflow-x-auto ${
                      projectorMode ? 'text-[20px] leading-relaxed' : 'text-sm leading-relaxed'
                    }`}
                  >
                    <code>{lesson.primm.predictCode}</code>
                  </pre>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {lesson.primm.choices.map((choice, idx) => {
                      const isSelected = selectedChoice === idx;
                      const isCorrect = idx === lesson.primm.correctIndex;
                      const revealResult = !pollAnswerLocked && isSelected;

                      let btnClasses =
                        'border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] hover:border-[#6E5BFF]';
                      if (revealResult && isCorrect) {
                        btnClasses =
                          'border-[#10B981] bg-[#10B981]/12 text-[#065F46] dark:text-[#A7F3D0]';
                      } else if (revealResult && !isCorrect) {
                        btnClasses =
                          'border-[#F59E0B] bg-[#F59E0B]/12 text-[#92400E] dark:text-[#FDE68A]';
                      } else if (isSelected && pollAnswerLocked) {
                        btnClasses = 'border-[#6E5BFF] bg-[#6E5BFF]/12';
                      }

                      return (
                        <button
                          key={choice.label.en}
                          type="button"
                          onClick={() => handlePrimmChoice(idx)}
                          className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${btnClasses}`}
                        >
                          <div className="font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {String.fromCharCode(65 + idx)}. {choice.label[lang]}
                          </div>
                          {choice.detail && (
                            <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                              {choice.detail[lang]}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {pollAnswerLocked && (
                    <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-sm text-[#92400E] dark:text-[#FDE68A]">
                      {t.predictLockedHint}
                    </div>
                  )}

                  {!pollAnswerLocked && selectedChoice !== null && (
                    <div
                      role="status"
                      aria-live="polite"
                      data-testid="primm-feedback"
                      className={`rounded-xl border p-4 space-y-2 ${
                        selectedChoice === lesson.primm.correctIndex
                          ? 'border-[#10B981]/50 bg-[#10B981]/10'
                          : 'border-[#F59E0B]/50 bg-[#F59E0B]/10'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                        {selectedChoice === lesson.primm.correctIndex && (
                          <CheckDraw celebrate size={22} />
                        )}
                        <span>
                          {selectedChoice === lesson.primm.correctIndex
                            ? t.predictCorrect
                            : t.predictTryAgain}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                        {lesson.primm.explanation[lang]}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          loadCustomSnippetIntoEditor(
                            'primm-predict',
                            t.tabs.predict,
                            lesson.primm.predictCode
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5BFF] dark:text-[#818CF8] hover:underline cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{t.loadInEditor}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: LIVE WORKED EXAMPLES */}
            {activeTab === 'examples' && (
              <div className="space-y-5">
                {lesson.liveExamples.map((example) => (
                  <article
                    key={example.id}
                    className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 sm:p-5 space-y-3"
                  >
                    <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {example.title[lang]}
                    </h2>
                    <BilingualBlock
                      text={example.summary}
                      className={`${proseSizeClass} text-[#475569] dark:text-[#A8B5C8]`}
                    />
                    <pre
                      className={`rounded-lg bg-[#0B0D12] text-[#E2E8F0] border border-[#252B3B] p-3.5 font-mono overflow-x-auto ${
                        projectorMode ? 'text-[18px]' : 'text-xs leading-relaxed'
                      }`}
                    >
                      <code>{example.code}</code>
                    </pre>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          loadCustomSnippetIntoEditor(
                            example.id,
                            example.title[lang],
                            example.code,
                            example.sampleInputs ?? ''
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{t.loadInEditor}</span>
                      </button>

                      <a
                        href={buildPythonTutorUrl(example.code)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] transition-colors whitespace-nowrap"
                      >
                        <span>{t.openPythonTutor}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* TAB 3: HYBRID PARSONS PROBLEM */}
            {activeTab === 'parsons' && (
              <ParsonsWidget
                lessonId={lesson.id}
                problem={lesson.parsons}
                alreadySolved={Boolean(lessonRecord?.parsonsSolved)}
                onSolved={() => markParsonsSolved(lesson.id)}
                projectorMode={projectorMode}
              />
            )}

            {/* TAB 4: PRACTICE EXERCISES WITH AUTO-GRADER */}
            {activeTab === 'practice' && (
              <div className="space-y-5">
                {/* Exercise selector buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {lesson.exercises.map((ex, idx) => {
                    const solved = Boolean(
                      lessonRecord?.solvedExercises.includes(ex.id)
                    );
                    const active = idx === activeExerciseIdx;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => selectExercise(idx)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#6E5BFF] bg-[#6E5BFF]/12 text-[#6E5BFF] dark:text-[#818CF8]'
                            : 'border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:border-[#6E5BFF]/60'
                        }`}
                      >
                        <span>
                          {t.exerciseLabel} {idx + 1}
                        </span>
                        {solved && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active Exercise Details */}
                <div className="space-y-3">
                  <div className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                    {t.difficultyLabels[activeExercise.difficulty]} ·{' '}
                    {activeExercise.tests.length} {t.autoCheckTitle.toLowerCase()}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeExercise.title[lang]}
                  </h2>
                  <BilingualBlock
                    text={activeExercise.prompt}
                    className={`${proseSizeClass} text-[#334155] dark:text-[#CBD5E1]`}
                  />
                </div>

                {/* Hint & Solution disclosures */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    aria-expanded={showHint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? t.hideHint : t.showHint}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    aria-expanded={showSolution}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] cursor-pointer whitespace-nowrap"
                  >
                    {showSolution ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showSolution ? t.hideSolution : t.showSolution}</span>
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    {renderInlineCode(activeExercise.hint[lang])}
                  </div>
                )}

                {showSolution && (
                  <div className="rounded-xl border border-[#6E5BFF]/40 bg-[#F8FAFC] dark:bg-[#0E111A] p-4 space-y-3">
                    <pre className="rounded-lg bg-[#0B0D12] text-[#E2E8F0] p-3 text-xs font-mono overflow-x-auto">
                      <code>{activeExercise.solutionCode}</code>
                    </pre>
                    <button
                      type="button"
                      onClick={() =>
                        saveCode(lesson.id, activeExercise.id, activeExercise.solutionCode)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5BFF] dark:text-[#818CF8] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{t.loadInEditor}</span>
                    </button>
                  </div>
                )}

                {/* Planned Auto-Check Rubric */}
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B] space-y-2">
                  <div className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    {t.autoCheckTitle}
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#475569] dark:text-[#A8B5C8]">
                    {activeExercise.tests.map((testDef) => (
                      <li key={testDef.id} className="flex items-center gap-2">
                        <span className="font-mono text-[#6E5BFF] dark:text-[#818CF8]">
                          →
                        </span>
                        <span>{testDef.label[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 5: BONUS STRETCH CHALLENGE */}
            {activeTab === 'bonus' && (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.bonusTitle}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {lesson.bonusChallenge.title[lang]}
                </h2>
                <BilingualBlock
                  text={lesson.bonusChallenge.prompt}
                  className={`${proseSizeClass} text-[#334155] dark:text-[#CBD5E1]`}
                />
                <div className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 text-sm text-[#475569] dark:text-[#A8B5C8]">
                  {lesson.bonusChallenge.hint[lang]}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    loadCustomSnippetIntoEditor(
                      'bonus',
                      lesson.bonusChallenge.title[lang],
                      lesson.bonusChallenge.starterCode,
                      lesson.bonusChallenge.sampleInputs ?? ''
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t.loadInEditor}</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Column 3: CodeMirror 6 + Console + Auto-Grader */}
        <div
          className={`${
            projectorMode ? 'lg:col-span-7' : 'lg:col-span-6 xl:col-span-5'
          } flex flex-col min-h-0`}
        >
          <CodeEditorPane
            lessonTitle={lesson.title[lang]}
            activeLabel={editorLabel}
            code={currentCode}
            onChangeCode={(next) => saveCode(lesson.id, editorTargetId, next)}
            onResetCode={handleReset}
            inputs={inputsText}
            onChangeInputs={setInputsText}
            tests={activeTests}
            result={execResult}
            onRun={handleRun}
            onClearConsole={() => setExecResult(null)}
            shakeKey={shakeKey}
            projectorMode={projectorMode}
          />
        </div>
      </main>

      {/* Private Instructor Notes Drawer */}
      <InstructorNotesDrawer
        notes={lesson.instructorNotes}
        onLoadIntentionalError={(demoCode) =>
          loadCustomSnippetIntoEditor(
            'instructor-demo-error',
            lesson.instructorNotes.intentionalError.title[lang],
            demoCode,
            '1000000'
          )
        }
      />
    </div>
  );
}

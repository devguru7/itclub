import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  Lock,
  Moon,
  Sun,
} from 'lucide-react';
import { COURSE_MODULES } from '../data/modules';
import {
  getAllLessons,
  getLessonsByModule,
  getPrimaryEntryLesson,
} from '../data/loadLessons';
import { isGuidedLesson } from '../types/lesson';
import { useApp } from '../context/AppContext';
import { usePyodide } from '../hooks/usePyodide';
import { computeCourseProgress, computeLessonProgress } from '../utils/lessonHelpers';
import { SlidingPill } from '../components/SlidingPill';
import { RuntimeStatusIndicator } from '../components/BouncingDots';
import { OdometerCounter } from '../components/OdometerCounter';

export function HomePage() {
  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    progress,
    setGlossaryOpen,
    setShortcutsOpen,
  } = useApp();
  const { status, retryInit } = usePyodide();
  const navigate = useNavigate();

  const allLessons = getAllLessons();
  const primaryLesson = getPrimaryEntryLesson();
  const courseProgress = computeCourseProgress(allLessons, progress);

  const primaryLessonProgress = primaryLesson
    ? computeLessonProgress(primaryLesson, progress[primaryLesson.id])
    : null;

  const formatModuleLabel = (num: string) =>
    lang === 'uz' ? `${num}-modul` : `${t.modulePrefix} ${num}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0D12] dark:text-[#F8FAFC]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC]/90 dark:bg-[#0B0D12]/90 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </Link>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label={lang === 'uz' ? 'Asosiy navigatsiya' : 'Primary'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-[#A8B5C8]"
          >
            <a
              href="#roadmap"
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navHub}
            </a>
            {primaryLesson && (
              <Link
                to={`/lesson/${primaryLesson.id}`}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.navLesson}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navGlossary}
            </button>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navShortcuts}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action -> Lesson 0 */}
          <div className="shrink-0">
            {primaryLesson && (
              <button
                type="button"
                onClick={() => navigate(`/lesson/${primaryLesson.id}`)}
                data-testid="header-start-lesson-0"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{t.openStudio}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
        {/* Workspace Utility Strip (Language, Theme, Background Pyodide Preload Status) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0] dark:border-[#252B3B]">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569] dark:text-[#A8B5C8]">
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              UDEA × Coventry University
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.bilingualTag}</span>
            <span aria-hidden="true">·</span>
            <RuntimeStatusIndicator status={status} onRetry={retryInit} />
          </div>

          <div className="flex items-center gap-3">
            <SlidingPill
              layoutId="home-lang-pill"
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
              aria-label={theme === 'dark' ? t.lightTheme : t.darkTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>{t.lightTheme}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t.darkTheme}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Hero Bento Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary Hero Card -> Lesson 0 Entry */}
          <div className="lg:col-span-8 rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-6 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="text-xs font-mono text-[#6E5BFF] dark:text-[#818CF8]">
                {t.heroEyebrow}
              </div>
              <h1
                className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-[#0F172A] dark:text-[#F8FAFC]"
                style={{ textWrap: 'balance' }}
              >
                {t.heroTitle}
              </h1>
              <p className="text-base sm:text-[17px] leading-relaxed text-[#475569] dark:text-[#A8B5C8] max-w-[60ch]">
                {t.heroDeck}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {primaryLesson && (
                <Link
                  to={`/lesson/${primaryLesson.id}`}
                  data-testid="hero-start-lesson-0"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#2563EB] hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <span>
                    {primaryLessonProgress && primaryLessonProgress.completed > 0
                      ? t.continueLesson
                      : t.startLesson}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t.navGlossary}</span>
              </button>
            </div>
          </div>

          {/* Right Bento Progress & Engineering Safeguards Column */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex-1 rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.courseProgress}
                </span>
                <GraduationCap className="w-4 h-4 text-[#6E5BFF] dark:text-[#818CF8]" />
              </div>

              <div className="space-y-2">
                <OdometerCounter
                  value={courseProgress.percent}
                  className="text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                />
                <div className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                  {courseProgress.completedSteps} / {courseProgress.totalSteps}{' '}
                  {t.stepsCompleted}
                </div>
                <div className="h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#6E5BFF] to-[#2DD4BF] transition-all duration-300"
                    style={{ width: `${courseProgress.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                <Cpu className="w-4 h-4 text-[#10B981]" />
                <span>{t.safeguardsHeading}</span>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-[#475569] dark:text-[#A8B5C8]">
                <li>{t.safeguard1}</li>
                <li>{t.safeguard2}</li>
                <li>{t.safeguard3}</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 8-Module Course Roadmap Bento Grid */}
        <section id="roadmap" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.modulesHeading}
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
              {allLessons.length} {t.lessonsPlural} · {COURSE_MODULES.length}{' '}
              {t.modulesCountLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COURSE_MODULES.map((mod) => {
              const moduleLessons = getLessonsByModule(mod.id);
              const isLocked = mod.status === 'coming-soon' && moduleLessons.length === 0;

              const statusText =
                mod.status === 'active'
                  ? t.statusAvailable
                  : mod.status === 'extended'
                    ? t.statusExtended
                    : t.comingSoon;

              return (
                <article
                  key={mod.id}
                  data-testid={`module-card-${mod.id}`}
                  className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-colors ${
                    isLocked
                      ? 'border-[#E2E8F0] dark:border-[#1E2433] bg-[#F8FAFC] dark:bg-[#0E111A]/80 opacity-85'
                      : 'border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      <span className="font-mono font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
                        {formatModuleLabel(mod.number)}
                      </span>
                      {isLocked ? (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Lock className="w-3 h-3" />
                          {statusText}
                        </span>
                      ) : (
                        <span
                          className={`font-mono ${
                            mod.status === 'active'
                              ? 'text-[#059669] dark:text-[#10B981]'
                              : 'text-[#6E5BFF] dark:text-[#818CF8]'
                          }`}
                        >
                          {statusText}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {mod.title[lang]}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B5C8]">
                      {mod.description[lang]}
                    </p>

                    {/* Unboxed clean metadata topics separated by · */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#64748B] dark:text-[#94A3B8] pt-1">
                      {mod.topics.map((topic, idx) => (
                        <span key={topic.en} className="inline-flex items-center gap-2">
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{topic[lang]}</span>
                        </span>
                      ))}
                    </div>

                    {mod.footnote && (
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8] pt-1">
                        {mod.footnote[lang]}
                      </p>
                    )}
                  </div>

                  {/* Auto-discovered Lesson Links */}
                  {moduleLessons.length > 0 && (
                    <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B] space-y-2.5">
                      {moduleLessons.map((lesson) => {
                        const lp = computeLessonProgress(lesson, progress[lesson.id]);
                        const countText = isGuidedLesson(lesson)
                          ? `${lesson.steps.length} ${t.stepsUnit}`
                          : `${lesson.exercises.length} ${
                              lang === 'en'
                                ? lesson.exercises.length === 1
                                  ? 'exercise'
                                  : 'exercises'
                                : 'topshiriq'
                            }`;
                        const prefix =
                          lesson.order === 0
                            ? `${t.lessonUnit} 0`
                            : `${t.lessonUnit} ${lesson.order}`;

                        return (
                          <Link
                            key={lesson.id}
                            to={`/lesson/${lesson.id}`}
                            data-testid={`lesson-link-${lesson.id}`}
                            className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] hover:border-[#6E5BFF] dark:hover:border-[#6E5BFF] px-4 py-3 transition-colors"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#6E5BFF] dark:group-hover:text-[#818CF8] transition-colors">
                                <Code2 className="w-4 h-4 shrink-0 text-[#6E5BFF] dark:text-[#818CF8]" />
                                <span className="truncate">
                                  {prefix}: {lesson.title[lang]}
                                </span>
                              </div>
                              <div className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                                {lesson.durationMinutes} {t.minutesShort} · {countText} ·{' '}
                                {lp.percent}%
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 shrink-0 text-[#64748B] group-hover:text-[#6E5BFF] group-hover:translate-x-0.5 transition-all" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#252B3B] mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <div className="inline-flex items-center gap-2">
            <Layers className="w-3.5 h-3.5" />
            <span>{t.footerText}</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              {t.navGlossary}
            </button>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              {t.navShortcuts}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { Check } from 'lucide-react';
import type { LessonCompletionRecord, LessonData, StudioTab } from '../types/lesson';
import { useApp } from '../context/AppContext';
import { computeLessonProgress } from '../utils/lessonHelpers';
import { OdometerCounter } from './OdometerCounter';

interface BeadProgressRailProps {
  lesson: LessonData;
  record?: LessonCompletionRecord;
  activeTab: StudioTab;
  activeExerciseIndex: number;
  onSelectStep: (tab: StudioTab, exerciseIdx?: number) => void;
}

export function BeadProgressRail({
  lesson,
  record,
  activeTab,
  activeExerciseIndex,
  onSelectStep,
}: BeadProgressRailProps) {
  const { lang, t } = useApp();
  const { completed, total, percent } = computeLessonProgress(lesson, record);

  const milestones: Array<{
    id: string;
    label: string;
    done: boolean;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'primm',
      label: t.tabs.predict,
      done: Boolean(record?.primmSolved),
      active: activeTab === 'predict',
      onClick: () => onSelectStep('predict'),
    },
    {
      id: 'parsons',
      label: t.tabs.parsons,
      done: Boolean(record?.parsonsSolved),
      active: activeTab === 'parsons',
      onClick: () => onSelectStep('parsons'),
    },
    ...lesson.exercises.map((ex, idx) => ({
      id: ex.id,
      label: `${t.exerciseLabel} ${idx + 1}`,
      done: Boolean(record?.solvedExercises.includes(ex.id)),
      active: activeTab === 'practice' && activeExerciseIndex === idx,
      onClick: () => onSelectStep('practice', idx),
    })),
  ];

  return (
    <aside
      aria-label={lang === 'uz' ? 'Dars bosqichlari' : 'Lesson progress milestones'}
      className="flex flex-col justify-between gap-6 h-full"
    >
      <div className="space-y-5">
        {/* Odometer Percentage Summary */}
        <div className="pb-4 border-b border-[#E2E8F0] dark:border-[#252B3B]">
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            {t.courseProgress}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <OdometerCounter
              value={percent}
              className="text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            />
            <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
              {completed}/{total}
            </span>
          </div>
        </div>

        {/* Vertical Bead Line */}
        <nav
          className="relative pl-5 space-y-3"
          aria-label={lang === 'uz' ? 'Dars qadamlari' : 'Lesson steps'}
        >
          <div
            aria-hidden="true"
            className="absolute left-[7px] top-2 bottom-2 w-px bg-[#CBD5E1] dark:bg-[#252B3B]"
          />

          {milestones.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={step.onClick}
              className={`relative w-full text-left flex items-center gap-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                step.active
                  ? 'text-[#6E5BFF] dark:text-[#818CF8] font-semibold'
                  : 'text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-5 w-4 h-4 rounded-full flex items-center justify-center border transition-colors ${
                  step.done
                    ? 'bg-[#10B981] border-[#10B981] text-white'
                    : step.active
                      ? 'bg-[#6E5BFF] border-[#6E5BFF] text-white'
                      : 'bg-[#FFFFFF] dark:bg-[#131620] border-[#94A3B8] dark:border-[#475569]'
                }`}
              >
                {step.done ? (
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      step.active ? 'bg-white' : 'bg-transparent'
                    }`}
                  />
                )}
              </span>
              <span className="truncate">{step.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Lesson Metadata Footer */}
      <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B] text-xs text-[#64748B] dark:text-[#94A3B8] space-y-1">
        <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          {lesson.title[lang]}
        </div>
        <div className="font-mono tabular-nums">
          {lesson.durationMinutes} {t.minutesShort} · {lesson.exercises.length}{' '}
          {lang === 'en'
            ? lesson.exercises.length === 1
              ? 'exercise'
              : 'exercises'
            : 'topshiriq'}
        </div>
      </div>
    </aside>
  );
}

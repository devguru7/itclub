import { useState, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  GripVertical,
  HelpCircle,
  RotateCcw,
  Trash2,
  Undo2,
  AlertCircle,
} from 'lucide-react';
import type { ParsonsProblem } from '../types/lesson';
import { useApp } from '../context/AppContext';
import {
  adjustIndent,
  createInitialParsonsState,
  evaluateParsonsSolution,
  MAX_INDENT_LEVEL,
  moveItem,
  reorderItems,
  type ParsonsCheckResult,
  type ParsonsStateItem,
} from '../utils/parsonsEngine';
import { CheckDraw } from './CheckDraw';
import { BilingualBlock, renderInlineCode } from './BilingualBlock';

interface ParsonsWidgetProps {
  lessonId: string;
  problem: ParsonsProblem;
  alreadySolved: boolean;
  onSolved: () => void;
  projectorMode?: boolean;
}

export function ParsonsWidget({
  problem,
  alreadySolved,
  onSolved,
  projectorMode = false,
}: ParsonsWidgetProps) {
  const { lang, t } = useApp();
  const [solution, setSolution] = useState<ParsonsStateItem[]>(
    () => createInitialParsonsState(problem.lines).solution
  );
  const [tray, setTray] = useState<ParsonsStateItem[]>([]);
  const [checkResult, setCheckResult] = useState<ParsonsCheckResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleMove = (index: number, direction: -1 | 1) => {
    setSolution((prev) => moveItem(prev, index, direction));
    setCheckResult(null);
  };

  const handleIndent = (index: number, delta: -1 | 1) => {
    setSolution((prev) => adjustIndent(prev, index, delta));
    setCheckResult(null);
  };

  const handleMoveToTray = (index: number) => {
    const item = solution[index];
    if (!item) return;
    setSolution((prev) => prev.filter((_, i) => i !== index));
    setTray((prev) => [...prev, { ...item, indent: 0 }]);
    setCheckResult(null);
  };

  const handleRestoreFromTray = (index: number) => {
    const item = tray[index];
    if (!item) return;
    setTray((prev) => prev.filter((_, i) => i !== index));
    setSolution((prev) => [...prev, item]);
    setCheckResult(null);
  };

  const handleDragStart = (index: number, e: DragEvent<HTMLDivElement>) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (index: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (targetIndex: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const sourceIndex =
      dragIndex !== null ? dragIndex : Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(sourceIndex)) {
      setSolution((prev) => reorderItems(prev, sourceIndex, targetIndex));
      setCheckResult(null);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleCheck = () => {
    const res = evaluateParsonsSolution(problem.lines, solution);
    setCheckResult(res);
    if (res.passed) {
      onSolved();
    } else {
      setShakeKey((k) => k + 1);
    }
  };

  const handleReset = () => {
    const fresh = createInitialParsonsState(problem.lines);
    setSolution(fresh.solution);
    setTray([]);
    setCheckResult(null);
  };

  const indentStepPx = projectorMode ? 32 : 26;

  return (
    <div className="space-y-5" data-testid="parsons-widget">
      <div className="space-y-2">
        <BilingualBlock
          text={problem.prompt}
          className={`leading-relaxed text-[#334155] dark:text-[#CBD5E1] ${
            projectorMode ? 'text-[19px]' : 'text-[15.5px]'
          }`}
        />
      </div>

      {/* Main ordered solution container with vertical 4-space indent guide rails */}
      <div
        key={shakeKey}
        className={`relative rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#0E111A] p-3.5 sm:p-4 space-y-2.5 ${
          checkResult && !checkResult.passed ? 'animate-gentle-shake' : ''
        }`}
      >
        {/* Subtle vertical 4-space indent guide rails */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 left-11 right-4 overflow-hidden"
        >
          {[1, 2, 3].map((level) => (
            <div
              key={level}
              className="absolute inset-y-0 border-l border-dashed border-[#CBD5E1]/70 dark:border-[#252B3B]"
              style={{ left: `${level * indentStepPx}px` }}
            />
          ))}
        </div>

        {solution.map((item, idx) => {
          const fb = checkResult?.lineFeedback[item.id];
          let borderClass = 'border-[#CBD5E1] dark:border-[#252B3B]';
          let bgClass = 'bg-[#F8FAFC] dark:bg-[#131620]';
          let statusNote: string | null = null;

          if (fb) {
            if (fb.status === 'correct') {
              borderClass = 'border-[#10B981]/60';
              bgClass = 'bg-[#10B981]/10';
            } else if (fb.status === 'wrong-indent') {
              borderClass = 'border-[#F59E0B]/70';
              bgClass = 'bg-[#F59E0B]/10';
              statusNote = `${t.parsonsWrongIndent} (${item.indent * 4} → ${(fb.expectedIndent ?? 0) * 4} ${t.parsonsSpacesLabel})`;
            } else if (fb.status === 'distractor') {
              borderClass = 'border-[#F59E0B]/70';
              bgClass = 'bg-[#F59E0B]/10';
              statusNote = t.parsonsDistractorRemoved;
            } else {
              borderClass = 'border-[#EF4444]/60';
              bgClass = 'bg-[#EF4444]/10';
              statusNote = t.parsonsWrongPosition;
            }
          }

          return (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(idx, e)}
              onDragOver={(e) => handleDragOver(idx, e)}
              onDragLeave={() => setDragOverIndex(null)}
              onDrop={(e) => handleDrop(idx, e)}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              data-testid={`parsons-line-${item.id}`}
              data-indent={item.indent}
              className={`relative z-10 rounded-lg border transition-colors ${borderClass} ${bgClass} ${
                dragOverIndex === idx ? 'ring-2 ring-[#6E5BFF]' : ''
              }`}
            >
              <div className="p-2.5 space-y-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className="text-[#94A3B8] dark:text-[#64748B] cursor-grab active:cursor-grabbing shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <div
                    className="min-w-0 flex-1 overflow-x-auto"
                    style={{ paddingLeft: `${item.indent * indentStepPx}px` }}
                  >
                    <code
                      className={`font-mono whitespace-pre text-[#0F172A] dark:text-[#F8FAFC] ${
                        projectorMode ? 'text-[18px]' : 'text-[13px]'
                      }`}
                    >
                      {item.code}
                    </code>
                  </div>
                </div>

                {/* Hybrid accessible click controls for trackpads & touchscreens */}
                <div className="flex items-center justify-between gap-2 pl-6 pt-1 border-t border-[#E2E8F0]/60 dark:border-[#1E2433]">
                  <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                    {item.indent * 4} {t.parsonsSpacesLabel}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleIndent(idx, -1)}
                      disabled={item.indent === 0}
                      aria-label={`${t.parsonsOutdent} — ${item.code}`}
                      title={t.parsonsOutdent}
                      className="p-1 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2433] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleIndent(idx, 1)}
                      disabled={item.indent >= MAX_INDENT_LEVEL}
                      aria-label={`${t.parsonsIndent} — ${item.code}`}
                      title={t.parsonsIndent}
                      className="p-1 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2433] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`${t.parsonsMoveUp} — ${item.code}`}
                      title={t.parsonsMoveUp}
                      className="p-1 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2433] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === solution.length - 1}
                      aria-label={`${t.parsonsMoveDown} — ${item.code}`}
                      title={t.parsonsMoveDown}
                      className="p-1 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2433] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveToTray(idx)}
                      aria-label={`${t.parsonsMoveToTrash}: ${item.code}`}
                      title={t.parsonsMoveToTrash}
                      className="p-1 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] text-[#64748B] hover:text-[#D97706] dark:text-[#94A3B8] dark:hover:text-[#F59E0B] hover:bg-[#F59E0B]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {statusNote && (
                <div className="px-3 pb-2 text-xs font-medium text-[#B45309] dark:text-[#FBBF24] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{statusNote}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unused / Distractor Tray */}
      {tray.length > 0 && (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#131620]/60 p-3.5 space-y-2">
          <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            {t.parsonsExcludedBox} ({tray.length})
          </div>
          {tray.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#0E111A] px-3 py-2"
            >
              <code className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8] line-through">
                {item.code}
              </code>
              <button
                type="button"
                onClick={() => handleRestoreFromTray(idx)}
                aria-label={`${t.parsonsRestoreFromTrash}: ${item.code}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6E5BFF] dark:text-[#818CF8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>{t.parsonsRestoreFromTrash}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCheck}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#3B82F6] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          {t.parsonsCheck}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.parsonsReset}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          aria-expanded={showHint}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#475569] dark:text-[#A8B5C8] hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showHint ? t.hideHint : t.showHint}</span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#131620] p-3.5 text-sm text-[#334155] dark:text-[#CBD5E1]">
          {renderInlineCode(problem.hint[lang])}
        </div>
      )}

      {/* Result summary */}
      {(checkResult || alreadySolved) && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm ${
            checkResult?.passed || (!checkResult && alreadySolved)
              ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#065F46] dark:text-[#A7F3D0]'
              : 'border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#92400E] dark:text-[#FDE68A]'
          }`}
        >
          {checkResult?.passed || (!checkResult && alreadySolved) ? (
            <>
              <CheckDraw celebrate={Boolean(checkResult?.passed)} size={24} />
              <span className="font-medium">{t.parsonsPassed}</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 shrink-0 text-[#F59E0B]" />
              <div className="space-y-0.5">
                <div className="font-medium">{t.parsonsNeedsWork}</div>
                <div className="text-xs opacity-90 font-mono tabular-nums">
                  {checkResult?.score}/{checkResult?.totalRequired}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

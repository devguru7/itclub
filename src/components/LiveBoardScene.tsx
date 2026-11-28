import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Ticket,
  Clock,
} from 'lucide-react';
import type { ExecutionEvent, ExecutionResult } from '../types/lesson';
import { useApp } from '../context/AppContext';
import {
  decodeTraceback,
  formatErrorLineLabel,
  getLocalizedErrorMessage,
} from '../utils/errorDecoder';

interface LiveBoardSceneProps {
  scene: 'coffee-board' | 'cloakroom-board';
  result: ExecutionResult | null;
  visibleCount: number;
  selectedEventId: string | null;
  isStale: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  onSelectEvent: (ev: ExecutionEvent) => void;
  onReplay: () => void;
  onTogglePause: () => void;
  onStepNext: () => void;
  projectorMode: boolean;
  instructorMode: boolean;
  goalLines?: { first: string; second: string };
}

function PyBotBadge({ mood }: { mood: 'idle' | 'happy' | 'alert' }) {
  const eyeColor =
    mood === 'alert' ? '#F59E0B' : mood === 'happy' ? '#10B981' : '#38C6FF';

  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="3"
        y="6"
        width="30"
        height="24"
        rx="7"
        className="fill-[#131620] dark:fill-[#0B0D12] stroke-[#6E5BFF]"
        strokeWidth="1.6"
      />
      <line x1="18" y1="2" x2="18" y2="6" stroke="#6E5BFF" strokeWidth="1.6" />
      <circle cx="18" cy="2" r="1.6" fill={eyeColor} />
      <circle cx="13" cy="17" r="2.2" fill={eyeColor} />
      <circle cx="23" cy="17" r="2.2" fill={eyeColor} />
      {mood === 'alert' ? (
        <path
          d="M14 23.5H22"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M13.5 22.5C15 24.5 21 24.5 22.5 22.5"
          stroke={eyeColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function LiveBoardScene({
  scene,
  result,
  visibleCount,
  selectedEventId,
  isStale,
  isPlaying,
  isPaused,
  onSelectEvent,
  onReplay,
  onTogglePause,
  onStepNext,
  projectorMode,
  instructorMode,
  goalLines,
}: LiveBoardSceneProps) {
  const { lang, t } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const outputEvents = (result?.events ?? []).filter((ev) => ev.kind === 'output');
  const shownEvents = outputEvents.slice(0, visibleCount);
  const hasMoreFrames = visibleCount < outputEvents.length;

  const decodedError =
    result && !result.ok && !result.aborted
      ? decodeTraceback(result.stderr, {
          errorType: result.errorType,
          timedOut: result.timedOut,
          errorLine: result.errorLine,
        })
      : null;

  const mood: 'idle' | 'happy' | 'alert' = decodedError
    ? 'alert'
    : result?.ok && outputEvents.length > 0
      ? 'happy'
      : 'idle';

  const boardTitle =
    scene === 'cloakroom-board'
      ? t.lessonZero.cloakroomBoardTitle
      : t.lessonZero.coffeeBoardTitle;
  const boardSubtitle =
    scene === 'cloakroom-board'
      ? t.lessonZero.cloakroomBoardSubtitle
      : t.lessonZero.coffeeBoardSubtitle;

  return (
    <div
      data-testid="live-board-scene"
      className="rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] overflow-hidden flex flex-col"
    >
      {/* Board Header */}
      <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <PyBotBadge mood={mood} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {scene === 'cloakroom-board' ? (
                <Ticket className="w-4 h-4 text-[#6E5BFF] dark:text-[#818CF8] shrink-0" />
              ) : (
                <Coffee className="w-4 h-4 text-[#6E5BFF] dark:text-[#818CF8] shrink-0" />
              )}
              <h2 className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                {boardTitle}
              </h2>
            </div>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
              {boardSubtitle}
            </p>
          </div>
        </div>

        {/* Replay / Pause / Step Controls */}
        {outputEvents.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onReplay}
              data-testid="board-replay-btn"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.lessonZero.replay}</span>
            </button>

            {(isPlaying || hasMoreFrames) && (
              <button
                type="button"
                onClick={onTogglePause}
                data-testid="board-pause-btn"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] transition-colors cursor-pointer whitespace-nowrap"
              >
                {isPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.lessonZero.resumeScene}</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t.lessonZero.pauseScene}</span>
                  </>
                )}
              </button>
            )}

            {(isPaused || instructorMode) && hasMoreFrames && (
              <button
                type="button"
                onClick={onStepNext}
                data-testid="board-step-next-btn"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#6E5BFF] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{t.lessonZero.stepNextFrame}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Stale Result Banner */}
      {isStale && result && (
        <div
          role="status"
          data-testid="stale-result-banner"
          className="px-4 py-2 border-b border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#231B0E] text-xs font-medium text-[#92400E] dark:text-[#FDE68A] flex items-center gap-2"
        >
          <Clock className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" />
          <span>{t.lessonZero.staleBanner}</span>
        </div>
      )}

      {/* Optional Cloakroom Goal Reminder */}
      {goalLines && (
        <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC]/70 dark:bg-[#0B0D12]/60 text-xs text-[#475569] dark:text-[#A8B5C8] flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
            {t.lessonZero.goalHeading}:
          </span>
          <span>1. {goalLines.first}</span>
          <span>2. {goalLines.second}</span>
        </div>
      )}

      {/* Digital Display Surface */}
      <div className="p-4 sm:p-5 bg-[#0F172A] dark:bg-[#090B10] min-h-[210px] flex flex-col justify-between gap-4">
        {/* Waiting before first run */}
        {!result ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 space-y-2">
            <div className="font-mono text-xs text-[#94A3B8]">
              {scene === 'cloakroom-board'
                ? lang === 'uz'
                  ? 'GARDEROB · TAYYOR'
                  : 'CLOAKROOM · READY'
                : lang === 'uz'
                  ? 'BUYURTMA TABLOSI · TAYYOR'
                  : 'ORDER DISPLAY · READY'}
            </div>
            <p
              className={`text-[#CBD5E1] max-w-sm ${
                projectorMode ? 'text-lg' : 'text-sm'
              }`}
            >
              {t.lessonZero.boardWaiting}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5" data-testid="board-entries">
            {/* Rendered real output entries from Python */}
            {shownEvents.length > 0 && (
              <div className="space-y-2">
                {shownEvents.map((ev, index) => {
                  const isSelected = selectedEventId === ev.id;
                  const canFocusLine = !isStale && ev.sourceLine !== null && !ev.ambiguous;

                  const content = (
                    <div className="flex items-center justify-between gap-3 w-full">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-[#64748B] shrink-0">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-mono font-bold tracking-tight break-words text-left ${
                            projectorMode
                              ? 'text-2xl sm:text-3xl text-[#F8FAFC]'
                              : 'text-lg sm:text-xl text-[#F8FAFC]'
                          }`}
                        >
                          {ev.text || ' '}
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        {ev.sourceLine !== null && !ev.ambiguous ? (
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isSelected && !isStale
                                ? 'text-[#38C6FF] font-semibold'
                                : 'text-[#94A3B8]'
                            }`}
                          >
                            {t.lessonZero.lineBadge} {ev.sourceLine}
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] text-[#94A3B8]">
                            {lang === 'uz' ? 'chiqish' : 'stdout'}
                          </span>
                        )}
                      </div>
                    </div>
                  );

                  const cardStyle = `w-full rounded-xl border px-4 py-3 transition-colors ${
                    isSelected && !isStale
                      ? 'border-[#38C6FF] bg-[#162036]'
                      : 'border-[#252B3B] bg-[#131824] hover:border-[#6E5BFF]/70'
                  } ${isStale ? 'opacity-70' : ''}`;

                  return (
                    <motion.div
                      key={ev.id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {canFocusLine ? (
                        <button
                          type="button"
                          onClick={() => onSelectEvent(ev)}
                          data-testid={`board-entry-${index}`}
                          data-source-line={ev.sourceLine ?? ''}
                          aria-label={`${ev.text} — ${t.lessonZero.lineBadge} ${ev.sourceLine}`}
                          className={`${cardStyle} cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38C6FF]`}
                        >
                          {content}
                        </button>
                      ) : (
                        <div
                          data-testid={`board-entry-${index}`}
                          data-source-line=""
                          className={cardStyle}
                        >
                          {content}
                          {ev.ambiguous && (
                            <div className="mt-1 text-[11px] text-[#94A3B8]">
                              {t.lessonZero.ambiguousOutput}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Empty output notice (ran OK but printed nothing) */}
            {result.ok && outputEvents.length === 0 && (
              <div
                data-testid="board-empty-output"
                className="rounded-xl border border-[#252B3B] bg-[#131824] px-4 py-5 text-sm text-[#CBD5E1]"
              >
                {t.lessonZero.boardEmptyOutput}
              </div>
            )}

            {/* Truncated long output indicator */}
            {result.truncatedEventsCount > 0 && (
              <div
                data-testid="board-truncated-notice"
                className="rounded-lg border border-[#38C6FF]/40 bg-[#0E1B2A] px-3 py-2 text-xs font-mono text-[#7DD3FC]"
              >
                {t.lessonZero.truncatedNotice} (+{result.truncatedEventsCount})
              </div>
            )}

            {/* Error State — preserves any output already printed before the crash! */}
            {decodedError && (
              <div
                role="alert"
                data-testid="board-error-card"
                className="rounded-xl border border-[#F59E0B]/60 bg-[#231B0E] p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-[#FBBF24]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-bold">
                    {getLocalizedErrorMessage(decodedError, lang).title}
                    {decodedError.lineNumber
                      ? ` (${formatErrorLineLabel(decodedError.lineNumber, lang)})`
                      : ''}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#FDE68A]">
                  {getLocalizedErrorMessage(decodedError, lang).explanation}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#FEF08A]">
                  {getLocalizedErrorMessage(decodedError, lang).fixTip}
                </p>
                {result.stderr && (
                  <pre className="mt-2 rounded-lg bg-[#140F08] border border-[#F59E0B]/30 p-2.5 font-mono text-xs text-[#FCA5A5] whitespace-pre-wrap break-words overflow-x-auto">
                    {result.stderr}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quiet Board Footer */}
        {result && shownEvents.some((e) => e.sourceLine !== null && !e.ambiguous) && !isStale && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1E2433] text-[11px] font-mono text-[#94A3B8]">
            <span>{t.lessonZero.clickEntryToFocus}</span>
            <span className="tabular-nums">{result.durationMs} ms</span>
          </div>
        )}
      </div>
    </div>
  );
}

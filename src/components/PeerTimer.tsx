import { useEffect, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PeerTimerProps {
  answerLocked: boolean;
  onToggleLock: () => void;
}

export function PeerTimer({ answerLocked, onToggleLock }: PeerTimerProps) {
  const { t } = useApp();
  const [totalSeconds, setTotalSeconds] = useState(45);
  const [remaining, setRemaining] = useState(45);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (remaining <= 0) {
      setRunning(false);
      return;
    }
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, remaining]);

  const startPreset = (seconds: number) => {
    setTotalSeconds(seconds);
    setRemaining(seconds);
    setRunning(true);
  };

  const pct = totalSeconds > 0 ? Math.round((remaining / totalSeconds) * 100) : 0;
  const mins = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, '0');

  return (
    <div
      data-testid="peer-timer"
      className="rounded-xl border border-[#6E5BFF]/40 bg-[#6E5BFF]/8 dark:bg-[#6E5BFF]/12 p-3.5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-[#6E5BFF] dark:text-[#818CF8]" />
          <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.peerInstructionTitle}
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#6E5BFF] dark:text-[#38C6FF]">
            {mins}:{secs}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleLock}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            answerLocked
              ? 'bg-[#F59E0B] text-[#0F172A]'
              : 'bg-[#10B981] text-[#0F172A]'
          }`}
        >
          {answerLocked ? (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>{t.revealPollAnswer}</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>{t.hidePollAnswer}</span>
            </>
          )}
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-[#CBD5E1] dark:bg-[#252B3B] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#6E5BFF] to-[#38C6FF] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => startPreset(45)}
          className="px-2.5 py-1 rounded-md text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#6E5BFF] cursor-pointer whitespace-nowrap"
        >
          {t.silentVote}
        </button>
        <button
          type="button"
          onClick={() => startPreset(90)}
          className="px-2.5 py-1 rounded-md text-xs font-medium border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#6E5BFF] cursor-pointer whitespace-nowrap"
        >
          {t.neighborDebate}
        </button>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          aria-label={running ? t.pauseTimer : t.startTimer}
          className="p-1.5 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] cursor-pointer"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setRemaining(totalSeconds);
          }}
          aria-label={t.resetTimer}
          className="p-1.5 rounded-md border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#334155] dark:text-[#CBD5E1] hover:border-[#6E5BFF] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

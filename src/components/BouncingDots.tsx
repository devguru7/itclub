import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import type { PyodideStatus } from '../types/lesson';
import { useApp } from '../context/AppContext';

const DOT_COLORS = ['#6E5BFF', '#5390FF', '#38C6FF'];

export function BouncingDots() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {DOT_COLORS.map((color, idx) => (
        <motion.span
          key={color}
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: color }}
          animate={
            prefersReducedMotion
              ? { opacity: [0.45, 1, 0.45] }
              : { y: [0, -4, 0] }
          }
          transition={{
            duration: 0.65,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: idx * 0.14,
          }}
        />
      ))}
    </span>
  );
}

interface RuntimeStatusProps {
  status: PyodideStatus;
  onRetry?: () => void;
}

export function RuntimeStatusIndicator({ status, onRetry }: RuntimeStatusProps) {
  const { t } = useApp();

  if (status === 'loading' || status === 'idle') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-mono text-[#475569] dark:text-[#A8B5C8] whitespace-nowrap shrink-0"
      >
        <BouncingDots />
        <span>{t.runtimeLoading}</span>
      </div>
    );
  }

  if (status === 'running') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-mono text-[#6E5BFF] dark:text-[#818CF8] whitespace-nowrap shrink-0"
      >
        <BouncingDots />
        <span>{t.runtimeRunning}</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-mono text-[#D97706] dark:text-[#F59E0B] whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{t.runtimeError}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            aria-label={t.runtimeRetry}
            className="inline-flex items-center gap-1 underline hover:opacity-80 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{t.runtimeRetry}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#059669] dark:text-[#10B981] whitespace-nowrap shrink-0"
    >
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>{t.runtimeReady}</span>
    </div>
  );
}

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface OdometerCounterProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function OdometerCounter({
  value,
  suffix = '%',
  className = '',
}: OdometerCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const digits = String(clamped).split('');

  return (
    <span
      className={`inline-flex items-baseline font-mono tabular-nums ${className}`}
      aria-label={`${clamped}${suffix}`}
    >
      {digits.map((digit, index) => (
        <span
          key={`${index}-${digits.length}`}
          className="relative inline-block overflow-hidden h-[1.15em] leading-[1.15em]"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={digit}
              initial={prefersReducedMotion ? false : { y: '85%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: '-85%', opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="inline-block"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
      {suffix && <span>{suffix}</span>}
    </span>
  );
}

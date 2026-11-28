import { motion, useReducedMotion } from 'motion/react';

export interface SlidingOption<T extends string> {
  value: T;
  label: string;
  done?: boolean;
}

interface SlidingPillProps<T extends string> {
  options: SlidingOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
}

export function SlidingPill<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  size = 'md',
  fullWidth = false,
}: SlidingPillProps<T>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-1 rounded-lg bg-[#E2E8F0]/80 dark:bg-[#1A1F2E] border border-[#CBD5E1] dark:border-[#252B3B] ${
        fullWidth ? 'w-full' : ''
      }`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex items-center justify-center gap-1.5 font-medium whitespace-nowrap shrink-0 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E5BFF] ${
              fullWidth ? 'flex-1' : ''
            } ${
              size === 'sm'
                ? 'px-2.5 py-1 text-xs'
                : 'px-3.5 py-1.5 text-sm'
            } ${
              active
                ? 'text-white'
                : 'text-[#475569] hover:text-[#0F172A] dark:text-[#A8B5C8] dark:hover:text-[#F8FAFC]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 30 }
                }
                className="absolute inset-0 -z-10 rounded-md bg-gradient-to-r from-[#6E5BFF] to-[#3B82F6] shadow-sm"
              />
            )}
            <span>{option.label}</span>
            {option.done && (
              <span
                aria-label="completed"
                className={`text-[11px] font-semibold ${
                  active ? 'text-[#A7F3D0]' : 'text-[#10B981]'
                }`}
              >
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

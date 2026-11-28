import { motion, useReducedMotion } from 'motion/react';

const PARTICLES = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2;
  const radius = idx % 2 === 0 ? 28 : 19;
  const colors = ['#10B981', '#38C6FF', '#6E5BFF', '#2DD4BF'];
  return {
    id: idx,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    color: colors[idx % colors.length],
    size: idx % 3 === 0 ? 4 : 3,
  };
});

interface CheckDrawProps {
  celebrate?: boolean;
  size?: number;
}

export function CheckDraw({ celebrate = false, size = 24 }: CheckDrawProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {celebrate && !prefersReducedMotion && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ x: p.x, y: p.y, scale: [0, 1.1, 0], opacity: [1, 0.9, 0] }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
            />
          ))}
        </span>
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className="text-[#10B981]"
      >
        <motion.circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.2 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
        <motion.path
          d="M7.5 12.3L10.6 15.4L16.8 9"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
        />
      </svg>
    </span>
  );
}

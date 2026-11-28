import { Fragment, useState, type ReactNode } from 'react';
import { Languages } from 'lucide-react';
import type { LocalizedText } from '../types/lesson';
import { useApp } from '../context/AppContext';

export function renderInlineCode(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.88em] px-1.5 py-0.5 rounded bg-[#E2E8F0]/80 dark:bg-[#1E2433] text-[#4338CA] dark:text-[#93C5FD]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

interface BilingualBlockProps {
  text: LocalizedText;
  className?: string;
  allowPeek?: boolean;
}

export function BilingualBlock({
  text,
  className = '',
  allowPeek = true,
}: BilingualBlockProps) {
  const { lang, t } = useApp();
  const [peeking, setPeeking] = useState(false);

  const otherLang = lang === 'en' ? 'uz' : 'en';

  return (
    <div className="space-y-2">
      <p className={className}>{renderInlineCode(text[lang])}</p>
      {allowPeek && (
        <div>
          <button
            type="button"
            onClick={() => setPeeking((p) => !p)}
            aria-expanded={peeking}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#6E5BFF] dark:text-[#94A3B8] dark:hover:text-[#818CF8] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{peeking ? t.hideOtherLang : t.peekOtherLang}</span>
          </button>
          {peeking && (
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-[#A8B5C8] rounded-lg border border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] px-3 py-2">
              {renderInlineCode(text[otherLang])}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

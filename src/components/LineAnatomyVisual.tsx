import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ConceptBlock } from '../types/lesson';
import { useApp } from '../context/AppContext';
import { renderInlineCode } from './BilingualBlock';

interface LineAnatomyVisualProps {
  concept: ConceptBlock;
  projectorMode?: boolean;
}

export function LineAnatomyVisual({
  concept,
  projectorMode = false,
}: LineAnatomyVisualProps) {
  const { lang, t } = useApp();
  const parts = concept.visual.data?.parts ?? [];
  const [selectedId, setSelectedId] = useState<'function' | 'parens' | 'quotes'>('quotes');

  const activePart = parts.find((p) => p.id === selectedId) ?? parts[0];

  if (!activePart) return null;

  return (
    <div
      data-testid="line-anatomy-visual"
      className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 space-y-4"
    >
      {/* Interactive clickable syntax line */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
          {t.lessonZero.anatomyCodeLabel}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0B0D12] border border-[#252B3B] px-4 py-3 font-mono">
          <button
            type="button"
            onClick={() => setSelectedId('function')}
            aria-pressed={selectedId === 'function'}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
              projectorMode ? 'text-xl' : 'text-base'
            } ${
              selectedId === 'function'
                ? 'bg-[#6E5BFF] text-white font-bold'
                : 'text-[#818CF8] hover:bg-white/10'
            }`}
          >
            print
          </button>

          <button
            type="button"
            onClick={() => setSelectedId('parens')}
            aria-pressed={selectedId === 'parens'}
            className={`px-1.5 py-1 rounded-md transition-colors cursor-pointer ${
              projectorMode ? 'text-xl' : 'text-base'
            } ${
              selectedId === 'parens'
                ? 'bg-[#38C6FF] text-[#0F172A] font-bold'
                : 'text-[#94A3B8] hover:bg-white/10'
            }`}
          >
            (
          </button>

          <button
            type="button"
            onClick={() => setSelectedId('quotes')}
            aria-pressed={selectedId === 'quotes'}
            className={`inline-flex items-center px-2 py-1 rounded-md transition-colors cursor-pointer ${
              projectorMode ? 'text-xl' : 'text-base'
            } ${
              selectedId === 'quotes'
                ? 'bg-[#10B981]/25 text-[#A7F3D0] ring-1 ring-[#10B981] font-bold'
                : 'text-[#34D399] hover:bg-white/10'
            }`}
          >
            <span className="text-[#F59E0B] font-bold">"</span>
            <span>Order 07</span>
            <span className="text-[#F59E0B] font-bold">"</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedId('parens')}
            aria-pressed={selectedId === 'parens'}
            className={`px-1.5 py-1 rounded-md transition-colors cursor-pointer ${
              projectorMode ? 'text-xl' : 'text-base'
            } ${
              selectedId === 'parens'
                ? 'bg-[#38C6FF] text-[#0F172A] font-bold'
                : 'text-[#94A3B8] hover:bg-white/10'
            }`}
          >
            )
          </button>
        </div>
      </div>

      {/* Part selector buttons */}
      <div className="flex flex-wrap gap-2">
        {parts.map((part) => {
          const active = part.id === selectedId;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedId(part.id)}
              aria-pressed={active}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#6E5BFF] bg-[#6E5BFF]/15 text-[#4338CA] dark:text-[#A5B4FC]'
                  : 'border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] text-[#475569] dark:text-[#A8B5C8] hover:border-[#6E5BFF]/60'
              }`}
            >
              {part.label[lang]}
            </button>
          );
        })}
      </div>

      {/* Selected Part Explanation + Code-to-Board Comparison */}
      <div className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-4 space-y-3">
        <p
          className={`text-[#0F172A] dark:text-[#F8FAFC] font-medium ${
            projectorMode ? 'text-lg' : 'text-sm'
          }`}
        >
          {renderInlineCode(activePart.explanation[lang])}
        </p>
        <p className="text-xs sm:text-sm text-[#475569] dark:text-[#A8B5C8]">
          {activePart.lifeExample[lang]}
        </p>

        {/* Explicit Code boundaries -> Board clean text mapping */}
        {selectedId === 'quotes' && (
          <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#252B3B] flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="rounded-lg bg-[#0B0D12] border border-[#252B3B] px-3 py-1.5 text-[#E2E8F0]">
              <span className="text-[#F59E0B] font-bold">"</span>
              <span className="text-[#A7F3D0]">Order 07</span>
              <span className="text-[#F59E0B] font-bold">"</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6E5BFF] shrink-0" />
            <div className="rounded-lg bg-[#0F172A] border border-[#10B981]/50 px-3 py-1.5 text-[#F8FAFC] font-bold">
              {t.lessonZero.anatomyBoardLabel}: {activePart.boardPreview}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

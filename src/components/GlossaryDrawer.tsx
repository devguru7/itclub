import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, Search, X } from 'lucide-react';
import glossaryRaw from '../data/glossary.json';
import type { GlossaryEntry } from '../types/lesson';
import { useApp } from '../context/AppContext';

const GLOSSARY_ENTRIES = glossaryRaw as GlossaryEntry[];

type CategoryFilter = 'all' | 'concept' | 'traceback' | 'function';

export function GlossaryDrawer() {
  const { lang, t, glossaryOpen, setGlossaryOpen } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.title.en.toLowerCase().includes(q) ||
        entry.title.uz.toLowerCase().includes(q) ||
        entry.explanation.en.toLowerCase().includes(q) ||
        entry.explanation.uz.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <AnimatePresence>
      {glossaryOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.glossaryTitle}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={() => setGlossaryOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg h-full flex flex-col bg-[#FFFFFF] dark:bg-[#131620] border-l border-[#CBD5E1] dark:border-[#252B3B] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#CBD5E1] dark:border-[#252B3B]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-5 h-5 text-[#6E5BFF] dark:text-[#818CF8] shrink-0" />
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                  {t.glossaryTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGlossaryOpen(false)}
                aria-label={t.close}
                className="p-2 rounded-lg text-[#475569] dark:text-[#A8B5C8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Filter */}
            <div className="px-5 py-3.5 border-b border-[#CBD5E1] dark:border-[#252B3B] space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.glossarySearchPlaceholder}
                  aria-label={t.glossarySearchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0D12] text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#6E5BFF]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(
                  [
                    ['all', t.glossaryAll],
                    ['concept', t.glossaryConcepts],
                    ['function', t.glossaryFunctions],
                    ['traceback', t.glossaryTracebacks],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCategory(val)}
                    className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      category === val
                        ? 'bg-[#6E5BFF] text-white'
                        : 'text-[#475569] dark:text-[#A8B5C8] hover:bg-[#E2E8F0]/70 dark:hover:bg-[#1A1F2E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Entries */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {filtered.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-[#94A3B8] py-8 text-center">
                  {lang === 'uz'
                    ? "Hech qanday atama topilmadi."
                    : 'No matching glossary entries found.'}
                </p>
              ) : (
                filtered.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-mono text-sm font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
                        {entry.term}
                      </h3>
                      <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {entry.category === 'traceback'
                          ? t.glossaryTracebacks
                          : entry.category === 'function'
                            ? t.glossaryFunctions
                            : t.glossaryConcepts}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {entry.title[lang]}
                    </div>
                    <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                      {entry.explanation[lang]}
                    </p>
                    <pre className="rounded-lg bg-[#0F172A] text-[#E2E8F0] p-2.5 text-xs font-mono overflow-x-auto">
                      <code>{entry.example}</code>
                    </pre>
                    {entry.fixTip && (
                      <p className="text-xs text-[#B45309] dark:text-[#FBBF24] pt-1">
                        {entry.fixTip[lang]}
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ClipboardList, Play, X } from 'lucide-react';
import type { InstructorNotes } from '../types/lesson';
import { useApp } from '../context/AppContext';

interface InstructorNotesDrawerProps {
  notes: InstructorNotes;
  onLoadIntentionalError: (code: string) => void;
}

export function InstructorNotesDrawer({
  notes,
  onLoadIntentionalError,
}: InstructorNotesDrawerProps) {
  const { lang, t, notesOpen, setNotesOpen } = useApp();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {notesOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.instructorNotes}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={() => setNotesOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full flex flex-col bg-[#FFFFFF] dark:bg-[#131620] border-l border-[#CBD5E1] dark:border-[#252B3B] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#CBD5E1] dark:border-[#252B3B]">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-[#F59E0B]" />
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.instructorNotes}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setNotesOpen(false)}
                aria-label={t.close}
                className="p-2 rounded-lg text-[#475569] dark:text-[#A8B5C8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#6E5BFF] dark:text-[#818CF8]">
                  {t.notesHook}
                </h3>
                <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {notes.hook[lang]}
                </p>
              </section>

              <section className="space-y-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/8 p-4">
                <h3 className="text-sm font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  {t.notesIntentionalError}
                </h3>
                <div className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  {notes.intentionalError.title[lang]}
                </div>
                <pre className="rounded-lg bg-[#0B0D12] text-[#E2E8F0] p-3 text-xs font-mono overflow-x-auto">
                  <code>{notes.intentionalError.code}</code>
                </pre>
                <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A8B5C8]">
                  {notes.intentionalError.takeaway[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onLoadIntentionalError(notes.intentionalError.code);
                    setNotesOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t.loadInEditor}</span>
                </button>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.notesPacing}
                </h3>
                <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {notes.pacingCue[lang]}
                </p>
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.notesCommonQuestions}
                </h3>
                <div className="space-y-3">
                  {notes.commonQuestions.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[#CBD5E1] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0E111A] p-3 space-y-1"
                    >
                      <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {item.q[lang]}
                      </div>
                      <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A8B5C8]">
                        {item.a[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

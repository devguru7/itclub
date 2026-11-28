import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Keyboard, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SHORTCUTS = [
  { keys: 'Ctrl + Enter', en: 'Run & Auto-Check Python code', uz: 'Python kodini ishga tushirish va tekshirish', teacher: false },
  { keys: 'Shift + L', en: 'Toggle Obsidian Dark / Projector Light theme', uz: "Qorong'i / Yorug' mavzuni almashtirish", teacher: false },
  { keys: 'Shift + G', en: 'Open Bilingual Python & Error Glossary', uz: "Ikki tilli Python va xatolar lug'atini ochish", teacher: false },
  { keys: 'Shift + R', en: 'Reset current exercise to starter code', uz: 'Joriy topshiriqni boshlang‘ich kodga tiklash', teacher: false },
  { keys: 'Shift + Alt + T', en: 'Unlock / Exit Instructor Live Mode', uz: "O'qituvchi rejimini yoqish / o'chirish", teacher: true },
  { keys: 'Shift + P', en: 'Toggle Projector Mode (23px code, hidden sidebar)', uz: 'Proyektor rejimi (23px kod, keng ekran)', teacher: true },
  { keys: 'Shift + Q', en: 'Show Full-Screen Lesson QR Code', uz: 'Dars QR-kodini ekranga chiqarish', teacher: true },
  { keys: 'Shift + N', en: 'Open Private Instructor Cue Notes', uz: "O'qituvchi eslatmalarini ochish", teacher: true },
];

export function ShortcutsModal() {
  const { lang, t, shortcutsOpen, setShortcutsOpen } = useApp();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.shortcutsTitle}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
            onClick={() => setShortcutsOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Keyboard className="w-5 h-5 text-[#6E5BFF] dark:text-[#818CF8]" />
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.shortcutsTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                aria-label={t.close}
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#A8B5C8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.keys}
                  className="py-2.5 flex items-center justify-between gap-4"
                >
                  <span className="text-sm text-[#334155] dark:text-[#CBD5E1]">
                    {item[lang]}
                  </span>
                  <kbd className="px-2 py-1 rounded-md text-xs font-mono font-semibold bg-[#F1F5F9] dark:bg-[#0B0D12] border border-[#CBD5E1] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

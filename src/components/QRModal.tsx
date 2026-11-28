import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, QrCode, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { stripTeacherParam } from '../utils/lessonHelpers';

export function QRModal() {
  const { t, qrOpen, setQrOpen } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const studentUrl =
    typeof window !== 'undefined' ? stripTeacherParam(window.location.href) : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(studentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.qrModalTitle}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={() => setQrOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#CBD5E1] dark:border-[#252B3B] bg-[#FFFFFF] dark:bg-[#131620] p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#6E5BFF] dark:text-[#818CF8]">
                  <QrCode className="w-5 h-5" />
                  <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {t.qrModalTitle}
                  </h2>
                </div>
                <p className="text-sm text-[#475569] dark:text-[#A8B5C8]">
                  {t.qrModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label={t.close}
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#A8B5C8] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1A1F2E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center p-6 rounded-xl bg-white border border-[#CBD5E1]">
              <QRCodeSVG
                value={studentUrl || 'https://pystudio.vercel.app'}
                size={240}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#0F172A"
              />
            </div>

            <div className="space-y-2.5">
              <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B0D12] border border-[#CBD5E1] dark:border-[#252B3B] font-mono text-xs text-[#334155] dark:text-[#CBD5E1] truncate">
                {studentUrl}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#6E5BFF] to-[#3B82F6] hover:opacity-95 transition-opacity cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? t.copiedStudentLink : t.copyStudentLink}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OFFICIAL_LOGO_URL } from '../lib/constants';

const PRELOADER_SESSION_KEY = 'xaviera_editorial_intro_seen_v1';

export function PreloaderCurtain() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return !sessionStorage.getItem(PRELOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="xaviera-preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 1 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setVisible(false)}
          aria-hidden="true"
          className="fixed inset-0 z-[70] bg-[#14110F] flex flex-col items-center justify-center px-6 cursor-pointer select-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center gap-5"
          >
            <div className="bg-[#FAF7F2] px-7 py-4 border border-[#DE9433]/40">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </div>
            <div className="w-40 h-[1px] bg-white/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full bg-[#DE9433] origin-left"
              />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#E8C58E]">
              Tropicana · Yaoundé
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

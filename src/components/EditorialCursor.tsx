import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function EditorialCursor() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isAdmin || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(finePointer && !reducedMotion);
  }, [isAdmin]);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest('[data-cursor]') as HTMLElement | null;
      if (tagged) {
        const label = tagged.getAttribute('data-cursor') || '';
        setCursorLabel(label);
        setActive(true);
      } else {
        setCursorLabel('');
        setActive(false);
      }
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    const tick = () => {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[60] pointer-events-none flex items-center justify-center transition-[width,height,background-color,border-color] duration-200 ease-out rounded-full ${
        active
          ? 'w-20 h-20 bg-[#870B0B]/90 border border-[#DE9433] text-white shadow-lg'
          : 'w-5 h-5 border border-[#DE9433]/65 bg-transparent'
      }`}
    >
      {active && cursorLabel && (
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 text-center leading-none">
          {cursorLabel}
        </span>
      )}
    </div>
  );
}

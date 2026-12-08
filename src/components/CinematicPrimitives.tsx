import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SplitTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  immediate?: boolean;
  delay?: number;
}

export function SplitTextReveal({
  text,
  as = 'h2',
  className = '',
  immediate = false,
  delay = 0,
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const targets = el.querySelectorAll('.split-word-inner');
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.035,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.03,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [text, immediate, delay]);

  const Tag = as;

  return (
    <div ref={containerRef}>
      <Tag className={className} aria-label={text}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
          >
            <span className="split-word-inner inline-block">{word}</span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  revealMask?: boolean;
}

export function ParallaxFrame({
  children,
  className = '',
  speed = 10,
  revealMask = true,
}: ParallaxFrameProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      if (revealMask) {
        gsap.fromTo(
          outer,
          { clipPath: 'inset(6% 0% 6% 0%)', opacity: 0.85 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath,opacity',
            scrollTrigger: {
              trigger: outer,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      gsap.fromTo(
        inner,
        { yPercent: -speed / 2, scale: 1.09 },
        {
          yPercent: speed / 2,
          scale: 1.09,
          ease: 'none',
          scrollTrigger: {
            trigger: outer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [speed, revealMask]);

  return (
    <div ref={outerRef} className={`relative overflow-hidden ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

interface SequenceHeaderProps {
  indexLabel: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  action?: React.ReactNode;
}

export function SequenceHeader({
  indexLabel,
  title,
  subtitle,
  dark = false,
  action,
}: SequenceHeaderProps) {
  const lineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: line,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, line);

    return () => ctx.revert();
  }, []);

  return (
    <div className="mb-8 sm:mb-10 lg:mb-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 pb-5 sm:pb-6">
        <div className="max-w-2xl">
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.22em] mb-2.5 sm:mb-3 ${
              dark ? 'text-[#E8C58E]' : 'text-[#870B0B]'
            }`}
          >
            {indexLabel}
          </p>
          <SplitTextReveal
            text={title}
            as="h2"
            className={`font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-semibold tracking-tight leading-[1.08] text-balance ${
              dark ? 'text-[#FAF7F2]' : 'text-[#1E1B18]'
            }`}
          />
          {subtitle && (
            <p
              className={`mt-3 text-sm sm:text-base leading-relaxed ${
                dark ? 'text-[#D6CFC5]' : 'text-[#5C554E]'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div
        ref={lineRef}
        className={`h-[1px] w-full origin-left ${
          dark ? 'bg-white/15' : 'bg-black/10'
        }`}
      />
    </div>
  );
}

export function ScrollProgressLine() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const scrollMax = doc.scrollHeight - window.innerHeight;
      if (scrollMax <= 0) {
        setProgress(0);
      } else {
        setProgress(Math.min(Math.max(window.scrollY / scrollMax, 0), 1));
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[55] pointer-events-none bg-transparent"
    >
      <div
        className="h-full w-full bg-gradient-to-r from-[#870B0B] via-[#DE9433] to-[#870B0B] origin-left transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

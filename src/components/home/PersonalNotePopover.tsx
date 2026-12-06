'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ProfilePersonalNote } from '@/types/page';
import { useMessages } from '@/lib/i18n/useMessages';

interface PersonalNotePopoverProps {
  personalNote: ProfilePersonalNote;
}

const CONSTELLATION_STARS = [
  { cx: 16, cy: 12, r: 2.2, opacity: 1 },
  { cx: 30, cy: 19, r: 1.8, opacity: 0.95 },
  { cx: 46, cy: 38, r: 1.5, opacity: 0.75 },
  { cx: 66, cy: 43, r: 1.7, opacity: 0.85 },
  { cx: 88, cy: 35, r: 1.5, opacity: 0.75 },
  { cx: 106, cy: 24, r: 1.8, opacity: 0.95 },
  { cx: 124, cy: 10, r: 2.5, opacity: 1 },
  { cx: 86, cy: 19, r: 1.4, opacity: 0.7 },
  { cx: 56, cy: 21, r: 1.4, opacity: 0.7 },
];

function SymbolMark({ symbol, className }: { symbol: string; className?: string }) {
  if (symbol === '\u2651') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className || 'h-3.5 w-3.5 text-accent shrink-0'}
        aria-hidden="true"
      >
        <path d="M4 7.5 L6 7.5 L9.2 15.5 L12.4 7.5 C13.3 6.2 15.2 6.8 15.2 9.2 L15.2 16.2 C15.2 18.4 13.6 19.8 11.8 19.8" />
        <circle cx="17.6" cy="15.8" r="2.4" />
      </svg>
    );
  }

  return (
    <span className="text-accent leading-none shrink-0" aria-hidden="true">
      {symbol}
    </span>
  );
}

export default function PersonalNotePopover({ personalNote }: PersonalNotePopoverProps) {
  const messages = useMessages();
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative flex justify-center mb-6 print:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
          isOpen
            ? 'bg-white dark:bg-slate-900 border-accent/60 text-primary shadow-sm'
            : 'bg-neutral-100/80 dark:bg-neutral-800/80 border-neutral-200/80 dark:border-slate-700/70 text-neutral-600 dark:text-slate-300 hover:text-primary hover:border-accent/50'
        }`}
      >
        <SymbolMark symbol={personalNote.symbol} className="h-3.5 w-3.5 text-accent shrink-0" />
        <span>{personalNote.trigger_label}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={popoverId}
            role="region"
            aria-label={personalNote.badge}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.16 }}
            className="absolute bottom-full mb-2.5 left-0 w-full z-20"
          >
            <div className="relative rounded-xl border border-accent/35 dark:border-accent/40 bg-white dark:bg-slate-900 p-4 shadow-xl text-left space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SymbolMark symbol={personalNote.symbol} className="h-4 w-4 text-accent shrink-0" />
                  <span className="text-xs font-semibold tracking-wide text-primary truncate">
                    {personalNote.badge}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  aria-label={messages.projects.close}
                  className="p-1.5 -m-1.5 rounded-md text-neutral-600 dark:text-slate-300 hover:text-primary hover:bg-neutral-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <svg viewBox="0 0 140 52" className="w-full h-11 text-accent" aria-hidden="true">
                <polyline
                  points="16,12 30,19 46,38 66,43 88,35 106,24 124,10 86,19 56,21 30,19"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.42"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {CONSTELLATION_STARS.map((star, idx) => (
                  <circle
                    key={idx}
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r}
                    fill="currentColor"
                    fillOpacity={star.opacity}
                  />
                ))}
              </svg>

              <p className="text-xs leading-relaxed text-neutral-700 dark:text-slate-200">
                {personalNote.quote}
              </p>

              {personalNote.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {personalNote.tags.map((tag, index) => (
                    <span
                      key={tag}
                      className={
                        index === 0
                          ? 'px-2 py-0.5 rounded-full text-xs bg-accent/12 text-accent-dark dark:text-accent font-medium'
                          : 'px-2 py-0.5 rounded-full text-xs border border-neutral-200 dark:border-slate-700 text-neutral-600 dark:text-slate-300'
                      }
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute top-full left-1/2 -translate-x-1/2 -mt-[5px] w-2.5 h-2.5 rotate-45 bg-white dark:bg-slate-900 border-r border-b border-accent/35 dark:border-accent/40"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ProfilePersonalNote } from '@/types/page';
import { useMessages } from '@/lib/i18n/useMessages';

interface PersonalNotePopoverProps {
  personalNote: ProfilePersonalNote;
  children?: React.ReactNode;
}

const CONSTELLATION_STARS = [
  { cx: 65, cy: 21, r: 1.55, opacity: 0.9 },
  { cx: 82, cy: 39, r: 1.35, opacity: 0.72 },
  { cx: 103, cy: 44, r: 1.55, opacity: 0.85 },
  { cx: 126, cy: 37, r: 1.35, opacity: 0.75 },
  { cx: 145, cy: 28, r: 1.35, opacity: 0.75 },
  { cx: 158, cy: 19, r: 1.6, opacity: 0.9 },
  { cx: 128, cy: 20, r: 1.25, opacity: 0.65 },
  { cx: 94, cy: 22, r: 1.25, opacity: 0.65 },
];

const FIELD_STARS = [
  { cx: 26, cy: 16, r: 0.8, opacity: 0.24 },
  { cx: 42, cy: 42, r: 0.7, opacity: 0.2 },
  { cx: 182, cy: 40, r: 0.75, opacity: 0.22 },
  { cx: 196, cy: 15, r: 0.85, opacity: 0.25 },
];

function SymbolMark({ symbol, className }: { symbol: string; className?: string }) {
  if (symbol === '\u2651') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className || 'h-3.5 w-3.5 text-accent shrink-0'}
        aria-hidden="true"
      >
        <path d="M3.5 7.5 L5.2 7.5 L8.5 15.5 L11.8 7.5 C12.6 5.8 15 6.2 15 8.8 L15 16.5 C15 18.7 13.3 20 11.3 20" />
        <circle cx="17.8" cy="15.2" r="2.75" />
      </svg>
    );
  }

  return (
    <span className="text-accent leading-none shrink-0" aria-hidden="true">
      {symbol}
    </span>
  );
}

export default function PersonalNotePopover({ personalNote, children }: PersonalNotePopoverProps) {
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

  const footnoteParts = personalNote.footnote
    ? personalNote.footnote.split('·').map((part) => part.trim()).filter(Boolean)
    : [];

  return (
    <div ref={containerRef} className="mb-6">
      <div className="relative">
        {children && (
          <div
            aria-hidden={isOpen || undefined}
            className={`transition-all duration-200 print:!opacity-100 print:!scale-100 ${
              isOpen ? 'opacity-0 scale-[0.98] pointer-events-none select-none' : 'opacity-100 scale-100'
            }`}
          >
            {children}
          </div>
        )}

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={popoverId}
              role="region"
              aria-label={personalNote.badge}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={children ? 'absolute inset-0 z-10 flex print:hidden' : 'relative z-10 flex print:hidden'}
            >
              <div className="w-full h-full rounded-lg px-4 py-3.5 flex flex-col justify-between text-left bg-gradient-to-b from-white via-slate-50/95 to-slate-100/90 dark:from-slate-800 dark:via-slate-800/95 dark:to-slate-900/95 border border-accent/30 dark:border-accent/25 shadow-sm dark:shadow-lg ring-1 ring-inset ring-accent/10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-accent/12 text-accent-dark dark:text-accent shrink-0">
                      <SymbolMark symbol={personalNote.symbol} className="h-3.5 w-3.5" />
                    </span>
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
                    className="p-1.5 -m-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-primary hover:bg-slate-200/60 dark:hover:bg-slate-700/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <svg viewBox="0 0 220 52" className="w-full h-9 text-accent select-none shrink-0" aria-hidden="true">
                  <ellipse cx="110" cy="26" rx="76" ry="20" fill="currentColor" fillOpacity="0.05" />
                  <path
                    d="M 16 39 Q 110 13 204 33"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.18"
                    strokeWidth="0.75"
                    strokeDasharray="2 3"
                  />
                  {FIELD_STARS.map((star, idx) => (
                    <circle
                      key={`field-${idx}`}
                      cx={star.cx}
                      cy={star.cy}
                      r={star.r}
                      fill="currentColor"
                      fillOpacity={star.opacity}
                    />
                  ))}
                  <polyline
                    points="52,14 65,21 82,39 103,44 126,37 145,28 158,19 170,11"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.55"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="170,11 128,20 94,22 65,21"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.32"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {CONSTELLATION_STARS.map((star, idx) => (
                    <circle
                      key={`star-${idx}`}
                      cx={star.cx}
                      cy={star.cy}
                      r={star.r}
                      fill="currentColor"
                      fillOpacity={star.opacity}
                    />
                  ))}
                  {/* Primary anchor stars with soft halo & 4-point glint */}
                  <circle cx="52" cy="14" r="4" fill="currentColor" fillOpacity="0.14" />
                  <path
                    d="M 52 9.8 L 52.8 13.2 L 56.2 14 L 52.8 14.8 L 52 18.2 L 51.2 14.8 L 47.8 14 L 51.2 13.2 Z"
                    fill="currentColor"
                  />
                  <circle cx="170" cy="11" r="4.5" fill="currentColor" fillOpacity="0.16" />
                  <path
                    d="M 170 6.2 L 170.9 10.1 L 174.8 11 L 170.9 11.9 L 170 15.8 L 169.1 11.9 L 165.2 11 L 169.1 10.1 Z"
                    fill="currentColor"
                  />
                </svg>

                <p className="text-xs leading-normal text-slate-700 dark:text-slate-200">
                  {personalNote.quote}
                </p>

                {footnoteParts.length > 0 && (
                  <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/60 text-xs leading-tight text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    {footnoteParts.map((part, index) => (
                      <span key={`${part}-${index}`} className="inline-flex items-center gap-1.5">
                        {index > 0 && (
                          <span className="text-accent opacity-75" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span>{part}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={`${children ? 'mt-3' : ''} flex justify-center print:hidden`}>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={popoverId}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            isOpen
              ? 'bg-slate-100 dark:bg-slate-800/90 border-accent/35 text-primary'
              : 'bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/70 border-slate-200/70 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary hover:border-accent/40'
          }`}
        >
          <SymbolMark symbol={personalNote.symbol} className="h-3.5 w-3.5 text-accent shrink-0" />
          <span>{personalNote.trigger_label}</span>
        </button>
      </div>
    </div>
  );
}

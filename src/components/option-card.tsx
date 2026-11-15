import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, X } from 'lucide-react';

import type { Lang } from '@/data/types';
import { cn } from '@/lib/utils';
import { RichText } from './rich-text';

export type OptionState = 'idle' | 'correct' | 'incorrect' | 'reveal' | 'muted' | 'chosen';

const EN_LETTERS = ['A', 'B', 'C', 'D'];
const BN_LETTERS = ['ক', 'খ', 'গ', 'ঘ'];

const CARD: Record<OptionState, string> = {
  idle: 'border-paper-300 bg-paper-50 text-paper-ink hover:border-brand-500/70 hover:bg-white',
  correct: 'border-success bg-success/15 text-paper-ink',
  incorrect: 'border-flag-red bg-flag-red/12 text-paper-ink',
  reveal: 'border-success border-dashed bg-success/10 text-paper-ink',
  muted: 'border-paper-200 bg-paper-100/70 text-paper-muted opacity-70',
  chosen: 'border-brand-500 bg-brand-50 text-paper-ink',
};

const BADGE: Record<OptionState, string> = {
  idle: 'bg-paper-ink/10 text-paper-ink',
  correct: 'bg-success text-white',
  incorrect: 'bg-flag-red text-white',
  reveal: 'bg-success/20 text-success',
  muted: 'bg-paper-ink/10 text-paper-muted',
  chosen: 'bg-brand-500 text-white',
};

export function OptionCard({
  index,
  text,
  label,
  lang,
  state,
  disabled,
  onSelect,
}: {
  index: number;
  /** option HTML as printed in the paper */
  text: string;
  /** plain-text projection for the accessible name */
  label: string;
  lang: Lang;
  state: OptionState;
  disabled?: boolean;
  onSelect: (index: number) => void;
}) {
  const reduce = useReducedMotion();
  const letter = (lang === 'bn' ? BN_LETTERS : EN_LETTERS)[index] ?? `${index + 1}`;
  const interactive = state === 'idle' && !disabled;
  const showCheck = state === 'correct' || state === 'reveal';
  const showCross = state === 'incorrect';

  return (
    <motion.button
      type="button"
      layout={!reduce}
      disabled={!interactive}
      aria-label={`${letter}. ${label}`}
      onClick={() => interactive && onSelect(index)}
      whileHover={interactive && !reduce ? { y: -2 } : undefined}
      whileTap={interactive && !reduce ? { scale: 0.985 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={cn(
        'ring-focus group flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition-colors sm:px-4 sm:py-3.5',
        CARD[state],
        interactive ? 'cursor-pointer' : 'cursor-default',
      )}
    >
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors sm:size-9',
          BADGE[state],
        )}
      >
        {letter}
      </span>
      <RichText
        as="span"
        html={text}
        className="flex-1 text-[15px] leading-snug font-medium sm:text-base"
      />
      <AnimatePresence mode="wait" initial={false}>
        {showCheck && (
          <motion.span
            key="check"
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-white"
          >
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        )}
        {showCross && (
          <motion.span
            key="cross"
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-flag-red text-white"
          >
            <X className="size-4" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
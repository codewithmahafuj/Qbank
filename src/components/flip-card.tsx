import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, RotateCw, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Difficulty, Lang, Question } from '@/data/types';
import type { AnswerState } from '@/store/session';
import { pick, pickList } from '@/lib/format';
import { cn } from '@/lib/utils';
import { OptionCard, type OptionState } from './option-card';
import { SubjectChip } from './subject-chip';
import { subjectColor } from './subject-icon';

const EN_LETTERS = ['A', 'B', 'C', 'D'];
const BN_LETTERS = ['ক', 'খ', 'গ', 'ঘ'];
const DIFF_LEVEL: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

function DifficultyMeter({ level, lang }: { level: Difficulty; lang: Lang }) {
  const { t } = useTranslation();
  const n = DIFF_LEVEL[level];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-paper-muted">
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 w-4 rounded-full',
              i < n ? 'bg-brand-500' : 'bg-paper-ink/15',
            )}
          />
        ))}
      </span>
      {t(`difficulty.${level}`)}
      <span className="sr-only">{lang}</span>
    </span>
  );
}

function optionStateFor(
  i: number,
  answer: number,
  selected: number | null,
  answered: boolean,
): OptionState {
  if (!answered) return 'idle';
  if (i === answer) return i === selected ? 'correct' : 'reveal';
  if (i === selected) return 'incorrect';
  return 'muted';
}

export function FlipCard({
  question,
  answer,
  lang,
  flipped,
  onToggleFlip,
  onSelect,
}: {
  question: Question;
  answer: AnswerState | null;
  lang: Lang;
  flipped: boolean;
  onToggleFlip: () => void;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const answered = answer != null;
  const options = pickList(question.options, lang);
  const correctText = options[question.answer] ?? '';
  const letters = lang === 'bn' ? BN_LETTERS : EN_LETTERS;
  const accent = subjectColor(question.subject);

  const faceClass =
    'paper relative flex flex-col rounded-[var(--radius-card)] p-5 sm:p-7';

  const front = (
    <div
      data-face="front"
      className={cn(faceClass, answered && 'cursor-pointer')}
      onClick={() => answered && onToggleFlip()}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <SubjectChip id={question.subject} lang={lang} />
        <span className="shrink-0">
          <DifficultyMeter level={question.difficulty} lang={lang} />
        </span>
      </div>

      <h2 className="font-display text-xl leading-snug font-bold text-paper-ink text-balance sm:text-2xl">
        {pick(question.prompt, lang)}
      </h2>

      <div className="mt-5 grid gap-2.5">
        {options.map((text, i) => (
          <div key={i} onClick={(e) => e.stopPropagation()}>
            <OptionCard
              index={i}
              text={text}
              lang={lang}
              state={optionStateFor(i, question.answer, answer?.selectedIndex ?? null, answered)}
              disabled={answered}
              onSelect={onSelect}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex min-h-6 items-center gap-2 text-sm">
        <AnimatePresence mode="wait" initial={false}>
          {answered ? (
            <motion.button
              key="reveal"
              type="button"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFlip();
              }}
              className="ring-focus inline-flex items-center gap-2 rounded-full bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-paper-50 transition-colors hover:bg-brand-500"
            >
              <RotateCw className="size-4" strokeWidth={2.4} />
              {t('practice.reveal')}
            </motion.button>
          ) : (
            <motion.span
              key="hint"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-paper-muted"
            >
              {t('practice.tapToAnswer')}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* corner dog-ear */}
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 size-8 rounded-tr-card"
        style={{
          background: `linear-gradient(225deg, color-mix(in srgb, ${accent} 30%, transparent), transparent 60%)`,
        }}
      />
    </div>
  );

  const back = (
    <div
      data-face="back"
      className={cn(faceClass, 'h-full cursor-pointer overflow-y-auto')}
      onClick={onToggleFlip}
      style={{
        backgroundImage: `radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, ${accent} 12%, transparent), transparent 55%)`,
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <SubjectChip id={question.subject} lang={lang} />
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
          <Check className="size-3.5" strokeWidth={3} />
          {t('practice.correctAnswer')}
        </span>
      </div>

      <div className="rounded-2xl border-2 border-success bg-success/10 p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success text-sm font-bold text-white">
            {letters[question.answer]}
          </span>
          <span className="text-lg font-semibold text-paper-ink">
            {correctText}
          </span>
        </div>
      </div>

      {answered && answer?.selectedIndex !== question.answer && (
        <p className="mt-3 flex items-center gap-2 text-sm text-paper-muted">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-flag-red/12 px-2 py-0.5 font-medium text-flag-red">
            {t('practice.yourAnswer')}: {letters[answer?.selectedIndex ?? 0]}
          </span>
          <span className="truncate">
            {options[answer?.selectedIndex ?? 0]}
          </span>
        </p>
      )}

      <div className="mt-5">
        <h3 className="font-display text-sm font-semibold tracking-wide text-brand-600 uppercase">
          {t('practice.explanation')}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-paper-ink/90 text-pretty sm:text-base">
          {pick(question.explanation, lang)}
        </p>
      </div>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFlip();
          }}
          className="ring-focus inline-flex items-center gap-2 rounded-full border border-paper-300 bg-paper-50 px-3.5 py-1.5 text-sm font-semibold text-paper-ink transition-colors hover:bg-white"
        >
          <Undo2 className="size-4" strokeWidth={2.4} />
          {t('practice.flipBack')}
        </button>
      </div>
    </div>
  );

  if (reduce) {
    return (
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={flipped ? 'back' : 'front'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {flipped ? back : front}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Each face carries its own rotation so backface culling stays reliable and
  // the absolute back face always covers the front's full box.
  return (
    <div className="perspective-1200 relative">
      <motion.div
        className="backface-hidden"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: flipped ? 'none' : 'auto' }}
      >
        {front}
      </motion.div>
      <motion.div
        className="backface-hidden absolute inset-0"
        animate={{ rotateY: flipped ? 0 : -180 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: flipped ? 'auto' : 'none' }}
      >
        {back}
      </motion.div>
    </div>
  );
}
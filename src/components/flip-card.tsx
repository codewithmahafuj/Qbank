import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Transition } from 'motion/react';
import { Check, HelpCircle, RotateCw, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Lang, Question } from '@/data/types';
import type { AnswerState } from '@/store/session';
import { fmtInt } from '@/lib/format';
import { cn } from '@/lib/utils';
import { OptionCard, type OptionState } from './option-card';
import { RichText } from './rich-text';
import { SubjectChip } from './subject-chip';
import { subjectColor } from './subject-icon';

const EN_LETTERS = ['A', 'B', 'C', 'D'];
const BN_LETTERS = ['ক', 'খ', 'গ', 'ঘ'];

function optionStateFor(
  i: number,
  answer: number | null,
  selected: number | null,
  answered: boolean,
): OptionState {
  if (!answered) return 'idle';
  if (answer === null) return i === selected ? 'chosen' : 'muted';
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
  // A card that is entering or leaving the deck must never rotate: navigation
  // travels the whole card, flipping belongs to the settled card only. Snapping
  // also freezes any in-flight flip the moment the user navigates away.
  const isPresent = useIsPresent();
  const flipTransition: Transition = isPresent
    ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
    : { duration: 0 };
  const answered = answer != null;
  const options = question.options;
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
        <span className="shrink-0 rounded-full bg-paper-ink/6 px-2.5 py-1 text-xs font-semibold text-paper-muted">
          {t('practice.questionLabel', { index: fmtInt(question.number, lang) })}
        </span>
      </div>

      <RichText
        html={question.prompt}
        className="font-display text-xl leading-snug font-bold text-paper-ink text-balance sm:text-2xl"
      />

      <div className="mt-5 grid gap-2.5">
        {options.map((html, i) => (
          <div key={i} onClick={(e) => e.stopPropagation()}>
            <OptionCard
              index={i}
              text={html}
              label={question.optionsText[i] ?? ''}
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
        {question.answer === null ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-info/15 px-2.5 py-1 text-xs font-semibold text-info">
            <HelpCircle className="size-3.5" strokeWidth={2.6} />
            {t('practice.noKey')}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
            <Check className="size-3.5" strokeWidth={3} />
            {t('practice.correctAnswer')}
          </span>
        )}
      </div>

      {question.answer === null ? (
        <div className="rounded-2xl border-2 border-info bg-info/10 p-4">
          <p className="text-sm leading-relaxed font-medium text-paper-ink">
            {t('practice.noKeyBody')}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-success bg-success/10 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success text-sm font-bold text-white">
              {letters[question.answer]}
            </span>
            <RichText
              as="span"
              html={options[question.answer] ?? ''}
              className="text-lg font-semibold text-paper-ink"
            />
          </div>
        </div>
      )}

      {answered && question.answer !== null && answer?.selectedIndex !== question.answer && (
        <p className="mt-3 flex items-center gap-2 text-sm text-paper-muted">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-flag-red/12 px-2 py-0.5 font-medium text-flag-red">
            {t('practice.yourAnswer')}: {letters[answer?.selectedIndex ?? 0]}
          </span>
          <span className="truncate">
            {question.optionsText[answer?.selectedIndex ?? 0]}
          </span>
        </p>
      )}
      {answered && question.answer === null && (
        <p className="mt-3 flex items-center gap-2 text-sm text-paper-muted">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-ink/8 px-2 py-0.5 font-medium text-paper-ink">
            {t('practice.yourAnswer')}: {letters[answer?.selectedIndex ?? 0]}
          </span>
          <span className="truncate">
            {question.optionsText[answer?.selectedIndex ?? 0]}
          </span>
        </p>
      )}

      <div className="mt-5">
        <h3 className="font-display text-sm font-semibold tracking-wide text-brand-600 uppercase">
          {t('practice.explanation')}
        </h3>
        {question.explanation ? (
          <RichText
            html={question.explanation}
            className="mt-2 text-[15px] leading-relaxed text-paper-ink/90 text-pretty sm:text-base"
          />
        ) : (
          <p className="mt-2 text-sm text-paper-muted">{t('practice.noExplanation')}</p>
        )}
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
            transition={{ duration: isPresent ? 0.18 : 0 }}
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
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={flipTransition}
        style={{ pointerEvents: flipped ? 'none' : 'auto' }}
      >
        {front}
      </motion.div>
      <motion.div
        className="backface-hidden absolute inset-0"
        initial={false}
        animate={{ rotateY: flipped ? 0 : -180 }}
        transition={flipTransition}
        style={{ pointerEvents: flipped ? 'auto' : 'none' }}
      >
        {back}
      </motion.div>
    </div>
  );
}
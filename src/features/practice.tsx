import * as React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { LiquidButton } from '@/components/animate-ui/buttons/liquid';
import { Completion } from '@/components/completion';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FilterDrawer } from '@/components/filter-drawer';
import { FlipCard } from '@/components/flip-card';
import { KeyboardHints } from '@/components/keyboard-hints';
import { ProgressHeader } from '@/components/progress-header';
import { useLanguage } from '@/i18n';
import { hasBooted } from '@/lib/boot';
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/utils';
import { selectCurrent, useSession } from '@/store/session';

/* Whole-card travel: the deck slides as one object, direction-aware.
 * Rotation is deliberately absent — flipping belongs to the reveal only. */
const cardVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 56, scale: 0.97 }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir * -56,
    scale: 0.97,
    transition: { duration: 0.25, ease: [0.4, 0, 1, 1] },
  }),
};

const cardVariantsReduced: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export function Practice() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const state = useSession();
  const { question, index, total, answer } = selectCurrent(state);
  const answered = answer != null;
  const isLast = index >= total - 1;
  const reduce = useReducedMotion();

  const [filterOpen, setFilterOpen] = React.useState(false);
  const [quitOpen, setQuitOpen] = React.useState(false);

  // Flip state belongs to one card only. Syncing during render (not in an
  // effect) guarantees the entering card never inherits the old card's face,
  // while AnimatePresence keeps the exiting card frozen on its own face.
  const qid = question?.id ?? null;
  const [card, setCard] = React.useState<{
    id: string | null;
    index: number;
    dir: 1 | -1;
    flipped: boolean;
  }>({ id: null, index: 0, dir: 1, flipped: false });
  if (card.id !== qid) {
    setCard({ id: qid, index, dir: index >= card.index ? 1 : -1, flipped: false });
  }
  const flipped = card.id === qid && card.flipped;

  const toggleFlip = React.useCallback(() => {
    if (answered) setCard((c) => ({ ...c, flipped: !c.flipped }));
  }, [answered]);

  // keyboard shortcuts
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (filterOpen || quitOpen) return;
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      const s = useSession.getState();
      if (s.status !== 'active') return;
      const cur = selectCurrent(s);
      const isAnswered = cur.answer != null;
      if (['1', '2', '3', '4'].includes(e.key)) {
        if (!isAnswered) {
          e.preventDefault();
          s.answer(Number(e.key) - 1);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        if (isAnswered) {
          e.preventDefault();
          setCard((c) => ({ ...c, flipped: !c.flipped }));
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        s.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        s.prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filterOpen, quitOpen]);

  if (state.status === 'idle') return <Navigate to="/" replace />;
  if (state.status === 'complete') return <Completion />;

  if (total === 0 || !question) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <EmptyState
          icon={SearchX}
          title={t('empty.title')}
          body={t('empty.body')}
          actionLabel={t('empty.action')}
          onAction={() => state.applySubjects([])}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6 sm:gap-5">
      <ProgressHeader
        onExit={() => setQuitOpen(true)}
        onOpenFilter={() => setFilterOpen(true)}
      />

      <AnimatePresence mode="wait" custom={card.dir} initial={!hasBooted()}>
        <motion.div
          key={question.id}
          custom={card.dir}
          variants={reduce ? cardVariantsReduced : cardVariants}
          initial="enter"
          animate="center"
          exit="exit"
        >
          <FlipCard
            question={question}
            answer={answer}
            lang={lang}
            flipped={flipped}
            onToggleFlip={toggleFlip}
            onSelect={state.answer}
          />
        </motion.div>
      </AnimatePresence>

      {/* navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={state.prev}
          disabled={index === 0}
          className={buttonStyles('secondary', 'md')}
        >
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">{t('practice.prev')}</span>
        </button>

        <span
          className={cn(
            'text-xs font-medium transition-colors',
            answered ? 'text-success' : 'text-muted-foreground',
          )}
        >
          {answered ? (
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5" strokeWidth={3} />
              {t('practice.locked')}
            </span>
          ) : (
            t('practice.left', { count: (total - index) })
          )}
        </span>

        <LiquidButton
          onClick={state.next}
          className="h-11 gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(37,99,235,0.6)] hover:text-white [--liquid-button-background-color:var(--color-brand-500)] [--liquid-button-color:var(--color-ink-900)]"
        >
          {isLast ? t('practice.finish') : t('practice.next')}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </LiquidButton>
      </div>

      <KeyboardHints />

      <FilterDrawer open={filterOpen} onClose={() => setFilterOpen(false)} />
      <ConfirmDialog
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        onConfirm={() => {
          setQuitOpen(false);
          navigate('/');
        }}
        title={t('quit.title')}
        body={t('quit.body')}
        confirmLabel={t('quit.confirm')}
        cancelLabel={t('quit.cancel')}
      />
    </div>
  );
}
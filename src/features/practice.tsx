import * as React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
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
import { buttonStyles } from '@/lib/button-styles';
import { cn } from '@/lib/utils';
import { selectCurrent, useSession } from '@/store/session';

export function Practice() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const state = useSession();
  const { question, index, total, answer } = selectCurrent(state);
  const answered = answer != null;
  const isLast = index >= total - 1;

  const [flipped, setFlipped] = React.useState(false);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [quitOpen, setQuitOpen] = React.useState(false);

  // reset the card to its question face whenever we move to a new card
  React.useEffect(() => {
    setFlipped(false);
  }, [index, question?.id]);

  const toggleFlip = React.useCallback(() => {
    if (answered) setFlipped((f) => !f);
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
          setFlipped((f) => !f);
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

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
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
          className="h-11 gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(37,99,235,0.6)] hover:text-white [--liquid-button-background-color:var(--color-brand-500)] [--liquid-button-color:var(--color-brand-400)]"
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
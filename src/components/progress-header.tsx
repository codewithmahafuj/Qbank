import { motion } from 'motion/react';
import { LogOut, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getPaper } from '@/data/papers';
import { useLanguage } from '@/i18n';
import { fmtInt, pick } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSession } from '@/store/session';

/** Above this deck size a segmented tracker becomes unreadable; use a bar. */
const SEGMENT_LIMIT = 40;

export function ProgressHeader({
  onExit,
  onOpenFilter,
}: {
  onExit: () => void;
  onOpenFilter: () => void;
}) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const paperId = useSession((s) => s.paperId);
  const orderedIds = useSession((s) => s.orderedIds);
  const answers = useSession((s) => s.answers);
  const cursor = useSession((s) => s.cursor);
  const activeSubjects = useSession((s) => s.activeSubjects);
  const jumpTo = useSession((s) => s.jumpTo);

  const paper = getPaper(paperId);
  const total = orderedIds.length;
  const answered = orderedIds.filter((id) => answers[id]).length;
  const pct = total ? Math.round((answered / total) * 100) : 0;
  const subjectCount = activeSubjects.length;

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-[var(--shadow-card)] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          aria-label={t('practice.exit')}
          className="ring-focus inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-paper-200 hover:text-foreground"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">{t('practice.exit')}</span>
        </button>

        <div className="flex flex-col items-center leading-tight">
          <span className="font-display text-lg font-bold text-foreground">
            {t('practice.of', {
              index: fmtInt(cursor + 1, lang),
              total: fmtInt(total, lang),
            })}
          </span>
          {paper && (
            <span className="text-[11px] text-muted-foreground">
              {pick(paper.label, lang)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenFilter}
          aria-label={t('filter.title')}
          className="ring-focus relative inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-paper-100"
        >
          <SlidersHorizontal className="size-4" />
          <span className="hidden sm:inline">{t('filter.title')}</span>
          {subjectCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {fmtInt(subjectCount, lang)}
            </span>
          )}
        </button>
      </div>

      {/* segmented tracker for small decks, continuous bar for full papers */}
      {total <= SEGMENT_LIMIT ? (
        <div className="mt-3 flex items-center gap-1">
          {orderedIds.map((id, i) => {
            const a = answers[id];
            const isCurrent = i === cursor;
            const tone = a
              ? a.correct === null
                ? 'bg-info'
                : a.correct
                  ? 'bg-success'
                  : 'bg-flag-red'
              : 'bg-paper-300';
            return (
              <button
                key={id}
                type="button"
                onClick={() => jumpTo(i)}
                title={`${t('practice.questionLabel', { index: fmtInt(i + 1, lang) })}`}
                aria-label={`${t('practice.questionLabel', { index: fmtInt(i + 1, lang) })}${a ? (a.correct === null ? ` — ${t('practice.noKey')}` : a.correct ? ` — ${t('practice.correct')}` : ` — ${t('practice.incorrect')}`) : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                className="group relative h-2.5 flex-1 overflow-visible rounded-full"
              >
                <span
                  className={cn(
                    'block h-full w-full rounded-full transition-colors',
                    tone,
                    !a && 'group-hover:bg-brand-300',
                  )}
                />
                {isCurrent && (
                  <motion.span
                    layoutId="progress-current"
                    className="absolute -inset-x-0.5 -inset-y-1 rounded-full ring-2 ring-primary"
                    transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div
          role="progressbar"
          aria-label={t('practice.progress')}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answered}
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-paper-300"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-brand-400 to-brand-500 transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>
          {t('practice.answeredCount', {
            done: fmtInt(answered, lang),
            total: fmtInt(total, lang),
          })}
        </span>
        <span>{fmtInt(pct, lang)}%</span>
      </div>
    </div>
  );
}
import * as React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Check, Circle, HelpCircle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { RichText } from '@/components/rich-text';
import { SubjectChip } from '@/components/subject-chip';
import { getPaper } from '@/data/papers';
import { useLanguage } from '@/i18n';
import { buttonStyles } from '@/lib/button-styles';
import { fmtInt } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSession } from '@/store/session';

type Tab = 'all' | 'incorrect' | 'skipped';
const EN_LETTERS = ['A', 'B', 'C', 'D'];
const BN_LETTERS = ['ক', 'খ', 'গ', 'ঘ'];

export function Review() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const status = useSession((s) => s.status);
  const paperId = useSession((s) => s.paperId);
  const orderedIds = useSession((s) => s.orderedIds);
  const answers = useSession((s) => s.answers);
  const paper = getPaper(paperId);

  const [tab, setTab] = React.useState<Tab>('all');

  if (status !== 'complete' || !paper) {
    return <Navigate to={status === 'idle' ? '/' : '/practice'} replace />;
  }

  const letters = lang === 'bn' ? BN_LETTERS : EN_LETTERS;
  const items = orderedIds
    .map((id) => {
      const q = paper.questions.find((x) => x.id === id)!;
      const a = answers[id] ?? null;
      const state: Tab = !a
        ? 'skipped'
        : a.correct === false
          ? 'incorrect'
          : 'all';
      return { q, a, state };
    })
    .filter((x) => x.q);

  const incorrectCount = items.filter((x) => x.state === 'incorrect').length;
  const skippedCount = items.filter((x) => x.state === 'skipped').length;
  const visible = items.filter((x) => tab === 'all' || x.state === tab);

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: t('review.title'), count: items.length },
    { id: 'incorrect', label: t('completion.incorrect'), count: incorrectCount },
    { id: 'skipped', label: t('completion.skipped'), count: skippedCount },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <button
        type="button"
        onClick={() => navigate('/practice')}
        className={buttonStyles('ghost', 'sm', 'mb-4')}
      >
        <ArrowLeft className="size-4" />
        {t('review.back')}
      </button>

      <h1 className="font-display text-3xl font-bold text-foreground">
        {t('review.title')}
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{t('review.subtitle')}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setTab(tb.id)}
            className={cn(
              'ring-focus inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              tab === tb.id
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-border bg-card text-muted-foreground hover:bg-paper-100 hover:text-foreground',
            )}
          >
            {tb.label}
            <span
              className={cn(
                'flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold',
                tab === tb.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-paper-200 text-muted-foreground',
              )}
            >
              {fmtInt(tb.count, lang)}
            </span>
          </button>
        ))}
      </div>

      <div className="relative mt-6 flex flex-col">
        {visible.length === 0 && (
          <div className="card-soft rounded-2xl p-8 text-center text-sm text-muted-foreground">
            {t('completion.perfect')}
          </div>
        )}
        {visible.map(({ q, a, state }, i) => {
          const isLast = i === visible.length - 1;
          const badge =
            state === 'skipped'
              ? { icon: Circle, tone: 'var(--color-muted-foreground)', label: t('practice.skipped') }
              : a?.correct === null
                ? { icon: HelpCircle, tone: 'var(--color-info)', label: t('practice.noKey') }
                : a?.correct
                  ? { icon: Check, tone: 'var(--color-success)', label: t('practice.correct') }
                  : { icon: X, tone: 'var(--color-flag-red)', label: t('practice.incorrect') };
          const BadgeIcon = badge.icon;
          return (
            <motion.article
              key={q.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.2) }}
              className="flex gap-3 sm:gap-4"
            >
              {/* timeline rail */}
              <div className="flex flex-col items-center">
                <span
                  className="z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 bg-card shadow-(--shadow-card)"
                  style={{ borderColor: badge.tone, color: badge.tone }}
                >
                  <BadgeIcon className="size-4" strokeWidth={2.6} />
                </span>
                {!isLast && <span className="w-0.5 flex-1 rounded-full bg-paper-300" />}
              </div>

              <div className={cn('card-soft min-w-0 flex-1 rounded-2xl p-5', !isLast && 'mb-5')}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-display text-sm font-bold text-muted-foreground">
                      {fmtInt(q.number, lang)}
                    </span>
                    <SubjectChip id={q.subject} lang={lang} size="sm" />
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{
                      color: badge.tone,
                      backgroundColor: `color-mix(in srgb, ${badge.tone} 14%, transparent)`,
                    }}
                  >
                    <BadgeIcon className="size-3.5" strokeWidth={2.6} />
                    {badge.label}
                  </span>
                </div>

                <RichText
                  html={q.prompt}
                  className="mt-3 font-display text-lg leading-snug font-bold text-foreground"
                />

                <div className="mt-3 flex flex-col gap-1.5 text-sm">
                  {q.answer === null ? (
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 text-xs font-semibold tracking-wide text-info uppercase">
                        {t('practice.noKey')}
                      </span>
                      <span className="text-muted-foreground">
                        {t('practice.noKeyBody')}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 text-xs font-semibold tracking-wide text-success uppercase">
                        {t('review.correctAnswer')}
                      </span>
                      <span className="min-w-0 text-foreground">
                        <span className="font-semibold">{letters[q.answer]}.</span>{' '}
                        <RichText as="span" html={q.options[q.answer] ?? ''} />
                      </span>
                    </div>
                  )}
                  {a && (state === 'incorrect' || a.correct === null) && (
                    <div className="flex items-start gap-2">
                      <span
                        className={cn(
                          'mt-0.5 shrink-0 text-xs font-semibold tracking-wide uppercase',
                          state === 'incorrect' ? 'text-flag-red' : 'text-muted-foreground',
                        )}
                      >
                        {t('review.yourAnswer')}
                      </span>
                      <span className="min-w-0 text-muted-foreground">
                        <span className="font-semibold">
                          {letters[a.selectedIndex ?? 0]}.
                        </span>{' '}
                        <RichText as="span" html={q.options[a.selectedIndex ?? 0] ?? ''} />
                      </span>
                    </div>
                  )}
                  {state === 'skipped' && (
                    <div className="text-xs text-muted-foreground italic">
                      {t('review.notAnswered')}
                    </div>
                  )}
                </div>

                <div className="mt-3 rounded-xl border border-border bg-paper-100 p-3.5">
                  <span className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
                    {t('review.explanation')}
                  </span>
                  {q.explanation ? (
                    <RichText
                      html={q.explanation}
                      className="mt-1 text-sm leading-relaxed text-muted-foreground"
                    />
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">{t('practice.noExplanation')}</p>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
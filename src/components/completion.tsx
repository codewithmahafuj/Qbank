import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Circle,
  Clock,
  Home,
  ListChecks,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { FireworksBackground } from '@/components/animate-ui/backgrounds/fireworks';
import { LiquidButton } from '@/components/animate-ui/buttons/liquid';
import { getPaper } from '@/data/papers';
import { SUBJECTS, SUBJECT_MAP } from '@/data/subjects';
import type { Lang, SubjectId } from '@/data/types';
import { useLanguage } from '@/i18n';
import { buttonStyles } from '@/lib/button-styles';
import {
  fmtInt,
  fmtScore,
  pick,
  splitDuration,
} from '@/lib/format';
import { selectStats, useSession } from '@/store/session';
import { AnimatedNumber } from './animated-number';
import { SubjectIcon, subjectColor } from './subject-icon';

const CELEBRATION_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#db2777', '#0891b2'];

function gradeKey(accuracy: number): string {
  if (accuracy >= 0.9) return 'completion.gradeExcellent';
  if (accuracy >= 0.7) return 'completion.gradeGood';
  if (accuracy >= 0.5) return 'completion.gradeFair';
  return 'completion.gradePoor';
}

function ScoreRing({
  ratio,
  score,
  max,
  lang,
}: {
  ratio: number;
  score: number;
  max: number;
  lang: Lang;
}) {
  const reduce = useReducedMotion();
  const { t } = useTranslation();
  const r = 54;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <div className="relative size-44 shrink-0">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke="var(--color-paper-300)"
          strokeWidth="10"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - clamped) : c }}
          animate={{ strokeDashoffset: c * (1 - clamped) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedNumber
          value={score}
          format={(n) => fmtScore(n, lang)}
          className="font-display text-4xl font-bold text-foreground"
        />
        <span className="text-xs text-muted-foreground">
          {t('completion.outOf', { max: fmtInt(max, lang) })}
        </span>
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  value,
  label,
  tone,
  lang,
  suffix,
}: {
  icon: typeof Target;
  value: number;
  label: string;
  tone: string;
  lang: Lang;
  suffix?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 shadow-(--shadow-card)">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: `color-mix(in srgb, ${tone} 14%, transparent)`, color: tone }}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <div className="min-w-0">
        <div className="font-display text-xl font-bold text-foreground">
          <AnimatedNumber value={value} format={(n) => fmtInt(n, lang)} />
          {suffix}
        </div>
        <div className="truncate text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function Completion() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const state = useSession();
  const stats = selectStats(state);
  const paper = getPaper(state.paperId);
  const restart = useSession((s) => s.restart);

  const duration = splitDuration(
    (state.completedAt ?? Date.now()) - (state.startedAt ?? Date.now()),
  );
  const perfect =
    stats.correct > 0 && stats.incorrect === 0 && stats.skipped === 0;
  const celebrate = stats.accuracy >= 0.7;

  const breakdown = React.useMemo(() => {
    const map = new Map<SubjectId, { total: number; correct: number }>();
    const questions = paper?.questions ?? [];
    for (const id of state.orderedIds) {
      const q = questions.find((x) => x.id === id);
      if (!q || q.answer === null) continue;
      const entry = map.get(q.subject) ?? { total: 0, correct: 0 };
      entry.total++;
      if (state.answers[id]?.correct) entry.correct++;
      map.set(q.subject, entry);
    }
    return SUBJECTS.filter((s) => map.has(s.id)).map((s) => ({
      subject: s.id,
      ...map.get(s.id)!,
    }));
  }, [paper, state.orderedIds, state.answers]);

  const timeLabel = `${fmtInt(duration.minutes, lang)}${t('common.min')} ${fmtInt(duration.seconds, lang)}${t('common.sec')}`;

  return (
    <section className="relative mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      {celebrate && !reduce && (
        <FireworksBackground
          className="pointer-events-none absolute inset-0 -z-10"
          population={1.4}
          color={CELEBRATION_COLORS}
          fireworkSpeed={{ min: 4, max: 8 }}
          particleSize={{ min: 1, max: 4 }}
        />
      )}

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-paper sm:p-7"
      >
        <div className="relative flex flex-col items-center overflow-hidden rounded-2xl bg-ink-900 px-6 py-8 text-center text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(80% 120% at 50% -20%, color-mix(in srgb, var(--color-brand-500) 45%, transparent), transparent 60%)',
            }}
          />
          <motion.span
            initial={reduce ? false : { scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
            className="relative flex size-14 items-center justify-center rounded-2xl bg-brand-500/20 text-brand-300"
          >
            {perfect ? <Sparkles className="size-7" /> : <Trophy className="size-7" />}
          </motion.span>
          <h1 className="relative mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
            {t(gradeKey(stats.accuracy))}
          </h1>
          <p className="relative mt-1.5 text-sm text-white/60">
            {perfect ? t('completion.perfect') : t('completion.subtitle')}
            {paper ? ` · ${pick(paper.label, lang)}` : ''}
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          <ScoreRing
            ratio={stats.maxScore ? stats.score / stats.maxScore : 0}
            score={stats.score}
            max={stats.maxScore}
            lang={lang}
          />
          <div className="grid w-full grid-cols-2 gap-3">
            <StatTile icon={Target} value={Math.round(stats.accuracy * 100)} suffix="%" label={t('completion.accuracy')} tone="var(--color-info)" lang={lang} />
            <StatTile icon={ListChecks} value={stats.correct} label={t('completion.correct')} tone="var(--color-success)" lang={lang} />
            <StatTile icon={XCircle} value={stats.incorrect} label={t('completion.incorrect')} tone="var(--color-flag-red)" lang={lang} />
            <StatTile icon={Circle} value={stats.skipped} label={t('completion.skipped')} tone="var(--color-muted-foreground)" lang={lang} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-paper-100 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {t('completion.time')}: <span className="font-medium text-foreground">{timeLabel}</span>
          </span>
          <span>{t('completion.negative')}</span>
          {stats.ungraded > 0 && (
            <span className="w-full text-info sm:w-auto">
              {t('completion.ungraded', { count: fmtInt(stats.ungraded, lang) })}
            </span>
          )}
        </div>

        {/* subject breakdown */}
        <div className="mt-6">
          <h2 className="mb-3 font-display text-sm font-bold tracking-wide text-muted-foreground uppercase">
            {t('completion.breakdown')}
          </h2>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {breakdown.map((row, i) => {
              const ratio = row.total ? row.correct / row.total : 0;
              const color = subjectColor(row.subject);
              return (
                <li key={row.subject} className="flex items-center gap-3">
                  <SubjectIcon id={row.subject} className="size-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className="truncate text-foreground"
                        title={pick(SUBJECT_MAP[row.subject].label, lang)}
                      >
                        {pick(SUBJECT_MAP[row.subject].label, lang)}
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {fmtInt(row.correct, lang)}/{fmtInt(row.total, lang)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-200">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: color }}
                        initial={{ width: reduce ? `${ratio * 100}%` : 0 }}
                        animate={{ width: `${ratio * 100}%` }}
                        transition={{ duration: 0.7, delay: 0.3 + i * 0.05, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LiquidButton
            onClick={() => navigate('/review')}
            className="h-12 flex-1 justify-center gap-2 rounded-full px-6 text-base font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,99,235,0.6)] hover:text-white [--liquid-button-background-color:var(--color-brand-500)] [--liquid-button-color:var(--color-brand-400)]"
          >
            <ListChecks className="size-5" strokeWidth={2.2} />
            {t('completion.review')}
            <ArrowRight className="size-4" strokeWidth={2.4} />
          </LiquidButton>
          <button
            type="button"
            onClick={() => {
              restart();
              navigate('/practice');
            }}
            className={buttonStyles('secondary', 'lg')}
          >
            <RotateCcw className="size-4" />
            {t('completion.restart')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className={buttonStyles('ghost', 'lg')}
          >
            <Home className="size-4" />
            {t('completion.home')}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
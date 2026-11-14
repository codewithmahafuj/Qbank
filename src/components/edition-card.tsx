import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { LiquidButton } from '@/components/animate-ui/buttons/liquid';
import { SUBJECTS } from '@/data/subjects';
import type { Edition, Lang } from '@/data/types';
import { fmtInt, ordinalEn, pick } from '@/lib/format';
import { cn } from '@/lib/utils';
import { subjectColor } from './subject-icon';

export function EditionCard({
  edition,
  lang,
  active,
  onStart,
  onResume,
}: {
  edition: Edition;
  lang: Lang;
  active: boolean;
  onStart: (id: string) => void;
  onResume: () => void;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const presentIds = new Set(edition.questions.map((q) => q.subject));
  const present = SUBJECTS.filter((s) => presentIds.has(s.id));
  const number = lang === 'bn' ? fmtInt(edition.ordinal, lang) : ordinalEn(edition.ordinal);

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      whileHover={reduce ? undefined : { y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-5 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] sm:p-6',
        active
          ? 'border-brand-300 shadow-[var(--shadow-float)]'
          : 'border-border hover:border-brand-300 hover:shadow-[var(--shadow-float)]',
      )}
    >
      {/* ghost ordinal */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 right-2 font-display text-[7rem] leading-none font-bold text-brand-500/8 transition-colors group-hover:text-brand-500/12"
      >
        {edition.ordinal}
      </span>

      <div className="relative flex items-center gap-2">
        <span className="h-6 w-1 rounded-full bg-primary" />
        <h3 className="font-display text-2xl font-bold text-foreground">
          {lang === 'bn' ? pick(edition.label, lang) : `${number} BCS`}
        </h3>
      </div>
      <p className="relative mt-1 text-sm text-muted-foreground">
        {pick(edition.tagline, lang)}
      </p>

      <div className="relative mt-4 flex items-center gap-1.5">
        {present.map((s) => (
          <span
            key={s.id}
            title={pick(s.label, lang)}
            className="size-2.5 rounded-full ring-2 ring-card"
            style={{ backgroundColor: subjectColor(s.id) }}
          />
        ))}
      </div>

      <div className="relative mt-5 flex items-center gap-4 text-sm text-muted-foreground">
        <span>
          <span className="font-semibold text-foreground">
            {fmtInt(edition.questions.length, lang)}
          </span>{' '}
          {t('common.questions')}
        </span>
        <span className="size-1 rounded-full bg-muted-foreground/50" />
        <span>
          <span className="font-semibold text-foreground">
            {fmtInt(present.length, lang)}
          </span>{' '}
          {t('home.statSubjects').toLowerCase()}
        </span>
        <span className="ml-auto text-xs">{pick(edition.held, lang)}</span>
      </div>

      <div className="relative mt-6">
        {active ? (
          <LiquidButton
            onClick={onResume}
            className="h-11 w-full justify-center gap-2 rounded-full border border-brand-300 px-5 text-sm font-semibold text-brand-600 hover:text-white [--liquid-button-background-color:var(--color-brand-50)] [--liquid-button-color:var(--color-brand-500)]"
          >
            <PlayCircle className="size-4" strokeWidth={2.2} />
            {t('edition.resume')}
          </LiquidButton>
        ) : (
          <LiquidButton
            onClick={() => onStart(edition.id)}
            className="h-11 w-full justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(37,99,235,0.6)] hover:text-white [--liquid-button-background-color:var(--color-brand-500)] [--liquid-button-color:var(--color-brand-400)]"
          >
            {t('edition.start')}
            <ArrowRight className="size-4" strokeWidth={2.4} />
          </LiquidButton>
        )}
      </div>
    </motion.article>
  );
}
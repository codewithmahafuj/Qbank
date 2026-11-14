import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  Library,
  PlayCircle,
  RotateCw,
  Trophy,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { LiquidButton } from '@/components/animate-ui/buttons/liquid';
import { TopographyBackground } from '@/components/animate-ui/backgrounds/topography';
import { AnimatedNumber } from '@/components/animated-number';
import { EditionCard } from '@/components/edition-card';
import { EDITIONS, getEdition } from '@/data/editions';
import { SUBJECTS } from '@/data/subjects';
import { useLanguage } from '@/i18n';
import { buttonStyles } from '@/lib/button-styles';
import { fmtInt, pick } from '@/lib/format';
import { selectStats, useSession } from '@/store/session';

const TOTAL_QUESTIONS = EDITIONS.reduce((n, e) => n + e.questions.length, 0);

function HeroStat({
  value,
  label,
  icon: Icon,
  lang,
}: {
  value: number;
  label: string;
  icon: typeof Layers;
  lang: 'en' | 'bn';
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Icon className="size-4.5" strokeWidth={2} />
      </span>
      <div className="leading-tight">
        <div className="font-display text-xl font-bold text-foreground">
          <AnimatedNumber value={value} format={(n) => fmtInt(n, lang)} />
        </div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function Home() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const status = useSession((s) => s.status);
  const editionId = useSession((s) => s.editionId);
  const start = useSession((s) => s.start);
  const reset = useSession((s) => s.reset);
  const stats = useSession(useShallow(selectStats));
  const resumeEdition = getEdition(editionId);
  const showResume = status === 'active' && resumeEdition;
  const resumePct = stats.total ? Math.round((stats.answered / stats.total) * 100) : 0;

  const startEdition = (id: string) => {
    start(id);
    navigate('/practice');
  };

  const scrollToEditions = () =>
    document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' });

  const steps = [
    { icon: BookOpen, title: t('home.step1Title'), body: t('home.step1Body') },
    { icon: CheckCircle2, title: t('home.step2Title'), body: t('home.step2Body') },
    { icon: RotateCw, title: t('home.step3Title'), body: t('home.step3Body') },
    { icon: Trophy, title: t('home.step4Title'), body: t('home.step4Body') },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      {/* HERO */}
      <TopographyBackground
        interactive
        levels={13}
        scale={1.25}
        speed={0.5}
        peak={1}
        className="isolate mt-6 rounded-3xl border border-border bg-gradient-to-br from-brand-50 via-card to-paper-100 text-brand-500 shadow-[var(--shadow-card)]"
      >
        <div className="relative z-10 px-6 py-14 sm:px-10 sm:py-20">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-300 bg-brand-50 px-3 py-1 text-xs font-semibold tracking-wide text-brand-600">
              <GraduationCap className="size-4" />
              {t('home.eyebrow')}
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] font-bold text-foreground text-balance sm:text-5xl md:text-6xl">
              {t('home.title')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              {t('home.subtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <LiquidButton
                onClick={scrollToEditions}
                className="h-12 gap-2 rounded-full px-7 text-base font-semibold text-white shadow-[0_14px_32px_-12px_rgba(37,99,235,0.65)] hover:text-white [--liquid-button-background-color:var(--color-brand-500)] [--liquid-button-color:var(--color-brand-400)]"
              >
                {t('home.cta')}
                <ArrowRight className="size-5" strokeWidth={2.4} />
              </LiquidButton>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              <HeroStat value={EDITIONS.length} label={t('home.statEditions')} icon={Library} lang={lang} />
              <HeroStat value={TOTAL_QUESTIONS} label={t('home.statQuestions')} icon={Layers} lang={lang} />
              <HeroStat value={SUBJECTS.length} label={t('home.statSubjects')} icon={BookOpen} lang={lang} />
            </div>
          </motion.div>
        </div>
      </TopographyBackground>

      {/* RESUME */}
      {showResume && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 overflow-hidden rounded-2xl bg-ink-900 p-4 text-white shadow-[var(--shadow-float)] sm:p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/20 text-brand-300">
                <PlayCircle className="size-6" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-lg font-bold text-white">
                  {t('home.resumeTitle')}
                </div>
                <div className="truncate text-sm text-white/60">
                  {pick(resumeEdition.label, lang)} ·{' '}
                  {t('home.resumeProgress', {
                    done: fmtInt(stats.answered, lang),
                    total: fmtInt(stats.total, lang),
                  })}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={reset}
                className={buttonStyles(
                  'ghost',
                  'md',
                  'text-white/70 hover:bg-white/10 hover:text-white',
                )}
              >
                <X className="size-4" />
                {t('home.resumeDiscard')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/practice')}
                className={buttonStyles('primary', 'md')}
              >
                {t('home.resumeCta')}
                <ArrowRight className="size-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>
          {/* blue gradient progress */}
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/12">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-500"
              initial={{ width: reduce ? `${resumePct}%` : 0 }}
              animate={{ width: `${resumePct}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.div>
      )}

      {/* EDITIONS */}
      <section id="editions" className="scroll-mt-32 pt-14 lg:scroll-mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              {t('home.editionsTitle')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t('home.editionsSubtitle')}
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {EDITIONS.map((edition) => (
            <EditionCard
              key={edition.id}
              edition={edition}
              lang={lang}
              active={status !== 'idle' && editionId === edition.id}
              onStart={startEdition}
              onResume={() => navigate('/practice')}
            />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="pt-16">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          {t('home.howTitle')}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t('home.howSubtitle')}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="card-soft relative rounded-2xl p-5"
            >
              <span className="absolute top-4 right-4 font-display text-3xl font-bold text-brand-500/15">
                {fmtInt(i + 1, lang)}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <step.icon className="size-5.5" strokeWidth={2} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="mt-16 border-t border-border pt-6 text-center text-xs text-muted-foreground">
        {t('home.footer')}
      </footer>
    </div>
  );
}
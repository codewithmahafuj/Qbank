import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useShallow } from 'zustand/react/shallow';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  RotateCw,
  Trophy,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PaperCard } from '@/components/paper-card';
import { PAPERS, getPaper } from '@/data/papers';
import { useLanguage } from '@/i18n';
import { hasBooted } from '@/lib/boot';
import { buttonStyles } from '@/lib/button-styles';
import { fmtInt, pick } from '@/lib/format';
import { selectStats, useSession } from '@/store/session';

export function Home() {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const status = useSession((s) => s.status);
  const paperId = useSession((s) => s.paperId);
  const start = useSession((s) => s.start);
  const reset = useSession((s) => s.reset);
  const stats = useSession(useShallow(selectStats));
  const resumePaper = getPaper(paperId);
  const showResume = status === 'active' && resumePaper;
  const resumePct = stats.total ? Math.round((stats.answered / stats.total) * 100) : 0;

  const startPaper = (id: string) => {
    start(id);
    navigate('/practice');
  };

  const steps = [
    { icon: BookOpen, title: t('home.step1Title'), body: t('home.step1Body') },
    { icon: CheckCircle2, title: t('home.step2Title'), body: t('home.step2Body') },
    { icon: RotateCw, title: t('home.step3Title'), body: t('home.step3Body') },
    { icon: Trophy, title: t('home.step4Title'), body: t('home.step4Body') },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      {/* RESUME */}
      {showResume && (
        <motion.div
          initial={reduce || hasBooted() ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 overflow-hidden rounded-2xl bg-ink-900 p-4 text-white shadow-paper sm:p-5"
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
                  {pick(resumePaper.label, lang)} ·{' '}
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
              className="h-full rounded-full bg-linear-to-r from-brand-400 to-brand-500"
              initial={{ width: reduce ? `${resumePct}%` : 0 }}
              animate={{ width: `${resumePct}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.div>
      )}

      {/* PAPERS */}
      <section id="papers" className="scroll-mt-32 pt-8 lg:scroll-mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              {t('home.papersTitle')}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {t('home.papersSubtitle')}
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {PAPERS.map((paper) => (
            <PaperCard
              key={paper.id}
              paper={paper}
              lang={lang}
              active={status !== 'idle' && paperId === paper.id}
              onStart={startPaper}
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
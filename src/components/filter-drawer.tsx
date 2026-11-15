import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ListChecks, Minus, Shuffle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getEdition } from '@/data/editions';
import { SUBJECTS } from '@/data/subjects';
import type { SubjectId } from '@/data/types';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useModalA11y } from '@/hooks/use-modal-a11y';
import { useLanguage } from '@/i18n';
import { buttonStyles } from '@/lib/button-styles';
import { fmtInt, pick } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useSession } from '@/store/session';
import { SubjectIcon, subjectColor } from './subject-icon';
import { Switch } from './ui/switch';

export function FilterDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 640px)');
  const panelRef = React.useRef<HTMLDivElement>(null);

  const editionId = useSession((s) => s.editionId);
  const activeSubjects = useSession((s) => s.activeSubjects);
  const shuffle = useSession((s) => s.shuffle);
  const applySubjects = useSession((s) => s.applySubjects);
  const setShuffle = useSession((s) => s.setShuffle);

  const edition = getEdition(editionId);
  const present = React.useMemo(() => {
    const ids = new Set(edition?.questions.map((q) => q.subject));
    return SUBJECTS.filter((s) => ids.has(s.id));
  }, [edition]);

  const counts = React.useMemo(() => {
    const map = new Map<SubjectId, number>();
    edition?.questions.forEach((q) =>
      map.set(q.subject, (map.get(q.subject) ?? 0) + 1),
    );
    return map;
  }, [edition]);

  const [selected, setSelected] = React.useState<Set<SubjectId>>(new Set());
  const [shuffleDraft, setShuffleDraft] = React.useState(shuffle);

  React.useEffect(() => {
    if (!open) return;
    const base =
      activeSubjects.length === 0
        ? present.map((s) => s.id)
        : activeSubjects.filter((id) => present.some((s) => s.id === id));
    setSelected(new Set(base));
    setShuffleDraft(shuffle);
  }, [open, activeSubjects, shuffle, present]);

  useModalA11y(open, onClose, panelRef);

  const allSelected = selected.size === present.length;
  const toggle = (id: SubjectId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const apply = () => {
    if (selected.size === 0) return;
    const arr = present.map((s) => s.id).filter((id) => selected.has(id));
    applySubjects(arr.length === present.length ? [] : arr);
    setShuffle(shuffleDraft);
    onClose();
  };

  const panelMotion = isDesktop
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-ink-950/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('filter.title')}
            tabIndex={-1}
            {...panelMotion}
            transition={
              reduce
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 320, damping: 34 }
            }
            className={cn(
              'absolute flex flex-col border-border bg-card shadow-(--shadow-pop) outline-none',
              isDesktop
                ? 'top-0 right-0 h-full w-[min(420px,100vw)] border-l'
                : 'inset-x-0 bottom-0 max-h-[86vh] rounded-t-3xl border-t',
            )}
          >
            {!isDesktop && (
              <div className="flex justify-center pt-2.5">
                <span className="h-1.5 w-10 rounded-full bg-muted-foreground/40" />
              </div>
            )}

            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  {t('filter.title')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('filter.subtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('filter.close')}
                className="ring-focus rounded-full p-2 text-muted-foreground transition-colors hover:bg-paper-200 hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex items-center justify-between px-5 pb-2">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {allSelected
                  ? t('filter.all')
                  : t('filter.selected', { count: fmtInt(selected.size, lang) })}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setSelected(new Set(present.map((s) => s.id)))}
                  className="ring-focus inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-50"
                >
                  <ListChecks className="size-3.5" />
                  {t('filter.selectAll')}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="ring-focus rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-paper-100 hover:text-foreground"
                >
                  {t('filter.clear')}
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-1">
              <ul className="flex flex-col gap-1">
                {SUBJECTS.map((subject) => {
                  const count = counts.get(subject.id) ?? 0;
                  const available = count > 0;
                  const isOn = selected.has(subject.id);
                  const color = subjectColor(subject.id);
                  return (
                    <li key={subject.id}>
                      <button
                        type="button"
                        onClick={() => toggle(subject.id)}
                        disabled={!available}
                        aria-pressed={isOn}
                        title={pick(subject.label, lang)}
                        className={cn(
                          'ring-focus flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors',
                          !available && 'cursor-not-allowed opacity-55',
                          isOn
                            ? 'border-transparent bg-paper-100'
                            : 'border-transparent',
                          available && !isOn && 'hover:bg-paper-100',
                        )}
                        style={
                          isOn
                            ? {
                                borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
                                backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`,
                          }}
                        >
                          <SubjectIcon id={subject.id} className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm leading-snug font-medium text-foreground">
                            {pick(subject.label, lang)}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {available
                              ? t('filter.count', {
                                  count: fmtInt(count, lang),
                                })
                              : t('filter.none')}
                          </span>
                        </span>
                        {available ? (
                          <span
                            className={cn(
                              'flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                              isOn
                                ? 'border-transparent text-white'
                                : 'border-border text-transparent',
                            )}
                            style={isOn ? { backgroundColor: color } : undefined}
                          >
                            <Check className="size-4" strokeWidth={3} />
                          </span>
                        ) : (
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-border text-muted-foreground">
                            <Minus className="size-3.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border bg-paper-100 px-3 py-3">
                <div className="flex items-start gap-2.5">
                  <Shuffle className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  <div>
                    <label
                      htmlFor="shuffle-switch"
                      className="block text-sm font-medium text-foreground"
                    >
                      {t('filter.shuffle')}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {t('filter.shuffleHint')}
                    </p>
                  </div>
                </div>
                <Switch
                  id="shuffle-switch"
                  checked={shuffleDraft}
                  onChange={setShuffleDraft}
                  label={t('filter.shuffle')}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  setSelected(new Set(present.map((s) => s.id)));
                  setShuffleDraft(false);
                }}
                className={buttonStyles('ghost', 'md')}
              >
                {t('filter.reset')}
              </button>
              <button
                type="button"
                onClick={apply}
                disabled={selected.size === 0}
                className={buttonStyles('primary', 'md', 'flex-1')}
              >
                {t('filter.apply')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
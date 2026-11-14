import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';

import { useModalA11y } from '@/hooks/use-modal-a11y';
import { buttonStyles } from '@/lib/button-styles';

const ROWS: { keys: string[]; label: string }[] = [
  { keys: ['/'], label: 'help.search' },
  { keys: ['1', '2', '3', '4'], label: 'help.select' },
  { keys: ['F'], label: 'help.flip' },
  { keys: ['→'], label: 'help.next' },
  { keys: ['←'], label: 'help.prev' },
  { keys: ['Esc'], label: 'help.close' },
];

export function HelpDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const panelRef = React.useRef<HTMLDivElement>(null);
  useModalA11y(open, onClose, panelRef);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('help.title')}
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-pop)] outline-none"
          >
            <h2 className="font-display text-xl font-bold text-foreground">
              {t('help.title')}
            </h2>
            <div className="mt-4 flex flex-col gap-1">
              {ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 rounded-lg px-2 py-2"
                >
                  <span className="text-sm text-muted-foreground">
                    {t(row.label)}
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    {row.keys.map((k) => (
                      <kbd
                        key={k}
                        className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-paper-100 px-1.5 font-sans text-[11px] font-semibold text-foreground shadow-[0_1px_0_var(--color-paper-300)]"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className={buttonStyles('primary', 'md')}
              >
                {t('common.close')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

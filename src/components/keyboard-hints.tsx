import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border border-border bg-paper-100 px-2 py-1',
        'font-medium text-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}

export function KeyboardHints() {
  const { t } = useTranslation();
  return (
    <div className="hidden flex-wrap items-center justify-center gap-2 text-xs lg:flex">
      <span className="text-muted-foreground/70">{t('practice.keyboard')}:</span>
      <Hint>{t('practice.keySelect')}</Hint>
      <Hint>{t('practice.keyFlip')}</Hint>
      <Hint>{t('practice.keyPrev')}</Hint>
      <Hint>{t('practice.keyNext')}</Hint>
    </div>
  );
}
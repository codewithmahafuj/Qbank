import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  FlipButton,
  FlipButtonBack,
  FlipButtonFront,
} from '@/components/animate-ui/buttons/flip';
import { useLanguage } from '@/i18n';

export function LanguageToggle() {
  const { t } = useTranslation();
  const { lang, toggle } = useLanguage();
  const current = lang === 'en' ? t('lang.en') : t('lang.bn');
  const other = lang === 'en' ? t('lang.bn') : t('lang.en');

  return (
    <FlipButton
      from="top"
      onClick={toggle}
      aria-label={t('lang.switchTo')}
      title={t('lang.switchTo')}
      className="rounded-full text-sm"
    >
      <FlipButtonFront className="h-10 gap-1.5 rounded-full bg-paper-200 px-3.5 font-semibold text-foreground">
        <Languages className="size-4" strokeWidth={2.2} />
        {current}
      </FlipButtonFront>
      <FlipButtonBack className="h-10 gap-1.5 rounded-full bg-brand-50 px-3.5 font-semibold text-brand-600">
        <Languages className="size-4" strokeWidth={2.2} />
        {other}
      </FlipButtonBack>
    </FlipButton>
  );
}

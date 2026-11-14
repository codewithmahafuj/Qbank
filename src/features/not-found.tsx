import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Compass, Home as HomeIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonStyles } from '@/lib/button-styles';

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        className="flex size-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-100"
      >
        <Compass className="size-10" strokeWidth={1.6} />
      </motion.span>
      <h1 className="mt-6 font-display text-3xl font-bold text-foreground">
        {t('notFound.title')}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('notFound.body')}</p>
      <Link to="/" className={buttonStyles('primary', 'lg', 'mt-8')}>
        <HomeIcon className="size-4" />
        {t('notFound.home')}
      </Link>
    </div>
  );
}
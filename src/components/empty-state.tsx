import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';

import { buttonStyles } from '@/lib/button-styles';

export function EmptyState({
  icon: Icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-soft mx-auto flex max-w-md flex-col items-center rounded-2xl px-6 py-12 text-center"
    >
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-8" strokeWidth={1.8} />
      </span>
      <h2 className="mt-5 font-display text-xl font-bold text-foreground">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={buttonStyles('primary', 'md', 'mt-6')}
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
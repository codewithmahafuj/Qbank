import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

export function Switch({
  checked,
  onChange,
  id,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  id?: string;
  label: string;
}) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'ring-focus relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
        checked ? 'bg-brand-500' : 'bg-paper-300',
      )}
    >
      <motion.span
        className="absolute size-5 rounded-full bg-white shadow-sm"
        initial={false}
        animate={{ x: checked ? 22 : 2 }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: 'spring', stiffness: 500, damping: 32 }
        }
      />
    </button>
  );
}
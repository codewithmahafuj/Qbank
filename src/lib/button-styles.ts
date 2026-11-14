import { cn } from '@/lib/utils';

type Variant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'outline'
  | 'danger'
  | 'navy'
  | 'soft';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgba(37,99,235,0.55)] hover:bg-brand-600 active:bg-brand-700',
  secondary:
    'bg-card text-foreground border border-border shadow-[var(--shadow-card)] hover:bg-paper-100 hover:border-paper-300',
  ghost:
    'text-muted-foreground hover:text-foreground hover:bg-paper-200',
  outline:
    'border border-border text-foreground hover:bg-paper-100 hover:border-paper-300',
  danger:
    'bg-destructive text-destructive-foreground shadow-[0_6px_16px_-6px_rgba(239,68,68,0.55)] hover:brightness-105',
  navy:
    'bg-ink-900 text-white shadow-[0_8px_20px_-8px_rgba(15,23,42,0.6)] hover:bg-ink-800',
  soft:
    'bg-brand-50 text-brand-600 hover:bg-brand-100',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm rounded-full',
  md: 'h-11 px-5 text-sm rounded-full',
  lg: 'h-12 px-6 text-base rounded-full',
  icon: 'h-10 w-10 rounded-full',
};

export function buttonStyles(
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
): string {
  return cn(
    'ring-focus inline-flex select-none items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[color,background-color,filter,box-shadow,border-color] duration-200 disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('size-9', className)}
      role="img"
      aria-label="Qbank"
    >
      <defs>
        <linearGradient id="qbank-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill="url(#qbank-g)" />
      {/* a white "Q" letter-mark */}
      <circle
        cx="19.5"
        cy="18.5"
        r="7.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
      />
      <path
        d="M24.5 23.5 L29 28"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-display text-xl font-bold tracking-tight text-ink-900',
        className,
      )}
    >
      Qbank
    </span>
  );
}
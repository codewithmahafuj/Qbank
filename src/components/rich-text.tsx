import { cn } from '@/lib/utils';

/**
 * Renders paper HTML sanitized at conversion time (scripts/convert-paper.mjs):
 * no scripts, handlers or remote resources survive, so the bundled strings are
 * as trusted as JSX. Never pass user input here.
 */
export function RichText({
  html,
  className,
  as: Tag = 'div',
}: {
  html: string;
  className?: string;
  as?: 'div' | 'span' | 'p';
}) {
  return (
    <Tag
      className={cn('rich-text', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
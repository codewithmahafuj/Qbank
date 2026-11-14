import { SUBJECT_MAP } from '@/data/subjects';
import type { Lang, SubjectId } from '@/data/types';
import { pick } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SubjectIcon, subjectColor } from './subject-icon';

export function SubjectChip({
  id,
  lang,
  className,
  size = 'md',
}: {
  id: SubjectId;
  lang: Lang;
  className?: string;
  size?: 'sm' | 'md';
}) {
  const subject = SUBJECT_MAP[id];
  const color = subjectColor(id);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-[13px]',
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 40%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      <SubjectIcon id={id} className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      {pick(subject.label, lang)}
    </span>
  );
}
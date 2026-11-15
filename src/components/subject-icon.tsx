import {
  Bone,
  BookOpen,
  Brain,
  Calculator,
  Cpu,
  Feather,
  FlaskConical,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  LetterText,
  Microscope,
  Mountain,
  Scale,
  Stethoscope,
  Type,
  type LucideIcon,
} from 'lucide-react';

import { SUBJECT_MAP } from '@/data/subjects';
import type { SubjectId } from '@/data/types';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  Bone,
  BookOpen,
  Brain,
  Calculator,
  Cpu,
  Feather,
  FlaskConical,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  LetterText,
  Microscope,
  Mountain,
  Scale,
  Stethoscope,
  Type,
};

export function subjectColor(id: SubjectId): string {
  return `var(--color-${SUBJECT_MAP[id].color})`;
}

export function SubjectIcon({
  id,
  className,
  strokeWidth = 2,
}: {
  id: SubjectId;
  className?: string;
  strokeWidth?: number;
}) {
  const subject = SUBJECT_MAP[id];
  const Icon = ICONS[subject.icon] ?? Languages;
  return (
    <Icon
      className={cn('size-4', className)}
      strokeWidth={strokeWidth}
      style={{ color: subjectColor(id) }}
      aria-hidden="true"
    />
  );
}
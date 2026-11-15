export type Lang = 'en' | 'bn';

export type Localized = Record<Lang, string>;
export type LocalizedList = Record<Lang, string[]>;

export type SubjectId =
  | 'ETHICS-VALUES-GOOD-GOVERNANCE'
  | 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT'
  | 'COMPUTER-AND-INFORMATION-TECHNOLOGY'
  | 'BANGLA-LANGUAGE'
  | 'BANGLA-LITERATURE'
  | 'INTERNATIONAL-AFFAIRS'
  | 'BANGLADESH-AFFAIRS'
  | 'MATHEMATICAL-REASONING'
  | 'ENGLISH-LANGUAGE'
  | 'ENGLISH-LITERATURE'
  | 'GENERAL-SCIENCE'
  | 'MENTAL-ABILITY'
  | 'Bangla'
  | 'Anatomy'
  | 'Physiology'
  | 'Pathology'
  | 'Medicine';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Subject {
  id: SubjectId;
  label: Localized;
  /** compact label for chips and search metadata; falls back to `label` */
  short?: Localized;
  /** lucide icon name, resolved in the SubjectIcon component */
  icon: string;
  /** tailwind color token suffix, e.g. `subj-bangla` */
  color: string;
}

export interface Question {
  id: string;
  subject: SubjectId;
  difficulty: Difficulty;
  prompt: Localized;
  /** four aligned options (en[i] ↔ bn[i]) */
  options: LocalizedList;
  /** index of the correct option, 0–3 */
  answer: number;
  explanation: Localized;
}

export interface Edition {
  id: string;
  ordinal: number;
  year: number;
  label: Localized;
  tagline: Localized;
  held: Localized;
  questions: Question[];
}
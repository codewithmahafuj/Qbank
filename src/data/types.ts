export type Lang = 'en' | 'bn';

export type Localized = Record<Lang, string>;
export type LocalizedList = Record<Lang, string[]>;

export type SubjectId =
  | 'bangla'
  | 'english'
  | 'literature'
  | 'bangladesh'
  | 'international'
  | 'geography'
  | 'science'
  | 'computer'
  | 'math'
  | 'mental'
  | 'ethics';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Subject {
  id: SubjectId;
  label: Localized;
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
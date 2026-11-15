export type Lang = 'en' | 'bn';

export type Localized = Record<Lang, string>;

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

/**
 * A question exactly as printed in its source paper. Content fields are
 * sanitized single-language HTML (MathML, tables and embedded images kept);
 * the `*Text` twins are plain-text projections for search and aria-labels.
 * Only UI chrome is translated — never these fields.
 */
export interface Question {
  id: string;
  /** question number as printed in the paper */
  number: number;
  subject: SubjectId;
  /** index of the correct option; null when the paper lists no single key */
  answer: number | null;
  prompt: string;
  promptText: string;
  /** four options, aligned with `optionsText` */
  options: string[];
  optionsText: string[];
  explanation: string;
  explanationText: string;
}

export interface Paper {
  id: string;
  ordinal: number;
  label: Localized;
  questions: Question[];
}
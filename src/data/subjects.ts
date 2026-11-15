import type { Subject, SubjectId } from './types';

/** Original Qbank subject taxonomy (ids match the source `Subject` select). */
export const SUBJECTS: Subject[] = [
  {
    id: 'ETHICS-VALUES-GOOD-GOVERNANCE',
    label: {
      en: 'Ethics, Values & Good Governance',
      bn: 'নৈতিকতা, মূল্যবোধ ও সু-শাসন',
    },
    short: { en: 'Ethics & Governance', bn: 'নৈতিকতা ও সুশাসন' },
    icon: 'Scale',
    color: 'subj-ethics',
  },
  {
    id: 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT',
    label: {
      en: 'Geography (Bangladesh & World), Environment & Disaster Management',
      bn: 'ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা',
    },
    short: { en: 'Geography & Environment', bn: 'ভূগোল ও পরিবেশ' },
    icon: 'Mountain',
    color: 'subj-geography',
  },
  {
    id: 'COMPUTER-AND-INFORMATION-TECHNOLOGY',
    label: {
      en: 'Computer & Information Technology',
      bn: 'কম্পিউটার ও তথ্য প্রযুক্তি',
    },
    short: { en: 'Computer & IT', bn: 'কম্পিউটার ও আইটি' },
    icon: 'Cpu',
    color: 'subj-computer',
  },
  {
    id: 'BANGLA-LANGUAGE',
    label: { en: 'Bangla Language', bn: 'বাংলা ভাষা' },
    icon: 'Languages',
    color: 'subj-bangla-language',
  },
  {
    id: 'BANGLA-LITERATURE',
    label: { en: 'Bangla Literature', bn: 'বাংলা সাহিত্য' },
    icon: 'Feather',
    color: 'subj-bangla-literature',
  },
  {
    id: 'INTERNATIONAL-AFFAIRS',
    label: { en: 'International Affairs', bn: 'আন্তর্জাতিক বিষয়াবলি' },
    icon: 'Globe',
    color: 'subj-international',
  },
  {
    id: 'BANGLADESH-AFFAIRS',
    label: { en: 'Bangladesh Affairs', bn: 'বাংলাদেশ বিষয়াবলি' },
    icon: 'Landmark',
    color: 'subj-bangladesh',
  },
  {
    id: 'MATHEMATICAL-REASONING',
    label: { en: 'Mathematical Reasoning', bn: 'গাণিতিক যুক্তি' },
    icon: 'Calculator',
    color: 'subj-math',
  },
  {
    id: 'ENGLISH-LANGUAGE',
    label: { en: 'English Language', bn: 'English Language' },
    icon: 'Type',
    color: 'subj-english-language',
  },
  {
    id: 'ENGLISH-LITERATURE',
    label: { en: 'English Literature', bn: 'English Literature' },
    icon: 'BookOpen',
    color: 'subj-english-literature',
  },
  {
    id: 'GENERAL-SCIENCE',
    label: { en: 'General Science', bn: 'সাধারণ বিজ্ঞান' },
    icon: 'FlaskConical',
    color: 'subj-science',
  },
  {
    id: 'MENTAL-ABILITY',
    label: { en: 'Mental Ability', bn: 'মানসিক দক্ষতা' },
    icon: 'Brain',
    color: 'subj-mental',
  },
  {
    id: 'Bangla',
    label: { en: 'Bangla', bn: 'বাংলা' },
    icon: 'LetterText',
    color: 'subj-bangla',
  },
  {
    id: 'Anatomy',
    label: { en: 'Anatomy', bn: 'Anatomy' },
    icon: 'Bone',
    color: 'subj-anatomy',
  },
  {
    id: 'Physiology',
    label: { en: 'Physiology', bn: 'Physiology' },
    icon: 'HeartPulse',
    color: 'subj-physiology',
  },
  {
    id: 'Pathology',
    label: { en: 'Pathology', bn: 'Pathology' },
    icon: 'Microscope',
    color: 'subj-pathology',
  },
  {
    id: 'Medicine',
    label: { en: 'Medicine', bn: 'Medicine' },
    icon: 'Stethoscope',
    color: 'subj-medicine',
  },
];

export const SUBJECT_MAP: Record<SubjectId, Subject> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s]),
) as Record<SubjectId, Subject>;

export const SUBJECT_IDS = SUBJECTS.map((s) => s.id);

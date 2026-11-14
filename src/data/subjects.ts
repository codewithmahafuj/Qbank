import type { Subject, SubjectId } from './types';

export const SUBJECTS: Subject[] = [
  {
    id: 'bangla',
    label: { en: 'Bangla', bn: 'বাংলা' },
    icon: 'Languages',
    color: 'subj-bangla',
  },
  {
    id: 'english',
    label: { en: 'English', bn: 'ইংরেজি' },
    icon: 'Type',
    color: 'subj-english',
  },
  {
    id: 'literature',
    label: { en: 'Literature', bn: 'সাহিত্য' },
    icon: 'Feather',
    color: 'subj-literature',
  },
  {
    id: 'bangladesh',
    label: { en: 'Bangladesh Affairs', bn: 'বাংলাদেশ বিষয়াবলি' },
    icon: 'Landmark',
    color: 'subj-bangladesh',
  },
  {
    id: 'international',
    label: { en: 'International Affairs', bn: 'আন্তর্জাতিক বিষয়াবলি' },
    icon: 'Globe',
    color: 'subj-international',
  },
  {
    id: 'geography',
    label: { en: 'Geography & Environment', bn: 'ভূগোল ও পরিবেশ' },
    icon: 'Mountain',
    color: 'subj-geography',
  },
  {
    id: 'science',
    label: { en: 'General Science', bn: 'সাধারণ বিজ্ঞান' },
    icon: 'FlaskConical',
    color: 'subj-science',
  },
  {
    id: 'computer',
    label: { en: 'Computer & IT', bn: 'কম্পিউটার ও তথ্যপ্রযুক্তি' },
    icon: 'Cpu',
    color: 'subj-computer',
  },
  {
    id: 'math',
    label: { en: 'Mathematics', bn: 'গাণিতিক যুক্তি' },
    icon: 'Calculator',
    color: 'subj-math',
  },
  {
    id: 'mental',
    label: { en: 'Mental Ability', bn: 'মানসিক দক্ষতা' },
    icon: 'Brain',
    color: 'subj-mental',
  },
  {
    id: 'ethics',
    label: { en: 'Ethics & Governance', bn: 'নৈতিকতা ও সুশাসন' },
    icon: 'Scale',
    color: 'subj-ethics',
  },
];

export const SUBJECT_MAP: Record<SubjectId, Subject> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s]),
) as Record<SubjectId, Subject>;

export const SUBJECT_IDS = SUBJECTS.map((s) => s.id);
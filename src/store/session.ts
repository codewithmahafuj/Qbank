import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { getPaper } from '@/data/papers';
import type { Question, SubjectId } from '@/data/types';

export interface AnswerState {
  selectedIndex: number | null;
  /** null when the paper lists no single official key for the question */
  correct: boolean | null;
}

export type SessionStatus = 'idle' | 'active' | 'complete';

export const NEGATIVE_MARK = 0.5;

interface StartOptions {
  subjects?: SubjectId[];
  shuffle?: boolean;
}

interface SessionState {
  paperId: string | null;
  /** empty array = all subjects */
  activeSubjects: SubjectId[];
  shuffle: boolean;
  orderedIds: string[];
  cursor: number;
  answers: Record<string, AnswerState>;
  status: SessionStatus;
  startedAt: number | null;
  completedAt: number | null;

  start: (paperId: string, opts?: StartOptions) => void;
  answer: (index: number) => void;
  next: () => void;
  prev: () => void;
  jumpTo: (index: number) => void;
  focusQuestion: (paperId: string, questionId: string) => void;
  applySubjects: (subjects: SubjectId[]) => void;
  setShuffle: (value: boolean) => void;
  restart: () => void;
  reset: () => void;
}

function shuffleIds(ids: string[]): string[] {
  const next = [...ids];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

function buildOrder(
  paperId: string,
  subjects: SubjectId[],
  shuffle: boolean,
): string[] {
  const paper = getPaper(paperId);
  if (!paper) return [];
  const all = subjects.length === 0;
  const ids = paper.questions
    .filter((q) => all || subjects.includes(q.subject))
    .map((q) => q.id);
  return shuffle ? shuffleIds(ids) : ids;
}

const empty = {
  paperId: null,
  activeSubjects: [] as SubjectId[],
  shuffle: false,
  orderedIds: [] as string[],
  cursor: 0,
  answers: {} as Record<string, AnswerState>,
  status: 'idle' as SessionStatus,
  startedAt: null,
  completedAt: null,
};

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      ...empty,

      start: (paperId, opts) => {
        const subjects = opts?.subjects ?? [];
        const shuffle = opts?.shuffle ?? false;
        set({
          paperId,
          activeSubjects: subjects,
          shuffle,
          orderedIds: buildOrder(paperId, subjects, shuffle),
          cursor: 0,
          answers: {},
          status: 'active',
          startedAt: Date.now(),
          completedAt: null,
        });
      },

      answer: (index) => {
        const { status, orderedIds, cursor, answers, paperId } = get();
        if (status !== 'active') return;
        const id = orderedIds[cursor];
        if (!id || answers[id]) return; // lock after first answer
        const question = getPaper(paperId)?.questions.find((q) => q.id === id);
        if (!question) return;
        set({
          answers: {
            ...answers,
            [id]: {
              selectedIndex: index,
              correct:
                question.answer === null ? null : index === question.answer,
            },
          },
        });
      },

      next: () => {
        const { status, orderedIds, cursor } = get();
        if (status !== 'active') return;
        if (cursor >= orderedIds.length - 1) {
          set({ status: 'complete', completedAt: Date.now() });
        } else {
          set({ cursor: cursor + 1 });
        }
      },

      prev: () => {
        const { status, cursor } = get();
        if (status !== 'active') return;
        set({ cursor: Math.max(0, cursor - 1) });
      },

      jumpTo: (index) => {
        const { status, orderedIds } = get();
        if (status !== 'active') return;
        set({
          cursor: Math.min(Math.max(0, index), Math.max(0, orderedIds.length - 1)),
        });
      },

      focusQuestion: (paperId, questionId) => {
        const s = get();
        // Different paper (or no session): start fresh, then jump.
        if (s.paperId !== paperId || s.status === 'idle') {
          get().start(paperId);
          const idx = get().orderedIds.indexOf(questionId);
          if (idx >= 0) set({ cursor: idx });
          return;
        }
        // Same paper: keep answers, widen scope if the question is filtered out.
        let order = s.orderedIds;
        let answers = s.answers;
        let activeSubjects = s.activeSubjects;
        let idx = order.indexOf(questionId);
        if (idx === -1) {
          order = buildOrder(paperId, [], s.shuffle);
          activeSubjects = [];
          const scope = new Set(order);
          answers = Object.fromEntries(
            Object.entries(answers).filter(([id]) => scope.has(id)),
          );
          idx = order.indexOf(questionId);
        }
        if (idx < 0) return;
        set({
          orderedIds: order,
          activeSubjects,
          answers,
          cursor: idx,
          status: 'active',
          completedAt: null,
        });
      },

      applySubjects: (subjects) => {
        const { paperId, shuffle, orderedIds, cursor, answers } = get();
        if (!paperId) return;
        const currentId = orderedIds[cursor];
        const nextOrder = buildOrder(paperId, subjects, shuffle);
        if (nextOrder.length === 0) return;
        // keep only answers for questions still in scope
        const scope = new Set(nextOrder);
        const keptAnswers = Object.fromEntries(
          Object.entries(answers).filter(([id]) => scope.has(id)),
        );
        const keptIndex = currentId ? nextOrder.indexOf(currentId) : -1;
        const nextCursor =
          keptIndex >= 0 ? keptIndex : Math.min(cursor, nextOrder.length - 1);
        set({
          activeSubjects: subjects,
          orderedIds: nextOrder,
          cursor: nextCursor,
          answers: keptAnswers,
        });
      },

      setShuffle: (value) => {
        const { paperId, activeSubjects, orderedIds, cursor, answers } = get();
        if (!paperId) {
          set({ shuffle: value });
          return;
        }
        const currentId = orderedIds[cursor];
        const nextOrder = buildOrder(paperId, activeSubjects, value);
        const keptIndex = currentId ? nextOrder.indexOf(currentId) : -1;
        set({
          shuffle: value,
          orderedIds: nextOrder,
          cursor: keptIndex >= 0 ? keptIndex : Math.min(cursor, nextOrder.length - 1),
          answers,
        });
      },

      restart: () => {
        const { paperId, activeSubjects, shuffle } = get();
        if (!paperId) return;
        set({
          orderedIds: buildOrder(paperId, activeSubjects, shuffle),
          cursor: 0,
          answers: {},
          status: 'active',
          startedAt: Date.now(),
          completedAt: null,
        });
      },

      reset: () => set({ ...empty }),
    }),
    {
      name: 'qbank-session',
      version: 3,
      // v1/v2 sessions point at the deleted mock editions; start clean.
      migrate: (persisted, version) => {
        if (version < 3) return { ...empty };
        return (persisted ?? { ...empty }) as SessionState;
      },
      partialize: (s) => ({
        paperId: s.paperId,
        activeSubjects: s.activeSubjects,
        shuffle: s.shuffle,
        orderedIds: s.orderedIds,
        cursor: s.cursor,
        answers: s.answers,
        status: s.status,
        startedAt: s.startedAt,
        completedAt: s.completedAt,
      }),
    },
  ),
);

/* ----------------------------- selectors ----------------------------- */

export interface CurrentView {
  question: Question | null;
  index: number;
  total: number;
  answer: AnswerState | null;
}

export function selectCurrent(s: SessionState): CurrentView {
  const paper = getPaper(s.paperId);
  const id = s.orderedIds[s.cursor];
  const question = paper?.questions.find((q) => q.id === id) ?? null;
  return {
    question,
    index: s.cursor,
    total: s.orderedIds.length,
    answer: id ? (s.answers[id] ?? null) : null,
  };
}

export interface SessionStats {
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  /** answered questions whose paper lists no single official key */
  ungraded: number;
  skipped: number;
  accuracy: number; // 0..1 over graded answers
  score: number; // with negative marking
  maxScore: number;
}

export function selectStats(s: SessionState): SessionStats {
  const total = s.orderedIds.length;
  let correct = 0;
  let incorrect = 0;
  let ungraded = 0;
  for (const id of s.orderedIds) {
    const a = s.answers[id];
    if (!a) continue;
    if (a.correct === true) correct++;
    else if (a.correct === false) incorrect++;
    else ungraded++;
  }
  const graded = correct + incorrect;
  const answered = graded + ungraded;
  const skipped = total - answered;
  const keyless = new Set(
    getPaper(s.paperId)
      ?.questions.filter((q) => q.answer === null)
      .map((q) => q.id),
  );
  const ungradable = s.orderedIds.filter((id) => keyless.has(id)).length;
  return {
    total,
    answered,
    correct,
    incorrect,
    ungraded,
    skipped,
    accuracy: graded ? correct / graded : 0,
    score: correct - incorrect * NEGATIVE_MARK,
    maxScore: total - ungradable,
  };
}
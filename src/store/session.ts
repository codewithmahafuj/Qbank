import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { getEdition } from '@/data/editions';
import { SUBJECT_IDS } from '@/data/subjects';
import type { Question, SubjectId } from '@/data/types';

export interface AnswerState {
  selectedIndex: number | null;
  correct: boolean | null;
}

export type SessionStatus = 'idle' | 'active' | 'complete';

export const NEGATIVE_MARK = 0.5;

interface StartOptions {
  subjects?: SubjectId[];
  shuffle?: boolean;
}

interface SessionState {
  editionId: string | null;
  /** empty array = all subjects */
  activeSubjects: SubjectId[];
  shuffle: boolean;
  orderedIds: string[];
  cursor: number;
  answers: Record<string, AnswerState>;
  status: SessionStatus;
  startedAt: number | null;
  completedAt: number | null;

  start: (editionId: string, opts?: StartOptions) => void;
  answer: (index: number) => void;
  next: () => void;
  prev: () => void;
  jumpTo: (index: number) => void;
  focusQuestion: (editionId: string, questionId: string) => void;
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
  editionId: string,
  subjects: SubjectId[],
  shuffle: boolean,
): string[] {
  const edition = getEdition(editionId);
  if (!edition) return [];
  const all = subjects.length === 0;
  const ids = edition.questions
    .filter((q) => all || subjects.includes(q.subject))
    .map((q) => q.id);
  return shuffle ? shuffleIds(ids) : ids;
}

const empty = {
  editionId: null,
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

      start: (editionId, opts) => {
        const subjects = opts?.subjects ?? [];
        const shuffle = opts?.shuffle ?? false;
        set({
          editionId,
          activeSubjects: subjects,
          shuffle,
          orderedIds: buildOrder(editionId, subjects, shuffle),
          cursor: 0,
          answers: {},
          status: 'active',
          startedAt: Date.now(),
          completedAt: null,
        });
      },

      answer: (index) => {
        const { status, orderedIds, cursor, answers, editionId } = get();
        if (status !== 'active') return;
        const id = orderedIds[cursor];
        if (!id || answers[id]) return; // lock after first answer
        const question = getEdition(editionId)?.questions.find(
          (q) => q.id === id,
        );
        if (!question) return;
        set({
          answers: {
            ...answers,
            [id]: { selectedIndex: index, correct: index === question.answer },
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

      focusQuestion: (editionId, questionId) => {
        const s = get();
        // Different edition (or no session): start fresh, then jump.
        if (s.editionId !== editionId || s.status === 'idle') {
          get().start(editionId);
          const idx = get().orderedIds.indexOf(questionId);
          if (idx >= 0) set({ cursor: idx });
          return;
        }
        // Same edition: keep answers, widen scope if the question is filtered out.
        let order = s.orderedIds;
        let answers = s.answers;
        let activeSubjects = s.activeSubjects;
        let idx = order.indexOf(questionId);
        if (idx === -1) {
          order = buildOrder(editionId, [], s.shuffle);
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
        const { editionId, shuffle, orderedIds, cursor, answers } = get();
        if (!editionId) return;
        const currentId = orderedIds[cursor];
        const nextOrder = buildOrder(editionId, subjects, shuffle);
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
        const { editionId, activeSubjects, orderedIds, cursor, answers } = get();
        if (!editionId) {
          set({ shuffle: value });
          return;
        }
        const currentId = orderedIds[cursor];
        const nextOrder = buildOrder(editionId, activeSubjects, value);
        const keptIndex = currentId ? nextOrder.indexOf(currentId) : -1;
        set({
          shuffle: value,
          orderedIds: nextOrder,
          cursor: keptIndex >= 0 ? keptIndex : Math.min(cursor, nextOrder.length - 1),
          answers,
        });
      },

      restart: () => {
        const { editionId, activeSubjects, shuffle } = get();
        if (!editionId) return;
        set({
          orderedIds: buildOrder(editionId, activeSubjects, shuffle),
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
      version: 2,
      // v1 stored the old subject ids; rebuild the deck on the new taxonomy.
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as SessionState;
        if (version < 2 && state.editionId) {
          const valid = new Set<string>(SUBJECT_IDS);
          const subjects = (state.activeSubjects ?? []).filter((id) =>
            valid.has(id),
          );
          const orderedIds = buildOrder(
            state.editionId,
            subjects,
            state.shuffle ?? false,
          );
          const scope = new Set(orderedIds);
          state.activeSubjects = subjects;
          state.orderedIds = orderedIds;
          state.answers = Object.fromEntries(
            Object.entries(state.answers ?? {}).filter(([id]) => scope.has(id)),
          );
          state.cursor = Math.min(
            state.cursor ?? 0,
            Math.max(0, orderedIds.length - 1),
          );
        }
        return state;
      },
      partialize: (s) => ({
        editionId: s.editionId,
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
  const edition = getEdition(s.editionId);
  const id = s.orderedIds[s.cursor];
  const question = edition?.questions.find((q) => q.id === id) ?? null;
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
  skipped: number;
  accuracy: number; // 0..1 over answered
  score: number; // with negative marking
  maxScore: number;
}

export function selectStats(s: SessionState): SessionStats {
  const total = s.orderedIds.length;
  let correct = 0;
  let incorrect = 0;
  for (const id of s.orderedIds) {
    const a = s.answers[id];
    if (!a) continue;
    if (a.correct) correct++;
    else incorrect++;
  }
  const answered = correct + incorrect;
  const skipped = total - answered;
  return {
    total,
    answered,
    correct,
    incorrect,
    skipped,
    accuracy: answered ? correct / answered : 0,
    score: correct - incorrect * NEGATIVE_MARK,
    maxScore: total,
  };
}
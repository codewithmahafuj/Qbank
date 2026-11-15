import type { Paper } from '../types';
import { Q50 } from './Q50';

/** One module per question paper; add new imports here as papers arrive. */
export const PAPERS: Paper[] = [Q50];

export const PAPER_MAP: Record<string, Paper> = Object.fromEntries(
  PAPERS.map((paper) => [paper.id, paper]),
);

export function getPaper(id: string | null | undefined): Paper | undefined {
  return id ? PAPER_MAP[id] : undefined;
}
import type { Paper } from '../types';
import { Q50 } from './Q50';
import { Q49 } from './Q49';
import { Q47 } from './Q47';

/** One module per question paper, newest first; add imports here as papers arrive. */
export const PAPERS: Paper[] = [Q50, Q49, Q47];

export const PAPER_MAP: Record<string, Paper> = Object.fromEntries(
  PAPERS.map((paper) => [paper.id, paper]),
);

export function getPaper(id: string | null | undefined): Paper | undefined {
  return id ? PAPER_MAP[id] : undefined;
}
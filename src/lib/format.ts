import type { Lang, Localized, LocalizedList } from '@/data/types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]!);
}

/** Localise a number's digits for the active language. */
export function fmtInt(value: number, lang: Lang): string {
  const s = String(Math.round(value));
  return lang === 'bn' ? toBanglaDigits(s) : s;
}

/** Score may be fractional (negative marking) or negative. */
export function fmtScore(value: number, lang: Lang): string {
  const rounded = Math.round(value * 100) / 100;
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const s = Number.isInteger(abs) ? String(abs) : abs.toFixed(2).replace(/0$/, '');
  const localised = lang === 'bn' ? toBanglaDigits(s) : s;
  return negative ? `−${localised}` : localised;
}

export function fmtPercent(ratio: number, lang: Lang): string {
  return `${fmtInt(Math.round(ratio * 100), lang)}%`;
}

export function splitDuration(ms: number): { minutes: number; seconds: number } {
  const total = Math.max(0, Math.round(ms / 1000));
  return { minutes: Math.floor(total / 60), seconds: total % 60 };
}

export function pick(field: Localized, lang: Lang): string {
  return field[lang] ?? field.en;
}

export function pickList(field: LocalizedList, lang: Lang): string[] {
  return field[lang] ?? field.en;
}

/** Ordinal label suffix for English edition numbers (45 → 45th). */
export function ordinalEn(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}
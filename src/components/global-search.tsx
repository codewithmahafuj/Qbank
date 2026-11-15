import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, CornerDownLeft, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { EDITIONS } from '@/data/editions';
import { SUBJECT_MAP } from '@/data/subjects';
import type { Edition, Question } from '@/data/types';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';
import { pick } from '@/lib/format';
import { useSession } from '@/store/session';
import { subjectColor } from './subject-icon';

interface Entry {
  edition: Edition;
  question: Question;
  haystack: string;
}

const INDEX: Entry[] = EDITIONS.flatMap((edition) =>
  edition.questions.map((question) => {
    const subject = SUBJECT_MAP[question.subject];
    return {
      edition,
      question,
      haystack: [
        question.prompt.en,
        question.prompt.bn,
        question.explanation.en,
        question.explanation.bn,
        subject.label.en,
        subject.label.bn,
      ]
        .join(' ')
        .toLowerCase(),
    };
  }),
);

const MAX_RESULTS = 8;

export function GlobalSearch({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const focusQuestion = useSession((s) => s.focusQuestion);

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDEX.slice(0, 6);
    return INDEX.filter((e) => e.haystack.includes(q)).slice(0, MAX_RESULTS);
  }, [query]);

  React.useEffect(() => setActive(0), [query, open]);

  // Global "/" focuses search (unless already typing somewhere).
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el?.isContentEditable
      )
        return;
      e.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close on outside click.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Keep the active option scrolled into view.
  React.useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(
      `#search-opt-${active}`,
    );
    node?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (entry: Entry) => {
    focusQuestion(entry.edition.id, entry.question.id);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    navigate('/practice');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const entry = results[active];
      if (entry) choose(entry);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div
        className={cn(
          'flex h-10 items-center gap-2 rounded-full border px-3.5 transition-colors',
          open
            ? 'border-brand-300 bg-card shadow-[0_0_0_3px_rgba(37,99,235,0.12)]'
            : 'border-transparent bg-paper-200 hover:bg-paper-300/70',
        )}
      >
        <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={2.2} />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-listbox"
          aria-activedescendant={open ? `search-opt-${active}` : undefined}
          aria-label={t('search.label')}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={t('search.placeholder')}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground sm:block">
          {open ? 'Esc' : '/'}
        </kbd>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-border bg-card shadow-(--shadow-pop)"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              <span>
                {query.trim()
                  ? t('search.results', { count: results.length })
                  : t('search.hint')}
              </span>
              <span className="hidden items-center gap-1 normal-case sm:flex">
                <CornerDownLeft className="size-3" />
                {t('search.open')}
              </span>
            </div>

            <div
              ref={listRef}
              id="search-listbox"
              role="listbox"
              aria-label={t('search.label')}
              className="max-h-[min(22rem,60vh)] overflow-y-auto py-1"
            >
              {results.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <span className="flex size-10 items-center justify-center rounded-full bg-paper-200 text-muted-foreground">
                    <SearchX className="size-5" />
                  </span>
                  <p className="text-sm font-semibold text-foreground">
                    {t('search.emptyTitle')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t('search.empty', { query })}
                  </p>
                </div>
              ) : (
                results.map((entry, i) => {
                  const subject = SUBJECT_MAP[entry.question.subject];
                  const isActive = i === active;
                  return (
                    <button
                      key={entry.question.id}
                      id={`search-opt-${i}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(entry)}
                      className={cn(
                        'flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors',
                        isActive ? 'bg-brand-50' : 'hover:bg-paper-100',
                      )}
                    >
                      <span
                        className="mt-1 size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: subjectColor(subject.id) }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 block text-sm font-medium text-foreground">
                          {pick(entry.question.prompt, lang)}
                        </span>
                        <span className="mt-0.5 line-clamp-1 block text-[11px] text-muted-foreground">
                          {pick(subject.short ?? subject.label, lang)} ·{' '}
                          {pick(entry.edition.label, lang)}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
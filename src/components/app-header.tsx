import * as React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  GraduationCap,
  Keyboard,
  LayoutGrid,
  ListChecks,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { useSession, type SessionStatus } from '@/store/session';
import { GlobalSearch } from './global-search';
import { HelpDialog } from './help-dialog';
import { LanguageToggle } from './language-toggle';
import { LogoMark, Wordmark } from './logo';

interface NavItem {
  to: string;
  end?: boolean;
  icon: LucideIcon;
  label: string;
  enabled: boolean;
  badge: number | null;
}

function NavPills({
  status,
  remaining,
}: {
  status: SessionStatus;
  remaining: number;
}) {
  const { t } = useTranslation();
  const items: NavItem[] = [
    {
      to: '/',
      end: true,
      icon: LayoutGrid,
      label: t('nav.home'),
      enabled: true,
      badge: null,
    },
    {
      to: '/practice',
      icon: GraduationCap,
      label: t('nav.practice'),
      enabled: status !== 'idle',
      badge: status === 'active' && remaining > 0 ? remaining : null,
    },
    {
      to: '/review',
      icon: ListChecks,
      label: t('nav.review'),
      enabled: status === 'complete',
      badge: null,
    },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-paper-200 p-1">
      {items.map((item) => {
        const Icon = item.icon;
        const inner = (
          <>
            <Icon className="size-4 shrink-0" strokeWidth={2.2} />
            <span>{item.label}</span>
            {item.badge != null && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                {item.badge}
              </span>
            )}
          </>
        );
        if (!item.enabled) {
          return (
            <span
              key={item.to}
              aria-disabled="true"
              className="flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted-foreground/45 select-none"
            >
              {inner}
            </span>
          );
        }
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'ring-focus flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-[color,background-color,box-shadow] duration-200',
                isActive
                  ? 'bg-card text-foreground shadow-[var(--shadow-card)]'
                  : 'text-muted-foreground hover:text-foreground',
              )
            }
          >
            {inner}
          </NavLink>
        );
      })}
    </div>
  );
}

export function AppHeader() {
  const { t } = useTranslation();
  const status = useSession((s) => s.status);
  const remaining = useSession((s) => {
    let answered = 0;
    for (const id of s.orderedIds) if (s.answers[id]) answered++;
    return s.orderedIds.length - answered;
  });
  const [scrolled, setScrolled] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'glass fixed inset-x-0 top-0 z-40 border-b border-border transition-shadow duration-300',
        scrolled && 'shadow-[0_12px_30px_-22px_rgba(15,23,42,0.45)]',
      )}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* top row */}
        <div className="flex h-16 items-center gap-3">
          <Link
            to="/"
            className="ring-focus flex shrink-0 items-center gap-2.5 rounded-full"
            aria-label={t('app.name')}
          >
            <LogoMark className="size-9" />
            <span className="hidden flex-col leading-none sm:flex">
              <Wordmark />
            </span>
          </Link>

          <nav className="hidden lg:block" aria-label={t('app.name')}>
            <NavPills status={status} remaining={remaining} />
          </nav>

          <GlobalSearch className="min-w-0 flex-1 lg:max-w-xs" />

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label={t('help.label')}
              title={t('help.label')}
              className="ring-focus hidden size-10 items-center justify-center rounded-full bg-paper-200 text-muted-foreground transition-colors hover:bg-paper-300/70 hover:text-foreground sm:flex"
            >
              <Keyboard className="size-[18px]" strokeWidth={2.2} />
            </button>
            <LanguageToggle />
          </div>
        </div>

        {/* mobile nav row */}
        <nav
          className="scrollbar-none -mx-1 overflow-x-auto px-1 pb-3 lg:hidden"
          aria-label={t('app.name')}
        >
          <NavPills status={status} remaining={remaining} />
        </nav>
      </div>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </header>
  );
}

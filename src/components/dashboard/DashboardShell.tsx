import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Globe, LogOut } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { Logo } from '../ui/Logo';
import { cn } from '../../utils/cn';

export interface ShellNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

/** Shared sidebar layout for the Super Admin and Agency dashboards. */
export function DashboardShell({
  title,
  navItems,
  active,
  onNavigate,
  children,
}: {
  title: string;
  navItems: ShellNavItem[];
  active: string;
  onNavigate: (id: string) => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const { logout } = useApp();

  return (
    <div className="min-h-screen bg-surface dark:bg-navy-deep">
      <div className="flex">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy dark:bg-navy-black lg:flex">
          <div className="flex h-[76px] items-center justify-center border-b border-white/10">
            <Link to="/" aria-label="AutoMaroc">
              <Logo size="sm" showTagline={false} />
            </Link>
          </div>
          <div className="px-4 py-2">
            <p className="mt-2 rounded-xl bg-white/5 px-3 py-2 text-center text-xs font-extrabold text-white/80">
              {title}
            </p>
          </div>
          <nav className="flex-1 space-y-1 px-4 py-2" aria-label="Dashboard">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition',
                  active === item.id
                    ? 'bg-primary text-white shadow-pill'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                )}
              >
                <item.icon size={18} />
                <span className="flex-1 text-start">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="space-y-1 border-t border-white/10 px-4 py-4">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <Globe size={18} />
              {t('admin.backToSite')}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-red-300 transition hover:bg-red-500/10"
            >
              <LogOut size={18} />
              {t('nav.logout')}
            </button>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1">
          {/* Mobile header */}
          <div className="sticky top-0 z-40 border-b border-edge bg-white/90 backdrop-blur dark:border-navy-light dark:bg-navy/90 lg:hidden">
            <div className="flex h-16 items-center justify-between px-4">
              <Link to="/" aria-label="AutoMaroc">
                <Logo variant="dark" size="sm" showTagline={false} />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-500 dark:bg-red-500/10"
              >
                <LogOut size={14} />
                {t('nav.logout')}
              </button>
            </div>
            <nav
              className="flex gap-2 overflow-x-auto px-4 pb-3"
              aria-label="Dashboard sections"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                    active === item.id
                      ? 'bg-primary text-white'
                      : 'bg-surface text-navy/70 hover:text-navy dark:bg-navy-deep dark:text-slate-300 dark:hover:text-white',
                  )}
                >
                  <item.icon size={15} />
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-extrabold">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

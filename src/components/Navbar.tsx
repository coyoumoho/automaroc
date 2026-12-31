import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Globe, LayoutDashboard, LogOut, Menu, Moon, Sun, Store, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { LOCALE_LABELS } from '../i18n';
import type { Locale } from '../types';
import { useApp } from '../store/AppStore';
import { Logo } from './ui/Logo';
import { cn } from '../utils/cn';

const SECTION_IDS = ['home', 'about', 'features', 'pricing', 'faq', 'contact'] as const;
type SectionId = (typeof SECTION_IDS)[number];

function useSectionSpy(enabled: boolean) {
  const [active, setActive] = useState<SectionId>('home');
  useEffect(() => {
    if (!enabled) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id as SectionId);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.6] },
    );
    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold text-white/90 transition hover:border-white/40 hover:text-white"
        aria-label="Language"
      >
        <Globe size={15} />
        <span className="uppercase">{locale}</span>
        <ChevronDown size={13} className={cn('transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-36 overflow-hidden rounded-2xl bg-white py-1.5 shadow-lift dark:bg-navy">
          {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
            <button
              key={code}
              type="button"
              className={cn(
                'flex w-full items-center justify-between px-4 py-2 text-sm font-bold text-navy transition hover:bg-surface dark:text-slate-200 dark:hover:bg-navy-light',
                locale === code && 'text-accent',
              )}
              onClick={() => {
                setLocale(code);
                setOpen(false);
              }}
            >
              {LOCALE_LABELS[code]}
              {locale === code && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useApp();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t('nav.theme')}
      title={t('nav.theme')}
      className={cn(
        'flex items-center gap-1.5 rounded-full border border-white/15 p-2 text-white/90 transition hover:border-white/40 hover:text-white',
        className,
      )}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function Navbar() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { session, currentAgency, settings, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isHome = location.pathname === '/';
  const activeSection = useSectionSpy(isHome && !menuOpen);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const goToSection = (id: SectionId) => {
    setMenuOpen(false);
    if (!isHome) {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'home', label: t('nav.home') },
    { id: 'about', label: t('nav.about') },
    { id: 'features', label: t('nav.features') },
    { id: 'pricing', label: t('nav.pricing') },
    { id: 'faq', label: t('nav.faq') },
    { id: 'contact', label: t('nav.contact') },
  ];

  const userName =
    session?.role === 'admin'
      ? t('nav.adminPanel')
      : currentAgency
        ? currentAgency.name
        : t('nav.dashboard');

  return (
    <header className="sticky top-0 z-50 bg-navy shadow-lg dark:bg-navy-black">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="AutoMaroc" className="shrink-0 py-2">
          <Logo size="sm" showTagline={false} />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSection(item.id)}
              className={cn(
                'relative rounded-lg px-3 py-2 text-sm font-bold text-white/80 transition hover:text-white',
                isHome && activeSection === item.id
                  ? 'text-white after:absolute after:-bottom-0.5 after:start-1/2 after:h-[3px] after:w-6 after:-translate-x-1/2 after:rounded-full after:bg-primary rtl:after:translate-x-1/2'
                  : '',
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>

          {session ? (
            <div ref={userMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-white/15 py-1.5 pe-3 ps-2 text-white transition hover:border-white/40"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-extrabold">
                  {session.role === 'admin' ? 'A' : userName.slice(0, 1)}
                </span>
                <span className="max-w-[120px] truncate text-xs font-bold">{userName}</span>
                <ChevronDown size={13} className={cn('transition', userMenuOpen && 'rotate-180')} />
              </button>
              {userMenuOpen && (
                <div className="absolute end-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl bg-white py-1.5 shadow-lift dark:bg-navy">
                  {session.role === 'admin' ? (
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-surface dark:text-slate-200 dark:hover:bg-navy-light"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/admin');
                      }}
                    >
                      <LayoutDashboard size={16} className="text-primary" />
                      {t('nav.adminPanel')}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-surface dark:text-slate-200 dark:hover:bg-navy-light"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/dashboard');
                        }}
                      >
                        <LayoutDashboard size={16} className="text-primary" />
                        {t('nav.dashboard')}
                      </button>
                      {currentAgency && (
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-surface dark:text-slate-200 dark:hover:bg-navy-light"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigate(`/agency/${currentAgency.slug}`);
                          }}
                        >
                          <Store size={16} className="text-primary" />
                          {t('nav.myStore')}
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 border-t border-edge px-4 py-2.5 text-sm font-bold text-red-500 transition hover:bg-red-50 dark:border-navy-light dark:hover:bg-red-500/10"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      navigate('/');
                    }}
                  >
                    <LogOut size={16} />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/register" className="btn-outline-light !px-4 !py-2 !text-xs">
                {t('nav.register')}
              </Link>
              <Link to="/login" className="btn-primary !px-4 !py-2 !text-xs">
                {t('nav.login')}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="rounded-lg p-2 text-white/90 transition hover:bg-white/10 xl:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t('nav.menu')}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="animate-fade-in border-t border-white/10 bg-navy px-4 pb-5 pt-3 xl:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                className="rounded-lg px-3 py-2.5 text-start text-sm font-bold text-white/85 transition hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
            <div className="flex items-center gap-2">
              {session ? (
                <button
                  type="button"
                  className="btn-outline-light !px-4 !py-2 !text-xs"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate(session.role === 'admin' ? '/admin' : '/dashboard');
                  }}
                >
                  {session.role === 'admin' ? t('nav.adminPanel') : t('nav.dashboard')}
                </button>
              ) : (
                <>
                  <Link to="/register" className="btn-outline-light !px-4 !py-2 !text-xs">
                    {t('nav.register')}
                  </Link>
                  <Link to="/login" className="btn-primary !px-4 !py-2 !text-xs">
                    {t('nav.login')}
                  </Link>
                </>
              )}
            </div>
          </div>
          {session && (
            <button
              type="button"
              className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-red-300 transition hover:bg-red-500/10"
              onClick={() => {
                setMenuOpen(false);
                logout();
                navigate('/');
              }}
            >
              <LogOut size={16} />
              {t('nav.logout')}
            </button>
          )}
          {session?.role === 'agency' && currentAgency && (
            <p className="mt-2 px-3 text-[11px] text-white/40">
              {settings.platformName} — {currentAgency.name}
            </p>
          )}
        </div>
      )}
    </header>
  );
}

import { Link, Outlet } from 'react-router-dom';
import { LanguageSwitcher, ThemeToggle } from '../components/Navbar';
import { Logo } from '../components/ui/Logo';

/** Minimal layout for the unified login / registration portal. */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface dark:bg-navy-deep">
      <header className="bg-navy dark:bg-navy-black">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="AutoMaroc">
            <Logo size="sm" showTagline={false} />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}

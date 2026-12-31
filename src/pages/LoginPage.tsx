import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';

/** The single login portal — Super Admin and agencies both use it. */
export function LoginPage() {
  const { t } = useI18n();
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError(t('common.required'));
      return;
    }
    setBusy(true);
    const result = login(email, password);
    setBusy(false);
    if (result.ok) {
      navigate(result.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      setError(result.code === 'suspended' ? t('auth.suspendedLogin') : t('auth.invalid'));
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="card p-8 sm:p-10">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">{t('auth.loginTitle')}</h1>
          <p className="text-muted mt-1.5 text-sm font-medium">{t('auth.loginSubtitle')}</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">{t('auth.email')}</label>
            <input
              type="email"
              dir="ltr"
              className="input"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="label">{t('auth.password')}</label>
            <input
              type="password"
              dir="ltr"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            <LogIn size={17} />
            {t('auth.login')}
          </button>
        </form>

        <p className="text-muted mt-6 text-center text-xs font-medium">{t('auth.onePortal')}</p>

        <p className="mt-5 text-center text-sm font-bold text-navy/70 dark:text-slate-300">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-accent transition hover:opacity-80">
            {t('auth.register')}
          </Link>
        </p>
      </div>
    </div>
  );
}

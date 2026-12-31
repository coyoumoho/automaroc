import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gift, UserPlus } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';

/** Agency registration — creates a tenant with a 14-day free trial. */
export function RegisterPage() {
  const { t, cities } = useI18n();
  const { registerAgency, pushToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    whatsapp: '',
    city: 'casablanca',
  });
  const [error, setError] = useState('');

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError(t('common.required'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError(t('auth.invalidEmail'));
      return;
    }
    if (form.password.length < 6) {
      setError(t('auth.passwordLength'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    const result = registerAgency({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      whatsapp: form.whatsapp,
      city: form.city,
    });
    if (!result.ok) {
      setError(result.code === 'taken' ? t('auth.emailTaken') : t('auth.invalidEmail'));
      return;
    }
    pushToast(t('auth.registerSuccess'));
    navigate('/dashboard');
  };

  return (
    <div className="w-full max-w-lg">
      <div className="card p-8 sm:p-10">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">
            {t('auth.registerTitle')}
          </h1>
          <p className="text-muted mt-1.5 text-sm font-medium">{t('auth.registerSubtitle')}</p>
        </div>

        <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">{t('auth.agencyName')} *</label>
            <input
              className="input"
              value={form.name}
              onChange={(event) => set('name')(event.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('auth.email')} *</label>
            <input
              type="email"
              dir="ltr"
              className="input"
              placeholder="name@example.com"
              value={form.email}
              onChange={(event) => set('email')(event.target.value)}
            />
          </div>
          <div>
            <label className="label">{t('auth.password')} *</label>
            <input
              type="password"
              dir="ltr"
              className="input"
              value={form.password}
              onChange={(event) => set('password')(event.target.value)}
            />
          </div>
          <div>
            <label className="label">{t('auth.confirmPassword')} *</label>
            <input
              type="password"
              dir="ltr"
              className="input"
              value={form.confirmPassword}
              onChange={(event) => set('confirmPassword')(event.target.value)}
            />
          </div>
          <div>
            <label className="label">
              {t('auth.phone')} <span className="font-normal">({t('common.optional')})</span>
            </label>
            <input
              dir="ltr"
              className="input"
              value={form.phone}
              onChange={(event) => set('phone')(event.target.value)}
            />
          </div>
          <div>
            <label className="label">
              {t('auth.whatsapp')} <span className="font-normal">({t('common.optional')})</span>
            </label>
            <input
              dir="ltr"
              className="input"
              placeholder="06XXXXXXXX"
              value={form.whatsapp}
              onChange={(event) => set('whatsapp')(event.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('auth.city')}</label>
            <select
              className="input"
              value={form.city}
              onChange={(event) => set('city')(event.target.value)}
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400 sm:col-span-2">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full sm:col-span-2">
            <UserPlus size={17} />
            {t('auth.register')}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-primary/5 px-4 py-3 dark:bg-primary/10">
          <Gift size={18} className="shrink-0 text-accent" />
          <p className="text-xs font-bold text-navy/70 dark:text-slate-300">{t('auth.registerNote')}</p>
        </div>

        <p className="mt-5 text-center text-sm font-bold text-navy/70 dark:text-slate-300">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="text-accent transition hover:opacity-80">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  );
}

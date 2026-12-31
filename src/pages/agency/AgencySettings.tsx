import { useState, type CSSProperties, type FormEvent } from 'react';
import { Moon, Palette, Save, ShieldCheck, Sun, UserCog } from 'lucide-react';
import { CURRENCIES } from '../../types';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { ImageUpload } from '../../components/ui/ImageUpload';
import { neutralPlaceholder } from '../../utils/image';
import { hexToRgbTriple, isValidHex } from '../../utils/format';
import { cn } from '../../utils/cn';

const ACCENT_PRESETS = ['#E11B2E', '#0E9F6E', '#2563EB', '#F97316', '#7C3AED', '#0891B2'];

/** Brand & profile, appearance, and account settings for the agency. */
export function AgencySettings() {
  const { currentAgency, updateAgency, changeAgencyCredentials, applyTheme, pushToast } = useApp();
  const { t, cities } = useI18n();

  const [brand, setBrand] = useState(() => ({
    name: currentAgency?.name ?? '',
    description: currentAgency?.description ?? '',
    logo: currentAgency?.logo ?? '',
    heroImage: currentAgency?.heroImage ?? '',
    contactEmail: currentAgency?.contactEmail ?? '',
    whatsapp: currentAgency?.whatsapp ?? '',
    phone: currentAgency?.phone ?? '',
    address: currentAgency?.address ?? '',
    city: currentAgency?.city ?? 'casablanca',
    currency: currentAgency?.currency ?? 'MAD',
  }));
  const [appearance, setAppearance] = useState(() => ({
    defaultTheme: currentAgency?.defaultTheme ?? 'light',
    accentColor: currentAgency?.accentColor ?? '#E11B2E',
  }));
  const [account, setAccount] = useState({
    email: currentAgency?.email ?? '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [accountError, setAccountError] = useState('');

  if (!currentAgency) return null;

  const saveBrand = (event: FormEvent) => {
    event.preventDefault();
    updateAgency(currentAgency.id, {
      name: brand.name.trim(),
      description: brand.description.trim(),
      logo: brand.logo,
      heroImage: brand.heroImage,
      contactEmail: brand.contactEmail.trim(),
      whatsapp: brand.whatsapp.replace(/\D/g, ''),
      phone: brand.phone.trim(),
      address: brand.address.trim(),
      city: brand.city,
      currency: brand.currency,
    });
    pushToast(t('common.saved'));
  };

  const saveAppearance = (event: FormEvent) => {
    event.preventDefault();
    const accent = isValidHex(appearance.accentColor) ? appearance.accentColor : '#E11B2E';
    updateAgency(currentAgency.id, {
      defaultTheme: appearance.defaultTheme,
      accentColor: accent,
    });
    applyTheme(appearance.defaultTheme);
    pushToast(t('common.saved'));
  };

  const saveAccount = (event: FormEvent) => {
    event.preventDefault();
    setAccountError('');
    if (account.newPassword && account.newPassword !== account.confirmNewPassword) {
      setAccountError(t('agency.settings.passwordMismatch'));
      return;
    }
    if (account.newPassword && account.newPassword.length < 6) {
      setAccountError(t('agency.settings.passwordLength'));
      return;
    }
    const result = changeAgencyCredentials(currentAgency.id, account.currentPassword, {
      email: account.email,
      ...(account.newPassword ? { password: account.newPassword } : {}),
    });
    if (!result.ok) {
      const messages = {
        wrongPassword: t('agency.settings.wrongPassword'),
        taken: t('agency.settings.emailTaken'),
        mismatch: t('agency.settings.passwordMismatch'),
        length: t('agency.settings.passwordLength'),
        invalidEmail: t('auth.invalidEmail'),
      };
      setAccountError(messages[result.code]);
      return;
    }
    setAccount({ ...account, currentPassword: '', newPassword: '', confirmNewPassword: '' });
    pushToast(t('common.saved'));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold text-navy dark:text-white sm:text-2xl">
        {t('agency.tabs.settings')}
      </h1>

      {/* Brand & profile */}
      <form onSubmit={saveBrand} className="card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-navy dark:text-white">
          <UserCog size={19} className="text-accent" />
          {t('agency.settings.brand')}
        </h2>
        <p className="text-muted mt-1 text-xs font-bold">{t('agency.settings.brandNote')}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">{t('agency.settings.name')}</label>
            <input
              className="input"
              value={brand.name}
              onChange={(event) => setBrand({ ...brand, name: event.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('agency.settings.description')}</label>
            <textarea
              className="input min-h-[90px] resize-y"
              placeholder={t('agency.settings.descriptionPh')}
              value={brand.description}
              onChange={(event) => setBrand({ ...brand, description: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.logo')}</label>
            <ImageUpload
              value={brand.logo}
              onChange={(logo) => setBrand({ ...brand, logo })}
              aspect="square"
              placeholder={neutralPlaceholder('logo')}
              placeholderLabel={t('agency.fleet.usePlaceholder')}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.heroImage')}</label>
            <ImageUpload
              value={brand.heroImage}
              onChange={(heroImage) => setBrand({ ...brand, heroImage })}
              aspect="banner"
              placeholder={neutralPlaceholder('hero')}
              placeholderLabel={t('agency.fleet.usePlaceholder')}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.contactEmail')}</label>
            <input
              dir="ltr"
              type="email"
              className="input"
              value={brand.contactEmail}
              onChange={(event) => setBrand({ ...brand, contactEmail: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.whatsapp')}</label>
            <input
              dir="ltr"
              className="input"
              placeholder="212XXXXXXXXX"
              value={brand.whatsapp}
              onChange={(event) => setBrand({ ...brand, whatsapp: event.target.value })}
            />
            <p className="text-muted mt-1.5 text-[11px] font-bold">
              {t('agency.settings.whatsappHint')}
            </p>
          </div>
          <div>
            <label className="label">{t('agency.settings.phone')}</label>
            <input
              dir="ltr"
              className="input"
              value={brand.phone}
              onChange={(event) => setBrand({ ...brand, phone: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.city')}</label>
            <select
              className="input"
              value={brand.city}
              onChange={(event) => setBrand({ ...brand, city: event.target.value })}
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('agency.settings.address')}</label>
            <input
              className="input"
              value={brand.address}
              onChange={(event) => setBrand({ ...brand, address: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.currency')}</label>
            <select
              className="input"
              value={brand.currency}
              onChange={(event) =>
                setBrand({ ...brand, currency: event.target.value as typeof brand.currency })
              }
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {t(`currency.${code}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button type="submit" className="btn-primary mt-6">
          <Save size={16} />
          {t('common.save')}
        </button>
      </form>

      {/* Appearance */}
      <form onSubmit={saveAppearance} className="card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-navy dark:text-white">
          <Palette size={19} className="text-accent" />
          {t('agency.settings.appearance')}
        </h2>
        <p className="text-muted mt-1 text-xs font-bold">{t('agency.settings.appearanceNote')}</p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label className="label">{t('agency.settings.theme')}</label>
            <div className="grid grid-cols-2 gap-3">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAppearance({ ...appearance, defaultTheme: mode })}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-sm font-extrabold transition',
                    appearance.defaultTheme === mode
                      ? 'border-accent text-accent'
                      : 'border-edge text-navy/50 hover:border-navy/30 dark:border-navy-light dark:text-slate-400',
                  )}
                >
                  {mode === 'light' ? <Sun size={17} /> : <Moon size={17} />}
                  {mode === 'light' ? t('agency.settings.light') : t('agency.settings.dark')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">{t('agency.settings.accent')}</label>
            <div className="flex flex-wrap items-center gap-2.5">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-label={preset}
                  onClick={() => setAppearance({ ...appearance, accentColor: preset })}
                  className={cn(
                    'h-10 w-10 rounded-full border-2 transition',
                    appearance.accentColor.toLowerCase() === preset.toLowerCase()
                      ? 'scale-110 border-navy dark:border-white'
                      : 'border-transparent hover:scale-105',
                  )}
                  style={{ background: preset }}
                />
              ))}
              <input
                type="color"
                value={isValidHex(appearance.accentColor) ? appearance.accentColor : '#E11B2E'}
                onChange={(event) => setAppearance({ ...appearance, accentColor: event.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-edge bg-transparent p-1 dark:border-navy-light"
                aria-label={t('agency.settings.accent')}
              />
            </div>
            <p className="text-muted mt-2 text-[11px] font-bold">{t('agency.settings.accentHint')}</p>
          </div>
        </div>

        <div
          className="mt-6 inline-flex items-center gap-3 rounded-2xl px-5 py-3"
          style={
            {
              '--accent-rgb': hexToRgbTriple(
                isValidHex(appearance.accentColor) ? appearance.accentColor : '#E11B2E',
              ),
            } as CSSProperties
          }
        >
          <span className="text-sm font-extrabold" style={{ color: 'rgb(var(--accent-rgb))' }}>
            {t('agency.settings.presets')}
          </span>
          <button type="button" className="btn-primary !py-1.5 !text-[11px]">
            {t('vehicle.bookNow')}
          </button>
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
            style={{ background: 'rgb(var(--accent-rgb))' }}
          >
            {t('vehicle.perDay')}
          </span>
        </div>

        <button type="submit" className="btn-primary mt-6">
          <Save size={16} />
          {t('common.save')}
        </button>
      </form>

      {/* Account & security */}
      <form onSubmit={saveAccount} className="card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-navy dark:text-white">
          <ShieldCheck size={19} className="text-accent" />
          {t('agency.settings.account')}
        </h2>
        <p className="text-muted mt-1 text-xs font-bold">{t('agency.settings.accountNote')}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">{t('agency.settings.changeEmail')}</label>
            <input
              dir="ltr"
              type="email"
              className="input"
              value={account.email}
              onChange={(event) => setAccount({ ...account, email: event.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('agency.settings.currentPassword')} *</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={account.currentPassword}
              onChange={(event) => setAccount({ ...account, currentPassword: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.newPassword')}</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={account.newPassword}
              onChange={(event) => setAccount({ ...account, newPassword: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('agency.settings.confirmNewPassword')}</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={account.confirmNewPassword}
              onChange={(event) => setAccount({ ...account, confirmNewPassword: event.target.value })}
            />
          </div>
        </div>

        {accountError && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {accountError}
          </p>
        )}

        <button type="submit" className="btn-primary mt-6">
          <Save size={16} />
          {t('agency.settings.updateAccount')}
        </button>
      </form>
    </div>
  );
}

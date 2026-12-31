import { Link } from 'react-router-dom';
import { AlertTriangle, Lock, Mail, MessageCircle } from 'lucide-react';
import type { Agency } from '../../types';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { whatsappLink } from '../../utils/format';

/**
 * The subscription gate — locks the agency dashboard when the 14-day trial
 * has expired or the account was suspended, with the Super Admin contact
 * details and a pre-filled WhatsApp renewal button.
 */
export function TrialGate({ agency, mode }: { agency: Agency; mode: 'expired' | 'suspended' }) {
  const { settings } = useApp();
  const { t } = useI18n();

  const renewalMessage = t('trial.whatsappMsg', { agency: agency.name });

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-16 dark:bg-navy-deep">
      <div className="card w-full max-w-xl p-8 text-center sm:p-12">
        <div
          className={cnBadge(mode)}
        >
          {mode === 'expired' ? <Lock size={32} /> : <AlertTriangle size={32} />}
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-navy dark:text-white sm:text-3xl">
          {mode === 'expired' ? t('trial.expiredTitle') : t('trial.suspendedTitle')}
        </h1>
        <p className="text-muted mx-auto mt-3 max-w-md text-sm leading-relaxed">
          {mode === 'expired' ? t('trial.expiredText') : t('trial.suspendedText')}
        </p>

        <div className="mt-8 rounded-2xl bg-surface p-5 text-start dark:bg-navy-deep sm:p-6">
          <h2 className="text-sm font-extrabold text-navy dark:text-white">{t('trial.renewText')}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a
              href={`mailto:${settings.contactEmail}`}
              className="flex items-center gap-3 rounded-xl border border-edge bg-white px-4 py-3 transition hover:border-accent dark:border-navy-light dark:bg-navy"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white dark:bg-navy-light">
                <Mail size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-navy/50 dark:text-slate-400">
                  {t('common.email')}
                </span>
                <span dir="ltr" className="block break-all text-xs font-extrabold text-accent">
                  {settings.contactEmail}
                </span>
              </span>
            </a>
            <a
              href={whatsappLink(settings.whatsapp, renewalMessage)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl border border-edge bg-white px-4 py-3 transition hover:border-whatsapp dark:border-navy-light dark:bg-navy"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-whatsapp text-white">
                <MessageCircle size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-navy/50 dark:text-slate-400">
                  {t('common.whatsapp')}
                </span>
                <span dir="ltr" className="block text-xs font-extrabold text-navy dark:text-white">
                  {settings.whatsapp}
                </span>
              </span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={whatsappLink(settings.whatsapp, renewalMessage)}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp w-full sm:w-auto"
          >
            <MessageCircle size={17} />
            {t('trial.renewBtn')}
          </a>
          <Link to="/" className="btn-soft w-full sm:w-auto">
            {t('trial.backHome')}
          </Link>
        </div>
      </div>
    </div>
  );
}

function cnBadge(mode: 'expired' | 'suspended'): string {
  const base =
    'mx-auto flex h-20 w-20 items-center justify-center rounded-full ';
  if (mode === 'expired') return `${base}bg-primary/10 text-primary`;
  return `${base}bg-amber-500/10 text-amber-500`;
}

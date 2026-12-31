import { HeartHandshake, Mail, MessageCircle } from 'lucide-react';
import { useI18n } from '../i18n';
import { formatPhone, whatsappLink } from '../utils/format';

/**
 * Contact section — email card + direct WhatsApp card.
 * Reused with the agency's own details on agency storefronts.
 */
export function ContactSection({
  email,
  whatsapp,
  headline,
  subtitle,
  whatsappMessage,
  compact = false,
}: {
  email: string;
  whatsapp: string;
  headline?: string;
  subtitle?: string;
  whatsappMessage?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const title = headline ?? t('contact.title');
  const sub = subtitle ?? t('contact.subtitle');

  return (
    <section id="contact" className="bg-surface py-16 dark:bg-navy-deep sm:py-20">
      <div className={compact ? 'mx-auto max-w-4xl px-4 sm:px-6' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}>
        <div className="text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <HeartHandshake size={24} />
          </span>
          <h2 className="section-title mt-4 text-navy dark:text-white">{title}</h2>
          <p className="text-muted mx-auto mt-2 max-w-lg text-sm font-medium sm:text-base">{sub}</p>
        </div>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
          <a
            href={`mailto:${email}`}
            className="card group flex flex-col items-center gap-3 p-7 text-center transition hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white dark:bg-navy-light">
              <Mail size={26} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-navy dark:text-white">{t('contact.emailTitle')}</h3>
              <p dir="ltr" className="mt-1 break-all text-xs font-bold text-accent">{email}</p>
            </div>
            <p className="text-muted text-xs font-medium">{t('contact.emailNote')}</p>
            <span className="btn-soft mt-2 !px-5 !py-2 !text-xs group-hover:border-accent">
              {t('contact.emailBtn')}
            </span>
          </a>

          <a
            href={whatsappLink(whatsapp, whatsappMessage ?? t('contact.whatsappMsg'))}
            target="_blank"
            rel="noreferrer"
            className="card group flex flex-col items-center gap-3 p-7 text-center transition hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-whatsapp text-white">
              <MessageCircle size={26} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-navy dark:text-white">{t('contact.whatsappTitle')}</h3>
              <p dir="ltr" className="mt-1 text-xs font-bold text-accent">
                {formatPhone(whatsapp)}
              </p>
            </div>
            <p className="text-muted text-xs font-medium">{t('contact.whatsappNote')}</p>
            <span className="btn-whatsapp mt-2 !px-5 !py-2 !text-xs">
              <MessageCircle size={14} />
              {t('contact.whatsappBtn')}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

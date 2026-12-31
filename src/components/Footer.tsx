import { Link } from 'react-router-dom';
import { Facebook, Heart, Instagram, Linkedin, Youtube } from 'lucide-react';
import { useI18n } from '../i18n';
import { useApp } from '../store/AppStore';
import { Logo } from './ui/Logo';

/**
 * Dark navy footer (as in the reference): brand + tagline on one side,
 * quick links, social circles, and the copyright bar.
 */
export function Footer() {
  const { t } = useI18n();
  const { settings } = useApp();
  const year = new Date().getFullYear();

  const socials = [
    { icon: Facebook, label: 'Facebook' },
    { icon: Instagram, label: 'Instagram' },
    { icon: Youtube, label: 'YouTube' },
    { icon: Linkedin, label: 'LinkedIn' },
  ];

  return (
    <footer className="bg-navy-dark text-white dark:bg-navy-black">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo size="sm" />
            <p className="mt-5 flex items-center gap-2 text-sm font-bold text-white/70">
              {t('footer.tagline')}
              <Heart size={15} className="fill-primary text-primary" />
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-extrabold uppercase tracking-wide text-white/90">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-sm font-bold text-white/60">
              <li><a href="#home" className="transition hover:text-primary">{t('nav.home')}</a></li>
              <li><a href="#pricing" className="transition hover:text-primary">{t('nav.pricing')}</a></li>
              <li><a href="#faq" className="transition hover:text-primary">{t('nav.faq')}</a></li>
              <li><a href="#contact" className="transition hover:text-primary">{t('nav.contact')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-extrabold uppercase tracking-wide text-white/90">
              {t('footer.forAgencies')}
            </h4>
            <ul className="space-y-2.5 text-sm font-bold text-white/60">
              <li><Link to="/register" className="transition hover:text-primary">{t('footer.joinAgency')}</Link></li>
              <li><Link to="/login" className="transition hover:text-primary">{t('nav.login')}</Link></li>
              <li>
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-primary"
                  dir="ltr"
                >
                  {settings.contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs font-bold text-white/60">
            © {year} {settings.platformName}. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-3">
            {socials.map((social) => (
              <a
                key={social.label}
                href="#"
                aria-label={social.label}
                onClick={(event) => event.preventDefault()}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-primary hover:text-white"
              >
                <social.icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

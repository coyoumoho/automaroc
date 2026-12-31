import { useEffect, useMemo, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Lock, MapPin, SearchX, Store } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';
import { VehicleBrowser } from '../components/VehicleBrowser';
import { ContactSection } from '../components/ContactSection';
import { neutralPlaceholder } from '../utils/image';
import { hexToRgbTriple, isSubscriptionActive } from '../utils/format';

function LockedScreen({ title, text }: { title: string; text: string }) {
  const { settings } = useApp();
  const { t } = useI18n();
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface px-4 py-20 dark:bg-navy-deep">
      <div className="card w-full max-w-lg p-8 text-center sm:p-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-surface text-navy/50 dark:bg-navy-deep dark:text-slate-400">
          <Lock size={30} />
        </div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">{title}</h1>
        <p className="text-muted mt-3 text-sm leading-relaxed">{text}</p>
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a href={`mailto:${settings.contactEmail}`} className="btn-soft">
            {settings.contactEmail}
          </a>
          <a
            href={`https://wa.me/${settings.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            {t('common.whatsapp')} — {t('store.contactAgency')}
          </a>
        </div>
        <Link to="/" className="mt-6 inline-block text-xs font-bold text-navy/50 transition hover:text-accent dark:text-slate-400">
          {t('store.backToPlatform')}
        </Link>
      </div>
    </div>
  );
}

/**
 * A tenant storefront — fully branded with the agency's logo, hero banner,
 * accent color, fleet, and contact details.
 */
export function AgencyStorePage() {
  const { slug } = useParams<{ slug: string }>();
  const { agencies, vehicles, applyTheme } = useApp();
  const { t, locale } = useI18n();
  const agency = agencies.find((item) => item.slug === slug);

  useEffect(() => {
    if (agency && agency.status === 'active' && isSubscriptionActive(agency.subscriptionExpiresAt)) {
      applyTheme(agency.defaultTheme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agency?.id]);

  const agencyVehicles = useMemo(
    () => (agency ? vehicles.filter((vehicle) => vehicle.agencyId === agency.id) : []),
    [vehicles, agency],
  );

  if (!agency) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-surface px-4 py-20 dark:bg-navy-deep">
        <div className="card w-full max-w-lg p-8 text-center sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-surface text-navy/50 dark:bg-navy-deep dark:text-slate-400">
            <SearchX size={30} />
          </div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">
            {t('store.notFoundTitle')}
          </h1>
          <p className="text-muted mt-3 text-sm leading-relaxed">{t('store.notFoundText')}</p>
          <Link to="/" className="btn-primary mt-6">
            {t('store.backToPlatform')}
          </Link>
        </div>
      </div>
    );
  }

  if (agency.status !== 'active' && agency.status === 'suspended') {
    return <LockedScreen title={t('store.lockedTitle')} text={t('store.lockedText')} />;
  }
  if (!isSubscriptionActive(agency.subscriptionExpiresAt)) {
    return <LockedScreen title={t('store.lockedTitle')} text={t('store.lockedText')} />;
  }
  if (agency.status === 'pending') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-surface px-4 py-20 dark:bg-navy-deep">
        <div className="card w-full max-w-lg p-8 text-center sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Store size={30} />
          </div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">
            {t('store.comingSoonTitle')}
          </h1>
          <p className="text-muted mt-3 text-sm leading-relaxed">{t('store.comingSoonText')}</p>
          <Link to="/" className="btn-primary mt-6">
            {t('store.backToPlatform')}
          </Link>
        </div>
      </div>
    );
  }

  const logo = agency.logo || neutralPlaceholder('logo');
  const hero = agency.heroImage || neutralPlaceholder('hero');
  const description = agency.description || t('store.aboutText');

  return (
    <div
      style={{ '--accent-rgb': hexToRgbTriple(agency.accentColor) } as CSSProperties}
      className="min-h-screen bg-surface dark:bg-navy-deep"
    >
      {/* Store header */}
      <header className="sticky top-0 z-40 bg-navy shadow-lg dark:bg-navy-black">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-bold text-white/70 transition hover:text-white"
          >
            {locale === 'ar' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            {t('store.backToPlatform')}
          </Link>
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt={agency.name}
              className="h-10 w-10 rounded-xl border border-white/10 object-cover"
            />
            <span className="hidden text-sm font-extrabold text-white sm:block">{agency.name}</span>
            <a
              href={`https://wa.me/${agency.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary !px-4 !py-2 !text-xs"
            >
              {t('common.whatsapp')}
            </a>
          </div>
        </div>
      </header>

      {/* Store hero banner */}
      <section className="relative overflow-hidden">
        <img src={hero} alt="" className="h-64 w-full object-cover sm:h-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/40 to-navy-deep/20" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-4 pb-7 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="badge bg-white/15 text-white backdrop-blur">
                  <MapPin size={13} />
                  {t(`cities.${agency.city}`)}
                </span>
                <h1 className="mt-3 text-3xl font-extrabold text-white drop-shadow sm:text-4xl">
                  {agency.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm font-bold text-white/80 sm:text-base">
                  {description}
                </p>
              </div>
              <div className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3 backdrop-blur">
                <Building2 size={22} className="text-white/80" />
                <span className="text-sm font-extrabold text-white">
                  {t('store.fleetCount', { n: agencyVehicles.length })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="section-title text-navy dark:text-white">{t('store.ourFleet')}</h2>
            <p className="text-muted mx-auto mt-2 max-w-lg text-sm font-medium sm:text-base">
              {t('store.ourFleetSub')}
            </p>
            <div
              className="mx-auto mt-3 h-1.5 w-14 rounded-full"
              style={{ background: 'rgb(var(--accent-rgb, 225 27 46))' }}
              aria-hidden="true"
            />
          </div>
          <div className="mt-10">
            <VehicleBrowser
              vehicles={agencyVehicles}
              agencies={{ [agency.id]: agency }}
              showCityFilter={false}
              showAgencyBadge={false}
            />
          </div>
        </div>
      </section>

      <ContactSection
        email={agency.contactEmail || agency.email}
        whatsapp={agency.whatsapp}
        headline={t('store.contactAgency')}
        subtitle={agency.name}
        whatsappMessage={t('store.whatsappMsg')}
        compact
      />

      {/* Store footer */}
      <footer className="bg-navy-dark text-white dark:bg-navy-black">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-sm font-bold text-white/70">
            <Store size={15} className="text-white/50" />
            {agency.name} — {agency.address}
          </p>
          <p className="text-xs font-bold text-white/50">
            © {new Date().getFullYear()} {agency.name}. {t('footer.rights')}
          </p>
        </div>
      </footer>
    </div>
  );
}

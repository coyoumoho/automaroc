import { useMemo, useState } from 'react';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';
import { Hero } from '../components/Hero';
import { TrustStrip } from '../components/TrustStrip';
import { WhyChoose } from '../components/WhyChoose';
import { AgencyCtaBanner } from '../components/AgencyCtaBanner';
import { FaqSection } from '../components/FaqSection';
import { ContactSection } from '../components/ContactSection';
import { VehicleBrowser, type SearchRequest } from '../components/VehicleBrowser';
import type { HeroSearchValue } from '../components/SearchBar';
import { isSubscriptionActive } from '../utils/format';

export function HomePage() {
  const { agencies, vehicles, settings } = useApp();
  const { t } = useI18n();
  const [heroSearch, setHeroSearch] = useState<HeroSearchValue>({
    category: '',
    city: '',
    pickupDate: '',
    returnDate: '',
  });
  const [searchRequest, setSearchRequest] = useState<SearchRequest | undefined>(undefined);

  const liveAgencyMap = useMemo(() => {
    const map: Record<string, (typeof agencies)[number]> = {};
    agencies.forEach((agency) => {
      if (agency.status === 'active' && isSubscriptionActive(agency.subscriptionExpiresAt)) {
        map[agency.id] = agency;
      }
    });
    return map;
  }, [agencies]);

  const marketplaceVehicles = useMemo(
    () => vehicles.filter((vehicle) => liveAgencyMap[vehicle.agencyId]),
    [vehicles, liveAgencyMap],
  );

  return (
    <>
      <Hero
        searchValue={heroSearch}
        onSearchChange={setHeroSearch}
        onSearchSubmit={() => {
          setSearchRequest({ ...heroSearch, nonce: Date.now() });
          window.setTimeout(() => {
            document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
          }, 60);
        }}
      />

      <TrustStrip />

      {/* Fleet / rental prices */}
      <section id="pricing" className="bg-surface py-16 dark:bg-navy-deep sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="section-title text-navy dark:text-white">{t('search.title')}</h2>
            <p className="text-muted mx-auto mt-2 max-w-lg text-sm font-medium sm:text-base">
              {t('search.subtitle')}
            </p>
            <div className="mx-auto mt-3 h-1.5 w-14 rounded-full bg-primary" aria-hidden="true" />
          </div>
          <div className="mt-10">
            <VehicleBrowser
              vehicles={marketplaceVehicles}
              agencies={liveAgencyMap}
              searchRequest={searchRequest}
            />
          </div>
        </div>
      </section>

      <WhyChoose />
      <AgencyCtaBanner />
      <FaqSection />
      <ContactSection email={settings.contactEmail} whatsapp={settings.whatsapp} />
    </>
  );
}

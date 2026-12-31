import { CheckCircle2, MapPin } from 'lucide-react';
import { useI18n } from '../i18n';
import { SearchBar, type HeroSearchValue } from './SearchBar';

/**
 * Hero section — full-bleed Casablanca sunset photo, angled navy checklist
 * panel with a red stripe, big RTL headline, and the white search bar
 * straddling the hero's bottom edge (as in the reference design).
 */
export function Hero({
  searchValue,
  onSearchChange,
  onSearchSubmit,
}: {
  searchValue: HeroSearchValue;
  onSearchChange: (value: HeroSearchValue) => void;
  onSearchSubmit: () => void;
}) {
  const { t } = useI18n();

  const checklist = [
    t('hero.checklist.prices'),
    t('hero.checklist.variety'),
    t('hero.checklist.fast'),
    t('hero.checklist.support'),
  ];

  return (
    <section id="home" className="relative overflow-hidden">
      {/* Background photo + overlays */}
      <div className="absolute inset-0" aria-hidden="true">
        <img
          src="images/hero.jpg"
          alt=""
          className="h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/80 via-navy-deep/25 to-navy-deep/70" />
        <div className="absolute inset-0 bg-primary/10 mix-blend-multiply" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-40 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="flex flex-col-reverse items-center gap-10 lg:flex-row lg:items-center lg:gap-16">
          {/* Angled navy checklist panel (start side) with red stripe */}
          <div className="relative w-full max-w-sm lg:w-[36%] lg:shrink-0">
            <div
              className="clip-angle ltr:translate-x-2.5 rtl:-translate-x-2.5 absolute -inset-y-1 -inset-x-1 bg-primary"
              aria-hidden="true"
            />
            <ul className="clip-angle relative space-y-4 bg-navy/95 p-7 shadow-lift backdrop-blur-sm sm:p-8">
              {checklist.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-bold text-white sm:text-base">
                  <CheckCircle2 size={22} className="shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Headline */}
          <div className="flex-1 text-center lg:text-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-extrabold text-white shadow-pill sm:text-sm">
              <MapPin size={16} />
              {t('hero.badge')}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.15] text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
              {t('hero.title1')}{' '}
              <span className="text-primary">{t('hero.titleHighlight')}</span>
            </h1>
            <div className="mt-5 flex items-center justify-center gap-4 lg:justify-start">
              <span className="dash" aria-hidden="true" />
              <p className="text-lg font-bold text-white/90 sm:text-2xl">{t('hero.subtitle')}</p>
              <span className="dash" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Search bar straddling the hero's bottom edge */}
      <div className="relative z-10 mx-auto -mb-14 max-w-5xl px-4 sm:px-6">
        <SearchBar value={searchValue} onChange={onSearchChange} onSubmit={onSearchSubmit} />
      </div>
      <div className="h-14 sm:h-16" aria-hidden="true" />
    </section>
  );
}

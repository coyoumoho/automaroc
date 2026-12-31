import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n';

/** Dark navy CTA banner targeting car-rental shop owners. */
export function AgencyCtaBanner() {
  const { t, locale } = useI18n();

  return (
    <section className="bg-surface py-16 dark:bg-navy-deep sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-navy dark:bg-navy-black">
          {/* Red glow accents */}
          <div
            className="pointer-events-none absolute -top-24 start-8 h-64 w-64 rounded-full bg-primary/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -end-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid items-center gap-8 p-7 sm:p-12 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <h2 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                {t('cta.title')}
              </h2>
              <p className="mt-3 text-sm font-bold text-white/70 sm:text-base">
                {t('cta.subtitle')}
              </p>
              <Link to="/register" className="btn-primary mt-7">
                {t('cta.button')}
                {locale === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </Link>
            </div>
            <div className="relative">
              <img
                src="images/cta-storefront.jpg"
                alt=""
                className="h-56 w-full rounded-2xl object-cover shadow-lift sm:h-64 lg:-rotate-2"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

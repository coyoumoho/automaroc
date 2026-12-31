import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { DashboardMockup } from './DashboardMockup';

/** The white "Why choose AutoMaroc?" card from the reference design. */
export function WhyChoose() {
  const { t, locale } = useI18n();
  const items = [
    t('why.items.easy'),
    t('why.items.management'),
    t('why.items.visits'),
    t('why.items.marketing'),
  ];

  return (
    <section id="about" className="bg-white py-16 dark:bg-navy-dark sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-14">
          <div className="order-2 lg:order-1">
            <h2 className="section-title text-navy dark:text-white">
              {t('why.title')}{' '}
              <span className="font-display italic" style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}>
                AutoMaroc
              </span>
              ؟
            </h2>
            <ul className="mt-7 space-y-4">
              {items.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-bold text-navy dark:text-slate-200 sm:text-base">
                  <CheckCircle2
                    size={22}
                    className="shrink-0"
                    style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}
                  />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn-primary mt-8">
              {t('why.cta')}
              {locale === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            </Link>
          </div>
          <div className="order-1 lg:order-2">
            <DashboardMockup />
          </div>
        </div>
      </div>
    </section>
  );
}

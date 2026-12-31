import { Handshake, Headphones, Map, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';

/** The trust strip right under the hero — 4 items with vertical dividers. */
export function TrustStrip() {
  const { t } = useI18n();

  const items = [
    { icon: Map, title: t('trust.nationwide'), desc: t('trust.nationwideDesc') },
    { icon: Handshake, title: t('trust.partners'), desc: t('trust.partnersDesc') },
    { icon: Headphones, title: t('trust.support'), desc: t('trust.supportDesc') },
    { icon: ShieldCheck, title: t('trust.secure'), desc: t('trust.secureDesc') },
  ];

  return (
    <section id="features" className="bg-white pb-14 pt-24 dark:bg-navy-dark sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <div
              key={item.title}
              className={
                'flex items-center gap-4 lg:justify-center' +
                (index > 0 ? ' lg:border-s lg:border-edge lg:ps-8' : '')
              }
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface text-navy dark:bg-navy-deep dark:text-white">
                <item.icon size={26} strokeWidth={1.8} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-navy dark:text-white">{item.title}</h3>
                <p className="text-muted mt-0.5 text-xs font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

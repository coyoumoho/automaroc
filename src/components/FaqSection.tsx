import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { cn } from '../utils/cn';

interface FaqItem {
  q: string;
  a: string;
}

export function FaqSection() {
  const { t, raw } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const items = raw('faq.items') as FaqItem[];

  return (
    <section id="faq" className="bg-white py-16 dark:bg-navy-dark sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="section-title text-navy dark:text-white">{t('faq.title')}</h2>
          <div className="mx-auto mt-3 h-1.5 w-14 rounded-full bg-primary" aria-hidden="true" />
        </div>

        <div className="mt-10 space-y-3">
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.q}
                className={cn(
                  'card overflow-hidden transition',
                  isOpen && 'ring-1 ring-accent/30',
                )}
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start sm:px-6"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-extrabold text-navy dark:text-white sm:text-base">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition',
                      isOpen ? 'text-white' : 'bg-surface text-navy dark:bg-navy-deep dark:text-white',
                    )}
                    style={isOpen ? { background: 'rgb(var(--accent-rgb, 225 27 46))' } : undefined}
                  >
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="animate-fade-in text-muted px-5 pb-5 text-sm leading-relaxed sm:px-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Calendar, Car, MapPin, Search } from 'lucide-react';
import { useI18n } from '../i18n';
import { VEHICLE_CATEGORIES } from '../types';
import { todayISO } from '../utils/format';

export interface HeroSearchValue {
  category: string;
  city: string;
  pickupDate: string;
  returnDate: string;
}

/**
 * The white search bar that sits at the bottom of the hero and straddles its
 * edge — vehicle type, pickup/return dates and city (as in the reference).
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
}: {
  value: HeroSearchValue;
  onChange: (value: HeroSearchValue) => void;
  onSubmit: () => void;
}) {
  const { t, cities } = useI18n();

  const fields = [
    {
      key: 'category' as const,
      label: t('hero.category'),
      icon: <Car size={16} />,
      node: (
        <select
          className="input !border-transparent !bg-transparent !px-2 !py-1.5 focus:!ring-0"
          value={value.category}
          onChange={(event) => onChange({ ...value, category: event.target.value })}
        >
          <option value="">{t('hero.allCategories')}</option>
          {VEHICLE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(`categories.${category}`)}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'pickupDate' as const,
      label: t('hero.pickupDate'),
      icon: <Calendar size={16} />,
      node: (
        <input
          type="date"
          min={todayISO()}
          className="input !border-transparent !bg-transparent !px-2 !py-1.5 focus:!ring-0"
          value={value.pickupDate}
          onChange={(event) => onChange({ ...value, pickupDate: event.target.value })}
        />
      ),
    },
    {
      key: 'returnDate' as const,
      label: t('hero.returnDate'),
      icon: <Calendar size={16} />,
      node: (
        <input
          type="date"
          min={value.pickupDate || todayISO()}
          className="input !border-transparent !bg-transparent !px-2 !py-1.5 focus:!ring-0"
          value={value.returnDate}
          onChange={(event) => onChange({ ...value, returnDate: event.target.value })}
        />
      ),
    },
    {
      key: 'city' as const,
      label: t('hero.city'),
      icon: <MapPin size={16} />,
      node: (
        <select
          className="input !border-transparent !bg-transparent !px-2 !py-1.5 focus:!ring-0"
          value={value.city}
          onChange={(event) => onChange({ ...value, city: event.target.value })}
        >
          <option value="">{t('hero.selectCity')}</option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.label}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl bg-white p-4 shadow-lift dark:bg-navy sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end lg:gap-0">
        {fields.map((field, index) => (
          <div
            key={field.key}
            className={index > 0 ? 'lg:border-s lg:border-edge lg:ps-5' : ''}
          >
            <label className="mb-1 block text-xs font-extrabold text-navy dark:text-slate-200">
              {field.label}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-edge bg-surface px-3 transition focus-within:border-accent dark:border-navy-light dark:bg-navy-deep">
              <span className="shrink-0 text-navy/40 dark:text-slate-500">{field.icon}</span>
              {field.node}
            </div>
          </div>
        ))}
        <button
          type="submit"
          className="btn-primary mt-2 h-[44px] w-full lg:mt-0 lg:w-auto"
        >
          <Search size={17} />
          {t('hero.searchBtn')}
        </button>
      </div>
    </form>
  );
}

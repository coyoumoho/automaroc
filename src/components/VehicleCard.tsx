import { useState } from 'react';
import { Cog, Fuel, Store, Users } from 'lucide-react';
import type { Agency, Vehicle } from '../types';
import { useI18n } from '../i18n';
import { categoryPlaceholder } from '../utils/image';
import { formatMoney } from '../utils/format';
import { cn } from '../utils/cn';

/** Vehicle photo with a graceful fallback to a category placeholder. */
export function VehicleImage({
  vehicle,
  className,
}: {
  vehicle: Vehicle;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = vehicle.image && !failed ? vehicle.image : categoryPlaceholder(vehicle.category);
  return (
    <img
      src={src}
      alt={vehicle.name}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function VehicleCard({
  vehicle,
  agency,
  showAgency = true,
  onOpen,
}: {
  vehicle: Vehicle;
  agency?: Agency;
  showAgency?: boolean;
  onOpen: (vehicle: Vehicle, step: 'detail' | 'form') => void;
}) {
  const { t } = useI18n();
  const currencyLabel = agency ? t(`currency.${agency.currency}`) : '';
  const available = vehicle.available && agency !== undefined;

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div
        className="relative h-52 cursor-pointer overflow-hidden"
        onClick={() => onOpen(vehicle, 'detail')}
      >
        <VehicleImage
          vehicle={vehicle}
          className={cn(
            'h-full w-full object-cover transition duration-500 group-hover:scale-105',
            !available && 'opacity-70 grayscale',
          )}
        />
        <span className="badge absolute start-3 top-3 bg-navy/80 text-white backdrop-blur">
          {t(`categories.${vehicle.category}`)}
        </span>
        <span
          className={cn(
            'badge absolute end-3 top-3 backdrop-blur',
            available ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white',
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', available ? 'bg-white' : 'bg-white')} />
          {available ? t('vehicle.available') : t('vehicle.unavailable')}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {showAgency && agency && (
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-navy/50 dark:text-slate-400">
            <Store size={13} />
            {agency.name}
          </span>
        )}
        <h3
          className="cursor-pointer text-lg font-extrabold text-navy transition hover:text-accent dark:text-white"
          onClick={() => onOpen(vehicle, 'detail')}
        >
          {vehicle.name}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-navy/70 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Cog size={14} className="text-accent" />
            {t(`transmissions.${vehicle.transmission}`)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Fuel size={14} className="text-accent" />
            {t(`fuels.${vehicle.fuel}`)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} className="text-accent" />
            {vehicle.seats} {t('vehicle.seats')}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-edge pt-4 dark:border-navy-light">
          <div>
            <span
              className="text-xl font-extrabold"
              style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}
            >
              {formatMoney(vehicle.pricePerDay, currencyLabel)}
            </span>
            <span className="text-muted ms-1 text-xs font-bold">{t('vehicle.perDay')}</span>
          </div>
          <button
            type="button"
            className="btn-primary !px-5 !py-2 !text-xs"
            disabled={!available}
            onClick={() => onOpen(vehicle, 'form')}
          >
            {t('vehicle.bookNow')}
          </button>
        </div>
      </div>
    </article>
  );
}

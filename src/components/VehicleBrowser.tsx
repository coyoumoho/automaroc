import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, SearchX } from 'lucide-react';
import type { Agency, Vehicle, VehicleCategory, Transmission } from '../types';
import { TRANSMISSIONS, VEHICLE_CATEGORIES } from '../types';
import { useI18n } from '../i18n';
import { VehicleCard } from './VehicleCard';
import { VehicleModal, type BookingPrefill } from './VehicleModal';
import { todayISO } from '../utils/format';

export interface FleetFilters {
  city: string;
  dropoffCity: string;
  category: string;
  transmission: string;
  minPrice: string;
  maxPrice: string;
  pickupDate: string;
  returnDate: string;
  sort: 'newest' | 'priceAsc' | 'priceDesc';
}

const EMPTY_FILTERS: FleetFilters = {
  city: '',
  dropoffCity: '',
  category: '',
  transmission: '',
  minPrice: '',
  maxPrice: '',
  pickupDate: '',
  returnDate: '',
  sort: 'newest',
};

/** A search request pushed down from the hero search bar. */
export interface SearchRequest {
  category: string;
  city: string;
  pickupDate: string;
  returnDate: string;
  nonce: number;
}

/**
 * Fleet browser — the full filter bar (pickup/drop-off, dates, category,
 * transmission, price range, sort) plus the responsive vehicle grid and the
 * detail/booking modal. Reused by the marketplace and by agency storefronts.
 */
export function VehicleBrowser({
  vehicles,
  agencies,
  showCityFilter = true,
  showAgencyBadge = true,
  searchRequest,
}: {
  vehicles: Vehicle[];
  agencies: Record<string, Agency>;
  showCityFilter?: boolean;
  showAgencyBadge?: boolean;
  searchRequest?: SearchRequest;
}) {
  const { t, cities } = useI18n();
  const [filters, setFilters] = useState<FleetFilters>(EMPTY_FILTERS);
  const [selected, setSelected] = useState<{
    vehicle: Vehicle;
    step: 'detail' | 'form';
  } | null>(null);

  useEffect(() => {
    if (!searchRequest) return;
    setFilters((current) => ({
      ...current,
      category: searchRequest.category,
      city: searchRequest.city,
      pickupDate: searchRequest.pickupDate,
      returnDate: searchRequest.returnDate,
    }));
  }, [searchRequest]);

  const filtered = useMemo(() => {
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;
    const result = vehicles.filter((vehicle) => {
      const agency = agencies[vehicle.agencyId];
      if (!agency) return false;
      if (filters.city && agency.city !== filters.city) return false;
      if (filters.category && vehicle.category !== filters.category) return false;
      if (filters.transmission && vehicle.transmission !== filters.transmission) return false;
      if (min !== null && vehicle.pricePerDay < min) return false;
      if (max !== null && vehicle.pricePerDay > max) return false;
      return true;
    });
    result.sort((a, b) => {
      if (filters.sort === 'priceAsc') return a.pricePerDay - b.pricePerDay;
      if (filters.sort === 'priceDesc') return b.pricePerDay - a.pricePerDay;
      return b.createdAt - a.createdAt;
    });
    return result;
  }, [vehicles, agencies, filters]);

  const prefill: BookingPrefill = {
    pickupLocation: filters.city,
    dropoffLocation: filters.dropoffCity,
    pickupDate: filters.pickupDate,
    returnDate: filters.returnDate,
  };

  const dateFields = (
    <>
      <div>
        <label className="label">{t('booking.pickupDate')}</label>
        <input
          type="date"
          className="input"
          min={todayISO()}
          value={filters.pickupDate}
          onChange={(event) => setFilters({ ...filters, pickupDate: event.target.value })}
        />
      </div>
      <div>
        <label className="label">{t('booking.returnDate')}</label>
        <input
          type="date"
          className="input"
          min={filters.pickupDate || todayISO()}
          value={filters.returnDate}
          onChange={(event) => setFilters({ ...filters, returnDate: event.target.value })}
        />
      </div>
    </>
  );

  return (
    <div>
      {/* Filter bar */}
      <div className="card p-5 sm:p-6">
        <div className={showCityFilter ? 'grid grid-cols-2 gap-4 lg:grid-cols-6' : 'grid grid-cols-2 gap-4 lg:grid-cols-4'}>
          {showCityFilter && (
            <>
              <div>
                <label className="label">{t('search.pickupLocation')}</label>
                <select
                  className="input"
                  value={filters.city}
                  onChange={(event) => setFilters({ ...filters, city: event.target.value })}
                >
                  <option value="">{t('hero.selectCity')}</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">{t('search.dropoffLocation')}</label>
                <select
                  className="input"
                  value={filters.dropoffCity}
                  onChange={(event) => setFilters({ ...filters, dropoffCity: event.target.value })}
                >
                  <option value="">{t('search.sameCity')}</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          {dateFields}
          <div>
            <label className="label">{t('search.category')}</label>
            <select
              className="input"
              value={filters.category}
              onChange={(event) => setFilters({ ...filters, category: event.target.value })}
            >
              <option value="">{t('search.allCategories')}</option>
              {VEHICLE_CATEGORIES.map((category: VehicleCategory) => (
                <option key={category} value={category}>
                  {t(`categories.${category}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('search.transmission')}</label>
            <select
              className="input"
              value={filters.transmission}
              onChange={(event) => setFilters({ ...filters, transmission: event.target.value })}
            >
              <option value="">{t('search.anyTransmission')}</option>
              {TRANSMISSIONS.map((transmission: Transmission) => (
                <option key={transmission} value={transmission}>
                  {t(`transmissions.${transmission}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-4 border-t border-edge pt-4 dark:border-navy-light">
          <div>
            <label className="label">{t('search.priceRange')}</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                className="input w-28"
                placeholder={t('search.minPrice')}
                value={filters.minPrice}
                onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })}
              />
              <span className="text-navy/40 dark:text-slate-500">—</span>
              <input
                type="number"
                min={0}
                className="input w-28"
                placeholder={t('search.maxPrice')}
                value={filters.maxPrice}
                onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">{t('search.sortBy')}</label>
            <select
              className="input w-52"
              value={filters.sort}
              onChange={(event) =>
                setFilters({ ...filters, sort: event.target.value as FleetFilters['sort'] })
              }
            >
              <option value="newest">{t('search.sortNewest')}</option>
              <option value="priceAsc">{t('search.sortPriceAsc')}</option>
              <option value="priceDesc">{t('search.sortPriceDesc')}</option>
            </select>
          </div>
          <button
            type="button"
            className="btn-soft ms-auto !py-2 !text-xs"
            onClick={() => setFilters(EMPTY_FILTERS)}
          >
            <RotateCcw size={14} />
            {t('search.reset')}
          </button>
        </div>
      </div>

      {/* Results */}
      <p className="mt-6 text-sm font-bold text-navy/60 dark:text-slate-400">
        {t('search.resultsCount', { n: filtered.length })}
      </p>

      {filtered.length === 0 ? (
        <div className="card mt-4 flex flex-col items-center gap-3 px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-navy/40 dark:bg-navy-deep dark:text-slate-500">
            <SearchX size={30} />
          </div>
          <p className="text-sm font-bold text-navy/70 dark:text-slate-300">{t('common.noResults')}</p>
          <button type="button" className="btn-soft mt-1 !py-2 !text-xs" onClick={() => setFilters(EMPTY_FILTERS)}>
            <RotateCcw size={14} />
            {t('search.reset')}
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              agency={agencies[vehicle.agencyId]}
              showAgency={showAgencyBadge}
              onOpen={(target, step) => setSelected({ vehicle: target, step })}
            />
          ))}
        </div>
      )}

      <VehicleModal
        open={selected !== null}
        vehicle={selected?.vehicle ?? null}
        agency={selected ? agencies[selected.vehicle.agencyId] ?? null : null}
        initialStep={selected?.step ?? 'detail'}
        prefill={prefill}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

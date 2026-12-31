import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Cog,
  Fuel,
  Mail,
  MapPin,
  MessageCircle,
  Users,
} from 'lucide-react';
import type { Agency, Booking, Vehicle } from '../types';
import { useI18n } from '../i18n';
import { useApp } from '../store/AppStore';
import { Modal } from './ui/Modal';
import { VehicleImage } from './VehicleCard';
import {
  daysBetween,
  formatDate,
  formatMoney,
  todayISO,
  whatsappLink,
} from '../utils/format';
import { cn } from '../utils/cn';

export interface BookingPrefill {
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  returnDate: string;
}

type Step = 'detail' | 'form' | 'success';

/** Vehicle details → booking inquiry → confirmation, all in one modal. */
export function VehicleModal({
  vehicle,
  agency,
  open,
  initialStep,
  prefill,
  onClose,
}: {
  vehicle: Vehicle | null;
  agency: Agency | null;
  open: boolean;
  initialStep: Step;
  prefill: BookingPrefill;
  onClose: () => void;
}) {
  const { t, locale, cities } = useI18n();
  const { createBooking } = useApp();
  const [step, setStep] = useState<Step>(initialStep);
  const [created, setCreated] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    pickupLocation: prefill.pickupLocation,
    dropoffLocation: prefill.dropoffLocation || prefill.pickupLocation,
    startDate: prefill.pickupDate,
    endDate: prefill.returnDate,
    message: '',
  });

  // Reset when a different vehicle is opened or when the prefill values
  // (themselves) change — never because an unrelated re-render recreated the
  // prefill object.
  useEffect(() => {
    setStep(initialStep);
    setError('');
    setCreated(null);
    setForm({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      pickupLocation: prefill.pickupLocation,
      dropoffLocation: prefill.dropoffLocation || prefill.pickupLocation,
      startDate: prefill.pickupDate,
      endDate: prefill.returnDate,
      message: '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    vehicle?.id,
    initialStep,
    prefill.pickupLocation,
    prefill.dropoffLocation,
    prefill.pickupDate,
    prefill.returnDate,
  ]);

  const days = useMemo(
    () =>
      form.startDate && form.endDate ? daysBetween(form.startDate, form.endDate) : 0,
    [form.startDate, form.endDate],
  );

  const currencyLabel = agency ? t(`currency.${agency.currency}`) : '';
  const available = vehicle !== null && vehicle.available && agency !== null;

  if (!vehicle || !agency) return null;

  const submit = () => {
    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setError(t('common.required'));
      return;
    }
    if (!form.startDate || !form.endDate || form.endDate <= form.startDate) {
      setError(t('booking.dateError'));
      return;
    }
    const booking = createBooking({
      agencyId: agency.id,
      vehicleId: vehicle.id,
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      customerPhone: form.customerPhone.trim(),
      pickupLocation: form.pickupLocation || agency.city,
      dropoffLocation: form.dropoffLocation || form.pickupLocation || agency.city,
      startDate: form.startDate,
      endDate: form.endDate,
      message: form.message.trim(),
    });
    setCreated(booking);
    setStep('success');
  };

  const specs = [
    { icon: Cog, label: t('vehicle.transmission'), value: t(`transmissions.${vehicle.transmission}`) },
    { icon: Fuel, label: t('vehicle.fuel'), value: t(`fuels.${vehicle.fuel}`) },
    { icon: Users, label: t('vehicle.seats'), value: `${vehicle.seats}` },
    { icon: Calendar, label: t('vehicle.year'), value: `${vehicle.year}` },
  ];

  const waMessage = t('booking.whatsappMsg', {
    car: vehicle.name,
    agency: agency.name,
    start: formatDate(form.startDate || todayISO(), locale),
    end: formatDate(form.endDate || todayISO(), locale),
  });

  return (
    <Modal open={open} onClose={onClose} size="lg" labelledBy="vehicle-modal-title">
      {step === 'detail' && (
        <div className="grid md:grid-cols-2">
          <div className="relative h-60 md:h-full">
            <VehicleImage vehicle={vehicle} className="h-full w-full object-cover md:rounded-s-2xl" />
            <span className="badge absolute start-4 top-4 bg-navy/80 text-white backdrop-blur">
              {t(`categories.${vehicle.category}`)}
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy/50 dark:text-slate-400">
              <MapPin size={13} />
              {agency.name} — {t(`cities.${agency.city}`)}
            </span>
            <h2 id="vehicle-modal-title" className="mt-1 text-2xl font-extrabold text-navy dark:text-white">
              {vehicle.name}
            </h2>
            <p className="mt-2">
              <span className="text-3xl font-extrabold" style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}>
                {formatMoney(vehicle.pricePerDay, currencyLabel)}
              </span>
              <span className="text-muted ms-1.5 text-sm font-bold">{t('vehicle.perDay')}</span>
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center gap-2.5 rounded-xl bg-surface px-3 py-2.5 dark:bg-navy-deep"
                >
                  <spec.icon size={18} className="text-accent" />
                  <div>
                    <p className="text-[10px] font-bold text-navy/50 dark:text-slate-400">{spec.label}</p>
                    <p className="text-sm font-extrabold text-navy dark:text-white">{spec.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-muted mt-5 text-sm leading-relaxed">
              {t('vehicle.vehicleIntro', {
                name: vehicle.name,
                category: t(`categories.${vehicle.category}`),
                transmission: t(`transmissions.${vehicle.transmission}`),
                fuel: t(`fuels.${vehicle.fuel}`),
                seats: vehicle.seats,
                agency: agency.name,
              })}
            </p>

            <button
              type="button"
              className="btn-primary mt-6 w-full"
              disabled={!available}
              onClick={() => setStep('form')}
            >
              {available ? t('vehicle.bookNow') : t('vehicle.unavailable')}
              {available && (locale === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />)}
            </button>
          </div>
        </div>
      )}

      {step === 'form' && (
        <div className="p-6 sm:p-8">
          <button
            type="button"
            onClick={() => setStep('detail')}
            className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-navy/50 transition hover:text-accent dark:text-slate-400"
          >
            {locale === 'ar' ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
            {vehicle.name}
          </button>
          <h2 id="vehicle-modal-title" className="text-xl font-extrabold text-navy dark:text-white">
            {t('booking.title')}
          </h2>
          <p className="text-muted mt-1 text-sm">{t('booking.subtitle')}</p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t('booking.name')} *</label>
              <input
                className="input"
                value={form.customerName}
                onChange={(event) => setForm({ ...form, customerName: event.target.value })}
              />
            </div>
            <div>
              <label className="label">{t('booking.phone')} *</label>
              <input
                className="input"
                dir="ltr"
                placeholder="06 XX XX XX XX"
                value={form.customerPhone}
                onChange={(event) => setForm({ ...form, customerPhone: event.target.value })}
              />
            </div>
            <div>
              <label className="label">
                {t('booking.email')} <span className="font-normal">({t('common.optional')})</span>
              </label>
              <input
                className="input"
                dir="ltr"
                type="email"
                value={form.customerEmail}
                onChange={(event) => setForm({ ...form, customerEmail: event.target.value })}
              />
            </div>
            <div>
              <label className="label">{t('booking.pickupLocation')}</label>
              <select
                className="input"
                value={form.pickupLocation}
                onChange={(event) => setForm({ ...form, pickupLocation: event.target.value })}
              >
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t('booking.dropoffLocation')}</label>
              <select
                className="input"
                value={form.dropoffLocation}
                onChange={(event) => setForm({ ...form, dropoffLocation: event.target.value })}
              >
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('booking.pickupDate')} *</label>
                <input
                  type="date"
                  className="input"
                  min={todayISO()}
                  value={form.startDate}
                  onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                />
              </div>
              <div>
                <label className="label">{t('booking.returnDate')} *</label>
                <input
                  type="date"
                  className="input"
                  min={form.startDate || todayISO()}
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label">
                {t('booking.message')} <span className="font-normal">({t('common.optional')})</span>
              </label>
              <textarea
                className="input min-h-[84px] resize-y"
                placeholder={t('booking.messagePlaceholder')}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-surface px-5 py-4 dark:bg-navy-deep">
            <div className="text-sm">
              <p className="font-extrabold text-navy dark:text-white">{vehicle.name}</p>
              <p className="text-muted text-xs font-bold">
                {formatMoney(vehicle.pricePerDay, currencyLabel)} {t('vehicle.perDay')}
                {days > 0 && ` × ${days} ${t('common.days')}`}
              </p>
            </div>
            <div className="text-end">
              <p className="text-[10px] font-bold text-navy/50 dark:text-slate-400">{t('booking.total')}</p>
              <p className="text-xl font-extrabold" style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}>
                {days > 0 ? formatMoney(vehicle.pricePerDay * days, currencyLabel) : '—'}
              </p>
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </p>
          )}

          <button type="button" className="btn-primary mt-5 w-full" onClick={submit}>
            {t('booking.submit')}
          </button>
        </div>
      )}

      {step === 'success' && created && (
        <div className="p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10">
            <CheckCircle2 size={42} />
          </div>
          <h2 className="text-2xl font-extrabold text-navy dark:text-white">{t('booking.successTitle')}</h2>
          <p className="text-muted mx-auto mt-2 max-w-md text-sm leading-relaxed">
            {t('booking.successText')}
          </p>
          <div className="mx-auto mt-5 flex max-w-xs items-center justify-center gap-2 rounded-full bg-surface px-5 py-2.5 dark:bg-navy-deep">
            <span className="text-xs font-bold text-navy/50 dark:text-slate-400">
              {t('booking.refLabel')}:
            </span>
            <span className="font-display text-sm font-extrabold tracking-wider text-navy dark:text-white">
              {created.reference}
            </span>
          </div>

          {agency.whatsapp && (
            <a
              href={whatsappLink(agency.whatsapp, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp mx-auto mt-6"
            >
              <MessageCircle size={17} />
              {t('booking.whatsappCta')}
            </a>
          )}

          <div className="mt-4 flex items-center justify-center gap-3">
            {agency.whatsapp && (
              <a
                href={whatsappLink(agency.whatsapp, waMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 transition hover:opacity-80 dark:text-emerald-400"
              >
                <MessageCircle size={14} />
                {t('common.whatsapp')}
              </a>
            )}
            <span className="text-edge">|</span>
            <a
              href={`mailto:${agency.contactEmail || agency.email}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-navy/60 transition hover:text-accent dark:text-slate-400"
            >
              <Mail size={14} />
              {agency.contactEmail || agency.email}
            </a>
          </div>

          <button type="button" className={cn('btn-soft mt-6')} onClick={onClose}>
            {t('common.close')}
          </button>
        </div>
      )}
    </Modal>
  );
}

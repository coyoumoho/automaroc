import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Printer,
  XCircle,
} from 'lucide-react';
import type { Booking, BookingStatus } from '../../types';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { Modal } from '../../components/ui/Modal';
import {
  daysBetween,
  formatDate,
  formatMoney,
  formatPhone,
  whatsappLink,
} from '../../utils/format';
import { cn } from '../../utils/cn';

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  confirmed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
  completed: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
};

/** Bookings list + detail modal + A4-printable summary. */
export function BookingsManager() {
  const { currentAgency, vehicles, bookings } = useApp();
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [printTarget, setPrintTarget] = useState<Booking | null>(null);

  const myBookings = useMemo(
    () =>
      currentAgency
        ? bookings
            .filter((b) => b.agencyId === currentAgency.id)
            .sort((a, b) => b.createdAt - a.createdAt)
        : [],
    [bookings, currentAgency],
  );
  const filtered = filter === 'all' ? myBookings : myBookings.filter((b) => b.status === filter);

  const vehicle = (id: string) => vehicles.find((v) => v.id === id);
  const currencyLabel = currentAgency ? t(`currency.${currentAgency.currency}`) : '';

  const statusCount = (status: BookingStatus) =>
    myBookings.filter((b) => b.status === status).length;

  // Trigger the browser print dialog once a print target is mounted.
  useEffect(() => {
    if (!printTarget) return undefined;
    const timer = window.setTimeout(() => window.print(), 150);
    const done = () => setPrintTarget(null);
    window.addEventListener('afterprint', done);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', done);
    };
  }, [printTarget]);

  const chips: { id: BookingStatus | 'all'; label: string; count: number }[] = [
    { id: 'all', label: t('agency.bookings.filter'), count: myBookings.length },
    { id: 'pending', label: t('statuses.pending'), count: statusCount('pending') },
    { id: 'confirmed', label: t('statuses.confirmed'), count: statusCount('confirmed') },
    { id: 'cancelled', label: t('statuses.cancelled'), count: statusCount('cancelled') },
    { id: 'completed', label: t('statuses.completed'), count: statusCount('completed') },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-navy dark:text-white sm:text-2xl">
        {t('agency.tabs.bookings')} ({myBookings.length})
      </h1>

      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setFilter(chip.id)}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-extrabold transition',
              filter === chip.id
                ? 'bg-navy text-white dark:bg-navy-light'
                : 'bg-white text-navy/60 hover:text-navy dark:bg-navy dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {chip.label} ({chip.count})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-navy/40 dark:bg-navy-deep dark:text-slate-500">
            <ClipboardList size={30} />
          </div>
          <p className="text-sm font-bold text-navy/70 dark:text-slate-300">{t('agency.bookings.none')}</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((booking) => {
            const v = vehicle(booking.vehicleId);
            const days = daysBetween(booking.startDate, booking.endDate);
            const total = v ? v.pricePerDay * days : 0;
            return (
              <button
                key={booking.id}
                type="button"
                onClick={() => setSelected(booking)}
                className="card p-5 text-start transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-extrabold tracking-wider text-accent">
                    {booking.reference}
                  </span>
                  <span className={cn('badge', STATUS_STYLES[booking.status])}>
                    {t(`statuses.${booking.status}`)}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  {v && (
                    <img
                      src={v.image || ''}
                      alt=""
                      className="h-12 w-16 rounded-lg object-cover"
                      onError={(event) => {
                        (event.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-navy dark:text-white">
                      {booking.customerName}
                    </p>
                    <p className="truncate text-xs font-bold text-navy/50 dark:text-slate-400">
                      {v?.name ?? '—'} · {days} {t('common.days')}
                    </p>
                  </div>
                  <span className="ms-auto shrink-0 text-sm font-extrabold text-navy dark:text-white">
                    {formatMoney(total, currencyLabel)}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs font-bold text-navy/50 dark:text-slate-400">
                  <CalendarDays size={13} />
                  {formatDate(booking.startDate, locale)} → {formatDate(booking.endDate, locale)}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Booking detail modal */}
      <Modal open={selected !== null} onClose={() => setSelected(null)} size="md">
        {selected && <BookingDetail booking={selected} onPrint={() => setPrintTarget(selected)} />}
      </Modal>

      {/* A4 print sheet */}
      {printTarget &&
        createPortal(
          <div className="print-area">
            <PrintSheet booking={printTarget} />
          </div>,
          document.body,
        )}
    </div>
  );
}

function BookingDetail({ booking, onPrint }: { booking: Booking; onPrint: () => void }) {
  const { currentAgency, vehicles, setBookingStatus, pushToast } = useApp();
  const { t, locale } = useI18n();
  const v = vehicles.find((item) => item.id === booking.vehicleId);
  const days = daysBetween(booking.startDate, booking.endDate);
  const total = v ? v.pricePerDay * days : 0;
  const currencyLabel = currentAgency ? t(`currency.${currentAgency.currency}`) : '';

  const update = (status: BookingStatus) => {
    setBookingStatus(booking.id, status);
    pushToast(t('agency.bookings.statusUpdated'));
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-display text-sm font-extrabold tracking-widest text-accent">
            {booking.reference}
          </span>
          <h2 className="mt-1 text-lg font-extrabold text-navy dark:text-white">
            {t('agency.bookings.summary')}
          </h2>
        </div>
        <span className={cn('badge', STATUS_STYLES[booking.status])}>
          {t(`statuses.${booking.status}`)}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-surface p-4 dark:bg-navy-deep">
          <h3 className="mb-3 text-xs font-extrabold uppercase text-navy/40 dark:text-slate-500">
            {t('agency.bookings.contactInfo')}
          </h3>
          <p className="text-sm font-extrabold text-navy dark:text-white">{booking.customerName}</p>
          <p dir="ltr" className="mt-1 text-xs font-bold text-navy/60 dark:text-slate-300">
            {formatPhone(booking.customerPhone)}
          </p>
          {booking.customerEmail && (
            <p dir="ltr" className="break-all text-xs font-bold text-navy/60 dark:text-slate-300">
              {booking.customerEmail}
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-surface p-4 dark:bg-navy-deep">
          <h3 className="mb-3 text-xs font-extrabold uppercase text-navy/40 dark:text-slate-500">
            {t('agency.bookings.vehicle')}
          </h3>
          <p className="text-sm font-extrabold text-navy dark:text-white">{v?.name ?? '—'}</p>
          <p className="mt-1 text-xs font-bold text-navy/60 dark:text-slate-300">
            {formatMoney(v?.pricePerDay ?? 0, currencyLabel)} {t('vehicle.perDay')}
          </p>
        </div>
        <div className="rounded-2xl bg-surface p-4 dark:bg-navy-deep sm:col-span-2">
          <h3 className="mb-3 text-xs font-extrabold uppercase text-navy/40 dark:text-slate-500">
            {t('agency.bookings.locations')} · {t('agency.bookings.dates')}
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs font-bold text-navy/70 dark:text-slate-300">
            <p>
              {t('booking.pickupLocation')}: {t(`cities.${booking.pickupLocation}`)}
            </p>
            <p>
              {t('booking.dropoffLocation')}: {t(`cities.${booking.dropoffLocation}`)}
            </p>
            <p>
              {t('booking.pickupDate')}: {formatDate(booking.startDate, locale)}
            </p>
            <p>
              {t('booking.returnDate')}: {formatDate(booking.endDate, locale)}
            </p>
          </div>
          <p className="mt-3 border-t border-edge pt-3 text-xs font-bold text-navy/60 dark:border-navy-light dark:text-slate-400">
            {t('agency.bookings.notes')}:{' '}
            {booking.message || <span className="text-navy/40 dark:text-slate-500">{t('agency.bookings.noNotes')}</span>}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-2xl bg-navy px-5 py-4 text-white">
        <span className="text-xs font-bold text-white/70">
          {days} {t('common.days')} × {formatMoney(v?.pricePerDay ?? 0, currencyLabel)}
        </span>
        <span className="text-xl font-extrabold">{formatMoney(total, currencyLabel)}</span>
      </div>

      <div className="no-print mt-6 flex flex-wrap items-center gap-2.5">
        {booking.status !== 'confirmed' && (
          <button type="button" className="btn-primary !py-2 !text-xs" onClick={() => update('confirmed')}>
            <CheckCircle2 size={15} />
            {t('agency.bookings.markConfirmed')}
          </button>
        )}
        {booking.status === 'confirmed' && (
          <button type="button" className="btn-primary !py-2 !text-xs" onClick={() => update('completed')}>
            <CheckCircle2 size={15} />
            {t('agency.bookings.markCompleted')}
          </button>
        )}
        {booking.status !== 'cancelled' && (
          <button
            type="button"
            className="btn-soft !py-2 !text-xs !text-red-500"
            onClick={() => update('cancelled')}
          >
            <XCircle size={15} />
            {t('agency.bookings.markCancelled')}
          </button>
        )}
        <button type="button" className="btn-soft !py-2 !text-xs" onClick={onPrint}>
          <Printer size={15} />
          {t('agency.bookings.print')}
        </button>
        {booking.customerPhone && (
          <a
            href={whatsappLink(booking.customerPhone, `${t('agency.bookings.ref')} ${booking.reference}`)}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp !py-2 !text-xs"
          >
            <MessageCircle size={15} />
            {t('agency.bookings.contact')}
          </a>
        )}
      </div>
    </div>
  );
}

/** The A4 print sheet (visible only when printing). */
function PrintSheet({ booking }: { booking: Booking }) {
  const { currentAgency, vehicles, settings } = useApp();
  const { t, locale } = useI18n();
  const v = vehicles.find((item) => item.id === booking.vehicleId);
  const days = daysBetween(booking.startDate, booking.endDate);
  const total = v ? v.pricePerDay * days : 0;
  const currencyLabel = currentAgency ? t(`currency.${currentAgency.currency}`) : '';

  const rows: [string, string][] = [
    [t('agency.bookings.ref'), booking.reference],
    [t('agency.bookings.customer'), booking.customerName],
    [t('booking.phone'), formatPhone(booking.customerPhone)],
    [t('booking.email'), booking.customerEmail || '—'],
    [t('agency.bookings.vehicle'), v?.name ?? '—'],
    [t('booking.pickupLocation'), t(`cities.${booking.pickupLocation}`)],
    [t('booking.dropoffLocation'), t(`cities.${booking.dropoffLocation}`)],
    [t('booking.pickupDate'), formatDate(booking.startDate, locale)],
    [t('booking.returnDate'), formatDate(booking.endDate, locale)],
    [t('agency.bookings.duration'), `${days} ${t('common.days')}`],
    [t('agency.bookings.total'), formatMoney(total, currencyLabel)],
    [t('common.status'), t(`statuses.${booking.status}`)],
  ];

  return (
    <div style={{ fontFamily: 'Tajawal, Poppins, sans-serif', color: '#000' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #E11B2E', paddingBottom: 12, marginBottom: 20 }}>
        <div>
          <p style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
            Auto<span style={{ color: '#E11B2E' }}>Maroc</span>
          </p>
          <p style={{ fontSize: 11, margin: '4px 0 0', color: '#444' }}>{settings.platformName}</p>
        </div>
        <div style={{ textAlign: 'end', fontSize: 11 }}>
          <p style={{ margin: 0, fontWeight: 700 }}>{currentAgency?.name}</p>
          <p style={{ margin: 0, color: '#444' }}>{currentAgency?.phone}</p>
          <p style={{ margin: 0, color: '#444' }}>{currentAgency?.contactEmail}</p>
        </div>
      </div>

      <h2 style={{ fontSize: 16, margin: '0 0 14px' }}>{t('agency.bookings.summary')}</h2>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td style={{ border: '1px solid #ccc', padding: '7px 10px', fontWeight: 700, width: '35%' }}>{label}</td>
              <td style={{ border: '1px solid #ccc', padding: '7px 10px' }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {booking.message && (
        <p style={{ fontSize: 11, marginTop: 12, color: '#333' }}>
          <strong>{t('agency.bookings.notes')}:</strong> {booking.message}
        </p>
      )}

      <p style={{ fontSize: 10, color: '#777', marginTop: 24 }}>
        {settings.platformName} — {settings.contactEmail} — {settings.whatsapp}
      </p>
    </div>
  );
}

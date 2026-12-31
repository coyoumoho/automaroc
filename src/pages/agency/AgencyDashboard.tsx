import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Car,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  Hourglass,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Store,
} from 'lucide-react';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { StatCard } from '../../components/dashboard/StatCard';
import { TrialGate } from '../../components/dashboard/TrialGate';
import { FleetManager } from './FleetManager';
import { BookingsManager } from './BookingsManager';
import { AgencySettings } from './AgencySettings';
import { daysLeft, formatDate, formatDateTime, isSubscriptionActive } from '../../utils/format';

type AgencyTab = 'overview' | 'fleet' | 'bookings' | 'settings';

export function AgencyDashboard() {
  const { currentAgency } = useApp();
  const { t } = useI18n();
  const [tab, setTab] = useState<AgencyTab>('overview');

  if (!currentAgency) return null;

  // Subscription gate — expired trial or suspended account.
  if (currentAgency.status === 'suspended') {
    return <TrialGate agency={currentAgency} mode="suspended" />;
  }
  if (!isSubscriptionActive(currentAgency.subscriptionExpiresAt)) {
    return <TrialGate agency={currentAgency} mode="expired" />;
  }

  const navItems = [
    { id: 'overview', label: t('agency.tabs.overview'), icon: LayoutDashboard },
    { id: 'fleet', label: t('agency.tabs.fleet'), icon: Car },
    { id: 'bookings', label: t('agency.tabs.bookings'), icon: ClipboardList },
    { id: 'settings', label: t('agency.tabs.settings'), icon: Settings },
  ];

  return (
    <div>
      {currentAgency.status === 'pending' && (
        <div className="flex items-center gap-3 bg-amber-500/10 px-4 py-3 text-center text-sm font-extrabold text-amber-700 dark:text-amber-400">
          <Hourglass size={18} className="shrink-0" />
          {t('trial.pendingTitle')} — {t('trial.pendingText')}
        </div>
      )}
      <DashboardShell
        title={`${t('agency.dashboard')} — ${currentAgency.name}`}
        navItems={navItems}
        active={tab}
        onNavigate={(id) => setTab(id as AgencyTab)}
      >
        {tab === 'overview' && <Overview />}
        {tab === 'fleet' && <FleetManager />}
        {tab === 'bookings' && <BookingsManager />}
        {tab === 'settings' && <AgencySettings />}
      </DashboardShell>
    </div>
  );
}

function Overview() {
  const { currentAgency, vehicles, bookings, pushToast } = useApp();
  const { t, locale } = useI18n();
  const [copied, setCopied] = useState(false);

  const myVehicles = useMemo(
    () => (currentAgency ? vehicles.filter((v) => v.agencyId === currentAgency.id) : []),
    [vehicles, currentAgency],
  );
  const myBookings = useMemo(
    () => (currentAgency ? bookings.filter((b) => b.agencyId === currentAgency.id) : []),
    [bookings, currentAgency],
  );
  const pendingBookings = myBookings.filter((b) => b.status === 'pending');
  const recent = [...myBookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const vehicleName = (id: string) => myVehicles.find((v) => v.id === id)?.name ?? '—';

  if (!currentAgency) return null;

  const left = daysLeft(currentAgency.subscriptionExpiresAt);
  const storeUrl = `${window.location.origin}${window.location.pathname}#/agency/${currentAgency.slug}`;
  const renewalMessage = t('trial.whatsappMsg', { agency: currentAgency.name });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      pushToast(t('common.copied'));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast(t('common.error'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-navy dark:text-white sm:text-2xl">
          {t('agency.welcome')} {currentAgency.name}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Car} label={t('agency.stats.vehicles')} value={myVehicles.length} />
        <StatCard
          icon={CheckCircle2}
          label={t('agency.stats.available')}
          value={myVehicles.filter((v) => v.available).length}
          tone="success"
        />
        <StatCard icon={ClipboardList} label={t('agency.stats.bookings')} value={myBookings.length} tone="primary" />
        <StatCard icon={Hourglass} label={t('agency.stats.pending')} value={pendingBookings.length} tone="warning" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Subscription card */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-navy dark:text-white">
            <CalendarClock size={19} className="text-accent" />
            {t('agency.subscription.title')}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span
              className={
                currentAgency.subscriptionExpiresAt === null
                  ? 'badge bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : left > 0
                    ? 'badge bg-primary/10 text-accent'
                    : 'badge bg-red-500/10 text-red-600 dark:text-red-400'
              }
            >
              {currentAgency.subscriptionExpiresAt === null
                ? t('agency.subscription.unlimited')
                : left > 0
                  ? t('trial.daysLeft', { n: left })
                  : t('agency.subscription.ended')}
            </span>
            {currentAgency.subscriptionExpiresAt !== null && (
              <span className="text-xs font-bold text-navy/50 dark:text-slate-400">
                {t('agency.subscription.expires')}{' '}
                {formatDate(new Date(currentAgency.subscriptionExpiresAt).toISOString().slice(0, 10), locale)}
              </span>
            )}
            <span className="badge bg-surface text-navy/60 dark:bg-navy-deep dark:text-slate-300">
              {t('trial.trialLabel')}
            </span>
          </div>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(renewalMessage)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-soft mt-5 !py-2 !text-xs"
          >
            <MessageCircle size={14} className="text-whatsapp" />
            {t('agency.subscription.renew')}
          </a>
        </div>

        {/* Store link card */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-navy dark:text-white">
            <Store size={19} className="text-accent" />
            {t('agency.shareStore')}
          </h2>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-edge bg-surface px-4 py-3 dark:border-navy-light dark:bg-navy-deep">
            <span dir="ltr" className="flex-1 truncate text-xs font-bold text-navy/70 dark:text-slate-300">
              {storeUrl}
            </span>
            <button
              type="button"
              onClick={copyLink}
              className="rounded-lg p-1.5 text-navy/50 transition hover:text-accent dark:text-slate-400"
              aria-label={t('agency.copyLink')}
            >
              {copied ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
            </button>
          </div>
          <p className="text-muted mt-2 text-xs font-bold">{t('agency.storeHint')}</p>
          <Link
            to={`/agency/${currentAgency.slug}`}
            className="btn-soft mt-4 !py-2 !text-xs"
          >
            <ExternalLink size={14} />
            {t('agency.viewStore')}
          </Link>
        </div>
      </div>

      {/* Recent bookings */}
      <section className="card p-6">
        <h2 className="mb-2 text-base font-extrabold text-navy dark:text-white">
          {t('agency.recentBookings')}
        </h2>
        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm font-bold text-navy/40 dark:text-slate-500">
            {t('agency.noBookingsYet')}
          </p>
        ) : (
          <ul className="divide-y divide-edge dark:divide-navy-light">
            {recent.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <span className="font-display text-xs font-extrabold tracking-wider text-accent">
                  {booking.reference}
                </span>
                <span className="text-sm font-bold text-navy dark:text-white">{booking.customerName}</span>
                <span className="text-xs font-bold text-navy/50 dark:text-slate-400">
                  {vehicleName(booking.vehicleId)}
                </span>
                <span className="ms-auto text-xs font-bold text-navy/40 dark:text-slate-500">
                  {formatDateTime(booking.createdAt, locale)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

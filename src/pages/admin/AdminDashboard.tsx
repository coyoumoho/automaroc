import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  CalendarClock,
  Car,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  Eye,
  LayoutDashboard,
  PauseCircle,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { StatCard } from '../../components/dashboard/StatCard';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { neutralPlaceholder } from '../../utils/image';
import { daysLeft, formatDate, formatDateTime, formatPhone, isSubscriptionActive } from '../../utils/format';
import { cn } from '../../utils/cn';
import type { Agency, AgencyStatus } from '../../types';

type AdminTab = 'overview' | 'agencies' | 'settings';

export function AdminDashboard() {
  const { t } = useI18n();
  const { agencies } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');

  const pendingCount = agencies.filter((agency) => agency.status === 'pending').length;

  const navItems = [
    { id: 'overview', label: t('admin.overview'), icon: LayoutDashboard },
    { id: 'agencies', label: t('admin.agencies'), icon: Store, badge: pendingCount },
    { id: 'settings', label: t('admin.settings'), icon: Settings },
  ];

  return (
    <DashboardShell title={t('admin.title')} navItems={navItems} active={tab} onNavigate={(id) => setTab(id as AdminTab)}>
      {tab === 'overview' && <Overview />}
      {tab === 'agencies' && <AgenciesTab />}
      {tab === 'settings' && <SettingsTab />}
    </DashboardShell>
  );
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function Overview() {
  const { agencies, vehicles, bookings } = useApp();
  const { t, locale } = useI18n();

  const stats = [
    { icon: Users, label: t('admin.stats.agencies'), value: agencies.length },
    { icon: BadgeCheck, label: t('admin.stats.active'), value: agencies.filter((a) => a.status === 'active').length },
    { icon: ShieldCheck, label: t('admin.stats.pending'), value: agencies.filter((a) => a.status === 'pending').length, tone: 'warning' as const },
    { icon: Car, label: t('admin.stats.vehicles'), value: vehicles.length, tone: 'primary' as const },
    { icon: ClipboardList, label: t('admin.stats.bookings'), value: bookings.length },
    { icon: PauseCircle, label: t('admin.stats.suspended'), value: agencies.filter((a) => a.status === 'suspended').length },
  ];

  const recentAgencies = [...agencies].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const recentBookings = [...bookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const agencyName = (id: string) => agencies.find((a) => a.id === id)?.name ?? '—';
  const vehicleName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? '—';

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} icon={stat.icon} label={stat.label} value={stat.value} tone={stat.tone} />
        ))}
      </div>

      <section className="card p-6">
        <h2 className="mb-4 text-base font-extrabold text-navy dark:text-white">{t('admin.recentAgencies')}</h2>
        <ul className="divide-y divide-edge dark:divide-navy-light">
          {recentAgencies.map((agency) => (
            <li key={agency.id} className="flex items-center gap-3 py-3">
              <img
                src={agency.logo || neutralPlaceholder('logo')}
                alt=""
                className="h-10 w-10 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-navy dark:text-white">{agency.name}</p>
                <p dir="ltr" className="truncate text-xs font-bold text-navy/50 dark:text-slate-400">
                  {agency.email}
                </p>
              </div>
              <StatusBadge status={agency.status} />
            </li>
          ))}
          {recentAgencies.length === 0 && (
            <li className="py-6 text-center text-sm font-bold text-navy/40 dark:text-slate-500">
              {t('admin.noAgencies')}
            </li>
          )}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 text-base font-extrabold text-navy dark:text-white">{t('admin.recentBookings')}</h2>
        <ul className="divide-y divide-edge dark:divide-navy-light">
          {recentBookings.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-display text-xs font-extrabold tracking-wider text-accent">
                {booking.reference}
              </span>
              <span className="text-sm font-bold text-navy dark:text-white">{booking.customerName}</span>
              <span className="text-xs font-bold text-navy/50 dark:text-slate-400">
                {vehicleName(booking.vehicleId)} — {agencyName(booking.agencyId)}
              </span>
              <span className="ms-auto text-xs font-bold text-navy/40 dark:text-slate-500">
                {formatDateTime(booking.createdAt, locale)}
              </span>
            </li>
          ))}
          {recentBookings.length === 0 && (
            <li className="py-6 text-center text-sm font-bold text-navy/40 dark:text-slate-500">
              {t('agency.bookings.none')}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Agencies management
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: AgencyStatus }) {
  const { t } = useI18n();
  const styles: Record<AgencyStatus, string> = {
    active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    suspended: 'bg-red-500/10 text-red-600 dark:text-red-400',
  };
  const labels: Record<AgencyStatus, string> = {
    active: t('admin.status.active'),
    pending: t('admin.status.pending'),
    suspended: t('admin.status.suspended'),
  };
  return <span className={cn('badge', styles[status])}>{labels[status]}</span>;
}

function SubscriptionCell({ agency }: { agency: Agency }) {
  const { t, locale } = useI18n();
  if (agency.subscriptionExpiresAt === null) {
    return <span className="badge bg-primary/10 text-accent">{t('admin.never')}</span>;
  }
  const left = daysLeft(agency.subscriptionExpiresAt);
  if (!isSubscriptionActive(agency.subscriptionExpiresAt)) {
    return (
      <span className="flex flex-col items-start">
        <span className="badge bg-red-500/10 text-red-600 dark:text-red-400">{t('admin.expired')}</span>
        <span className="mt-1 text-[10px] font-bold text-navy/40 dark:text-slate-500">
          {formatDate(new Date(agency.subscriptionExpiresAt).toISOString().slice(0, 10), locale)}
        </span>
      </span>
    );
  }
  return (
    <span className="flex flex-col items-start">
      <span
        className={cn(
          'badge',
          left <= 7 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        )}
      >
        <CalendarClock size={12} />
        {t('admin.daysLeft', { n: left })}
      </span>
      <span className="mt-1 text-[10px] font-bold text-navy/40 dark:text-slate-500">
        {t('trial.expiresOn')} {formatDate(new Date(agency.subscriptionExpiresAt).toISOString().slice(0, 10), locale)}
      </span>
    </span>
  );
}

function RowActions({ agency }: { agency: Agency }) {
  const { t } = useI18n();
  const { setAgencyStatus, extendSubscription, setUnlimitedSubscription, deleteAgency, pushToast } = useApp();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const act = (action: () => void, message: string) => {
    action();
    setOpen(false);
    pushToast(message);
  };

  const menuItems = [
    ...(agency.status === 'pending'
      ? [
          {
            label: t('admin.actions.approve'),
            icon: BadgeCheck,
            run: () => act(() => setAgencyStatus(agency.id, 'active'), t('common.saved')),
          },
        ]
      : []),
    ...(agency.status === 'active'
      ? [
          {
            label: t('admin.actions.suspend'),
            icon: PauseCircle,
            run: () => act(() => setAgencyStatus(agency.id, 'suspended'), t('common.saved')),
          },
        ]
      : []),
    ...(agency.status === 'suspended'
      ? [
          {
            label: t('admin.actions.activate'),
            icon: BadgeCheck,
            run: () => act(() => setAgencyStatus(agency.id, 'active'), t('common.saved')),
          },
        ]
      : []),
    {
      label: t('admin.actions.extend14'),
      icon: PlusCircle,
      run: () => act(() => extendSubscription(agency.id, 14), t('common.saved')),
    },
    {
      label: t('admin.actions.extend30'),
      icon: PlusCircle,
      run: () => act(() => extendSubscription(agency.id, 30), t('common.saved')),
    },
    {
      label: t('admin.actions.extend90'),
      icon: PlusCircle,
      run: () => act(() => extendSubscription(agency.id, 90), t('common.saved')),
    },
    {
      label: t('admin.actions.lifetime'),
      icon: ShieldCheck,
      run: () => act(() => setUnlimitedSubscription(agency.id), t('common.saved')),
    },
  ];

  return (
    <div className="relative flex items-center justify-end gap-1.5">
      {agency.status === 'pending' && (
        <button
          type="button"
          className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-extrabold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
          onClick={() => act(() => setAgencyStatus(agency.id, 'active'), t('common.saved'))}
        >
          <BadgeCheck size={14} className="inline" />
        </button>
      )}
      <Link
        to={`/agency/${agency.slug}`}
        className="rounded-full bg-surface p-1.5 text-navy/60 transition hover:text-accent dark:bg-navy-deep dark:text-slate-300"
        title={t('admin.actions.view')}
      >
        <ExternalLink size={14} />
      </Link>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-full bg-navy px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-navy-light dark:bg-navy-light"
      >
        {t('admin.actions.manage')}
        <ChevronDown size={13} className={cn('transition', open && 'rotate-180')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute end-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl bg-white py-1.5 shadow-lift dark:bg-navy">
            {menuItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-start text-sm font-bold text-navy transition hover:bg-surface dark:text-slate-200 dark:hover:bg-navy-light"
                onClick={item.run}
              >
                <item.icon size={16} className="text-primary" />
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="flex w-full items-center gap-2.5 border-t border-edge px-4 py-2.5 text-start text-sm font-bold text-red-500 transition hover:bg-red-50 dark:border-navy-light dark:hover:bg-red-500/10"
              onClick={() => {
                setOpen(false);
                setConfirming(true);
              }}
            >
              <Trash2 size={16} />
              {t('admin.actions.delete')}
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirming}
        title={t('admin.actions.delete')}
        message={t('admin.confirmDelete')}
        confirmLabel={t('common.delete')}
        onConfirm={() => {
          deleteAgency(agency.id);
          pushToast(t('common.saved'));
        }}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}

function AgenciesTab() {
  const { agencies, vehicles, bookings } = useApp();
  const { t, locale } = useI18n();
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...agencies]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter(
        (agency) =>
          !q ||
          agency.name.toLowerCase().includes(q) ||
          agency.email.toLowerCase().includes(q),
      );
  }, [agencies, query]);

  const vehicleCount = (id: string) => vehicles.filter((v) => v.agencyId === id).length;
  const bookingCount = (id: string) => bookings.filter((b) => b.agencyId === id).length;

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-navy/40 dark:text-slate-500" />
        <input
          className="input !ps-11"
          placeholder={t('admin.searchPlaceholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-edge text-start text-xs font-extrabold text-navy/50 dark:border-navy-light dark:text-slate-400">
              <th className="px-5 py-4 text-start">{t('admin.table.agency')}</th>
              <th className="px-4 py-4 text-start">{t('admin.table.email')}</th>
              <th className="px-4 py-4 text-start">{t('admin.table.phone')}</th>
              <th className="px-4 py-4 text-start">{t('admin.table.city')}</th>
              <th className="px-4 py-4 text-center">{t('admin.table.vehicles')}</th>
              <th className="px-4 py-4 text-center">{t('admin.table.bookings')}</th>
              <th className="px-4 py-4 text-start">{t('admin.table.status')}</th>
              <th className="px-4 py-4 text-start">{t('admin.table.expires')}</th>
              <th className="whitespace-nowrap px-5 py-4 text-end">{t('admin.table.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge dark:divide-navy-light">
            {rows.map((agency) => (
              <tr key={agency.id} className="transition hover:bg-surface/60 dark:hover:bg-navy-deep/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={agency.logo || neutralPlaceholder('logo')}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-navy dark:text-white">{agency.name}</p>
                      <p className="text-[11px] font-bold text-navy/40 dark:text-slate-500">
                        {t('admin.agencySince')} {formatDate(new Date(agency.createdAt).toISOString().slice(0, 10), locale)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span dir="ltr" className="block max-w-[180px] truncate text-xs font-bold text-navy/70 dark:text-slate-300">
                    {agency.email}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span dir="ltr" className="block whitespace-nowrap text-xs font-bold text-navy/70 dark:text-slate-300">
                    {formatPhone(agency.whatsapp || agency.phone)}
                  </span>
                </td>
                <td className="px-4 py-4 text-xs font-bold text-navy/70 dark:text-slate-300">
                  {t(`cities.${agency.city}`)}
                </td>
                <td className="px-4 py-4 text-center font-extrabold text-navy dark:text-white">
                  {vehicleCount(agency.id)}
                </td>
                <td className="px-4 py-4 text-center font-extrabold text-navy dark:text-white">
                  {bookingCount(agency.id)}
                </td>
                <td className="px-4 py-4"><StatusBadge status={agency.status} /></td>
                <td className="px-4 py-4"><SubscriptionCell agency={agency} /></td>
                <td className="whitespace-nowrap px-5 py-4"><RowActions agency={agency} /></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-10 text-center text-sm font-bold text-navy/40 dark:text-slate-500">
                  {t('admin.noAgencies')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="flex items-center gap-1.5 text-xs font-bold text-navy/40 dark:text-slate-500">
        <Eye size={13} />
        {t('admin.actions.view')} — {t('admin.actions.manage')}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Platform settings
// ---------------------------------------------------------------------------

function SettingsTab() {
  const { settings, updateSettings, changeAdminCredentials, pushToast } = useApp();
  const { t } = useI18n();
  const [general, setGeneral] = useState({
    platformName: settings.platformName,
    contactEmail: settings.contactEmail,
    whatsapp: settings.whatsapp,
  });
  const [security, setSecurity] = useState({
    email: settings.superAdminEmail,
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [securityError, setSecurityError] = useState('');

  const saveGeneral = (event: FormEvent) => {
    event.preventDefault();
    updateSettings(general);
    pushToast(t('common.saved'));
  };

  const saveSecurity = (event: FormEvent) => {
    event.preventDefault();
    setSecurityError('');
    if (security.newPassword && security.newPassword !== security.confirmNewPassword) {
      setSecurityError(t('admin.passwordMismatch'));
      return;
    }
    const result = changeAdminCredentials(security.currentPassword, {
      email: security.email,
      ...(security.newPassword ? { password: security.newPassword } : {}),
    });
    if (!result.ok) {
      const messages = {
        wrongPassword: t('admin.wrongCurrent'),
        taken: t('auth.emailTaken'),
        mismatch: t('admin.passwordMismatch'),
        length: t('admin.passwordLength'),
        invalidEmail: t('auth.invalidEmail'),
      };
      setSecurityError(messages[result.code]);
      return;
    }
    setSecurity({ ...security, currentPassword: '', newPassword: '', confirmNewPassword: '' });
    pushToast(t('common.saved'));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveGeneral} className="card p-6 sm:p-8">
        <h2 className="text-base font-extrabold text-navy dark:text-white">{t('admin.settingsGeneral')}</h2>
        <p className="text-muted mt-1 text-xs font-bold">{t('admin.settingsGeneralNote')}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t('admin.platformName')}</label>
            <input
              className="input"
              value={general.platformName}
              onChange={(event) => setGeneral({ ...general, platformName: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('admin.contactEmail')}</label>
            <input
              dir="ltr"
              type="email"
              className="input"
              value={general.contactEmail}
              onChange={(event) => setGeneral({ ...general, contactEmail: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('admin.whatsapp')}</label>
            <input
              dir="ltr"
              className="input"
              placeholder="212XXXXXXXXX"
              value={general.whatsapp}
              onChange={(event) => setGeneral({ ...general, whatsapp: event.target.value })}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary mt-6">{t('admin.saveSettings')}</button>
      </form>

      <form onSubmit={saveSecurity} className="card p-6 sm:p-8">
        <h2 className="text-base font-extrabold text-navy dark:text-white">{t('admin.settingsSecurity')}</h2>
        <p className="text-muted mt-1 text-xs font-bold">{t('admin.settingsSecurityNote')}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">{t('admin.adminEmail')}</label>
            <input
              dir="ltr"
              type="email"
              className="input"
              value={security.email}
              onChange={(event) => setSecurity({ ...security, email: event.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t('admin.currentPassword')} *</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={security.currentPassword}
              onChange={(event) => setSecurity({ ...security, currentPassword: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('admin.newPassword')}</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={security.newPassword}
              onChange={(event) => setSecurity({ ...security, newPassword: event.target.value })}
            />
          </div>
          <div>
            <label className="label">{t('admin.confirmNewPassword')}</label>
            <input
              dir="ltr"
              type="password"
              className="input"
              value={security.confirmNewPassword}
              onChange={(event) => setSecurity({ ...security, confirmNewPassword: event.target.value })}
            />
          </div>
        </div>
        {securityError && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {securityError}
          </p>
        )}
        <button type="submit" className="btn-primary mt-6">{t('admin.saveSettings')}</button>
      </form>
    </div>
  );
}

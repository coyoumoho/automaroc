import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  Agency,
  AgencyStatus,
  AppData,
  Booking,
  BookingInput,
  BookingStatus,
  PlatformSettings,
  RegisterInput,
  Session,
  ThemeMode,
  Vehicle,
  VehicleInput,
} from '../types';
import {
  getSession,
  getTheme,
  loadAll,
  saveAgencies,
  saveBookings,
  saveSession,
  saveSettings,
  saveVehicles,
  setLocale,
  setThemeStored,
  STORAGE_KEYS,
  localAdapter,
} from '../services/storage';
import { TRIAL_DAYS } from '../services/seed';
import { bookingReference, uid, uniqueSlug } from '../utils/format';

export { TRIAL_DAYS };

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export type LoginResult =
  | { ok: true; role: 'admin' | 'agency' }
  | { ok: false; code: 'invalid' | 'suspended' };

export type RegisterResult =
  | { ok: true; agencyId: string }
  | { ok: false; code: 'taken' | 'invalid' };

export type CredentialResult = { ok: true } | { ok: false; code: 'wrongPassword' | 'taken' | 'mismatch' | 'length' | 'invalidEmail' };

interface AppContextValue {
  settings: PlatformSettings;
  agencies: Agency[];
  vehicles: Vehicle[];
  bookings: Booking[];
  session: Session | null;
  currentAgency: Agency | null;
  theme: ThemeMode;
  applyTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => LoginResult;
  registerAgency: (input: RegisterInput) => RegisterResult;
  logout: () => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  updateAgency: (id: string, patch: Partial<Agency>) => void;
  setAgencyStatus: (id: string, status: AgencyStatus) => void;
  extendSubscription: (id: string, days: number) => void;
  setUnlimitedSubscription: (id: string) => void;
  deleteAgency: (id: string) => void;
  saveVehicle: (input: VehicleInput, id?: string) => void;
  deleteVehicle: (id: string) => void;
  createBooking: (input: BookingInput) => Booking;
  setBookingStatus: (id: string, status: BookingStatus) => void;
  changeAdminCredentials: (
    currentPassword: string,
    patch: { email?: string; password?: string },
  ) => CredentialResult;
  changeAgencyCredentials: (
    agencyId: string,
    currentPassword: string,
    patch: { email?: string; password?: string },
  ) => CredentialResult;
}

const AppContext = createContext<AppContextValue | null>(null);

const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function persist(action: () => void, onError: (message: string) => void, message: string): void {
  try {
    action();
  } catch {
    onError(message);
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAll());
  const [session, setSessionState] = useState<Session | null>(() => getSession());
  const [theme, setThemeState] = useState<ThemeMode>(() => getTheme());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Record<string, number>>({});

  // -- theme ----------------------------------------------------------------
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const applyTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    setThemeStored(next);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  }, [applyTheme, theme]);

  // -- toasts ----------------------------------------------------------------
  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = toastTimers.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete toastTimers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = uid('toast');
      setToasts((current) => [...current, { id, message, type }]);
      toastTimers.current[id] = window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
        delete toastTimers.current[id];
      }, 4000);
    },
    [],
  );

  // -- data mutations ----------------------------------------------------------
  const setDataAndPersist = useCallback(
    (
      updater: (current: AppData) => AppData,
      persistFn: (data: AppData) => void,
    ) => {
      setData((current) => {
        const next = updater(current);
        persist(() => persistFn(next), pushToast, 'Storage error — changes could not be saved');
        return next;
      });
    },
    [pushToast],
  );

  const updateSettings = useCallback(
    (patch: Partial<PlatformSettings>) => {
      setDataAndPersist(
        (current) => ({ ...current, settings: { ...current.settings, ...patch } }),
        (next) => saveSettings(next.settings),
      );
    },
    [setDataAndPersist],
  );

  const updateAgency = useCallback(
    (id: string, patch: Partial<Agency>) => {
      setDataAndPersist(
        (current) => ({
          ...current,
          agencies: current.agencies.map((agency) =>
            agency.id === id ? { ...agency, ...patch } : agency,
          ),
        }),
        (next) => saveAgencies(next.agencies),
      );
    },
    [setDataAndPersist],
  );

  const setAgencyStatus = useCallback(
    (id: string, status: AgencyStatus) => {
      updateAgency(id, { status });
    },
    [updateAgency],
  );

  const extendSubscription = useCallback(
    (id: string, days: number) => {
      setDataAndPersist(
        (current) => ({
          ...current,
          agencies: current.agencies.map((agency) =>
            agency.id === id
              ? {
                  ...agency,
                  status: agency.status === 'suspended' ? 'active' : agency.status,
                  subscriptionExpiresAt:
                    agency.subscriptionExpiresAt === null || Date.now() > agency.subscriptionExpiresAt
                      ? Date.now() + days * DAY_MS
                      : agency.subscriptionExpiresAt + days * DAY_MS,
                }
              : agency,
          ),
        }),
        (next) => saveAgencies(next.agencies),
      );
    },
    [setDataAndPersist],
  );

  const setUnlimitedSubscription = useCallback(
    (id: string) => {
      updateAgency(id, { subscriptionExpiresAt: null, status: 'active' });
    },
    [updateAgency],
  );

  const deleteAgency = useCallback(
    (id: string) => {
      setDataAndPersist(
        (current) => ({
          ...current,
          agencies: current.agencies.filter((agency) => agency.id !== id),
          vehicles: current.vehicles.filter((vehicle) => vehicle.agencyId !== id),
          bookings: current.bookings.filter((booking) => booking.agencyId !== id),
        }),
        (next) => {
          saveAgencies(next.agencies);
          saveVehicles(next.vehicles);
          saveBookings(next.bookings);
        },
      );
    },
    [setDataAndPersist],
  );

  const saveVehicle = useCallback(
    (input: VehicleInput, id?: string) => {
      setDataAndPersist(
        (current) => {
          if (id) {
            return {
              ...current,
              vehicles: current.vehicles.map((vehicle) =>
                vehicle.id === id ? { ...vehicle, ...input } : vehicle,
              ),
            };
          }
          const vehicle: Vehicle = {
            id: uid('veh'),
            agencyId: '',
            ...input,
            createdAt: Date.now(),
          };
          // Always scoped to the logged-in agency (or seeded for tests).
          vehicle.agencyId = session?.agencyId ?? vehicle.agencyId;
          return { ...current, vehicles: [...current.vehicles, vehicle] };
        },
        (next) => saveVehicles(next.vehicles),
      );
    },
    [session, setDataAndPersist],
  );

  const deleteVehicle = useCallback(
    (id: string) => {
      setDataAndPersist(
        (current) => ({
          ...current,
          vehicles: current.vehicles.filter((vehicle) => vehicle.id !== id),
        }),
        (next) => saveVehicles(next.vehicles),
      );
    },
    [setDataAndPersist],
  );

  const createBooking = useCallback(
    (input: BookingInput): Booking => {
      const booking: Booking = {
        ...input,
        id: uid('bkg'),
        reference: bookingReference(),
        status: 'pending',
        createdAt: Date.now(),
      };
      setDataAndPersist(
        (current) => ({ ...current, bookings: [...current.bookings, booking] }),
        (next) => saveBookings(next.bookings),
      );
      return booking;
    },
    [setDataAndPersist],
  );

  const setBookingStatus = useCallback(
    (id: string, status: BookingStatus) => {
      setDataAndPersist(
        (current) => ({
          ...current,
          bookings: current.bookings.map((booking) =>
            booking.id === id ? { ...booking, status } : booking,
          ),
        }),
        (next) => saveBookings(next.bookings),
      );
    },
    [setDataAndPersist],
  );

  // -- auth ----------------------------------------------------------------
  const login = useCallback(
    (email: string, password: string): LoginResult => {
      const normalized = normalizeEmail(email);
      const { settings, agencies } = data;
      if (
        normalized === normalizeEmail(settings.superAdminEmail) &&
        password === settings.superAdminPassword
      ) {
        const nextSession: Session = { role: 'admin' };
        setSessionState(nextSession);
        saveSession(nextSession);
        return { ok: true, role: 'admin' };
      }
      const agency = agencies.find((item) => normalizeEmail(item.email) === normalized);
      if (agency && agency.password === password) {
        if (agency.status === 'suspended') {
          return { ok: false, code: 'suspended' };
        }
        const nextSession: Session = { role: 'agency', agencyId: agency.id };
        setSessionState(nextSession);
        saveSession(nextSession);
        return { ok: true, role: 'agency' };
      }
      return { ok: false, code: 'invalid' };
    },
    [data],
  );

  const registerAgency = useCallback(
    (input: RegisterInput): RegisterResult => {
      const normalized = normalizeEmail(input.email);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return { ok: false, code: 'invalid' };
      }
      const emailTaken =
        normalizeEmail(data.settings.superAdminEmail) === normalized ||
        data.agencies.some((agency) => normalizeEmail(agency.email) === normalized);
      if (emailTaken) {
        return { ok: false, code: 'taken' };
      }
      const slug = uniqueSlug(
        input.name,
        data.agencies.map((agency) => agency.slug),
      );
      const agency: Agency = {
        id: uid('agency'),
        name: input.name.trim(),
        slug,
        email: normalized,
        password: input.password,
        description: '',
        logo: '',
        heroImage: '',
        contactEmail: normalized,
        whatsapp: input.whatsapp ? input.whatsapp.replace(/\D/g, '') : '',
        phone: input.phone,
        address: '',
        city: input.city,
        currency: 'MAD',
        accentColor: '#E11B2E',
        defaultTheme: 'light',
        status: 'pending',
        // 14-day free trial, tracked from the registration timestamp.
        subscriptionExpiresAt: Date.now() + TRIAL_DAYS * DAY_MS,
        createdAt: Date.now(),
      };
      setDataAndPersist(
        (current) => ({ ...current, agencies: [...current.agencies, agency] }),
        (next) => saveAgencies(next.agencies),
      );
      const nextSession: Session = { role: 'agency', agencyId: agency.id };
      setSessionState(nextSession);
      saveSession(nextSession);
      return { ok: true, agencyId: agency.id };
    },
    [data.settings.superAdminEmail, data.agencies, setDataAndPersist],
  );

  const logout = useCallback(() => {
    setSessionState(null);
    saveSession(null);
  }, []);

  const changeAdminCredentials = useCallback(
    (currentPassword: string, patch: { email?: string; password?: string }): CredentialResult => {
      if (currentPassword !== data.settings.superAdminPassword) {
        return { ok: false, code: 'wrongPassword' };
      }
      const email = patch.email ? normalizeEmail(patch.email) : undefined;
      if (email !== undefined) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { ok: false, code: 'invalidEmail' };
        }
        if (data.agencies.some((agency) => normalizeEmail(agency.email) === email)) {
          return { ok: false, code: 'taken' };
        }
      }
      if (patch.password !== undefined && patch.password.length < 6) {
        return { ok: false, code: 'length' };
      }
      updateSettings({
        ...(email !== undefined ? { superAdminEmail: email } : {}),
        ...(patch.password !== undefined ? { superAdminPassword: patch.password } : {}),
      });
      return { ok: true };
    },
    [data.settings.superAdminPassword, data.agencies, updateSettings],
  );

  const changeAgencyCredentials = useCallback(
    (agencyId: string, currentPassword: string, patch: { email?: string; password?: string }): CredentialResult => {
      const agency = data.agencies.find((item) => item.id === agencyId);
      if (!agency || agency.password !== currentPassword) {
        return { ok: false, code: 'wrongPassword' };
      }
      const email = patch.email ? normalizeEmail(patch.email) : undefined;
      if (email !== undefined) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { ok: false, code: 'invalidEmail' };
        }
        const taken =
          normalizeEmail(data.settings.superAdminEmail) === email ||
          data.agencies.some((item) => item.id !== agencyId && normalizeEmail(item.email) === email);
        if (taken) {
          return { ok: false, code: 'taken' };
        }
      }
      if (patch.password !== undefined && patch.password.length < 6) {
        return { ok: false, code: 'length' };
      }
      updateAgency(agencyId, {
        ...(email !== undefined ? { email } : {}),
        ...(email !== undefined ? { contactEmail: email } : {}),
        ...(patch.password !== undefined ? { password: patch.password } : {}),
      });
      return { ok: true };
    },
    [data.agencies, data.settings.superAdminEmail, updateAgency],
  );

  const currentAgency = useMemo(
    () =>
      session?.role === 'agency'
        ? data.agencies.find((agency) => agency.id === session.agencyId) ?? null
        : null,
    [session, data.agencies],
  );

  // Keep the language preference in sync for returning users when a session
  // starts (the i18n layer persists its own key as well).
  useEffect(() => {
    if (!localAdapter.get(STORAGE_KEYS.locale)) {
      setLocale('ar');
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      settings: data.settings,
      agencies: data.agencies,
      vehicles: data.vehicles,
      bookings: data.bookings,
      session,
      currentAgency,
      theme,
      applyTheme,
      toggleTheme,
      toasts,
      pushToast,
      dismissToast,
      login,
      registerAgency,
      logout,
      updateSettings,
      updateAgency,
      setAgencyStatus,
      extendSubscription,
      setUnlimitedSubscription,
      deleteAgency,
      saveVehicle,
      deleteVehicle,
      createBooking,
      setBookingStatus,
      changeAdminCredentials,
      changeAgencyCredentials,
    }),
    [
      data,
      session,
      currentAgency,
      theme,
      applyTheme,
      toggleTheme,
      toasts,
      pushToast,
      dismissToast,
      login,
      registerAgency,
      logout,
      updateSettings,
      updateAgency,
      setAgencyStatus,
      extendSubscription,
      setUnlimitedSubscription,
      deleteAgency,
      saveVehicle,
      deleteVehicle,
      createBooking,
      setBookingStatus,
      changeAdminCredentials,
      changeAgencyCredentials,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

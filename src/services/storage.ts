import type {
  Agency,
  AppData,
  Booking,
  Locale,
  PlatformSettings,
  Session,
  ThemeMode,
  Vehicle,
} from '../types';
import { buildSeed, DEFAULT_SETTINGS } from './seed';

/**
 * Persistence layer.
 *
 * Everything is stored in localStorage through a small adapter. Swapping in a
 * real backend (Supabase / Firebase / MySQL) later only requires implementing
 * the PersistenceAdapter interface and replacing `localAdapter` — no other
 * part of the app touches storage directly.
 */
export interface PersistenceAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

export const STORAGE_KEYS = {
  settings: 'automaroc:settings',
  agencies: 'automaroc:agencies',
  vehicles: 'automaroc:vehicles',
  bookings: 'automaroc:bookings',
  session: 'automaroc:session',
  locale: 'automaroc:locale',
  theme: 'automaroc:theme',
} as const;

class LocalAdapter implements PersistenceAdapter {
  get<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    window.localStorage.removeItem(key);
  }
}

export const localAdapter = new LocalAdapter();

// ---------------------------------------------------------------------------
// Typed accessors
// ---------------------------------------------------------------------------

export function loadSettings(): PlatformSettings {
  return localAdapter.get<PlatformSettings>(STORAGE_KEYS.settings) ?? DEFAULT_SETTINGS;
}

export function saveSettings(settings: PlatformSettings): void {
  localAdapter.set(STORAGE_KEYS.settings, settings);
}

export function loadAgencies(): Agency[] {
  return localAdapter.get<Agency[]>(STORAGE_KEYS.agencies) ?? [];
}

export function saveAgencies(agencies: Agency[]): void {
  localAdapter.set(STORAGE_KEYS.agencies, agencies);
}

export function loadVehicles(): Vehicle[] {
  return localAdapter.get<Vehicle[]>(STORAGE_KEYS.vehicles) ?? [];
}

export function saveVehicles(vehicles: Vehicle[]): void {
  localAdapter.set(STORAGE_KEYS.vehicles, vehicles);
}

export function loadBookings(): Booking[] {
  return localAdapter.get<Booking[]>(STORAGE_KEYS.bookings) ?? [];
}

export function saveBookings(bookings: Booking[]): void {
  localAdapter.set(STORAGE_KEYS.bookings, bookings);
}

export function getSession(): Session | null {
  return localAdapter.get<Session>(STORAGE_KEYS.session);
}

export function saveSession(session: Session | null): void {
  if (session === null) {
    localAdapter.remove(STORAGE_KEYS.session);
  } else {
    localAdapter.set(STORAGE_KEYS.session, session);
  }
}

export function getLocale(): Locale {
  const stored = localAdapter.get<Locale>(STORAGE_KEYS.locale);
  return stored === 'ar' || stored === 'fr' || stored === 'en' ? stored : 'ar';
}

export function setLocale(locale: Locale): void {
  localAdapter.set(STORAGE_KEYS.locale, locale);
}

export function getTheme(): ThemeMode {
  const stored = localAdapter.get<ThemeMode>(STORAGE_KEYS.theme);
  return stored === 'dark' ? 'dark' : 'light';
}

export function setThemeStored(theme: ThemeMode): void {
  localAdapter.set(STORAGE_KEYS.theme, theme);
}

/**
 * Loads the whole dataset. On the very first run the platform is seeded with
 * the Super Admin account, a few live agencies and their fleets so the site
 * looks like a real, live rental marketplace from the very first second.
 */
export function loadAll(): AppData {
  const settings = localAdapter.get<PlatformSettings>(STORAGE_KEYS.settings);
  if (!settings) {
    const seed = buildSeed();
    saveSettings(seed.settings);
    saveAgencies(seed.agencies);
    saveVehicles(seed.vehicles);
    saveBookings(seed.bookings);
    return seed;
  }
  return {
    settings,
    agencies: loadAgencies(),
    vehicles: loadVehicles(),
    bookings: loadBookings(),
  };
}

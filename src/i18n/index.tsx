import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import ar from './ar';
import en from './en';
import fr from './fr';
import type { Locale } from '../types';
import { getLocale, setLocale as persistLocale } from '../services/storage';

export type Dict = typeof ar;

const DICTS: Record<Locale, Dict> = { ar, fr, en };

export const LOCALE_LABELS: Record<Locale, string> = {
  ar: 'العربية',
  fr: 'Français',
  en: 'English',
};

/** Cities used by every location picker in the app. */
export const CITY_IDS = [
  'casablanca',
  'rabat',
  'marrakech',
  'agadir',
  'tangier',
  'fes',
  'meknes',
  'tetouan',
  'essaouira',
  'ouarzazate',
  'errachidia',
  'dakhla',
] as const;

export type CityId = (typeof CITY_IDS)[number];

export interface CityOption {
  id: CityId;
  label: string;
}

type ParamValues = Record<string, string | number>;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Translate a dotted key, with optional {param} interpolation. */
  t: (key: string, params?: ParamValues) => string;
  /** Get the raw dictionary value at a dotted key (for arrays/objects). */
  raw: (key: string) => unknown;
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
  cities: CityOption[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

function resolve(d: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, d);
}

function interpolate(template: string, params?: ParamValues): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => getLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  useEffect(() => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.title =
      locale === 'ar'
        ? 'AutoMaroc — كراء السيارات في المغرب'
        : locale === 'fr'
          ? 'AutoMaroc — Location de voitures au Maroc'
          : 'AutoMaroc — Car Rental in Morocco';
  }, [locale]);

  const t = useCallback(
    (key: string, params?: ParamValues) => {
      const value = resolve(DICTS[locale], key) ?? resolve(ar, key);
      if (typeof value === 'string') return interpolate(value, params);
      if (typeof value === 'number') return String(value);
      return key;
    },
    [locale],
  );

  const raw = useCallback((key: string) => resolve(DICTS[locale], key), [locale]);

  const cities = useMemo<CityOption[]>(
    () =>
      CITY_IDS.map((id) => ({
        id,
        label: DICTS[locale].cities[id as keyof Dict['cities']] ?? ar.cities[id as keyof Dict['cities']],
      })),
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      raw,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      isRTL: locale === 'ar',
      cities,
    }),
    [locale, setLocale, t, raw, cities],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

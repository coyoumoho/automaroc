import type { CurrencyCode, Locale } from '../types';

/** Unique-enough id generator for a client-only persistence layer. */
export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function bookingReference(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let ref = '';
  for (let i = 0; i < 6; i += 1) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BK-${ref}`;
}

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');
  return slug || uid('agency');
}

export function uniqueSlug(base: string, taken: string[]): string {
  const baseSlug = slugify(base);
  if (!taken.includes(baseSlug)) return baseSlug;
  let i = 2;
  while (taken.includes(`${baseSlug}-${i}`)) i += 1;
  return `${baseSlug}-${i}`;
}

// ---------------------------------------------------------------------------
// Money & dates — always rendered with European (0-9) numerals, including in
// Arabic, per the platform requirement.
// ---------------------------------------------------------------------------

export function formatMoney(amount: number, currencyLabel: string): string {
  return `${amount.toLocaleString('en-US')} ${currencyLabel}`;
}

function localeTag(locale: Locale): string {
  if (locale === 'ar') return 'ar-MA-u-nu-latn'; // Arabic months, Latin digits
  if (locale === 'fr') return 'fr-FR';
  return 'en-GB';
}

export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(ts: number, locale: Locale): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function daysBetween(startISO: string, endISO: string): number {
  const start = new Date(`${startISO}T12:00:00`).getTime();
  const end = new Date(`${endISO}T12:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.round((end - start) / (24 * 60 * 60 * 1000)) || 1;
}

// ---------------------------------------------------------------------------
// WhatsApp links & phone display
// ---------------------------------------------------------------------------

export function waDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function whatsappLink(rawNumber: string, message?: string): string {
  const digits = waDigits(rawNumber);
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Pretty-prints Moroccan numbers; falls back to the raw digits otherwise. */
export function formatPhone(raw: string): string {
  const digits = waDigits(raw);
  if (digits.length === 12 && digits.startsWith('212')) {
    const rest = digits.slice(3);
    return `+212 ${rest.slice(0, 1)} ${rest.slice(1, 3)} ${rest.slice(3, 5)} ${rest.slice(5, 7)} ${rest.slice(7, 9)}`;
  }
  if (digits.length === 10 && digits.startsWith('0')) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
  }
  return raw || '—';
}

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------

export function hexToRgbTriple(hex: string, fallback = '225 27 46'): string {
  const match = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) return fallback;
  const int = parseInt(match[1], 16);
  return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`;
}

export function isValidHex(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

// ---------------------------------------------------------------------------
// Subscription helpers
// ---------------------------------------------------------------------------

export function isSubscriptionActive(expiresAt: number | null): boolean {
  return expiresAt === null || Date.now() < expiresAt;
}

export function daysLeft(expiresAt: number | null): number {
  if (expiresAt === null) return Infinity;
  return Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
}

export const CURRENCY_CODES: CurrencyCode[] = ['MAD', 'EUR', 'USD'];

// ---------------------------------------------------------------------------
// AutoMaroc — domain types
// ---------------------------------------------------------------------------

export type Locale = 'ar' | 'fr' | 'en';
export type ThemeMode = 'light' | 'dark';
export type CurrencyCode = 'MAD' | 'EUR' | 'USD';
export type VehicleCategory = 'economy' | 'compact' | 'suv' | 'luxury' | 'van';
export type Transmission = 'manual' | 'automatic';
export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric';
export type AgencyStatus = 'pending' | 'active' | 'suspended';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type Role = 'admin' | 'agency';

export const VEHICLE_CATEGORIES: VehicleCategory[] = ['economy', 'compact', 'suv', 'luxury', 'van'];
export const TRANSMISSIONS: Transmission[] = ['manual', 'automatic'];
export const FUEL_TYPES: FuelType[] = ['petrol', 'diesel', 'hybrid', 'electric'];
export const CURRENCIES: CurrencyCode[] = ['MAD', 'EUR', 'USD'];

/** Global platform configuration (editable from the Super Admin dashboard). */
export interface PlatformSettings {
  platformName: string;
  contactEmail: string;
  /** WhatsApp number in international digits, e.g. 212621862014 */
  whatsapp: string;
  superAdminEmail: string;
  superAdminPassword: string;
}

/** A tenant of the platform — one car rental agency with its own storefront. */
export interface Agency {
  id: string;
  name: string;
  /** Used in the storefront URL: /#/agency/:slug */
  slug: string;
  email: string;
  password: string;
  description: string;
  /** Base64 data URL or public URL (may be empty) */
  logo: string;
  /** Base64 data URL or public URL (may be empty) */
  heroImage: string;
  contactEmail: string;
  /** International digits, e.g. 212661234567 — powers all wa.me links */
  whatsapp: string;
  phone: string;
  address: string;
  city: string;
  currency: CurrencyCode;
  /** Hex color applied to the storefront via the --accent-rgb CSS variable */
  accentColor: string;
  defaultTheme: ThemeMode;
  status: AgencyStatus;
  /** Subscription end timestamp — null means an active/unlimited subscription */
  subscriptionExpiresAt: number | null;
  createdAt: number;
}

export interface Vehicle {
  id: string;
  agencyId: string;
  name: string;
  brand: string;
  year: number;
  pricePerDay: number;
  category: VehicleCategory;
  transmission: Transmission;
  fuel: FuelType;
  seats: number;
  /** Base64 data URL or public URL (may be empty → generated placeholder) */
  image: string;
  available: boolean;
  createdAt: number;
}

/** A booking inquiry submitted by a visitor on a storefront. */
export interface Booking {
  id: string;
  reference: string;
  agencyId: string;
  vehicleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: string;
  dropoffLocation: string;
  /** ISO dates (YYYY-MM-DD) */
  startDate: string;
  endDate: string;
  message: string;
  status: BookingStatus;
  createdAt: number;
}

export interface Session {
  role: Role;
  /** Present only for agency sessions */
  agencyId?: string;
}

export interface AppData {
  settings: PlatformSettings;
  agencies: Agency[];
  vehicles: Vehicle[];
  bookings: Booking[];
}

export interface VehicleInput {
  name: string;
  brand: string;
  year: number;
  pricePerDay: number;
  category: VehicleCategory;
  transmission: Transmission;
  fuel: FuelType;
  seats: number;
  image: string;
  available: boolean;
}

export interface BookingInput {
  agencyId: string;
  vehicleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: string;
  dropoffLocation: string;
  startDate: string;
  endDate: string;
  message: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  city: string;
}

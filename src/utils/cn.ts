type ClassValue = string | false | null | undefined;

/** Tiny classname combiner (keeps the bundle dependency-free). */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}

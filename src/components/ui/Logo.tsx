import { useI18n } from '../../i18n';
import { cn } from '../../utils/cn';

function MoroccanFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 12" className={className} aria-hidden="true">
      <rect width="18" height="12" rx="1.5" fill="#C1272D" />
      <path
        d="M9 2.6l1.35 4.15h4.4L10.9 9.4l1.35 4.15L9 10.9 5.75 13.55 7.1 9.4 4.25 6.75h4.4z"
        transform="scale(0.92) translate(0.8 -1.2)"
        fill="none"
        stroke="#006233"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The AutoMaroc wordmark: red car swoosh above, "Auto" + red "Maroc" in
 * italic bold Poppins, tagline with a small Moroccan flag below.
 */
export function Logo({
  variant = 'light',
  size = 'md',
  showTagline = true,
  className,
}: {
  /** 'light' = on a dark background, 'dark' = on a light background */
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
  className?: string;
}) {
  const { locale } = useI18n();
  const taglines: Record<string, string> = {
    ar: 'كراء السيارات في المغرب',
    fr: 'Location de voitures au Maroc',
    en: 'Car rental in Morocco',
  };
  return (
    <span className={cn('inline-flex flex-col items-center leading-none', className)}>
      <svg
        viewBox="0 0 88 18"
        className={size === 'sm' ? 'h-[13px] w-[74px]' : 'h-[16px] w-[92px]'}
        aria-hidden="true"
      >
        <path
          d="M2 13h34"
          stroke="var(--accent-rgb, 225 27 46)"
          strokeOpacity="1"
          style={{ stroke: 'rgb(var(--accent-rgb, 225 27 46))' }}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M6 8.5h24"
          style={{ stroke: 'rgb(var(--accent-rgb, 225 27 46))' }}
          strokeOpacity="0.55"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M10 4h14"
          style={{ stroke: 'rgb(var(--accent-rgb, 225 27 46))' }}
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <g
          fill="rgb(var(--accent-rgb, 225 27 46))"
          transform="translate(38 1) scale(0.72)"
        >
          <path d="M14.5 18.5l1.9-5.4c.2-.7.8-1.1 1.5-1.1h4.2c.7 0 1.3.4 1.5 1.1l1.9 5.4" />
          <rect x="12" y="17.5" width="21" height="7" rx="3.2" />
          <circle cx="17.5" cy="25.5" r="3" fill="#fff" />
          <circle cx="27.5" cy="25.5" r="3" fill="#fff" />
          <circle cx="17.5" cy="25.5" r="1.2" />
          <circle cx="27.5" cy="25.5" r="1.2" />
        </g>
      </svg>
      <span
        className={cn(
          'font-display italic font-extrabold tracking-tight',
          size === 'sm' ? 'text-lg' : 'text-xl sm:text-2xl',
          variant === 'light' ? 'text-white' : 'text-navy dark:text-white',
        )}
      >
        Auto
        <span style={{ color: 'rgb(var(--accent-rgb, 225 27 46))' }}>Maroc</span>
      </span>
      {showTagline && (
        <span
          className={cn(
            'mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium sm:text-[11px]',
            variant === 'light' ? 'text-white/70' : 'text-navy/60 dark:text-slate-300',
          )}
        >
          <MoroccanFlag className="h-[9px] w-[14px]" />
          {taglines[locale] ?? taglines.ar}
        </span>
      )}
    </span>
  );
}

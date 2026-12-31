import { useI18n } from '../i18n';

/**
 * A pure-CSS laptop + phone mockup of the agency dashboard — the illustration
 * of the "Why choose AutoMaroc" card (no external images needed).
 */
export function DashboardMockup() {
  const { t } = useI18n();
  const bars = [38, 62, 46, 78, 56, 88, 70];

  return (
    <div className="relative mx-auto w-full max-w-xl" dir="ltr">
      {/* Laptop */}
      <div className="rounded-2xl border border-navy/10 bg-navy-deep p-2 shadow-lift dark:border-navy-light">
        <div className="overflow-hidden rounded-xl bg-white dark:bg-navy">
          {/* Browser chrome */}
          <div className="flex items-center gap-1.5 border-b border-edge bg-surface px-3 py-2 dark:border-navy-light dark:bg-navy-deep">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ms-3 h-4 flex-1 rounded-full bg-white dark:bg-navy" />
          </div>
          {/* Screen */}
          <div className="flex">
            {/* Mini sidebar */}
            <div className="hidden w-24 flex-col gap-2.5 border-e border-edge bg-surface p-3 sm:flex dark:border-navy-light dark:bg-navy-deep">
              <div className="h-5 w-5 rounded-lg" style={{ background: 'rgb(var(--accent-rgb, 225 27 46))' }} />
              <div className="h-2.5 w-full rounded-full bg-navy/15 dark:bg-navy-light" />
              <div className="h-2.5 w-3/4 rounded-full bg-navy/15 dark:bg-navy-light" />
              <div className="h-2.5 w-2/3 rounded-full bg-navy/15 dark:bg-navy-light" />
              <div className="h-2.5 w-3/4 rounded-full" style={{ background: 'rgb(var(--accent-rgb, 225 27 46))', opacity: 0.85 }} />
            </div>
            {/* Mini content */}
            <div className="flex-1 space-y-3 p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-28 rounded-md bg-navy/25 dark:bg-navy-light" />
                <div className="h-6 w-16 rounded-full" style={{ background: 'rgb(var(--accent-rgb, 225 27 46))' }} />
              </div>
              {/* Stat chips */}
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="rounded-lg bg-surface p-2 dark:bg-navy-deep">
                    <div className="mb-1.5 h-1.5 w-3/4 rounded-full bg-navy/20 dark:bg-navy-light" />
                    <div className="h-4 w-1/2 rounded-md bg-navy/30 dark:bg-slate-100/40" />
                  </div>
                ))}
              </div>
              {/* Car thumbnails row */}
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="overflow-hidden rounded-lg border border-edge dark:border-navy-light">
                    <div
                      className="h-8 w-full"
                      style={{
                        background:
                          i % 2 === 0
                            ? 'linear-gradient(135deg,#ECEEF1,#C9D2DE)'
                            : 'linear-gradient(135deg,#D8DFE9,#AAB6C6)',
                      }}
                    />
                    <div className="space-y-1 p-1.5">
                      <div className="h-1.5 w-full rounded-full bg-navy/20 dark:bg-navy-light" />
                      <div className="h-1.5 w-2/3 rounded-full bg-navy/10 dark:bg-navy-light/70" />
                    </div>
                  </div>
                ))}
              </div>
              {/* Chart */}
              <div className="flex h-16 items-end gap-1.5 rounded-lg bg-surface p-2 dark:bg-navy-deep">
                {bars.map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${height}%`,
                      background: 'rgb(var(--accent-rgb, 225 27 46))',
                      opacity: 0.35 + (index / bars.length) * 0.65,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Laptop base */}
      <div className="mx-auto h-2.5 w-[86%] rounded-b-2xl bg-navy/15 dark:bg-navy-light" />

      {/* Phone */}
      <div className="absolute -bottom-6 end-[-10px] w-24 rotate-2 rounded-xl border border-navy/10 bg-navy-deep p-1.5 shadow-lift sm:end-[-24px] sm:w-28 dark:border-navy-light">
        <div className="overflow-hidden rounded-lg bg-white dark:bg-navy">
          <div className="flex items-center justify-between bg-navy px-2 py-1.5 dark:bg-navy-deep">
            <div className="h-1.5 w-6 rounded-full bg-white/60" />
            <div className="h-1.5 w-3 rounded-full" style={{ background: 'rgb(var(--accent-rgb, 225 27 46))' }} />
          </div>
          <div className="space-y-1.5 p-2">
            <div className="h-2 w-3/4 rounded-full bg-navy/20 dark:bg-navy-light" />
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-1.5 rounded-md bg-surface p-1 dark:bg-navy-deep">
                <div className="h-5 w-8 rounded" style={{ background: 'linear-gradient(135deg,#D8DFE9,#AAB6C6)' }} />
                <div className="flex-1 space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-navy/20 dark:bg-navy-light" />
                  <div className="h-1.5 w-1/2 rounded-full bg-navy/10 dark:bg-navy-light/70" />
                </div>
              </div>
            ))}
            <div className="h-4 w-full rounded-full" style={{ background: 'rgb(var(--accent-rgb, 225 27 46))' }} />
          </div>
        </div>
      </div>

      <span className="sr-only">{t('why.title')}</span>
    </div>
  );
}

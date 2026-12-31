import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = 'default',
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  tone?: 'default' | 'primary' | 'success' | 'warning';
}) {
  const tones: Record<string, string> = {
    default: 'bg-surface text-navy dark:bg-navy-deep dark:text-white',
    primary: 'bg-primary/10 text-primary',
    success: 'bg-emerald-500/10 text-emerald-500',
    warning: 'bg-amber-500/10 text-amber-500',
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', tones[tone])}>
        <Icon size={22} strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-muted truncate text-xs font-bold">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold text-navy dark:text-white">{value}</p>
      </div>
    </div>
  );
}

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  isLoading?: boolean;
  tone?: 'soft' | 'mint';
}

/**
 * Molecule: Single KPI statistic card with icon badge.
 */
export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  isLoading = false,
  tone = 'soft',
}: StatCardProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-md border border-theme-border-soft p-4 sm:p-5',
        tone === 'mint' ? 'bg-theme-mint' : 'bg-theme-soft',
      )}
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-theme-hover">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold text-[#17212B] sm:text-3xl">
          {isLoading ? '—' : value}
        </p>
        <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>
      </div>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-theme-border-soft bg-white text-theme">
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}

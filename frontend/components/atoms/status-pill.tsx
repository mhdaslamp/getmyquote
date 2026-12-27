import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusPillProps {
  icon?: LucideIcon;
  label: string;
  active?: boolean;
  className?: string;
}

/**
 * Atom: Compact pill used to display status or count metadata.
 */
export function StatusPill({
  icon: Icon,
  label,
  active = false,
  className,
}: StatusPillProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs',
        active
          ? 'border-theme-border bg-theme-mint font-semibold text-theme'
          : 'border-[#E5E7EB] bg-[#F8FAF9] font-medium text-[#64748B]',
        className,
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-theme" />}
      <span>{label}</span>
    </div>
  );
}

import { BriefcaseBusiness } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  showIcon?: boolean;
  showUaeBadge?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Atom: GetMyQuote brand wordmark with optional icon and UAE badge.
 */
export function BrandLogo({
  showIcon = true,
  showUaeBadge = false,
  size = 'md',
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      {showIcon && (
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-lg bg-[#046D31] text-white shadow-sm',
            size === 'sm' && 'h-8 w-8',
            size === 'md' && 'h-9 w-9',
            size === 'lg' && 'h-10 w-10',
          )}
        >
          <BriefcaseBusiness
            className={cn(
              size === 'sm' && 'h-4 w-4',
              size === 'md' && 'h-5 w-5',
              size === 'lg' && 'h-5 w-5',
            )}
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <span
          className={cn(
            'tracking-tight text-[#17212B]',
            size === 'sm' && 'text-base font-bold',
            size === 'md' && 'text-lg font-bold',
            size === 'lg' && 'text-3xl font-extrabold sm:text-4xl',
          )}
        >
          GetMy<span className="text-[#046D31]">Quote</span>
        </span>
        {showUaeBadge && (
          <span className="rounded-full border border-[#BFE7CA] bg-[#EEF9F0] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#046D31]">
            UAE
          </span>
        )}
      </div>
    </div>
  );
}

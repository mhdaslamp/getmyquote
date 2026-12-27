import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Badge, Button } from '@/components/atoms';
import { formatAedCurrency, formatRequestDate } from '@/lib/utils';
import { QuoteItem } from '@/types/request';

interface QuoteItemCardProps {
  quote: QuoteItem;
  isAccepting?: boolean;
  onAccept?: (quoteId: string) => void;
}

/**
 * Molecule: Displays an individual vendor quotation with status and optional accept action.
 */
export function QuoteItemCard({
  quote,
  isAccepting = false,
  onAccept,
}: QuoteItemCardProps) {
  const isAccepted = quote.status === 'ACCEPTED';

  return (
    <div
      className={
        isAccepted
          ? 'rounded-md border border-theme-border bg-theme-soft/60 p-4'
          : 'rounded-md border border-[#E5E7EB] bg-white p-4'
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Quoted Amount
          </p>
          <p className="mt-0.5 text-lg font-bold text-[#17212B]">
            {formatAedCurrency(quote.amount)}
          </p>
        </div>

        <Badge variant={isAccepted ? 'default' : 'neutral'}>
          {isAccepted ? (
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Accepted
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Pending
            </span>
          )}
        </Badge>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[#17212B]">
        {quote.description || 'No additional proposal notes provided.'}
      </p>

      {quote.provider && (
        <p className="mt-2 text-xs text-[#64748B]">
          Submitted by{' '}
          <span className="font-medium text-[#17212B]">
            {quote.provider.name}
          </span>{' '}
          ({quote.provider.email})
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB]/80 pt-3">
        <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
          <Calendar className="h-3.5 w-3.5" />
          Submitted {formatRequestDate(quote.createdAt)}
        </span>

        {!isAccepted && onAccept && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isAccepting}
            onClick={() => onAccept(quote.id)}
          >
            {isAccepting ? 'Accepting...' : 'Accept Quote'}
          </Button>
        )}
      </div>
    </div>
  );
}

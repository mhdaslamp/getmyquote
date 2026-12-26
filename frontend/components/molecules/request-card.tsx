import { Calendar, MapPin, MessageSquare } from 'lucide-react';
import { Badge, StatusPill } from '@/components/atoms';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/molecules/card';
import { formatAedCurrency, formatRequestDate } from '@/lib/utils';
import { ServiceRequest } from '@/types/request';

interface RequestCardProps {
  request: ServiceRequest;
  onSelect?: (request: ServiceRequest) => void;
}

/**
 * Molecule: Clickable B2B service request summary card.
 */
export function RequestCard({ request, onSelect }: RequestCardProps) {
  const quoteCount = request.quotesCount ?? request._count?.quotes ?? 0;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(request)}
      className="group block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#046D31]/40 rounded-md"
    >
      <Card className="flex h-full flex-col justify-between transition-all group-hover:border-[#046D31]/60 group-hover:shadow-md">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge>{request.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
              <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
              {formatRequestDate(request.createdAt)}
            </span>
          </div>

          <CardTitle className="line-clamp-2 text-base font-semibold leading-snug text-[#17212B] transition-colors group-hover:text-[#046D31]">
            {request.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
              Estimated Budget
            </p>
            <p className="mt-0.5 text-lg font-bold text-[#17212B]">
              {formatAedCurrency(request.budget)}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3 text-sm">
            <div className="flex items-center gap-1.5 text-[#17212B]">
              <MapPin className="h-4 w-4 shrink-0 text-[#046D31]" />
              <span className="truncate font-medium">{request.city}</span>
            </div>

            <StatusPill
              icon={MessageSquare}
              active={quoteCount > 0}
              label={`${quoteCount} ${quoteCount === 1 ? 'Quotation' : 'Quotations'}`}
            />
          </div>
        </CardContent>
      </Card>
    </button>
  );
}

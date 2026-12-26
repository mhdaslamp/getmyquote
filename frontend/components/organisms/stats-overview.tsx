import { CheckCircle2, ClipboardList, MessageSquareText } from 'lucide-react';
import { StatCard } from '@/components/molecules';

interface StatsOverviewProps {
  totalRequests: number;
  totalQuotations: number;
  acceptedQuotations: number;
  isLoading: boolean;
}

/**
 * Organism: Three-column dashboard statistics grid.
 */
export function StatsOverview({
  totalRequests,
  totalQuotations,
  acceptedQuotations,
  isLoading,
}: StatsOverviewProps) {
  return (
    <section
      aria-label="Request Statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <StatCard
        label="Total Requests"
        value={totalRequests}
        subtitle="Submitted across the UAE"
        icon={ClipboardList}
        isLoading={isLoading}
        tone="soft"
      />
      <StatCard
        label="Total Quotations"
        value={totalQuotations}
        subtitle="Received from providers"
        icon={MessageSquareText}
        isLoading={isLoading}
        tone="mint"
      />
      <StatCard
        label="Accepted Quotes"
        value={acceptedQuotations}
        subtitle="Approved by UAE businesses"
        icon={CheckCircle2}
        isLoading={isLoading}
        tone="soft"
      />
    </section>
  );
}

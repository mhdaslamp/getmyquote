'use client';

import { useState } from 'react';
import { ClipboardList, Filter, Plus } from 'lucide-react';
import { Button } from '@/components/atoms';
import {
  AlertBanner,
  CategoryFilter,
  RequestCard,
} from '@/components/molecules';
import { cn } from '@/lib/utils';
import { ServiceRequest } from '@/types/request';

interface RequestsGridProps {
  requests: ServiceRequest[];
  selectedCategory: string;
  searchQuery: string;
  isLoading: boolean;
  errorMessage: string | null;
  onCategoryChange: (category: string) => void;
  onClearSearch: () => void;
  onRetry: () => void;
  onAddRequestClick: () => void;
  onSelectRequest: (request: ServiceRequest) => void;
}

/**
 * Organism: Filterable service requests list with collapsible filters and loading/empty/error states.
 */
export function RequestsGrid({
  requests,
  selectedCategory,
  searchQuery,
  isLoading,
  errorMessage,
  onCategoryChange,
  onClearSearch,
  onRetry,
  onAddRequestClick,
  onSelectRequest,
}: RequestsGridProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-[#17212B]">
              Browse Requirements
            </h3>

            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              aria-controls="category-filter-panel"
              className={cn(
                'inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#046D31]/25',
                isFilterOpen || selectedCategory !== 'All Categories'
                  ? 'border-[#046D31] bg-[#EEF9F0] text-[#046D31]'
                  : 'border-[#E5E7EB] bg-white text-[#17212B] hover:border-[#046D31]/50 hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filter</span>
              {selectedCategory !== 'All Categories' && (
                <span className="rounded bg-[#046D31] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {selectedCategory}
                </span>
              )}
            </button>
          </div>

          {(selectedCategory !== 'All Categories' || searchQuery) && (
            <div className="flex items-center gap-3">
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="text-xs font-medium text-[#046D31] hover:underline"
                >
                  Clear search
                </button>
              )}
              {selectedCategory !== 'All Categories' && (
                <button
                  type="button"
                  onClick={() => onCategoryChange('All Categories')}
                  className="text-xs font-medium text-[#046D31] hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}
        </div>

        {isFilterOpen && (
          <div
            id="category-filter-panel"
            className="rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-3.5"
          >
            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={onCategoryChange}
              disabled={isLoading}
            />
          </div>
        )}
      </div>

      {/* API Error State */}
      {errorMessage && (
        <AlertBanner
          variant="error"
          title="Unable to load service requests"
          message={errorMessage}
          onRetry={onRetry}
        />
      )}

      {/* Loading Skeleton State */}
      {isLoading && !errorMessage && (
        <div
          aria-busy="true"
          aria-label="Loading service requests"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 rounded-full bg-[#E5E7EB]" />
                <div className="h-4 w-20 rounded bg-[#E5E7EB]" />
              </div>
              <div className="mt-4 h-5 w-4/5 rounded bg-[#E5E7EB]" />
              <div className="mt-2 h-5 w-2/3 rounded bg-[#E5E7EB]" />
              <div className="mt-5 h-14 w-full rounded-md bg-[#E5E7EB]" />
              <div className="mt-4 flex justify-between pt-2">
                <div className="h-4 w-20 rounded bg-[#E5E7EB]" />
                <div className="h-6 w-24 rounded-full bg-[#E5E7EB]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !errorMessage && requests.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-md border border-[#D4EEDF] bg-[#EEF9F0]/60 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-md border border-[#BFE7CA] bg-white text-[#046D31]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#17212B]">
            No service requests found
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
            {searchQuery
              ? `No requests matched "${searchQuery}". Try another keyword or clear your search.`
              : selectedCategory === 'All Categories'
                ? 'There are no service requests submitted yet. Create the first requirement to start receiving quotations.'
                : `No requests currently exist under "${selectedCategory}". Try another category or submit a new request.`}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {searchQuery && (
              <Button type="button" variant="outline" onClick={onClearSearch}>
                Clear Search
              </Button>
            )}
            {selectedCategory !== 'All Categories' && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onCategoryChange('All Categories')}
              >
                View All Categories
              </Button>
            )}
            <Button type="button" onClick={onAddRequestClick}>
              <Plus className="h-4 w-4" />
              <span>Add Request</span>
            </Button>
          </div>
        </div>
      )}

      {/* Request Cards Grid */}
      {!isLoading && !errorMessage && requests.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onSelect={onSelectRequest}
            />
          ))}
        </div>
      )}
    </div>
  );
}

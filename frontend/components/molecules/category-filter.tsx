'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/molecules/select';
import { CATEGORY_FILTER_OPTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  disabled?: boolean;
}

/**
 * Molecule: Category selector (dropdown on mobile, pill tabs on desktop).
 */
export function CategoryFilter({
  selectedCategory,
  onCategoryChange,
  disabled = false,
}: CategoryFilterProps) {
  return (
    <div className="space-y-3">
      {/* Mobile Select Dropdown */}
      <div className="sm:hidden">
        <label
          htmlFor="mobile-category-filter"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#64748B]"
        >
          Filter by Service Category
        </label>
        <Select
          value={selectedCategory}
          onValueChange={onCategoryChange}
          disabled={disabled}
        >
          <SelectTrigger
            id="mobile-category-filter"
            aria-label="Filter by service category"
          >
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORY_FILTER_OPTIONS.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tablet & Desktop Category Pills */}
      <div
        role="tablist"
        aria-label="Service category filter"
        className="hidden flex-wrap gap-2 sm:flex"
      >
        {CATEGORY_FILTER_OPTIONS.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={disabled}
              onClick={() => onCategoryChange(category)}
              className={cn(
                'rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-theme/25 disabled:cursor-not-allowed disabled:opacity-60',
                isActive
                  ? 'border-theme bg-theme text-white shadow-sm'
                  : 'border-[#E5E7EB] bg-white text-[#17212B] hover:border-theme/50 hover:bg-theme-soft hover:text-theme',
              )}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}

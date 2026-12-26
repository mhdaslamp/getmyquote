'use client';

import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

/**
 * Molecule: Rounded pill search input with clear action.
 */
export function SearchInput({
  id,
  value,
  onChange,
  placeholder = 'Search here...',
  label = 'Search requests',
  className,
}: SearchInputProps) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          'flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 transition-colors focus-within:border-[#046D31] focus-within:ring-2 focus-within:ring-[#046D31]/15',
          className,
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-[#64748B]" />
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-[#17212B] placeholder:text-[#94A3B8] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="rounded-full p-0.5 text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

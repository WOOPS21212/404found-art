'use client';

import { useState, useEffect } from 'react';

interface ProjectSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  totalCount?: number;
  filteredCount?: number;
}

export function ProjectSearchBar({
  value,
  onChange,
  totalCount,
  filteredCount,
}: ProjectSearchBarProps) {
  const [localValue, setLocalValue] = useState(value);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [localValue, onChange]);

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <div className="mb-8">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <svg
            className="h-5 w-5 text-neutral-400"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          placeholder="Search projects by title..."
          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 pl-11 pr-10 text-sm text-neutral-950 placeholder-neutral-500 transition focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/10"
        />
        {localValue && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-neutral-400 hover:text-neutral-600"
            aria-label="Clear search"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      {totalCount !== undefined && filteredCount !== undefined && (
        <div className="mt-3 flex items-center justify-between text-sm text-neutral-600">
          <span>
            Showing {filteredCount} of {totalCount} project{totalCount !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
}

"use client";

import { Search } from "lucide-react";

/**
 * Props for the DiscoverSearchInput component
 */
interface DiscoverSearchInputProps {
  /**
   * The value of the search input
   */
  value: string;

  /**
   * The function to call when the value changes
   */
  onChange: (value: string) => void;
};

/**
 * The DiscoverSearchInput component
 * @param props - The props for the component
 * @returns The component
 */
export function DiscoverSearchInput({ 
  value, 
  onChange,
}: DiscoverSearchInputProps) {
  return (
    <div className="relative">
      {/* Search icon */}
      <Search
        aria-hidden="true"
        className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
      />

      {/* Search input */}
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search stories, developers, or locations..."
        aria-label="Search Discover"
        maxLength={200}
        className="w-full rounded-lg border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
};

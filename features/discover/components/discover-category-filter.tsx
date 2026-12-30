"use client";

/**
 * Type for the DiscoverCategoryFilter component
 */
import { 
  DiscoverCategory, 
} from "../types/discover";

/**
 * Props for the DiscoverCategoryFilter component
 */
interface DiscoverCategoryFilterProps {
  /**
   * The value of the category filter
   */
  value: DiscoverCategory,

  /**
   * The function to call when the value changes
   */
  onChange: (category: DiscoverCategory) => void;
};

/**
 * Categories for the DiscoverCategoryFilter component
 */
const categories: {
  /**
   * The value of the category
   */
  value: DiscoverCategory;

  /**
   * The label of the category
   */
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "technology", label: "Technology" },
  { value: "developers", label: "Developers" },
  { value: "locations", label: "Locations" },
];

/**
 * The DiscoverCategoryFilter component
 * @param props - The props for the component
 * @returns The component
 */
export function DiscoverCategoryFilter({ 
  value, 
  onChange, 
}: DiscoverCategoryFilterProps) {
  return (
    <div
     role="group"
     aria-label="Discover search category"
     className="flex flex-wrap gap-2"
    >
      {/* Categories */}
      {categories.map((category) => {
        const isSelected = value === category.value;

        return (
          <button
            key={category.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(category.value)}
            className={
              isSelected 
               ? "rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground" 
               : "rounded-full border border-border px-4 py-2 text-sm hover:bg-muted"
            }
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
};

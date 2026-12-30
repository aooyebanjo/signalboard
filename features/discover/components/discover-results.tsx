"use client";

/**
 * DiscoverResultPage is a component that displays the search results for the discover page.
 */
import { 
  DiscoverResultPage, 
} from "./discover-result-page";

/**
 * DiscoverResultSection is a component that displays the search results for the discover page.
 */
import { 
  DiscoverResultSection, 
} from "./discover-result-section";

/**
 * DiscoverEmptyState is a component that displays the empty state for the discover page.
 */
import { 
  DiscoverEmptyState, 
} from "./discover-empty-state";

/**
 * DiscoverSearchParams is a type that defines the search parameters for the discover results.
 */
import { 
  // DiscoverSearchParams, 
  DiscoverCategory,
  DiscoverSourceCategory,
} from "../types/discover";

/**
 * DiscoverResultsProps is a type that defines the props for the DiscoverResults component.
 */
interface DiscoverResultsProps {
  params: {
    query: string;
    category: DiscoverCategory;
  };
};

/**
 * sourceCategories is a constant that defines the source categories for the discover results.
 * @constant sourceCategories
 * @type {DiscoverSourceCategory[]}
 */
const sourceCategories: DiscoverSourceCategory[] = [
  "technology",
  "developers",
  "locations"
];

/**
 * DiscoverResults is a component that displays the search results for the discover page.
 * @param params - The search parameters
 * @returns The DiscoverResults component
 */
export function DiscoverResults({ 
    params,
  }: DiscoverResultsProps) {

  /**
   * The query for the search
   * @type {string}
   */
  const query = params.query.trim();

  /**
   * If no search term is provided, display the idle empty state.
   */
  if (!query) {
    return (
      <DiscoverEmptyState
        variant="idle"
      />
    );
  }

  /**
   * The visible categories for the search
   * @type {DiscoverSourceCategory[]}
   */
  const visibleCategories = params.category === "all" 
                             ? sourceCategories 
                             : [params.category];
  
  /**
   * If the search is successful, display the results.
   */
  return (
    <section className="space-y-8">
      {/* Displaying the search results with respect to the category by page */}
      {params.category !== "all" && (
        <DiscoverResultPage
          params={{
            query,
            category: params.category,
          }}
        />
      )}

      {/* Displaying the search results sections */}
      {params.category === "all" && visibleCategories.map(
        (category) => (
          <DiscoverResultSection
            key={category}
            query={query}
            category={category}
          />
        )
      )}
    </section>
  );
};

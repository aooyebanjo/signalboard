"use client";

/**
 * DiscoverSearchInput component to search for stories, developers, and locations
 */
import { 
  DiscoverSearchInput, 
} from "./discover-search-input";

/**
 * DiscoverCategoryFilter component to filter the search results by category
 */
import { 
  DiscoverCategoryFilter, 
} from "./discover-category-filter";

/**
 * DiscoverResults component to display the search results
 */
import { 
  DiscoverResults, 
} from "./discover-results"

/**
 * useDiscoverUrlState hook to manage the URL state
 */
import { 
  useDiscoverUrlState, 
} from "../hooks/use-discover-url-state";

/**
 * The DiscoverPageClient component, which is the client-side component for the DiscoverPage component
 * @returns The DiscoverSearchContent component with the committed query and category
 */
export function DiscoverPageClient() {
  /**
   * The discover URL state hook, which is used to manage the URL state
   * @param draftQuery - The draft query
   * @param committedQuery - The committed query
   * @param category - The category
   * @param handleQueryChange - The function to handle the query change
   * @param handleCategoryChange - The function to handle the category change
   */
  const {
    draftQuery,
    committedQuery,
    category,
    handleQueryChange,
    handleCategoryChange,
  } = useDiscoverUrlState(400);

  /**
   * Return the encapsulated DiscoverSearchContent component with the committed query and category
   */
  return (
    <section className="space-y-6 p-4 sm:p-6 md:p-8">
      {/* Discover Page Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">
          Discover
        </h1>

        <p className="text-muted-foreground">
          Search technology stories, GitHub developers,
          and geographic locations.
        </p>
      </header>

      {/* Discover Search Input */}
      <DiscoverSearchInput
        value={draftQuery}
        onChange={handleQueryChange}
      />

      {/* Discover Category Filter */}
      <DiscoverCategoryFilter
        value={category}
        onChange={handleCategoryChange}
      />

      {/* Discover Results */}
      <DiscoverResults
        params={{
          query: committedQuery,
          category,
        }}
      />
    </section>
  );
};

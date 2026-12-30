"use client";

import { 
  useId, 
  useMemo, 
} from "react";

import { 
  Newspaper, 
  GitCompareArrows,
  MapPin, 
  LoaderCircle, 
} from "lucide-react"

/**
 * Importing the flattenDiscoverResults function for flattening the results
 */
import { 
  flattenDiscoverResults, 
} from "../utils/flatten-discover-results";

/**
 * Importing the DiscoverResultCard component for displaying the results
 */
import { 
  DiscoverResultCard, 
} from "./discover-result-card";

/**
 * Importing the DiscoverResultsSkeleton component for displaying the skeleton loading state
 */
import { 
  DiscoverResultsSkeleton, 
} from "./discover-results-skeleton";

/**
 * Importing the DiscoverErrorState component for displaying the error state
 */
import { 
  DiscoverErrorState, 
} from "./discover-error-state";

/**
 * Importing the DiscoverEmptyState component for displaying the empty state
 */
import { 
  DiscoverEmptyState, 
} from "./discover-empty-state";

/**
 * Importing the useDiscoverInfinite hook for fetching the results
 */
import { 
  useDiscoverInfinite, 
} from "../hooks/use-discover-infinite";

/**
 * Importing the DiscoverSourceCategory type for the category of the results
 */
import type { 
  DiscoverSourceCategory, 
} from "../types/discover";

/**
 * Props for the DiscoverResultSection component
 * @interface DiscoverResultSectionProps
 * @property {string} query - The query for the search
 * @property {DiscoverSourceCategory} category - The category for the search
 */
interface DiscoverResultSectionProps {
  query: string;
  category: DiscoverSourceCategory;
};

/**
 * Record of the category titles for the different categories
 * @constant categoryTitles
 * @type {Record<DiscoverSourceCategory, string>}
 */
const categoryTitles: Record<
  DiscoverSourceCategory,
  string
> = {
  technology: "Technology",
  developers: "Developers",
  locations: "Locations",
};

/**
 * Record of the category icons for the different categories
 * @constant categoryIcons
 * @type {Record<DiscoverSourceCategory, React.ElementType>}
 */
const categoryIcons = {
  technology: Newspaper,
  developers: GitCompareArrows,
  locations: MapPin,
};

/**
 * The DiscoverResultSection component
 * @param query - The query for the search
 * @param category - The category for the search
 * @returns The DiscoverResultSection component
 */
export function DiscoverResultSection({
  query,
  category,
}: DiscoverResultSectionProps) {
  /**
   * The heading id for the section
   * @type {string}
   */
  const headingId = useId();

  /**
   * The data from the useDiscoverInfinite hook
   * @type {DiscoverSearchResponse<DiscoverResult>}
   */
  const {
    data,
    error,
    isPending,
    isPaused,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    isRefetchError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useDiscoverInfinite({
    query,
    category,
  });

// TEMPORARY DEBUGGING
// console.log("Discover pagination debug:", {
//   category,
//   query,
//   hasNextPage,
//   isPending,
//   isFetching,
//   pages: data?.pages,
//   pageParams: data?.pageParams,
//   lastPage: data?.pages.at(-1),
// });

  /**
   * The results from the data
   * @type {DiscoverResult[]}
   */
  // const result = data?.pages.flatMap((page) => page.results) ?? [];

  /**
   * The pages from the data
   * @type {readonly DiscoverSearchResponse<DiscoverResult>[]}
   */
  const pages = data?.pages;

  /**
   * The optimized unique results from the data, flattened from the pages
   * @type {DiscoverResult[]}
   */
  const result = useMemo(
    () => flattenDiscoverResults(pages ?? []), 
    [pages]
  );

  /**
   * The title for the category
   * @type {string}
   */
  const title = categoryTitles[category];

  /**
   * The icon for the category
   * @type {React.ElementType}
   */
  const Icon = categoryIcons[category];

  /**
   * Whether the initial loading state is pending and fetching
   * @type {boolean}
   */
  const isInitialLoading = isPending && isFetching;

  /**
   * Whether the refetching state is fetching and not pending and not fetching the next page
   * @type {boolean}
   */
  const isRefetching = isFetching && !isPending && !isFetchingNextPage;

  /**
   * Whether the initial error state is error and no data
   * @type {boolean}
   */
  const hasInitialError = isError && !data;

  /**
   * Whether the no results state is no data and not error and no results
   * @type {boolean}
   */
  const hasNoResults = !data && !isError && result.length === 0;

  return (
    <section 
      aria-labelledby={headingId} 
      className="space-y-4"
    >
      {/* Header for the category */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon
            aria-hidden="true"
            className="size-5"
          />

          <h2 
            id={headingId} 
            className="text-xl font-semibold"
          >
            {title}
          </h2>
        </div>

        {isRefetching && (
          <span
            role="status"
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-3 motion-safe:animate-spin"
            />

            Refetching...
          </span>
        )}
      </header>

      {/* initial loading state */}
      {isInitialLoading && (
        <>
          <p role="status" className="sr-only">
            Searching {title.toLowerCase()}...
          </p>

          <DiscoverResultsSkeleton
            category={category}
            count={4}
          />
        </>
      )}

      {/* Paused requests */}
      {isPaused && (
        <p
          role="status"
          className="text-sm text-muted-foreground"
        >
          Waiting for a network connection...
        </p>
      )}

      {/* Initial request failure */}
      {hasInitialError && (
        <DiscoverErrorState
          error={error}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      )}

      {/* Successful search with no results state */}
      {hasNoResults && (
        <DiscoverEmptyState
          variant="no-results"
          categoryLabel={title}
        />
      )}

      {/* Results state */}
      {data && result.length > 0 && (
        <>
          <p 
            role="status" 
            className="text-sm text-muted-foreground"
          >
            {result.length}{" "}
            {result.length === 1 
              ? "result" 
              : "results"}{" "}
              found
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            {result.map(
              (result) => (
                <DiscoverResultCard
                  key={`${result.type}-${result.id}`}
                  result={result}
                />
              )
            )}
          </div>
        </>
      )}

      {/* Background refetch failure */}
      {isRefetchError && (
        <DiscoverErrorState
          error={error}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
          context="refresh"
        />
      )}

      {/* Error loading next page */}
      {isFetchNextPageError && (
        <DiscoverErrorState
          error={error}
          context="pagination"
          onRetry={() => void fetchNextPage()}
          isRetrying={isFetching}
        />
      )}

      {/* Load more button */}
      {hasNextPage && !isFetchNextPageError && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={isFetching}
            className="
              inline-flex 
              items-center 
              gap-2 
              rounded-lg 
              border 
              border-border 
              px-5 
              py-2 
              text-sm 
              font-medium 
              hover:bg-muted 
              focus-visible:ring-2
              focus-visible:ring-ring
              disabled:cursor-not-allowed 
              disabled:opacity-50
            "
            onClick={() => void fetchNextPage()}
          >
            {isFetchingNextPage && (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 motion-safe:animate-spin"
              />
            )}

            {isFetchingNextPage 
              ? "Loading More..."
              : `Load more ${title.toLowerCase()}`
            }
          </button>
        </div>
      )}
    </section>
  );
};

"use client";

import { 
  useId, 
} from "react";

import { 
  useRouter, 
  usePathname,
  useSearchParams, 
} from "next/navigation";

import { 
  Newspaper, 
  GitCompareArrows,
  MapPin, 
  LoaderCircle, 
} from "lucide-react"

/**
 * Importing the DiscoverSourceCategory type for the category of the results
 */
import { 
  DiscoverSearchParams,
  DiscoverSourceCategory, 
} from "../types/discover";

/**
 * Importing the useDiscover hook for fetching the results
 */
import { 
  useDiscover, 
} from "../hooks/use-discover";

/**
 * Importing the DiscoverResultCard component for displaying the results
 */
import { 
  DiscoverResultCard, 
} from "./discover-result-card";

/**
 * Importing the DiscoverResultsSkeleton component for displaying the skeleton
 */
import { 
  DiscoverResultsSkeleton, 
} from "./discover-results-skeleton";

/**
 * Importing the DiscoverEmptyState component for displaying the empty state
 */
import { 
  DiscoverEmptyState, 
} from "./discover-empty-state";

/**
 * Importing the DiscoverErrorState component for displaying the error state
 */
import { 
  DiscoverErrorState, 
} from "./discover-error-state";

/**
 * Props for the DiscoverResultPage component
 * @interface DiscoverResultPageProps
 * @property {string} query - The query for the search
 * @property {DiscoverSourceCategory} category - The category for the search except all
 */
interface DiscoverResultPageProps {
  params: {
    query: string;
    category: DiscoverSourceCategory;
  };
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
 * The DiscoverResultPage component for displaying the results of a search
 * @param {DiscoverResultPageProps} params - The parameters for the search
 * @returns {JSX.Element} - The DiscoverResultPage component
 */
export function DiscoverResultPage({
  params,
}: DiscoverResultPageProps) {
  /**
   * The router for navigating the user to the next or previous page
   */
  const router = useRouter();

  /**
   * The pathname for the current page
   */
  const pathname = usePathname();

  /**
   * The search parameters for the current page
   */
  const searchParams = useSearchParams();

  /**
   * The raw page number from the search parameters
   */
  const rawPage = Number(searchParams.get("page"));
  /**
   * Whether the page number is valid
   */
  const isValidPage = Number.isSafeInteger(rawPage) && rawPage > 0;
  /**
   * The normalized page number for the current page
   */
  const normalizedPage = isValidPage ? rawPage : 1;
  /**
   * The page number for the current page
   */
  const page = params.category === "locations"
                 ? 1
                 : params.category === "developers"
                    ? Math.min(normalizedPage, 100)
                    : normalizedPage;

  /**
   * The data for the current page
   */
  const {
    data,
    isLoading,
    isFetching,
    isPaused,
    isError,
    isRefetching,
    isRefetchError,
    error,
    refetch,
  } = useDiscover({
    ...params, 
    page,
  });

  /**
   * The heading id for the current page
   */
  const headingId = useId();

  /**
   * The title for the current page
   */
  const title = categoryTitles[params.category];

  /**
   * The icon for the current page
   */
  const Icon = categoryIcons[params.category];

  /**
   * The query for the current page
   */
  const query = params.query.trim();

  /**
   * The results for the current page
   */
  const results = data?.results ?? [];

  /**
   * Whether the initial data has an error
   */
  const hasInitialError = !data && isError;

  /**
   * Whether the data has no results
   */
  const hasNoResults = !!data && !isError && results.length === 0;

  /**
   * Whether the current category supports pagination
   */
  const supportsPagination = params.category !== "locations";

  // // Diagnois results for debugging purposes
  // console.log("data:", data);
  // console.log("results:", results);
  // console.log("isLoading:", isLoading);
  // console.log("isError:", isError);
  // console.log("isFetching:", isFetching);
  // console.log("isPaused:", isPaused);
  // console.log("hasNoResults:", hasNoResults);
  // console.log("hasInitialError:", hasInitialError);
  // console.log("isRefetching:", isRefetching);
  // console.log("isRefetchError:", isRefetchError);
  // console.log("error:", error);

  /**
   * If the query is empty, display a message to the user
   */
  if (!query) {
    return (
      <DiscoverEmptyState
        variant="idle"
        categoryLabel={params.category}
      />
    );
  }

  /**
   * The function to update the page number
   * @param {number} page - The page number to update
   * @param {string} direction - The direction to update the page number
   */
  function updatePage(
    page: number,
    direction: "prev" | "next",
  ) {
    /**
     * If the page number is not provided, return
     */
    if (!page) return;

    /**
     * If the category is locations, do not update the page number
     */
    if (params.category === "locations") {
      return;
    }

    /**
     * The new page number
     */
    const newPage = direction === "prev" 
                     ? page - 1 
                     : page + 1;

    /**
     * If the page number is not a safe integer or is less than 0, do not update the page number;
     * Also referred to as defensive programming
     */
    if (!Number.isSafeInteger(newPage) || (newPage < 1)) {
      return;
    }

    /**
     * If the category is developers and the new page number is greater than 100, do not update the page number
     */
    if ((params.category === "developers") && (newPage > 100)) {
      return;
    }

    /**
     * The new search parameters
     */
    const newParams = new URLSearchParams(searchParams);

    /**
     * Set the new page number in the search parameters
     */
    newParams.set("page", newPage.toString());

    /**
     * Push the new page to the URL
     */
    router.push(
      `${pathname}?${newParams.toString()}`, 
      { scroll: false }
    );
  };

  /**
   * The DiscoverResultPage component
   * @returns {JSX.Element} - The DiscoverResultPage component
   */
  return (
    <section 
      aria-labelledby={headingId} 
      className="space-y-8"
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* The icon for the current page */}
          <Icon
            aria-hidden="true"
            className="size-5"
          />

          {/* The heading for the search results */}
          <h2 
            id={headingId} 
            className="text-lg font-semibold"
          >
            {title}
          </h2>
        </div>

        {isRefetching && (
          <span
            role="status"
            className="text-xs text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-3 motion-safe:animate-spin"
            />

            Refetching...
          </span>
        )}
      </header>

      {/* If the data is loading, display the skeleton */}
      {isLoading && (
        <>
          <p
            role="status"
            className="sr-only"
          >
            {`Searching for ${params.category.toLowerCase()} content...`}
          </p>

          <DiscoverResultsSkeleton
            category={params.category}
            count={4}
          />
        </>
      )}

      {/* If the data is paused, display a message to the user */}
      {isPaused && (
        <p
          role="status"
          className="text-sm text-muted-foreground"
        >
          Waiting for the connection to resume...
        </p>
      )}

      {/* If the data has an initial error, display the error state */}
      {hasInitialError && (
        <DiscoverErrorState
          error={error}
          onRetry={() => void refetch()}
          isRetrying={isFetching || isPaused}
        />
      )}

      {/* If the data has no results, display the empty state */}
      {hasNoResults && (
        <DiscoverEmptyState
          variant="no-results"
          categoryLabel={title}
        />
      )}

      <div className="flex flex-col gap-2">
        {/* The results for the search */}
        {results.length > 0 && (
          <>
            <p>
              {results.length}{" "}
              {results.length === 1 
                 ? "result" 
                 : "results"
              } on this page
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              {results.length > 0 && results.map(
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

        {/* Background refresh error */}
        {isRefetchError && (
          <DiscoverErrorState
            error={error}
            context="refresh"
            isRetrying={isFetching || isPaused}
            onRetry={() => void refetch()}
          />
        )}

        {/* The pagination for the search */}
        {supportsPagination && (
          <div className="flex justify-between items-center">
            {/* The previous page button */}
            <button
              type="button"
              className={`rounded-md border px-3 py-2 text-sm cursor-pointer disabled:opacity-50 ${page <= 1 ? "opacity-50 cursor-not-allowed" : ""}`}
              disabled={
                isFetching || 
                isPaused || 
                page <= 1
              }
              onClick={() => updatePage(page, "prev")}
            >
              Previous
            </button>

            {/* The next page button */}
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-sm cursor-pointer"
              disabled={
                isFetching || 
                isPaused || 
                page === Number.MAX_SAFE_INTEGER || 
                (
                  params.category === "developers" && 
                  page >= 100
                ) || 
                !data?.hasMore
              }
              onClick={() => updatePage(page, "next")}
            >
              {isFetching ? "Fetching Next Page..." : "Next"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
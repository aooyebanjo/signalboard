"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

/**
 * Discover API error class and getDiscoverResults function
 */
import { 
  // DiscoverApiError, 
  getDiscoverResults, 
} from "@/features/discover/api/discover";

/**
 * Discover retry utils, should retry discover function and get discover retry delay function
 * to determine if a request should be retried and to get the delay in milliseconds for a given attempt index
 */
import { 
  shouldRetryDiscover,
  getDiscoverRetryDelay,
} from "@/features/discover/utils/discover-retry";

/**
 * Discover infinite search params type
 */
import { 
  DiscoverInfiniteSearchParams, 
} from "@/features/discover/types/discover";

/**
 * Hook to get the discover results
 * @param params - The search params
 * @returns The discover results
 */
export function useDiscoverInfinite(
  params: DiscoverInfiniteSearchParams,
) {
  /**
   * Normalize the query by trimming whitespace
   */
  const normalizedQuery: string = params.query.trim();

  /**
   * Use the useInfiniteQuery hook to get the discover results,
   * the query will only be executed if the normalized query is not empty
   */
  return useInfiniteQuery({
    queryKey: [
      "discover",
      "inifintie",
      params.category,
      normalizedQuery,
    ],

    /**
     * The initial page param is 1
     */
    initialPageParam: 1,

    /**
     * The query function to get the discover results,
     * it calls the getDiscoverResults function with the normalized query and the category, and the abort signal
     */
    queryFn: ({ pageParam, signal }) => getDiscoverResults(
      {
        query: normalizedQuery,
        category: params.category,
        page: pageParam,
      },
      signal,
    ),

    /**
     * The function to get the next page param,
     * it returns the next page if the last page has more results and the next cursor is not null
     */
    getNextPageParam: (lastPage, allPages, lastPageParam) => {
      /**
       * If the last page has no more results or the next cursor is null,
       * return undefined to stop the infinite query
       */
      if (
        !lastPage.hasMore || 
        lastPage.nextCursor === null
      ) {
        return undefined;
      }

      /**
       * The next page is the next page number from the last page
       */
      const nextPage = Number(lastPage.nextCursor);

      /**
       * The next page is a safe integer and is greater than the last page param
       */
      const isValidPage = Number.isSafeInteger(nextPage) && nextPage > lastPageParam;

      /**
       * The next page is the next page number from the last page if the last page has more results and the next cursor is not null
       */
      // const nextPage =
      //   lastPage.hasMore && lastPage.nextCursor !== null
      //     ? Number(lastPage.nextCursor)
      //     : undefined;

      // console.log("Pagination validation DEBUG:", {
      //   category: params.category,
      //   hasMore: lastPage.hasMore,
      //   nextPage,
      //   isSafeInteger: Number.isSafeInteger(nextPage),
      //   isValidPage,
      // });
    
      /**
       * Return the next page
       */
      return isValidPage ? nextPage : undefined;
    },

    /**
     * The query will only be executed if the normalized query is not empty
     */
    enabled: normalizedQuery.length > 0,

    /**
     * The stale time is 1 minute
     */
    staleTime: 60 * 1000,

    /**
     * The gc time is 5 minutes
     */
    gcTime: 5 * 60 * 1000,

    /**
     * The retry function for the discover results,
     * it will retry the query up to 2 times if the error is a DiscoverApiError and the status is 400, 404, or 429
     */
    retry: shouldRetryDiscover,
    // retry: (failureCount, error) => {
    //   if (
    //     error instanceof DiscoverApiError && 
    //     [400, 404, 429].includes(error.status)
    //   ) {
    //     return false;
    //   }
    //   return failureCount < 2;
    // },

    /**
     * The retry delay function for the discover results,
     * it will delay the retry by 2 seconds for the first attempt, 4 seconds for the second attempt, and 8 seconds for the third attempt
     */
    retryDelay: getDiscoverRetryDelay,
  });
};

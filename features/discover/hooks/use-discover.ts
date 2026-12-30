"use client";

import { useQuery } from "@tanstack/react-query";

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
 * Discover search params type
 */
import { 
  DiscoverSearchParams, 
} from "@/features/discover/types/discover";

/**
 * Hook to get the discover results
 * @param params - The search params
 * @returns The discover results
 */
export function useDiscover(
  params: DiscoverSearchParams,
) {
  /**
   * Normalize the query by trimming whitespace
   */
  const normalizedQuery: string = params.query.trim();

  /**
   * The page, which is the page from the search params or 1 if the page is not set
   */
  const page = params.page ?? 1;

  /**
   * Use the useQuery hook to get the discover results,
   * the query will only be executed if the normalized query is not empty
   */
  return useQuery({
    /**
     * The query key for the discover results,
     * it includes the category, the normalized query, and the query key
     */
    queryKey: [
      "discover",
      params.category,
      normalizedQuery,
      page,
    ],

    /**
     * The query function to get the discover results,
     * it calls the getDiscoverResults function with the normalized query and the category, and the abort signal
     */
    queryFn: ({signal}) => getDiscoverResults(
      {
        query: normalizedQuery, 
        category: params.category,
        page,
      }, 
      signal,
    ),

    /**
     * Whether the query is enabled,
     * it will only be executed if the normalized query is not empty
     */
    enabled: normalizedQuery.length > 0,

    /**
     * The stale time for the discover results,
     * it will be considered stale after 1 minute
     */
    staleTime: 60 * 1000,

    /**
     * The garbage collection time for the discover results,
     * it will be garbage collected after 5 minutes
     */
    gcTime: 5 * 60 * 1000,

    /**
     * The retry function for the discover results,
     * it will retry the query up to 2 times if the error is a DiscoverApiError and the status is 400, 404, or 429
     */
    // retry: (failureCount, error) => {
    //   /**
    //    * If the error is a DiscoverApiError and the status is 400, 404, or 429, return false
    //    */
    //   if (
    //     error instanceof DiscoverApiError && 
    //     [400, 404, 429].includes(error.status)
    //   ) {
    //     return false;
    //   }

    //   /**
    //    * If the failure count is less than 2 and the error is not a DiscoverApiError and the status is not 400, 404, or 429, return true
    //    */
    //   return failureCount < 2;
    // }
    retry: shouldRetryDiscover,

    /**
     * The retry delay function for the discover results,
     * it will delay the retry by 2 seconds for the first attempt, 4 seconds for the second attempt, and 8 seconds for the third attempt
     */
    retryDelay: getDiscoverRetryDelay,
  });
};



















import { NextRequest } from "next/server";

/**
 * API for Search technology
 */
import {
  searchTechnology,
} from "@/features/discover/api/search-technology";

/**
 * API for Search developers
 */
import {
  searchDevelopers,
} from "@/features/discover/api/search-developers";

/**
 * API for Search locations
 */
import {
  searchLocations,
} from "@/features/discover/api/search-locations";

/**
 * Disovery query schema
 */
import {
  discoverQuerySchema,
} from "@/features/discover/schemas/discover-query.schema";

/**
 * Discovery response schema
 */
import {
  discoverResponseSchema,
} from "@/features/discover/schemas/discover-response.schema";

/**
 * Types for Discover
 */
import {
  // DiscoverCategory,
  // DiscoverResult,
  DiscoverSearchResponse,
} from "@/features/discover/types/discover";

/**
 * Utility function for creating a Discover error response
 */
import { 
  createDiscoverErrorResponse, 
} from "@/features/discover/utils/create-discover-error-response"

/**
 * Set of categories for Discover
 */
// const categories = new Set<DiscoverCategory>([
//   "all",
//   "technology",
//   "developers",
//   "locations",
// ]);

/**
 * GET request handler for Discover search
 */
export async function GET(request: NextRequest) {
  /**
   * Get search parameters from request
   */
  const { searchParams } = request.nextUrl;

  /**
   * Get query from search parameters
   */
  // const query = searchParams.get("q") ?? "";

  /**
   * Get category from search parameters
   */
  // const categoryParam = searchParams.get("category") ?? "all";

  /**
   * Parse query parameters, q, category, and page
   */
  const parsedQuery = discoverQuerySchema.safeParse({
    q: searchParams.get("q"),
    category: searchParams.get("category") ?? undefined,
    page: searchParams.get("page") ?? undefined,
  })

  /**
   * Validate query
   */
  // if (!query) {
  //   return Response.json(
  //     { error: "Search query is required" },
  //     { status: 400 },
  //   );
  // }

  /**
   * Validate category
   */
  // if (query.length > 200 || !categories.has(categoryParam as DiscoverCategory)) {
  //   return Response.json(
  //     { error: "Invalid search parameters" },
  //     { status: 400 },
  //   )
  // }

  /**
   * Handle parsedQuery validation in the event that parsedQuery was not validated successfully
   */
  if (!parsedQuery.success) {
    return Response.json(
      {
        error: "Invalid search parameters",
        code: "INVALID_SEARCH_PARAMS",
        details: parsedQuery.error.flatten(),
      },
      { 
        status: 400 
      }
    );
  }

  /**
   * Get query, q, category, and page from the parsed query
   */
  const { 
    q, 
    category, 
    page, 
  } = parsedQuery.data;

  // Locations and All do not support subsequent
  // pages through the current endpoint contract.
  if (
    (category === "locations" || category === "all") &&
    page !== 1
  ) {
    return Response.json(
      {
        error:
          "Pagination is not supported for this category",
        code: "INVALID_PAGE",
      },
      { 
        status: 400 
      }
    );
  }

  // With 10 results per page, GitHub Search's
  // 1,000-result limit permits at most 100 pages.
  if (category === "developers" && page > 100) {
    return Response.json(
      { 
        error: "GitHub search page limit exceeded", 
        code: "INVALID_PAGE",
      },
      { 
        status: 400 
      }
    );
  }

  /**
   * Get the abort signal from the incoming request
   */
  const signal = request.signal;

  try {
    /**
     * Initialize results
     */
    let response: DiscoverSearchResponse;

    /**
     * Search based on category
     */
    switch (category) {
      case "technology":
        /**
         * Search technology API
         */
        response = await searchTechnology(q, page, signal);
        break;
      case "developers":
        /**
         * Search developers API
         */
        response = await searchDevelopers(q, page, signal);
        break;
      case "locations":
        /**
         * Search locations API
         */
        response = await searchLocations(q, signal);
        break;
      default:
        /**
         * Search all categories using the Promise.all method to search technology, developers, and locations concurrently
         */
        const [
          technogyResult, 
          developersResults, 
          locationResults,
        ] = await Promise.all([
          searchTechnology(q, 1, signal),
          searchDevelopers(q, 1, signal),
          searchLocations(q, signal),
        ]);

        /**
         * Combine responses
         */
        response = {
          // The results of the search
          results: [
            ...technogyResult.results,
            ...developersResults.results,
            ...locationResults.results,
          ],
          // Whether there are more results
          hasMore: false,
          // The next cursor is null because there are no more results
          nextCursor: null,
        };
    };

    /**
     * Validate response results
     */
    const validateResponse = discoverResponseSchema.parse(response);

    /**
     * Return results
     */
    return Response.json(validateResponse);
  }
  catch (error) {
    /**
     * Log error
     */
    // console.error("Discover search error", error);

    /**
     * Return error response
     */
    // return Response.json(
    //   { error: "Unable to complete search" },
    //   { status: 500 }
    // );

    /**
     * Return error response using the createDiscoverErrorResponse utility function
     */
    return createDiscoverErrorResponse(error);
  }
};

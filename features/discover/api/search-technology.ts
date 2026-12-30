import "server-only";

/**
 * The fetch-upstream utility function for primarily fetching data from the upstream source, and
 * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
 */
import { 
  fetchUpstream, 
} from "../utils/fetch-upstream"

/**
 * Types for the search technology API
 */
import type {
  DiscoverTechnologyResult,
  DiscoverSearchResponse,
} from "../types/discover";

/**
 * Algolia search items schema
 */
import {
  algoliaSearchItem,
} from "../schemas/algolia-search.schema";

/**
 * Interface for the Algolia story hit
 */
interface AlgoliaStoryHit {
  objectID: string;
  title: string | null;
  url: string | null;
  points: number | null;
  num_comments: number | null;
};

/**
 * Interface for the Algolia search response
 */
interface AlgoliaSearchResponse {
  hits: AlgoliaStoryHit[];
};

/**
 * Search for technology stories on Hacker News
 * @param query - The query to search for
 * @param page - The page to search for
 * @param signal - The optional signal to abort the request
 * @returns A promise that resolves to a DiscoverSearchResponse<DiscoverTechnologyResult>
 */
export async function searchTechnology(
  query: string,
  page: number = 1,
  signal?: AbortSignal,
): Promise<
  DiscoverSearchResponse<DiscoverTechnologyResult>
> {
  // Create the URL for the Algolia search
  const url = new URL(
    "https://hn.algolia.com/api/v1/search"
  );

  /**
   * The number of hits per page
   */
  const limit: number = 10;

  // Set the query and tags parameters
  url.searchParams.set("query", query);
  url.searchParams.set("tags", "story");
  url.searchParams.set("hitsPerPage", String(limit));

  // Our application uses one-based pagination.
  // Algolia uses zero-based pagination.
  url.searchParams.set("page", String(page - 1));

/*
  // Fetch the data from the Algolia search
  const response = await fetch(url, {
    cache: "no-store",
  });

  // If the response is not ok, throw an error
  if (!response.ok) {
    throw new Error(
      `Hacker News search failed: ${response.status}`
    );
  }

  // Parse the response as JSON
  const data: unknown = await response.json();
*/

  /**
   * Fetch the data from the Algolia search, 
   * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
   * @returns The data from the Algolia search and the headers from the Algolia search.
   */
  const { 
    data, 
  } = await fetchUpstream(
    url,
    {
      source: "hacker-news",
      signal,
    }
  );

  // Parse the response as AlgolliaSearchResponse
  // const hitsResponse = data as AlgoliaSearchResponse;
  const hitsResponse = algoliaSearchItem.parse(data);

  // Map the hits to DiscoverTechnologyResult
  const results: DiscoverTechnologyResult[] = hitsResponse.hits.map(
    (hit) => ({
      type: "technology",
      id: hit.objectID,
      title: hit.title ?? "",
      url: hit.url ?? null,
      score: hit.points ?? 0,
      commentCount: hit.num_comments ?? 0,
    })
  );

  /**
   * Whether there are more pages of results
   */
  const hasMore = hitsResponse.page + 1 < hitsResponse.nbPages;

  // Return the results, whether there are more results, and the next cursor
  return {
    // The results of the search
    results,
    // Whether there are more pages of results
    hasMore,
    // The next cursor is the page number plus 2 because the current page is one-based and the next page is zero-based
    nextCursor: hasMore ? String(hitsResponse.page + 2) : null,
  };
};

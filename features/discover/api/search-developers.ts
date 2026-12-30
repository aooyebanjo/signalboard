import "server-only";

/**
 * The fetch-upstream utility function for primarily fetching data from the upstream source, and
 * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
 */
import { 
  fetchUpstream, 
} from "../utils/fetch-upstream";

/**
 * Types for the search developers API
 */
import type {
  DiscoverDeveloperResult,
  DiscoverSearchResponse,
} from "@/features/discover/types/discover";

/**
 * Github search items schema
 */
import {
  githubUserSearchSchema,
} from "../schemas/github-user-search.schema";

/**
 * Interface for the GitHub search user
 */
interface GitHubSearchUser {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
};

/**
 * Interface for the GitHub user search response
 */
interface GitHubUserSearchResponse {
  items: GitHubSearchUser[];
};

/**
 * Search for developers on GitHub
 * @param query - The query to search for
 * @param page - The page to search for
 * @param signal - The optional signal to abort the request
 * @returns A promise that resolves to a DiscoverSearchResponse<DiscoverDeveloperResult>
 */
export async function searchDevelopers(
  query: string,
  page: number = 1,
  signal?: AbortSignal,
): Promise<
  DiscoverSearchResponse<DiscoverDeveloperResult>
> {
  // Create the URL for the GitHub search
  const url = new URL(
    "https://api.github.com/search/users"
  );

  /**
   * The number of items per page
   */
  const limit: number = 10;

  // Set the query, per_page, and page parameters
  url.searchParams.set("q", query);
  url.searchParams.set("per_page", String(limit));
  url.searchParams.set("page", String(page));

  // Create the headers for the GitHub search
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json"
  };

  // If the GITHUB_TOKEN environment variable is set, add the Authorization header
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`
  }

/*
  // Fetch the data from the GitHub search
  const response = await fetch(url, {
    headers,
    cache: "no-store",
  });

  // If the response is not ok, throw an error
  if (!response.ok) {
    throw new Error(
      `GitHub search failed: ${response.status}`
    );
  }

  // Parse the response as JSON
  const data: unknown = await response.json();
*/

  /**
   * Fetch the data from the GitHub search, 
   * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
   * @returns The data from the GitHub search and the headers from the GitHub search.
   */
  const { 
    data, 
    headers: githubHeaders, 
  } = await fetchUpstream(
    url,
    {
      source: "github",
      signal,
      headers,
    }
  );

  // Parse the response as GitHubUserSearchResponse
  // const usersResponse = data as GitHubUserSearchResponse;
  const usersResponse = githubUserSearchSchema.parse(data);

  // Map the users to DiscoverDeveloperResult
  const results: DiscoverDeveloperResult[] = usersResponse.items.map(
    (user) => ({
      type: "developer",
      id: user.id.toString(),
      name: user.login,
      avatarUrl: user.avatar_url,
      profileUrl: user.html_url,
      username: user.login,
      bio: null,
    })
  );

  // GitHub indicates available pagination links
  // through its HTTP Link response header.
  const linkHeader = githubHeaders.get("link");

  /**
   * Whether there is a next link
   */
  const hasNextLink = linkHeader?.includes('rel="next"') ?? false;

  /**
   * Whether the search is within the search limit
   */
  const withinSearchLimit = page * limit < 1000;

  /**
   * Whether there are more results
   */
  const hasMore = hasNextLink && withinSearchLimit;

  // Return the results, whether there are more results, and the next cursor
  return {
    // The results of the search
    results,
    // Whether there are more results
    hasMore,
    // The next cursor is the page number plus 1 because the current page is one-based and the next page is zero-based
    nextCursor: hasMore ? String(page + 1) : null
  };
};

import "server-only";

/**
 * The fetch-upstream utility function for primarily fetching data from the upstream source, and
 * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
 */
import { 
  fetchUpstream, 
} from "../utils/fetch-upstream";

/**
 * Types for the search locations API
 */
import type {
  DiscoverLocationResult,
  DiscoverSearchResponse,
} from "@/features/discover/types/discover";

/**
 * Zod schema for the Geoapify search
 */
import {
  geoapifySearchSchema,
} from "../schemas/geoapify-search.schema";

/**
 * Interface for the Geoapify feature
 */
interface GeoapifyFeature {
  properties: {
    place_id: string;
    name?: string;
    formatted?: string;
    lat: number;
    lon: number;
  };
};

/**
 * Interface for the Geoapify search response
 */
interface GeoapifySearchResponse {
  features: GeoapifyFeature[];
};

/**
 * Search for locations using Geoapify
 * @param query - The query to search for
 * @param signal - The optional signal to abort the request
 * @returns A promise that resolves to a DiscoverSearchResponse<DiscoverLocationResult>
 */
export async function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<
  DiscoverSearchResponse<DiscoverLocationResult>
> {
  // Get the API key from the environment variables
  const apiKey = process.env.GEOAPIFY_API_KEY;

  // If the API key is not set, throw an error
  if (!apiKey) {
    throw new Error(
      "GEOAPIFY_API_KEY is missing or does not exist"
    );
  }

  // Create the URL for the Geoapify search
  const url = new URL(
    "https://api.geoapify.com/v1/geocode/search"
  );

  /**
   * The number of items per page
   */
  const limit: number = 10;

  // Set the API key and query parameters
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("text", query);
  url.searchParams.set("limit", String(limit));

/*
  // Fetch the data from the Geoapify search
  const response = await fetch(url, {
    cache: "no-store"
  });

  // If the response is not ok, throw an error
  if (!response.ok) {
    throw new Error(
      `Geoapify search failed: ${response.status}`
    );
  }

  // Parse the response as JSON
  const data: unknown = await response.json();
*/

  /**
   * Fetch the data from the Geoapify search, 
   * classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
   * @returns The data from the Geoapify search and the headers from the Geoapify search.
   */
  const { 
    data, 
  } = await fetchUpstream(
    url,
    {
      source: "geoapify",
      signal,
    }
  );

  // Parse the response as GeoapifySearchResponse
  // const searchResponse = data as GeoapifySearchResponse;
  const searchResponse = geoapifySearchSchema.parse(data);

  // Map the features to DiscoverLocationResult
  const results: DiscoverLocationResult[] = searchResponse.features.map(
    (feature, index) => ({
      type: "location",
      id: feature.properties.place_id ?? `${feature.properties.lat}_${feature.properties.lon}_${index}`,
      name: feature.properties.name ?? feature.properties.formatted ?? "Unknown Location",
      formattedAddress: feature.properties.formatted ?? "",
      latitude: feature.properties.lat,
      longitude: feature.properties.lon,
    })
  );

  // Return the results
  return {
    // The results of the search
    results,
    // Whether there are more results
    hasMore: false,
    // The next cursor is null because there are no more results
    nextCursor: null
  };
};
















/**
 *  Importing the DiscoverResult and DiscoverSearchResponse types
 *  for type safety and to avoid circular dependencies
 */
import { 
  DiscoverResult, 
  DiscoverSearchResponse, 
} from "../types/discover";

/**
 * Flattens an array of discover search responses into a single array of results
 * Type T refers to the DiscoverResult types: DiscoverDeveloperResult, DiscoverLocationResult, or DiscoverTechnologyResult.
 * This function is generic and can be used with any of the DiscoverResult types.
 * "readonly" is used on DiscoverSearchResponse to ensure that the pages are not modified by the function.
 * @template T - The type of DiscoverResult, which is a DiscoverDeveloperResult, DiscoverLocationResult, or DiscoverTechnologyResult
 * @param pages - The pages to flatten
 * @returns The flattened results, which is an array of T
 */
export function flattenDiscoverResults<
  T extends DiscoverResult
>(
  pages: readonly DiscoverSearchResponse<T>[]
): T[] {
  /**
   * A map to store the unique results
   * @type {Map<string, T>}
   */
  const uniqueResults = new Map<string, T>();

  /**
   * Iterates through the pages and results
   */
  for (const page of pages) {
    for (const result of page.results) {
      /**
       * Creates a unique key for the result
       * @type {string}
       */
      const key = `${result.type}-${result.id}`;

      /**
       * If the result is not already in the map, add it
       */
      if(!uniqueResults.has(key)) {
        uniqueResults.set(key, result);
      }
    }
  }

  /**
   * Returns the flattened results
   * @returns The flattened results
   */
  return Array.from(
    uniqueResults.values()
  );
};

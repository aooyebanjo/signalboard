import { z } from "zod";

/**
 * Schema for Algolia story hits schema
 */
export const algoliaStoryHitsSchema = z.object({
  objectID: z.string(),
  title: z.string().nullable(),
  url: z.string().nullable().optional(),
  points: z.number().nullable().optional(),
  num_comments: z.number().nullable().optional(),
});

/**
 * Schema Algolia search hits search items schema
 */
export const algoliaSearchItem = z.object({
  hits: z.array(algoliaStoryHitsSchema),

  /**
   * Metadata for page, number of pages, number of hits, and hits per page
   */
  page: z.number().int().nonnegative(),
  nbPages: z.number().int().nonnegative(),
  nbHits: z.number().int().nonnegative(),
  hitsPerPage: z.number().int().nonnegative(),
});

/**
 * Type for Algolia search story hit schema
 */
export type AlgoliaStoryHits = z.infer<
  typeof algoliaStoryHitsSchema
>;

/**
 * Type for Algolia search response
 */
export type AlgoliaSearchResponse = z.infer<
  typeof algoliaSearchItem
>;


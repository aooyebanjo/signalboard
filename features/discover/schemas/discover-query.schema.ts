import { z } from "zod";

/**
 * Discover category schema
 */
export const discoverCategorySchema = z.enum([
  "all",
  "technology",
  "developers",
  "locations",
]);

/**
 * Discover query schema
 */
export const discoverQuerySchema = z.object({
  /**
   * The query for the search
   */
  q: z.string().trim().min(1).max(200),

  /**
   * The category for the search
   */
  category: discoverCategorySchema.default("all"),

  /**
   * The page for the search
   */
  page: z.coerce.number().int().min(1).default(1),
});

/**
 * Discover query type
 */
export type DiscoveryQuery = z.infer<
  typeof discoverQuerySchema
>;

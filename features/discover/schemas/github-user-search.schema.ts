import { z } from "zod";

/**
 * Github search user schema
 */
export const githubSearchUserSchema = z.object({
  id: z.number().int(),
  login: z.string(),
  avatar_url: z.string(),
  html_url: z.string(),
});

/**
 * Github user search items schema
 */
export const githubUserSearchSchema = z.object({
  /**
   * The items in the search
   */ 
  items: z.array(githubSearchUserSchema),

  /**
   * The total number of items in the search
   */
  total_count: z.number().int().nonnegative(),

  /**
   * Whether the search is incomplete
   */
  incomplete_results: z.boolean(),
});

/**
 * Github search user type
 */
export type GitHubSearchUser = z.infer<
  typeof githubSearchUserSchema
>;

/**
 * Github user search response type
 */
export type GitHubUserSearchResponse = z.infer<
  typeof githubUserSearchSchema
>;

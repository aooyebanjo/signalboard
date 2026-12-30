
import { describe, expect, it } from "vitest";

/**
 * Imports the discoverQuerySchema
 */
import {
  discoverQuerySchema,
} from "./discover-query.schema";

/**
 * Tests the discoverQuerySchema
 */
describe("discoverQuerySchema", () => {
  /**
   * Tests that the schema accepts a valid search query
   */
  it("accepts a valid search query", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.safeParse({
      q: "react",
      category: "technology",
    });

    expect(result.success).toBe(true);
  });

  /**
   * Tests that the schema defaults the category to all
   */
  it("defaults the category to all", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.parse({
      q: "react",
    });

    expect(result.category).toBe("all");
  });

  /**
   * Tests that the schema rejects an empty query
   */
  it("rejects an empty query", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.safeParse({
      q: "   ",
      category: "all",
    });

    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema rejects unsupported categories
   */
  it("rejects unsupported categories", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.safeParse({
      q: "react",
      category: "finance",
    });

    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema rejects queries longer than 200 characters
   */
  it("rejects queries longer than 200 characters", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.safeParse({
      q: "a".repeat(201),
      category: "all",
    });

    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema defaults the page to 1
   */
  it("defaults the page to 1", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.parse({
      q: "react",
    });

    /**
     * Expects the page to be 1
     */
    expect(result.page).toBe(1);
  });

  /**
   * Tests that the schema coerces a page string to a number
   */
  it("coerces a page string to a number", () => {
    /**
     * Parses the query
     */
    const result = discoverQuerySchema.parse({
      q: "react",
      page: "2",
    });

    /**
     * Expects the page to be 2
     */
    expect(result.page).toBe(2);
  });

  /**
   * Tests that the schema rejects invalid page values
   */
  it.each([
    "0", 
    "-1", 
    "1.5", 
    "abc", 
    "",
  ])(
    "rejects invalid page value: %s",
    (page) => {
      /**
       * Parses the query with the invalid page value
       */
      const result = discoverQuerySchema.safeParse({
        q: "react",
        page,
      });

      /**
       * Expects the result to be false
       */
      expect(result.success).toBe(false);
    }
  );
});

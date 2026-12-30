
import { describe, expect, it } from "vitest";

/**
 * Imports the discoverResponseSchema
 */
import {
  discoverResponseSchema,
  discoverNextCursorSchema,
} from "./discover-response.schema";

/**
 * Tests the discoverResponseSchema
 */
describe("discoverResponseSchema", () => {
  /**
   * Tests that the schema accepts valid mixed results
   */
  it("accepts valid mixed results", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [
        {
          type: "technology",
          id: "123",
          title: "React",
          url: null,
          score: 100,
          commentCount: 20,
        },
        {
          type: "developer",
          id: "456",
          username: "octocat",
          avatarUrl: "https://example.com/avatar.png",
          profileUrl: "https://github.com/octocat",
          bio: null,
        },
        {
          type: "location",
          id: "789",
          name: "Washington",
          formattedAddress: "Washington, DC, USA",
          latitude: 38.9,
          longitude: -77.0,
        },
      ],
      hasMore: false,
      nextCursor: null,
    });

    expect(result.success).toBe(true);
  });

  /**
   * Tests that the schema rejects a developer without a username
   */
  it("rejects a developer without a username", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [
        {
          type: "developer",
          id: "456",
          avatarUrl: "https://example.com/avatar.png",
          profileUrl: "https://github.com/octocat",
          bio: null,
        },
      ],
      hasMore: false,
      nextCursor: null,
    });

    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema rejects an unsupported result type
   */
  it("rejects an unsupported result type", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [
        {
          type: "finance",
          id: "123",
        },
      ],
      hasMore: false,
      nextCursor: null,
    });

    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema accepts a valid continuation value
   */
  it("accepts a valid continuation value", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [],
      hasMore: true,
      nextCursor: "2",
    });

    /**
     * Expects the result to be true
     */
    expect(result.success).toBe(true);
  });

  /**
   * Tests that the schema rejects a missing continuation value
   */
  it("rejects a missing continuation value", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [],
      hasMore: true,
      nextCursor: null,
    });

    /**
     * Expects the result to be false
     */
    expect(result.success).toBe(false);
  });

  /**
   * Tests that the schema rejects a continuation value when no pages remain
   */
  it("rejects a continuation value when no pages remain", () => {
    /**
     * Parses the results
     */
    const result = discoverResponseSchema.safeParse({
      results: [],
      hasMore: false,
      nextCursor: "2",
    });

    /**
     * Expects the result to be false
     */
    expect(result.success).toBe(false);
  });
});

describe("discoverNextCursorSchema", () => {
  it.each([
    "1",
    "2",
    "10",
    "100",
    "9007199254740991",
  ])(
    "accepts valid cursor %s",
    (cursor) => {
      expect(
        discoverNextCursorSchema
          .safeParse(cursor)
          .success
      ).toBe(true);
    }
  );

  it.each([
    "",
    "0",
    "-1",
    "2.5",
    "abc",
    "02",
    " 2 ",
    "9007199254740992",
  ])(
    "rejects invalid cursor %s",
    (cursor) => {
      expect(
        discoverNextCursorSchema
          .safeParse(cursor)
          .success
      ).toBe(false);
    }
  );
});
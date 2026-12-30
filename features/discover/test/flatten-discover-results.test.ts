/**
 * Test suite for the flattenDiscoverResults function.
 */
import { 
  describe, 
  it, 
  expect, 
} from "vitest";

/**
 * Import the flattenDiscoverResults function.
 */
import { 
  flattenDiscoverResults, 
} from "../utils/flatten-discover-results";

/**
 * Import the DiscoverResult type.
 */
import { 
  DiscoverResult, 
  DiscoverTechnologyResult, 
  DiscoverSearchResponse, 
} from "../types/discover";

/**
 * Create a story result.
 */
function createStory(
  id: string,
  score: number = 10,
): DiscoverTechnologyResult {
  return {
    type: "technology",
    id,
    title: `Story: ${id}`,
    url: null,
    score,
    commentCount: 0,
  };
};

/**
 * Test suite for the flattenDiscoverResults function.
 */
describe("flattenDiscoverResults", () => {
  /**
   * Test that the function returns an empty array when no pages exist.
   */
  it("returns an empty array when no pages exist", () => {
    expect(
      flattenDiscoverResults([])
    ).toEqual([])
  });

  /**
   * Test that the function combines results from multiple pages.
   */
  it("combines results from multiple pages", () => {
    /**
     * Create some pages with results.
     */
    const pages: DiscoverSearchResponse[] = [
      {
        results: [
          createStory("1"),
          createStory("2"),
        ],
        hasMore: true,
        nextCursor: "2",
      },
      {
        results: [
          createStory("3"),
          createStory("4"),
        ],
        hasMore: false,
        nextCursor: null,
      },
    ];

    /**
     * Flatten the results.
     */
    const results = flattenDiscoverResults(pages);

    expect(
      results.map(result => result.id)
    ).toEqual(
      ["1", "2", "3", "4"]
    );
  });

  /**
   * Test that the function removes duplicate results across pages.
   */
  it("removes duplicate results across pages", () => {
    /**
     * Create some pages with results.
     */
    const pages: DiscoverSearchResponse[] = [
      {
        results: [
          createStory("1"),
          createStory("2"),
        ],
        hasMore: true,
        nextCursor: "2",
      },
      {
        results: [
          createStory("2"),
          createStory("3"),
        ],
        hasMore: false,
        nextCursor: null,
      },
    ];

    /**
     * Flatten the results.
     */
    const results = flattenDiscoverResults(pages);

    expect(
      results.map(result => result.id)
    ).toEqual(
      ["1", "2", "3"]
    );
  });

  /**
   * Test that the function preserves the first occurence of a duplicate.
   */
  it("preserves the first occurence of a duplicate", () => {
    /**
     * Create a first result.
     */
    const first = createStory("1", 100);

    /**
     * Create a duplicate result.
     */
    const duplicate = createStory("1", 200);

    /**
     * Create some pages with results.
     */
    const pages: DiscoverSearchResponse[] = [
      {
        results: [first],
        hasMore: true,
        nextCursor: "2",
      },
      {
        results: [duplicate],
        hasMore: false,
        nextCursor: null,
      },
    ];

    /**
     * Flatten the results.
     */
    const results = flattenDiscoverResults(pages);

    expect(
      results
    ).toEqual(
      [first]
    );
  });

  /**
   * Test that the function preserves results with matching IDs but different types.
   */
  it("preserves results with matching IDs but different types", () => {
    /**
     * Create a developer result.
     */
    const developer: DiscoverResult = {
      type: "developer",
      id: "1",
      username: "octocat",
      avatarUrl: "https://example.com/avatar.png",
      profileUrl: "https://github.com/octocat",
      bio: null,
    };

    /**
     * Create some pages with results.
     */
    const pages: DiscoverSearchResponse[] = [
      {
        results: [
          createStory("1"),
          developer,
        ],
        hasMore: false,
        nextCursor: null,
      },
    ];

    /**
     * Flatten the results.
     */
    const results = flattenDiscoverResults(pages);

    expect(results).toHaveLength(2);

    expect(
      results.map(result => result.type)
    ).toEqual(
      ["technology", "developer"]
    );
  });

  /**
   * Test that the function does not mutate the original page results.
   */
  it("does not mutate the original page results", () => {
    /**
     * Create a story result.
     */
    const story = createStory("1");

    /**
     * Create some pages with results.
     */
    const pages: DiscoverSearchResponse[] = [
      {
        results: [story, story],
        hasMore: false,
        nextCursor: null,
      },
    ];

    /**
     * Flatten the results.
     */
    const results = flattenDiscoverResults(pages);

    expect(
      results
    ).toHaveLength(1);

    expect(
      pages[0].results
    ).toHaveLength(2);
  });
});










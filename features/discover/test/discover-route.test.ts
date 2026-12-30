/**
 * Importing the necessary functions from vitest
 */
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

/**
 * Importing the NextRequest type from next/server
 */
import { 
  NextRequest, 
} from "next/server";

/**
 * Importing the GET function from the discover route
 */
import { 
  GET, 
} from "@/app/api/discover/route";

/**
 * Importing the searchTechnology function from the search-technology file
 */
import { 
  searchTechnology, 
} from "../api/search-technology";

/**
 * Importing the searchDevelopers function from the search-developers file
 */
import { 
  searchDevelopers, 
} from "../api/search-developers";

/**
 * Importing the searchLocations function from the search-locations file
 */
import { 
  searchLocations, 
} from "../api/search-locations";

/**
 * Importing the DiscoverSearchResponse type from the discover-search-response file
 */
import { 
  DiscoverSearchResponse, 
  DiscoverTechnologyResult,
  DiscoverDeveloperResult,
  DiscoverLocationResult,
} from "../types/discover";

/**
 * Importing the DiscoverUpstreamError class from the discover-upstream-error file
 */
import { 
  DiscoverUpstreamError, 
} from "../errors/discover-upstream-error";

/**
 * Mocking the searchTechnology function
 */
vi.mock(
  "../api/search-technology", 
  () => ({
   searchTechnology: vi.fn(),
  })
);

/**
 * Mocking the searchDevelopers function
 */
vi.mock(
  "../api/search-developers", 
  () => ({
    searchDevelopers: vi.fn(),
  })
);

/**
 * Mocking the searchLocations function
 */
vi.mock(
  "../api/search-locations", 
  () => ({
    searchLocations: vi.fn(),
  })
);

/**
 * Mocking the searchTechnology function reference
 */
const mockedSearchTechnology = vi.mocked(searchTechnology);
/**
 * Mocking the searchDevelopers function reference
 */
const mockedSearchDevelopers = vi.mocked(searchDevelopers);
/**
 * Mocking the searchLocations function reference
 */
const mockedSearchLocations = vi.mocked(searchLocations);

/**
 * Resetting all mocks before each test
 */
beforeEach(() => {
  vi.resetAllMocks()
});

/**
 * Describing the GET /api/discover route
 */
describe("GET /api/discover", () => {
  /**
   * Describing the test case for when the search query is missing
   */
  it("returns 400 when the search query is missing", async () => {
    /**
     * Creating a new NextRequest object with the search query missing
     */
    const request = new NextRequest(
      "http://localhpst:3000/api/discover?category=technology"
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Describing the test case for when the search query contains only whitespace
   */
  it("returns 400 when the search query contains only whitespace", async () => {
    /**
     * Creating a new URLSearchParams object with the search query containing only whitespace
     */
    const searchParams = new URLSearchParams({
      q: "   ",
      category: "technology",
    });

    /**
     * Creating a new NextRequest object with the search query containing only whitespace
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Describing the test case for when the search category is invalid
   */
  it("returns 400 when the search category is invalid", async () => {
    /**
     * Creating a new URLSearchParams object with the search category invalid
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "sports",
    });
  
    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Describing the test case for when the page number is less than 1
   */
  it("returns 400 when the page number is less than 1", async () => {
    /**
     * Creating a new URLSearchParams object with the page number less than 1
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "0",
    });
  
    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Describing the test case for when the page number is not an integer
   */
  it("returns 400 when the page number is not an integer", async() => {
    /**
     * Creating a new URLSearchParams object with the page number not an integer
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "1.5",
    });
  
    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Describing the test case for when the page number is not numeric
   */
  it("returns 400 when the page number is not numeric", async () => {
    /**
     * Creating a new URLSearchParams object with the page number not numeric
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "abc",
    });
  
    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Rejects invalid pagination parameters.
   */
  it.each([
    {
      page: "0",
      reason: "less than 1",
    },
    {
      page: "1.5",
      reason: "not an integer",
    },
    {
      page: "abc",
      reason: "not numeric",
    },
  ])(
    "returns 400 because page number $page is $reason",
    async ({ page }) => {
    /**
     * Creating a new URLSearchParams object with the page number not a valid number
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "technology",
      page,
    });
  
    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status and body
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Invalid search parameters",
      code: "INVALID_SEARCH_PARAMS",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
    }
  );

  /**
   * Defaults to page 1 when the page parameter is omitted.
   */
  it("defaults to page 1 when the page parameter is omitted", async () => {
    /**
     * Creating a mock response for the searchTechnology function
     */
    const searchTechnologyResponse = {
      results: [],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Mocking the searchTechnology function to return the mock response, searchTechnologyResponse
     */
    mockedSearchTechnology.mockResolvedValue(
      searchTechnologyResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "technology",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(
      searchTechnologyResponse
    );
  
    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal
    );

    /**
     * Asserting that the searchDevelopers and searchLocations functions were not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Defaults to all categories when the category is omitted.
   */
  it("defaults to all categories when the category is omitted", async() => {
    /**
     * Creating a mock response for the searchTechnology function
     */
    const searchTechnologyResponse = {
      results: [],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Creating a mock response for the searchDevelopers function
     */
    const searchDevelopersResponse = {
      results: [],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Creating a mock response for the searchLocations function
     */
    const searchLocationsResponse = {
      results: [],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Mocking the searchTechnology function to return the mock response, searchTechnologyResponse
     */
    mockedSearchTechnology.mockResolvedValue(
      searchTechnologyResponse
    );

    /**
     * Mocking the searchDevelopers function to return the mock response, searchDevelopersResponse
     */
    mockedSearchDevelopers.mockResolvedValue(
      searchDevelopersResponse
    );

    /**
     * Mocking the searchLocations function to return the mock response, searchLocationsResponse
     */
    mockedSearchLocations.mockResolvedValue(
      searchLocationsResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, where category is "all" by default
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      results: [
        ...searchTechnologyResponse.results,
        ...searchDevelopersResponse.results,
        ...searchLocationsResponse.results,
      ],
      hasMore: false,
      nextCursor: null,
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith("react", 1, request.signal);
    expect(mockedSearchDevelopers).toHaveBeenCalledWith("react", 1, request.signal);
    expect(mockedSearchLocations).toHaveBeenCalledWith("react", request.signal);
  });

  /**
   * Returns 400 when the locations category requests a page greater than 1
   */
  it("returns 400 when the locations category requests a page greater than 1", async () => {
    /**
     * Creating a new URLSearchParams object with the search parameters: 
     * query: "Washington",
     * page: "2",
     * category: "locations"
     */
    const searchParams = new URLSearchParams({
      q: "Washington",
      page: "2",
      category: "locations",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 400
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Pagination is not supported for this category",
      code: "INVALID_PAGE",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 400 when the all category requests a page greater than 1
   */
  it("returns 400 when the all category requests a page greater than 1", async () => {
    /**
     * Creating a new URLSearchParams object with the search parameters: 
     * query: "react",
     * page: "2",
     * category: "all"
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "2",
      category: "all",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 400
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "Pagination is not supported for this category",
      code: "INVALID_PAGE",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 400 when the developers category requests a page greater than 100
   */
  it("returns 400 when the developers category requests a page greater than 100", async () => {
    /**
     * Creating a new URLSearchParams object with the search parameters: 
     * query: "react",
     * page: "101",
     * category: "developers"
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "101",
      category: "developers",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 400
     */
    expect(response.status).toBe(400);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toMatchObject({
      error: "GitHub search page limit exceeded",
      code: "INVALID_PAGE",
    });

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();  
  });

  /**
   * Rejects requests that violate category-specific
   * pagination restrictions, for categories: "all", "developers", and "locations"
   */
  it.each([
    {
      q: "Washington",
      page: "2",
      category: "locations",
      error: "Pagination is not supported for this category",
    },
    {
      q: "react",
      page: "2",
      category: "all",
      error: "Pagination is not supported for this category",
    },
    {
      q: "react",
      page: "101",
      category: "developers",
      error: "GitHub search page limit exceeded",
    },
  ])(
    "returns 400 for the $category category when page is $page",
    async ({ q, page, category, error }) => {
      /**
       * Creating a new URLSearchParams object with the search parameters
       */
      const searchParams = new URLSearchParams({
        q,
        page,
        category,
      });

      /**
       * Creating a new NextRequest object with the search parameters
       */
      const request = new NextRequest(
        `http://localhost:3000/api/discover?${searchParams.toString()}`
      );

      /**
       * Calling the GET function with the request and getting the response and body
       */
      const response = await GET(request);
      const body = await response.json();

      /**
       * Asserting the response status returned is 400
       */
      expect(response.status).toBe(400);

      /**
       * Asserting the body matches the expected object
       */
      expect(body).toMatchObject({
        error,
        code: "INVALID_PAGE",
      });

      /**
       * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were not called
       */
      expect(mockedSearchTechnology).not.toHaveBeenCalled();
      expect(mockedSearchDevelopers).not.toHaveBeenCalled();
      expect(mockedSearchLocations).not.toHaveBeenCalled();  
    }
  );

  /**
   * Accepts page 100 for the developers category, and returns HTTP Status Code 200 with the correct response
   */
  it("accepts page 100 for the developers category", async() => {
    /**
     * Creating a mock response for the searchDevelopers function
     */
    const searchDevelopersResponse = {
      results: [],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Mocking the searchDevelopers function to return the mock response, searchDevelopersResponse
     */
    mockedSearchDevelopers.mockResolvedValue(
      searchDevelopersResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "100",
      category: "developers",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(
      searchDevelopersResponse
    );

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 100,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      100, 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns technology results for a valid technology search request
   */
  it("returns technology results for a valid technology search request", async () => {
    /**
     * Creating a mock response for the searchTechnology function
     */
    const searchTechnologyResponse: DiscoverSearchResponse<DiscoverTechnologyResult> = {
      results: [
        {
          type: "technology",
          id: "story-1",
          title: "Understanding React Hooks",
          url: "https://example.com/react-hooks",
          score: 120,
          commentCount: 25,
        },
        {
          type: "technology",
          id: "story-2",
          title: "React Performance Patterns",
          url: "https://example.com/react-performance",
          score: 85,
          commentCount: 12,
        },
      ],
      hasMore: true,
      nextCursor: "3",
    };

    /**
     * Mocking the searchTechnology function to return the mock response, searchTechnologyResponse
     */
    mockedSearchTechnology.mockResolvedValue(
      searchTechnologyResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "2",
      category: "technology",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(searchTechnologyResponse);

    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 2,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      2, 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers and searchLocations functions were not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns developer results for a valid developer search request
   */
  it("returns developer results for a valid developer search request", async () => {
    /**
     * Creating a mock response for the searchDevelopers function
     */
    const searchDevelopersResponse: Awaited<ReturnType<typeof searchDevelopers>> = {
      results: [
        {
          type: "developer",
          id: "developer-1",
          username: "react-developer",
          avatarUrl: "https://example.com/avatars/developer-1.png",
          profileUrl: "https://github.com/react-developer",
          bio: null,
        },
        {
          type: "developer",
          id: "developer-2",
          username: "frontend-engineer",
          avatarUrl: "https://example.com/avatars/developer-2.png",
          profileUrl: "https://github.com/frontend-engineer",
          bio: null,
        },
      ],
      hasMore: true,
      nextCursor: "4",
    };

    /**
     * Mocking the searchDevelopers function to return the mock response, searchDevelopersResponse
     */
    mockedSearchDevelopers.mockResolvedValue(
      searchDevelopersResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      page: "3",
      category: "developers",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(
      searchDevelopersResponse
    );

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 3,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      3, 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns location results for a valid location search request
   */
  it("returns location results for a valid location search request", async () => {
    /**
     * Creating a mock response for the searchLocations function
     */
    const searchLocationsResponse = {
      results: [
        {
          type: "location",
          id: "location-1",
          name: "Washington",
          formattedAddress: "Washington, DC, United States",
          latitude: 38.8951,
          longitude: -77.0364,
        },
        {
          type: "location",
          id: "location-2",
          name: "Washington",
          formattedAddress: "Washington, Pennsylvania, United States",
          latitude: 40.1739,
          longitude: -80.2462,
        },
      ],
      hasMore: false,
      nextCursor: null,
    } satisfies Awaited<ReturnType<typeof searchLocations>>;

    /**
     * Mocking the searchLocations function to return the mock response, searchLocationsResponse
     */
    mockedSearchLocations.mockResolvedValue(
      searchLocationsResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "Washington",
      category: "locations",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(
      searchLocationsResponse
    );

    /**
     * Asserting that the searchLocations function was called once
     */
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchLocations function was called with the correct parameters: 
     * query: "Washington",
     * signal: request.signal
     */
    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "Washington", 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology function was not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();

    /**
     * Asserting that the searchDevelopers function was not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
  });

  /**
   * Returns aggregated results for a valid all category search request
   */
  it("returns aggregated results for a valid all category search request", async () => {
    /**
     * Creating a mock response for the searchTechnology function
     */
    const searchTechnologyResponse: Awaited<ReturnType<typeof searchTechnology>> = {
      results: [
        {
          type: "technology",
          id: "story-1",
          title: "Understanding React Hooks",
          url: "https://example.com/react-hooks",
          score: 120,
          commentCount: 25,
        },
        {
          type: "technology",
          id: "story-2",
          title: "React Performance Patterns",
          url: "https://example.com/react-performance",
          score: 85,
          commentCount: 12,
        },
      ],
      hasMore: true,
      nextCursor: "2",
    };
  
    /**
     * Creating a mock response for the searchDevelopers function
     */
    const searchDevelopersResponse: Awaited<ReturnType<typeof searchDevelopers>> = {
      results: [
        {
          type: "developer",
          id: "developer-1",
          username: "react-developer",
          avatarUrl: "https://example.com/avatars/developer-1.png",
          profileUrl: "https://github.com/react-developer",
          bio: null,
        },
        {
          type: "developer",
          id: "developer-2",
          username: "frontend-engineer",
          avatarUrl: "https://example.com/avatars/developer-2.png",
          profileUrl: "https://github.com/frontend-engineer",
          bio: null,
        },
      ],
      hasMore: true,
      nextCursor: "2",
    };
  
    /**
     * Creating a mock response for the searchLocations function
     */
    const searchLocationsResponse: Awaited<ReturnType<typeof searchLocations>> = {
      results: [
        {
          type: "location",
          id: "location-1",
          name: "React",
          formattedAddress: "Washington, DC, United States",
          latitude: 38.8951,
          longitude: -77.0364,
        },
        {
          type: "location",
          id: "location-2",
          name: "React",
          formattedAddress: "Washington, Pennsylvania, United States",
          latitude: 40.1739,
          longitude: -80.2462,
        },
      ],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Mocking the searchTechnology function to return the mock response, searchTechnologyResponse
     */
    mockedSearchTechnology.mockResolvedValue(
      searchTechnologyResponse
    );

    /**
     * Mocking the searchDevelopers function to return the mock response, searchDevelopersResponse
     */
    mockedSearchDevelopers.mockResolvedValue(
      searchDevelopersResponse
    );

    /**
     * Mocking the searchLocations function to return the mock response, searchLocationsResponse
     */
    mockedSearchLocations.mockResolvedValue(
      searchLocationsResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "all",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 200
     */
    expect(response.status).toBe(200);

    /**
     * Creating the expected response object
     */
    const expectedResponse = {
      results: [
        searchTechnologyResponse.results[0],
        searchTechnologyResponse.results[1],
        searchDevelopersResponse.results[0],
        searchDevelopersResponse.results[1],
        searchLocationsResponse.results[0],
        searchLocationsResponse.results[1],
      ],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual(expectedResponse);

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology, searchDevelopers, and searchLocations functions were called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal,
    );

    /**
     * Asserting that the searchLocations function was called with the correct parameters: 
     * query: "react",
     * signal: request.signal
     */
    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "react", 
      request.signal,
    );
  });

  /**
   * Returns 429 when the developers search exceeds the upstream rate limit
   */
  it("returns 429 when the developers search exceeds the upstream rate limit", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error rate limit exceeded, with the following properties:
     * source: "github",
     * code: "UPSTREAM_RATE_LIMITED",
     * message: "Github search rate limit exceeded",
     * status: 429,
     * upstreamStatus: 429,
     * retryAfter: "60",
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "github",
      code: "UPSTREAM_RATE_LIMITED",
      message: "Github search rate limit exceeded",
      status: 429,
      upstreamStatus: 429,
      retryAfter: "60",
    });

    /**
     * Mocking the searchDevelopers function to return the upstream error, upstreamError
     */
    mockedSearchDevelopers.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 429
     */
    expect(response.status).toBe(429);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      "error": "Github search rate limit exceeded",
      "code": "UPSTREAM_RATE_LIMITED",
      "source": "github"
    });

    /**
     * Asserting that the Retry-After header is set to 60
     */
    expect(response.headers.get("retry-after")).toBe("60");

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology function was not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 503 when the technology upstream service is unavailable
   */
  it("returns 503 when the technology upstream service is unavailable", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error service unavailable, with the following properties:
     * source: "hacker-news",
     * code: "UPSTREAM_UNAVAILABLE",
     * message: "Hacker News service is temporarily unavailable",
     * status: 503,
     * upstreamStatus: 500,
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "hacker-news",
      code: "UPSTREAM_UNAVAILABLE",
      message: "Hacker News service is temporarily unavailable",
      status: 503,
      upstreamStatus: 500,
    });

    /**
     * Mocking the searchTechnology function to return the upstream error, upstreamError
     */
    mockedSearchTechnology.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "technology",
      page: "2",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 503
     */
    expect(response.status).toBe(503);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBe(false);

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      "error": "Hacker News service is temporarily unavailable",
      "code": "UPSTREAM_UNAVAILABLE",
      "source": "hacker-news"
    });

    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 2,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      2, 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers and searchLocations functions were not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 502 when the developers upstream request fails due to an authentication error
   */
  it("returns 502 when the developers upstream request fails due to an authentication error", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error request failed, with the following properties:
     * source: "github",
     * code: "UPSTREAM_REQUEST_FAILED",
     * message: "Github authentication error",
     * status: 502,
     * upstreamStatus: 401,
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "github",
      code: "UPSTREAM_REQUEST_FAILED",
      message: "Github request upstream failed",
      status: 502,
      upstreamStatus: 401,
    });

    /**
     * Mocking the searchDevelopers function to return the upstream error, upstreamError
     */
    mockedSearchDevelopers.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "3",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response  = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 502
     */
    expect(response.status).toBe(502);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      "error": "Github request upstream failed",
      "code": "UPSTREAM_REQUEST_FAILED",
      "source": "github"
    });

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 3,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      3, 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 504 when the locations upstream request times out
   */
  it("returns 504 when the locations upstream request times out", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error request timed out, with the following properties:
     * source: "geoapify",
     * code: "UPSTREAM_TIMEOUT",
     * message: "Geopify upstream request timeout",
     * status: 504,
     * cause: new Error("Request timed out"),
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "geoapify",
      code: "UPSTREAM_TIMEOUT",
      message: "Geoapify upstream request timeout",
      status: 504,
      cause: new TypeError("Fetch failed"),
    });

    /**
     * Mocking the searchLocations function to return the upstream error, upstreamError
     */
    mockedSearchLocations.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, for the locations category and query set to "Washington" and page set to 1
     */
    const searchParams = new URLSearchParams({
      q: "Washington",
      category: "locations",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 504
     */
    expect(response.status).toBe(504);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      error: "Geoapify upstream request timeout",
      code: "UPSTREAM_TIMEOUT",
      source: "geoapify",
    });

    /**
     * Asserting that the searchLocations function was called once
     */
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchLocations function was called with the correct parameters: 
     * query: "Washington",
     * signal: request.signal
     */
    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "Washington", 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology and searchDevelopers functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
  });

  /**
   * Returns 502 when the technology upstream request fails due to an network error
   */
  it("returns 502 when the technology upstream request fails due to an network error", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error request failed, with the following properties:
     * source: "hacker-news",
     * code: "UPSTREAM_NETWORK_ERROR",
     * message: "Hacker news upstream network request failed",
     * status: 502,
     * cause: new TypeError("Fetch failed"),
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "hacker-news",
      code: "UPSTREAM_NETWORK_ERROR",
      message: "Hacker news upstream network request failed",
      status: 502,
      cause: new TypeError("Fetch failed"),
    });

    /**
     * Mocking the searchTechnology function to return the upstream error, upstreamError
     */
    mockedSearchTechnology.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, for the technology category and query set to "react" and page set to 4
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "technology",
      page: "4",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 502
     */
    expect(response.status).toBe(502);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body matches the expected object
     */
    expect(body).toEqual({
      error: "Hacker news upstream network request failed",
      code: "UPSTREAM_NETWORK_ERROR",
      source: "hacker-news",
    });

    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 4,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      4, 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers and searchLocations functions were not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 500 when the locations search encounters an unexpected application error
   */
  it("returns 500 when the locations search encounters an unexpected application error", async () => {
    /**
     * Creating a new Error object for unexpected application error, with the following message:
     * "GEOAPIFY_API_KEY is missing"
     */
    const unexpectedError = new Error(
      "GEOAPIFY_API_KEY is missing"
    );

    /**
     * Mocking the searchLocations function to return the unexpected error, unexpectedError
     */
    mockedSearchLocations.mockRejectedValue(
      unexpectedError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, for the locations category and query set to "Washington" and page set to 1
     */
    const searchParams = new URLSearchParams({
      q: "Washington",
      category: "locations",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */    
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 500
     */
    expect(response.status).toBe(500);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body returned is the expected object
     */
    expect(body).toEqual({
      error: "Unable to complete search",
      code: "INTERNAL_SERVER_ERROR",
    });

    /**
     * Asserting that the error message does not contain the string "GEOAPIFY_API_KEY is missing"
     */
    expect(body.error).not.toContain(unexpectedError.message);

    /**
     * Asserting that the searchLocations function was called once
     */
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchLocations function was called with the correct parameters: 
     * query: "Washington",
     * signal: request.signal
     */
    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "Washington", 
      request.signal,
    );

    /**
     * Asserting that the searchTechnology and searchDevelopers functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
  });

  /**
   * Returns 503 when one of the upstream requests fails during an aggregate search
   */
  it("returns 503 when one of the upstream requests fails during an aggregate search", async () => {
    /**
     * Creating a mock response for the searchTechnology function
     */
    const searchTechnologyResonse: Awaited<ReturnType<typeof searchTechnology>> = {
      results: [
        {
          type: "technology",
          id: "101",
          title: "Understaning React Hooks",
          url: "https://example.com/react-hooks",
          score: 120,
          commentCount: 30,
        },
        {
          type: "technology",
          id: "102",
          title: "React Performance Optimization",
          url: "https://example.com/react-performance",
          score: 85,
          commentCount: 15,
        },
      ],
      hasMore: true,
      nextCursor: "2",
    };

    /**
     * Creating a mock response for the searchLocations function
     */
    const searchLocationsResponse: Awaited<ReturnType<typeof searchLocations>> = {
      results: [
        {
          type: "location",
          id: "location-1",
          name: "React Test Location",
          formattedAddress: "Sample Address, United States",
          latitude: 38.8951,
          longitude: -77.0364,
        },
      ],
      hasMore: false,
      nextCursor: null,
    };

    /**
     * Creating a new DiscoverUpstreamError object for upstream error request failed, with the following properties:
     * source: "github",
     * code: "UPSTREAM_UNAVAILABLE",
     * message: "Github service is temporarily unavailable",
     * status: 503,
     * upstreamStatus: 503,
     * retryAfter: "30",
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "github",
      code: "UPSTREAM_UNAVAILABLE",
      message: "Github service is temporarily unavailable",
      status: 503,
      upstreamStatus: 503,
      retryAfter: "30",
    });

    /**
     * Mocking the searchTechnology function to return the mock response, searchTechnologyResonse
     */
    mockedSearchTechnology.mockResolvedValue(
      searchTechnologyResonse
    );

    /**
     * Mocking the searchLocations function to return the mock response, searchLocationsResponse
     */
    mockedSearchLocations.mockResolvedValue(
      searchLocationsResponse
    );

    /**
     * Mocking the searchDevelopers function to return the upstream error, upstreamError
     */
    mockedSearchDevelopers.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, for the all category and query set to "react" and page set to 1
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "all",
      page: "1",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 503
     */
    expect(response.status).toBe(503);

    /**
     * Asserting that the Retry-After header is set to "30"
     */
    expect(response.headers.get("retry-after")).toBe("30");

    /**
     * Asserting the body returned is the expected object
     */
    expect(body).toEqual({
      error: "Github service is temporarily unavailable",
      code: "UPSTREAM_UNAVAILABLE",
      source: "github",
    });

    /**
     * Asserting that the body does not have the "results" property
     */
    expect(body).not.toHaveProperty("results");

    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal,
    );

    /**
     * Asserting that the searchLocations function was called once
     */
    expect(mockedSearchLocations).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchLocations function was called with the correct parameters: 
     * query: "react",
     * signal: request.signal
     */
    expect(mockedSearchLocations).toHaveBeenCalledWith(
      "react", 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 1,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      1, 
      request.signal,
    );
  });

  /**
   * Returns 500 when the technology adapter returns an invalid response
   */
  it("returns 500 when the technology adapter returns an invalid response", async () => {
    /**
     * Creating a mock response for the searchTechnology function, with an invalid score property
     */
    const invalidResponse: Awaited<ReturnType<typeof searchTechnology>> = {
      results: [
        {
          type: "technology",
          id: "101",
          title: "Understanding React Hooks",
          url: "https://example.com/react-hooks",
  
          // Intentionally bypass TypeScript's type checking
          // to test the route's runtime response validation
          score: "120" as unknown as number,
  
          commentCount: 30,
        }
      ],
      hasMore: true,
      nextCursor: "3",
    };

    /**
     * Asserting that the score property is a string
     */
    expect(typeof invalidResponse.results[0].score).toBe("string");

    /**
     * Mocking the searchTechnology function to return the invalid response, invalidResponse
     */
    mockedSearchTechnology.mockResolvedValue(
      invalidResponse
    );

    /**
     * Creating a new URLSearchParams object with the search parameters, for the technology category and query set to "react" and page set to 2
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "technology",
      page: "2",
    });

    /**
     * Creating a new NextRequest object with the search parameters
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 500
     */
    expect(response.status).toBe(500);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body returned is the expected object
     */
    expect(body).toEqual({
      error: "Unable to complete search",
      code: "INTERNAL_SERVER_ERROR",
    });

    /**
     * Asserting that the body does not have the "results" property
     */
    expect(body).not.toHaveProperty("results");

    /**
     * Asserting that the body does not have the "source" property
     */
    expect(body).not.toHaveProperty("source");

    /**
     * Asserting that the searchTechnology function was called once
     */
    expect(mockedSearchTechnology).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology function was called with the correct parameters: 
     * query: "react",
     * page: 2,
     * signal: request.signal
     */
    expect(mockedSearchTechnology).toHaveBeenCalledWith(
      "react", 
      2, 
      request.signal,
    );

    /**
     * Asserting that the searchDevelopers and searchLocations functions were not called
     */
    expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 499 when the developers upstream request is aborted
   */
  it("returns 499 when the developers upstream request is aborted", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error request aborted, with the following properties:
     * source: "github",
     * code: "REQUEST_ABORTED",
     * message: "Github upstream request was aborted",
     * status: 499,
     * cause: new DOMException("The operation was aborted", "AbortError"),
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "github",
      code: "REQUEST_ABORTED",
      message: "Github upstream request was aborted",
      status: 499,
      cause: new DOMException("The operation was aborted", "AbortError"),
    });

    /**
     * Mocking the searchDevelopers function to return the upstream error, upstreamError
     */
    mockedSearchDevelopers.mockRejectedValue(
      upstreamError
    );

    /**
     * Creating a new URLSearchParams object with the search parameters
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "3",
    });

    /**
     * Creating a new NextRequest object with the search parameters for the developers category and query set to "react" and page set to 3
     */
    const request = new NextRequest(
      `http://localhost:3000/api/discover?${searchParams.toString()}`
    );

    /**
     * Calling the GET function with the request and getting the response and body
     */
    const response = await GET(request);
    const body = await response.json();

    /**
     * Asserting the response status returned is 499
     */
    expect(response.status).toBe(499);

    /**
     * Asserting the body returned is the expected object
     */
    expect(body).toEqual({
      error: "Github upstream request was aborted",
      code: "REQUEST_ABORTED",
      source: "github",
    });
  
    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting that the body does not have the "results" property
     */
    expect(body).not.toHaveProperty("results");

    /**
     * Asserting that the body does not have the "cause" property
     */
    expect(body).not.toHaveProperty("cause");

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 3,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenLastCalledWith(
      "react", 
      3, 
      request.signal,
    );

    /**
     * Asserting that the signal is the same as the request signal
     */
    const receivedSignal = mockedSearchDevelopers.mock.calls[0][2];

    /**
     * Asserting that the signal is the same as the request signal
     */
    expect(receivedSignal).toBe(request.signal);

    /**
     * Asserting that the searchTechnology and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Propagates requests cancellation to the developers adapter and returns 499
   */
  it("propagates requests cancellation to the developers adapter and returns 499", async () => {
    /**
     * Creating a new DiscoverUpstreamError object for upstream error request aborted, with the following properties:
     * source: "github",
     * code: "REQUEST_ABORTED",
     * message: "Github upstream request was aborted",
     * status: 499,
     * cause: new DOMException("The operation was aborted", "AbortError"),
     */
    const upstreamError = new DiscoverUpstreamError({
      source: "github",
      code: "REQUEST_ABORTED",
      message: "Github upstream request was aborted",
      status: 499,
      cause: new DOMException("The operation was aborted", "AbortError"),
    });

    /**
     * Creating a new AbortController object
     */
    const controller = new AbortController();

    /**
     * Creating a new mocked function for the abort handler
     */
    const mockedAbortHandler = vi.fn();

    /**
     * Creating a new mocked function for the listener registered
     */
    const mockedListenerRegistered = vi.fn();

    /**
     * Mocking the searchDevelopers function to return a new Promise that rejects with the upstream error if the signal is aborted
     */
    mockedSearchDevelopers.mockImplementation(
      (_query, _page, signal) => {
        /**
         * Returning a new Promise that rejects with the upstream error if the signal is aborted
         */
        return new Promise<never>((_, reject) => {
          /**
           * If the signal is not present, reject with an error
           */
          if(!signal) {
            reject(new Error("Expected an AbortedSignal"));
            return;
          }

          /**
           * If the signal is aborted, reject with the upstream error
           */
          if(signal.aborted) {
            reject(upstreamError);
            return;
          }

          /**
           * Creating a new function to handle the abort event
           */
          function handleAbort() {
            mockedAbortHandler();
            reject(upstreamError);
          };

          /**
           * Adding a new listener to the signal to handle the abort event
           */
          signal.addEventListener(
            "abort", 
            handleAbort,
            { once: true},
          );

          /**
           * Mocking the listener registered
           */
          mockedListenerRegistered();
        });
      }
    );

    /**
     * Creating a new URLSearchParams object with the search parameters for the developers category and query set to "react" and page set to 3
     */
    const searchParams = new URLSearchParams({
      q: "react",
      category: "developers",
      page: "3",
    });

    /**
     * Creating a new NextRequest object with the search parameters and the signal from the AbortController
     */
    const request = new NextRequest(
      `http://localhost:3030/api/discover?${searchParams.toString()}`,
      {
        signal: controller.signal,
      }
    );

    /**
     * Calling the GET function with the request and getting the response promise
     */
    const responsePromise = GET(request);

    /**
     * Asserting that the request signal is not aborted
     */
    expect(request.signal.aborted).toBe(false);

    /**
     * Asserting that the controller signal is not aborted
     */
    expect(controller.signal.aborted).toBe(false);

    /**
     * Asserting that the abort handler was not called
     */
    expect(mockedAbortHandler).not.toHaveBeenCalled();
  
    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the listener registered was called once
     */
    expect(mockedListenerRegistered).toHaveBeenCalledOnce();

    /**
     * Getting the received signal, passed to the searchDevelopers function as the third argument
     */
    const receivedSignal = mockedSearchDevelopers.mock.calls[0][2];

    if (!receivedSignal) {
      throw new Error(
        "Expected the adapter to receive an AbortSignal"
      );
    }
    
    expect(receivedSignal.aborted).toBe(false);

    /**
     * Asserting that the received signal is the same as the request signal
     */
    expect(receivedSignal).toBe(request.signal);

    /**
     * Aborting the request
     */
    controller.abort();

    /**
     * Asserting that the abort handler was called once
     */
    expect(mockedAbortHandler).toHaveBeenCalledOnce();

    /**
     * Asserting that the request signal is aborted
     */
    expect(request.signal.aborted).toBe(true);

    /**
     * Asserting that the controller signal is aborted
     */
    expect(controller.signal.aborted).toBe(true);

    /**
     * Asserting that the received signal is aborted
     */
    expect(receivedSignal.aborted).toBe(true);

    /**
     * Asserting that the request signal reason is the same as the controller signal reason
     */
    expect(request.signal.reason).toBe(controller.signal.reason);

    /**
     * Asserting that the request signal reason is the same as the controller signal reason, with the name "AbortError"
     */
    expect(request.signal.reason).toMatchObject({
      name: "AbortError",
    });
  
    /**
     * Waiting for the response and getting the body
     */
    const response = await responsePromise;

    /**
     * Waiting for the response and getting the body
     */
    const body = await response.json();

    /**
     * Asserting the response status returned is 499
     */
    expect(response.status).toBe(499);

    /**
     * Asserting that the Retry-After header is not set
     */
    expect(response.headers.has("retry-after")).toBeFalsy();

    /**
     * Asserting the body returned is the expected object
     */
    expect(body).toEqual({
      error: "Github upstream request was aborted",
      code: "REQUEST_ABORTED",
      source: "github",
    });

    /**
     * Asserting that the body does not have the "results" property
     */
    expect(body).not.toHaveProperty("results");

    /**
     * Asserting that the body does not have the "cause" property
     */
    expect(body).not.toHaveProperty("cause");

    /**
     * Asserting that the searchDevelopers function was called once
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchDevelopers function was called with the correct parameters: 
     * query: "react",
     * page: 3,
     * signal: request.signal
     */
    expect(mockedSearchDevelopers).toHaveBeenCalledWith(
      "react", 
      3, 
      request.signal,
    );

    /**
     * Asserting that the listener registered was called once
     */
    expect(mockedListenerRegistered).toHaveBeenCalledOnce();

    /**
     * Asserting that the searchTechnology and searchLocations functions were not called
     */
    expect(mockedSearchTechnology).not.toHaveBeenCalled();
    expect(mockedSearchLocations).not.toHaveBeenCalled();
  });

  /**
   * Returns 500 when the locations adapter rejects with a non-error value
   */
  it("returns 500 when the locations adapter rejects with a non-error value", async () => {
    /**
     * Creating a new spy on the console.error function to mock the implementation
     */
    const consoleErrorSpy = vi
                             .spyOn(console, "error")
                             .mockImplementation(() => {});

    try {
      /**
       * Creating a new URLSearchParams object with the search parameters for the locations category and query set to "Washington" and page set to 1
       */
      const searchParams = new URLSearchParams({
        q: "Washington",
        category: "locations",
        page: "1",
      });

      /**
       * Mocking the searchLocations function to reject with a non-error value
       */
      mockedSearchLocations.mockRejectedValue(
        "Unexpected upstream failure"
      );

      /**
       * Creating a new NextRequest object with the search parameters
       */
      const request = new NextRequest(
        `http://localhost:3000/api/discover?${searchParams.toString()}`
      );

      /**
       * Calling the GET function with the request and getting the response and body
       */
      const response = await GET(request);
      const body = await response.json();

      /**
       * Asserting the response status returned is 500
       */
      expect(response.status).toBe(500);

      /**
       * Asserting that the Retry-After header is not set
       */
      expect(response.headers.has("retry-after")).toBeFalsy();

      /**
       * Asserting the body returned is the expected object
       */
      expect(body).toEqual({
        error: "Unable to complete search",
        code: "INTERNAL_SERVER_ERROR",
      });

      /**
       * Asserting that the searchLocations function was called once
       */
      expect(mockedSearchLocations).toHaveBeenCalledOnce();

      /**
       * Asserting that the searchLocations function was called with the correct parameters: 
       * query: "Washington",
       * signal: request.signal
       */
      expect(mockedSearchLocations).toHaveBeenCalledWith(
        "Washington", 
        request.signal,
      );

      /**
       * Asserting that the console.error function was called once
       */
      expect(consoleErrorSpy).toHaveBeenCalledOnce();

      /**
       * Asserting that the console.error function was called with the correct parameters: 
       * "Unexpected Discover Error:", {
       *   name: "Unknown Error",
       * }
       */
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Unexpected Discover Error:", 
        {
          name: "Unknown Error",
        }
      );

      /**
       * Asserting that the searchTechnology and searchDevelopers functions were not called
       */
      expect(mockedSearchTechnology).not.toHaveBeenCalled();
      expect(mockedSearchDevelopers).not.toHaveBeenCalled();
    }
    finally {
      /**
       * Restoring the original console.error implementation,
       * even if a test assertion fails.
       */
      consoleErrorSpy.mockRestore();
    }
  });
});

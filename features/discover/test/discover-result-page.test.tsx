/**
 * Importing the necessary dependencies for the test
 */
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

/**
 * Importing the necessary dependencies for the test inorder to render the component
 * and to simulate user interactions
 */
import { 
  render, 
  screen, 
  cleanup, 
} from "@testing-library/react"

/**
 * Importing the user event library to simulate user interactions
 */
import userEvent from "@testing-library/user-event";

/**
 * Importing the necessary dependencies for the test inorder to use the router hooks, 
 * the pathname hook, and the search params hook
 */
import { 
  useRouter, 
  usePathname, 
  useSearchParams, 
} from "next/navigation";

/**
 * Importing the DiscoverResultPage component to test the rendering of the component
 */
import { 
  DiscoverResultPage, 
} from "../components/discover-result-page";

/**
 * Importing the useDiscover hook to test the functionality of the hook
 */
import { 
  useDiscover, 
} from "../hooks/use-discover";

/**
 * Importing the DiscoverSearchResponse type to test the response from the useDiscover hook
 */
import type { 
  DiscoverSearchResponse, 
} from "../types/discover";

/**
 * Importing the DiscoverApiError class for testing the error state from the useDiscover hook
 */
import { 
  DiscoverApiError, 
} from "../api/discover";

/**
 * Importing the QueryStatus and FetchStatus types to test the status and fetch status of the useDiscover hook
 */
import type {
  QueryStatus,
  FetchStatus,
} from "@tanstack/react-query";

/**
 * Mocking the next/navigation hooks: useRouter, usePathname, useSearchParams implementation
 */
vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
  useSearchParams: vi.fn()
}));

/**
 * Mocking the useDiscover hook implementation
 */
vi.mock("../hooks/use-discover", () => ({
  useDiscover: vi.fn(),
}));

/**
 * Mocking the useDiscover hook reference
 */
const mockedUseDiscover = vi.mocked(
  useDiscover
);

/**
 * Mocking the useRouter hook reference
 */
const mockedUseRouter = vi.mocked(
  useRouter
);

/**
 * Mocking the usePathname hook reference
 */
const mockedUsePathname = vi.mocked(
  usePathname
);

/**
 * Mocking the useSearchParams hook reference
 */
const mockedUseSearchParams = vi.mocked(
  useSearchParams
);

/**
 * Mocking the push function reference
 */
const mockedPush = vi.fn();

/**
 * Mocking the refetch function reference
 */
const mockedRefetch = vi.fn();

/**
 * Test-fixture for the technology response
 */
const technologyResponse: DiscoverSearchResponse = {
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
 * Type definition for the mock query overrides
 */
type MockQueryOverrides = Partial<
  Pick<
    ReturnType<typeof useDiscover>,
    "data" | "error" | "status" | "fetchStatus"
  >
>;

/**
 * Helper function to derive the query state from the status and fetch status
 */
function deriveQueryState(
  status: QueryStatus,
  fetchStatus: FetchStatus,
  hasData: boolean
) {
  /**
   * Deriving the query state from the status and fetch status
   */
  const isPending = status === "pending";
  /**
   * Deriving the query state from the status and fetch status
   */
  const isSuccess = status === "success";
  /**
   * Deriving the query state from the status and fetch status
   */
  const isError = status === "error";
  /**
   * Deriving the query state from the status and fetch status
   */
  const isFetching = fetchStatus === "fetching";
  /**
   * Deriving the query state from the status and fetch status
   */
  const isPaused = fetchStatus === "paused";
  /**
   * Deriving the query state from the status and fetch status
   */
  const isLoading = isPending && isFetching;
  /**
   * Deriving the query state from the status and fetch status
   */
  const isRefetching = isFetching && !isPending;
  /**
   * Deriving the query state from the status and fetch status
   */
  const isRefetchError = isError && hasData;
  /**
   * Deriving the query state from the status and fetch status
   */
  const isLoadingError = isError && !hasData;

  return {
    isPending,
    isSuccess,
    isError,
    isFetching,
    isPaused,
    isLoading,
    isRefetching,
    isRefetchError,
    isLoadingError,
  };
};

/**
 * Reusable helper function to create a mock query result for the useDiscover hook
 */
function createMockQueryResult(
  // overrides: Partial<ReturnType<typeof useDiscover>> = {}
  overrides: MockQueryOverrides = {}
): ReturnType<typeof useDiscover> {
  // return {
  //   data: technologyResponse,
  //   error: null,
  //   isLoading: false,
  //   isFetching: false,
  //   isError: false,
  //   isPending: false,
  //   isSuccess: true,
  //   isPaused: false,
  //   isRefetching: false,
  //   isRefetchError: false,
  //   status: "success",
  //   fetchStatus: "idle",
  //   refetch: mockedRefetch,

  //   ...overrides,
  // } as ReturnType<typeof useDiscover>;

  /**
   * Step 1: Establish the base query state
   */
  const queryState = {
    data: technologyResponse,
    error: null,
    status: "success" as QueryStatus,
    fetchStatus: "idle" as FetchStatus,
    refetch: mockedRefetch,
    ...overrides,
  };

  /**
   * Step 2: Determine whether data is available
   */
  const hasData = queryState.data !== undefined;

  /**
   * Step 3: Calculate the derived Boolean properties
   */
  const derivedState = deriveQueryState(
    queryState.status,
    queryState.fetchStatus,
    hasData
  );

  /**
   * Step 4: Combine the base and derived properties
   * Intentionally partial mock of the TanStack Query result.
   * Supplies the properties consumed by DiscoverResultPage.
   */
  return {
    ...queryState,
    ...derivedState,
  } as unknown as ReturnType<typeof useDiscover>;
};

/**
 * Setting up the test environment before each test with a predictable environment
 */
beforeEach(() => {
  /**
   * Resetting all mocks
   */
  vi.resetAllMocks();

  /**
   * Mocking the execution simulation of the usePathname hook with the default path of /discover
   */
  mockedUsePathname.mockReturnValue("/discover");

  /**
   * Mocking the execution simulation of the useSearchParams hook with the default search parameters of query=react and category=technology
   */
  mockedUseSearchParams.mockReturnValue(
    new URLSearchParams(
      "q=react&category=technology"
    ) as ReturnType<typeof useSearchParams>
  );

  /**
   * Mocking the execution simulation of the useRouter hook with the default router object
   */
  mockedUseRouter.mockReturnValue({
    bfcacheId: "123",
    push: mockedPush,
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  } as ReturnType<typeof useRouter>);

  /**
   * Mocking the execution simulation of the useDiscover hook with the default mock discover results
   */
  mockedUseDiscover.mockReturnValue(
    createMockQueryResult()
  );
});

/**
 * Cleaning up the test environment after each test
 */
afterEach(() => {
  cleanup();
});

/**
 * Testing the DiscoverResultPage component
 */
describe("DiscoverResultPage", () => {
  /**
   * Testing the rendering of the technology search results
   */
  it("renders technology search results", () => {
    /**
     * Rendering the DiscoverResultPage component
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the heading for the technology search results is rendered
     */
    expect(
      screen.getByRole("heading", {
        name: "Technology",
        level: 2,
      })
    ).toBeInTheDocument();

    /**
     * Checking if the technology search results are rendered
     */
    expect(
      screen.getByRole("heading", {
        name: "Understanding React Hooks",
        level: 2,
      })
    ).toBeInTheDocument();

    /**
     * Checking if the technology search results are rendered
     */
    expect(
      screen.getByRole("heading", {
        name: "React Performance Patterns",
        level: 2,
      })
    ).toBeInTheDocument();

    /**
     * Checking if the technology search results are rendered
     */
    expect(
      screen.getByText("2 results on this page")
    ).toBeInTheDocument;
  });

  /**
   * Testing the passing of the search parameters to the useDiscover hook
   */
  it("passes the search parameters to useDiscover", () => {
    /**
     * Rendering the DiscoverResultPage component
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the useDiscover hook has been called with the correct parameters
     */
    expect(mockedUseDiscover).toHaveBeenCalledWith({
      query: "react",
      category: "technology",
      page: 1,
    });
  });

  /**
   * Testing the rendering of the empty state when no results are found
   */
  it("renders the empty state when no results are found", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: {
          results: [],
          hasMore: false,
          nextCursor: null,
        }
      })
    );

    /**
     * Rendering the DiscoverResultPage component; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the empty state is rendered; Assert
     */
    expect(
      screen.getByText("No technology results found")
    ).toBeInTheDocument();

    /**
     * Checking if the technology search results are not rendered
     */
    expect(
      screen.queryByRole("heading", {
        name: "Understanding React Hooks",
        level: 2,
      })
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the disabling of the previous button on page 1
   */
  it("disables the previous button on page 1", () => {
    /**
     * Mocking the execution simulation of the useSearchParams hook; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=1"
      ) as ReturnType<typeof useSearchParams>
    );

    /**
     * Rendering the DiscoverResultPage component; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the previous button is disabled; Assert
     */
    expect(
      screen.getByRole("button", {
        name: "Previous"
      })
    ).toBeDisabled();
  });

  /**
   * Testing the enabling of the next button when more results exist
   */
  it("enables the next button when more results exist", () => {
    /**
     * Mocking the execution simulation of the useSearchParams hook; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=1"
      ) as ReturnType<typeof useSearchParams>
    );

    /**
     * Mocking the execution simulation of the useDiscover hook; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        // isFetching: false,
        // isPaused: false,
        data: {
          ...technologyResponse,
          hasMore: true,
          nextCursor: "2",
        }
      })
    );

    /**
     * Rendering the DiscoverResultPage component; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the next button is enabled; Assert
     */
    expect(
      screen.getByRole("button", {
        name: "Next"
      })
    ).toBeEnabled();
  });

  /**
   * Testing the navigation to page 2 when the next button is clicked
   */
  it("navigates to page 2 when the next button is clicked", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();

    /**
     * Mocking the execution simulation of the useSearchParams hook with the page parameter set to 1; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=1"
      ) as ReturnType<typeof useSearchParams>
    );

    /**
     * Rendering the DiscoverResultPage component with the page parameter set to 1; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Clicking the next button with the name "Next"; Act
     */
    await user.click(
      screen.getByRole("button", {
        name: "Next"
      })
    );

    /**
     * Checking if the push function has been called with the correct parameters with the page parameter set to 2; Assert
     */
    expect(
      mockedPush
    ).toHaveBeenCalledWith(
      "/discover?q=react&category=technology&page=2",
      { scroll: false },
    );

    /**
     * Checking if the push function has been called once with the page parameter set to 2; Assert
     */
    expect(
      mockedPush
    ).toHaveBeenCalledTimes(1);
  });

  /**
   * Testing the navigation to page 1 when the previous button is clicked on page 2
   */
  it("navigates to page 1 when the previous button is clicked on page 2", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();

    /**
     * Mocking the execution simulation of the useSearchParams hook with the page parameter set to 2; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=2"
      ) as ReturnType<typeof useSearchParams>
    );

    /**
     * Mocking the execution simulation of the useDiscover hook with the hasMore parameter set to true and the nextCursor parameter set to 3; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        // isFetching: false,
        // isPaused: false,
        data: {
          ...technologyResponse,
          hasMore: true,
          nextCursor: "3",
        }
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the page parameter set to 2; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Accessing the previous button with the name "Previous"; Act
     */
    const previousButton = screen.getByRole(
      "button", {
        name: "Previous",
      }
    );

    /**
     * Checking if the previous button is enabled by the name "Previous"; Assert
     */
    expect(
      previousButton
    ).toBeEnabled();

    /**
     * Clicking the previous button with the name "Previous"; Act
     */
    await user.click(
      previousButton
    );

    /**
     * Checking if the push function has been called with the correct parameters with the page parameter set to 1; Assert
     */
    expect(
      mockedPush
    ).toHaveBeenCalledWith(
      "/discover?q=react&category=technology&page=1",
      { scroll: false },
    );

    /**
     * Checking if the push function has been called once with the page parameter set to 1; Assert
     */
    expect(
      mockedPush
    ).toHaveBeenCalledTimes(1);
  });

  /**
   * Testing the disabling of the next button when no more results exist
   */
  it("disables the next button when no more results exist", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();

    /**
     * Mocking the execution simulation of the useSearchParams hook with the page parameter set to 3; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=3"
      ) as ReturnType<typeof useSearchParams>
    );

    /**
     * Mocking the execution simulation of the useDiscover hook with the hasMore parameter set to false and the nextCursor parameter set to null; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: {
          ...technologyResponse,
          hasMore: false,
          nextCursor: null,
        }
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the page parameter set to 3; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Accessing the next button with the name "Next"; Act
     */
    const nextButton = screen.getByRole(
      "button", {
        name: "Next",
      }
    );

    /**
     * Accessing the previous button with the name "Previous"; Act
     */
    const previousButton = screen.getByRole(
      "button", {
        name: "Previous",
      }
    );

    /**
     * Checking if the next button is disabled; Assert
     */
    expect(
      nextButton
    ).toBeDisabled();

    /**
     * Checking if the previous button is enabled; Assert
     */
    expect(
      previousButton
    ).toBeEnabled();

    /**
     * Clicking the next button with the name "Next"; Act
     */
    await user.click(
      nextButton
    );

    /**
     * Checking if the push function has not been called; Assert
     */
    expect(
      mockedPush
    ).not.toHaveBeenCalled();
  });

  /**
   * Testing the not rendering of the pagination controls for location
   */
  it("does not render pagination controls for location", () => {
    /**
     * Mocking the execution simulation of the useSearchParams hook with the query parameter set to washington and the category parameter set to locations; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=washington&category=locations"
      ) as ReturnType<typeof useSearchParams>);

    /**
     * Mocking the execution simulation of the useDiscover hook with the results parameter set to an array of one location; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: {
          results: [
            {
              type: "location",
              id: "location-1",
              name: "Washington",
              formattedAddress: "Washington, DC, United States",
              latitude: 38.9072,
              longitude: -77.0369,
            },
          ],
          hasMore: false,
          nextCursor: null,
        },
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the query parameter set to washington and the category parameter set to locations; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "washington",
          category: "locations",
        }}
      />
    );

    /**
     * Checking if the heading for the locations search results is rendered; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "Locations",
        level: 2,
      })
    ).toBeInTheDocument();

    /**
     * Checking if the location search results are rendered; Assert
     */
    expect(
      screen.getByText(
        "Washington, DC, United States"
      )
    ).toBeInTheDocument();

    /**
     * Checking if the previous button is not rendered; Assert
     */
    expect(
      screen.queryByRole("button", {
        name: "Previous"
      })
    ).not.toBeInTheDocument();

    /**
     * Checking if the next button is not rendered; Assert
     */
    expect(
      screen.queryByRole("button", {
        name: "Next"
      })
    ).not.toBeInTheDocument();;
  });

  /**
   * Testing the disabling of the next button at the developer pagination limit
   */
  it("disables the Next button at the developer pagination limit", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();
  
    /**
     * Mocking the execution simulation of the useSearchParams hook with the page parameter set to 100; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=developers&page=100"
      ) as ReturnType<typeof useSearchParams>
    );
  
    /**
     * Mocking the execution simulation of the useDiscover hook with the results parameter set to an array of one developer; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: {
          results: [
            {
              type: "developer",
              id: "developer-1",
              username: "react-developer",
              avatarUrl: "https://example.com/avatar.png",
              profileUrl: "https://github.com/react-developer",
              bio: null,
            },
          ],
          hasMore: true,
          nextCursor: "101",
        },
      })
    );
  
    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to developers; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "developers",
        }}
      />
    );
  
    /**
     * Accessing the next button with the name "Next"; Act
     */
    const nextButton = screen.getByRole(
      "button", {
        name: "Next",
      }
    );
  
    /**
     * Accessing the previous button with the name "Previous"; Act
     */
    const previousButton = screen.getByRole(
      "button", {
        name: "Previous",
      }
    );
  
    /**
     * Checking if the heading for the developers search results is rendered; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "Developers",
        level: 2,
      })
    ).toBeInTheDocument();
  
    /**
     * Checking if the next button is disabled; Assert
     */
    expect(
      nextButton
    ).toBeDisabled();
  
    /**
     * Checking if the previous button is enabled; Assert
     */
    expect(
      previousButton
    ).toBeEnabled();
  
    /**
     * Clicking the next button with the name "Next"; Act
     */
    await user.click(nextButton);
  
    /**
     * Checking if the push function has not been called; Assert
     */
    expect(
      mockedPush
    ).not.toHaveBeenCalled();

    /**
     * Checking if the push function has not been called; Assert
     */
    expect(
      mockedPush
    ).not.toHaveBeenCalled();
  });

  /**
   * Testing the displaying of the initial loading state
   */
  it("displays the initial loading state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to undefined; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: undefined,
        // error: null,
        // isPending: true,
        // isLoading: true,
        // isFetching: true,
        // isSuccess: false,
        // isError: false,
        // isRefetching: false,
        status: "pending",
        fetchStatus: "fetching",
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the status message is displayed; Assert
     */
    expect(
      screen.getByRole("status")
    ).toHaveTextContent("Searching for technology content...");

    /**
     * Checking if the heading for the technology search results is not rendered; Assert
     */
    expect(
      screen.queryByRole("heading", {
        name: "Understanding React Hooks"
      })
    ).not.toBeInTheDocument();

    /**
     * Checking if the empty state is not rendered; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the displaying of the initial error state
   */
  it("displays the initial error state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to undefined and the error parameter set to a new Error("Network request failed"); Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: undefined,
        error: new Error("Network request failed"),
        // isPending: false,
        // isLoading: false,
        // isFetching: false,
        // isPaused: false,
        // isSuccess: false,
        // isError: true,
        // isRefetching: false,
        status: "error",
        fetchStatus: "idle",
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the alert message is displayed; Assert
     */
    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Something went wrong");

    /**
     * Checking if the try again button is enabled; Assert
     */
    expect(
      screen.getByRole("button", {
        name: "Try again"
      })
    ).toBeEnabled();

    /**
     * Checking if the status message is not displayed; Assert
     */
    expect(
      screen.queryByRole("status")
    ).not.toBeInTheDocument();

    /**
     * Checking if the heading for the technology search results is not rendered; Assert
     */
    expect(
      screen.queryByRole("heading", {
        name: ":Understanding React Hooks"
      })
    ).not.toBeInTheDocument();

    /**
     * Checking if the empty state is not rendered; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the calling of the refetch function when the Try again button is clicked
   */
  it("calls refetch when the Try again button is clicked", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();

    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to undefined and the error parameter set to a new Error("Network request failed"); Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: undefined,
        error: new Error("Network request failed"),
        // isPending: false,
        // isLoading: false,
        // isFetching: false,
        // isPaused: false,
        // isSuccess: false,
        // isError: true,
        // isRefetching: false,
        status: "error",
        fetchStatus: "idle",
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Accessing the try again button with the name "Try again"; Act
     */
    const retryButton = screen.getByRole("button", {
      name: "Try again"
    });

    /**
     * Checking if the try again button is enabled; Assert
     */
    expect(
      retryButton
    ).toBeEnabled();

    /**
     * Checking if the refetch function has not been called; Assert
     */
    expect(
      mockedRefetch
    ).not.toHaveBeenCalled();

    /**
     * Clicking the try again button with the name "Try again"; Act
     */
    await user.click(retryButton);

    /**
     * Checking if the refetch function has been called; Assert
     */
    expect(
      mockedRefetch
    ).toHaveBeenCalledTimes(1);
  });

  /**
   * Testing the displaying of the rate limit error state
   */
  it("does not display a retry button for the rate limit error", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to undefined and the error parameter set to a new DiscoverApiError("Search limit reached"); Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: undefined,
        error: new DiscoverApiError(
          "Search rate limit exceeded",
          429,
          "UPSTREAM_RATE_LIMITED",
          "60",
        ),
        // isPending: false,
        // isLoading: false,
        // isFetched: false,
        // isPaused: false,
        // isSuccess: false,
        // isRefetching: false,
        // isRefetchError: false,
        // isError: true,
        status: "error",
        fetchStatus: "idle",
      })
    );

    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );

    /**
     * Checking if the alert message is displayed; Assert
     */
    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Search limit reached");

    /**
     * Checking if the try again button is not displayed; Assert
     */
    expect(
      screen.queryByRole("button", {
        name: "Try again"
      })
    ).not.toBeInTheDocument();

    /**
     * Checking if the empty state is not displayed; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();

    /**
     * Checking if the refetch function has not been called; Assert
     */
    expect(
      mockedRefetch
    ).not.toHaveBeenCalled();
  });

  /**
   * Testing the preserving of existing results during background refetching
   */
  it("preserves existing results during background refetching", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to the technology response and the error parameter set to null; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: technologyResponse,
        // error: null,
        // isPending: false,
        // isLoading: false,
        // isFetching: true,
        // isPaused: false,
        // isSuccess: true,
        // isError: false,
        // isRefetching: true,
        // isRefetchError: false,
        status: "success",
        fetchStatus: "fetching",
      })
    );
  
    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );
  
    /**
     * Checking if the background refetching indicator is displayed; Assert
     */
    expect(
      screen.getByRole("status")
    ).toHaveTextContent("Refetching...");
  
    /**
     * Checking if the first result is visible; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "Understanding React Hooks",
      })
    ).toBeVisible();
  
    /**
     * Checking if the second result is visible; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "React Performance Patterns",
      })
    ).toBeVisible();
  
    /**
     * Checking if the result count is visible; Assert
     */
    expect(
      screen.getByText("2 results on this page")
    ).toBeVisible();
  
    /**
     * Checking if the initial loading announcement is absent; Assert
     */
    expect(
      screen.queryByText("Searching for technology content...")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the empty state is absent; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the error state is absent; Assert
     */
    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the preserving of existing results after a background refetch failure
   */
  it("preserves existing results after a background refetch failure", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to the technology response and the error parameter set to a new Error("Background refetch failed"); Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: technologyResponse,
        error: new Error("Background refetch failed"),
        // isPending: false,
        // isLoading: false,
        // isFetching: false,
        // isPaused: false,
        // isSuccess: false,
        // isError: true,
        // isRefetching: false,
        // isRefetchError: true,
        status: "error",
        fetchStatus: "idle",
      })
    );
  
    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );
  
    /**
     * Checking if the first result is visible; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "Understanding React Hooks",
      })
    ).toBeVisible();
  
    /**
     * Checking if the second result is visible; Assert
     */
    expect(
      screen.getByRole("heading", {
        name: "React Performance Patterns",
      })
    ).toBeVisible();
  
    /**
     * Checking if the result count is visible; Assert
     */
    expect(
      screen.getByText("2 results on this page")
    ).toBeVisible();

    /**
     * Accessing the error alert with the role "alert"; Act
     */
    const errorAlert = screen.getByRole("alert");
  
    /**
     * Checking if the error message is displayed; Assert
     */
    expect(
      errorAlert
    ).toHaveTextContent("Something went wrong");
  
    /**
     * Checking if the background refresh error context is displayed; Assert
     */
    expect(
      errorAlert
    ).toHaveTextContent("Showing previously loaded results.");
  
    /**
     * Checking if the retry button is enabled; Assert
     */
    expect(
      screen.getByRole("button", {
        name: "Try again",
      })
    ).toBeEnabled();
  
    /**
     * Checking if the refetching indicator is absent; Assert
     */
    expect(
      screen.queryByText("Refetching...")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the initial loading announcement is absent; Assert
     */
    expect(
      screen.queryByText("Searching for technology content...")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the empty state is absent; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the displaying of the paused connection state
   */
  it("displays the paused connection state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to undefined and the error parameter set to null; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: undefined,
        // error: null,
        // isPending: true,
        // isLoading: false,
        // isFetching: false,
        // isPaused: true,
        // isSuccess: false,
        // isError: false,
        // isRefetching: false,
        // isRefetchError: false,
        status: "pending",
        fetchStatus: "paused",
      })
    );
  
    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );
  
    /**
     * Checking if the paused connection message is displayed; Assert
     */
    expect(
      screen.getByRole("status")
    ).toHaveTextContent(
      "Waiting for the connection to resume..."
    );
  
    /**
     * Checking if the initial loading announcement is absent; Assert
     */
    expect(
      screen.queryByText(
        "Searching for technology content..."
      )
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the refetching indicator is absent; Assert
     */
    expect(
      screen.queryByText("Refetching...")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the error state is absent; Assert
     */
    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if the empty state is absent; Assert
     */
    expect(
      screen.queryByText("No technology results found")
    ).not.toBeInTheDocument();
  
    /**
     * Checking if no result cards are displayed; Assert
     */
    expect(
      screen.queryByRole("heading", {
        name: "Understanding React Hooks",
      })
    ).not.toBeInTheDocument();
  });

  /**
   * Testing the disabling of the pagination while fetching
   */
  it("disables pagination while fetching", async () => {
    /**
     * Setting up the user event for the test
     */
    const user = userEvent.setup();
  
    /**
     * Mocking the execution simulation of the useSearchParams hook with the page parameter set to 2; Arrange
     */
    mockedUseSearchParams.mockReturnValue(
      new URLSearchParams(
        "q=react&category=technology&page=2"
      ) as ReturnType<typeof useSearchParams>
    );
  
    /**
     * Mocking the execution simulation of the useDiscover hook with the hasMore parameter set to true and the nextCursor parameter set to 3; Arrange
     */
    mockedUseDiscover.mockReturnValue(
      createMockQueryResult({
        data: {
          ...technologyResponse,
          hasMore: true,
          nextCursor: "3",
        },
        // error: null,
        // isPending: false,
        // isLoading: false,
        // isFetching: true,
        // isPaused: false,
        // isSuccess: true,
        // isError: false,
        // isRefetching: true,
        // isRefetchError: false,
        status: "success",
        fetchStatus: "fetching",
      })
    );
  
    /**
     * Rendering the DiscoverResultPage component with the query parameter set to react and the category parameter set to technology; Act
     */
    render(
      <DiscoverResultPage
        params={{
          query: "react",
          category: "technology",
        }}
      />
    );
  
    /**
     * Accessing the previous button with the name "Previous"; Act
     */
    const previousButton = screen.getByRole("button", {
      name: "Previous",
    });
  
    /**
     * Accessing the next button with the name "Fetching Next Page..."; Act
     */
    const nextButton = screen.getByRole("button", {
      name: "Fetching Next Page...",
    });
  
    /**
     * Checking if the previous button is disabled; Assert
     */
    expect(previousButton).toBeDisabled();

    /**
     * Checking if the next button is disabled; Assert
     */
    expect(nextButton).toBeDisabled();
  
    /**
     * Checking if the push function has not been called; Assert
     */
    expect(mockedPush).not.toHaveBeenCalled();
  
    /**
     * Clicking the previous button with the name "Previous"; Act
     */
    await user.click(previousButton);

    /**
     * Clicking the next button with the name "Fetching Next Page..."; Act
     */
    await user.click(nextButton);
  
    /**
     * Checking if the push function has not been called; Assert
     */
    expect(mockedPush).not.toHaveBeenCalled();
  });
});

/**
 * Testing the derivation of the query state from the status and fetch status
 */
describe("deriveQueryState", () => {
  /**
   * Testing the derivation of the query state from the status and fetch status
   */
  it("derives the background refetch error state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the data parameter set to the technology response and the error parameter set to a new Error("Background refetch failed"); Arrange
     */
    const status: QueryStatus = "error";
    const fetchStatus: FetchStatus = "idle";
    const hasData = true;

    /**
     * Deriving the query state from the status and fetch status; Act
     */
    const result = deriveQueryState(
      status,
      fetchStatus,
      hasData
    );

    /**
     * Checking if the query state is derived correctly; Assert
     */
    expect(result).toEqual({
      isPending: false,
      isSuccess: false,
      isError: true,
      isFetching: false,
      isPaused: false,
      isLoading: false,
      isRefetching: false,
      isRefetchError: true,
      isLoadingError: false,
    });
  });

  /**
   * Testing the derivation of the initial paused query state
   */
  it("derives the initial paused query state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the status parameter set to pending and the fetch status parameter set to paused and the hasData parameter set to false; Arrange
     */
    const status: QueryStatus = "pending";
    const fetchStatus: FetchStatus = "paused";
    const hasData: boolean = false;

    /**
     * Deriving the query state from the status and fetch status; Act
     */
    const result = deriveQueryState(
      status,
      fetchStatus,
      hasData,
    );

    /**
     * Checking if the query state is derived correctly; Assert
     */
    expect(result).toEqual({
      isPending: true,
      isSuccess: false,
      isError: false,
      isFetching: false,
      isPaused: true,
      isLoading: false,
      isRefetching: false,
      isRefetchError: false,
      isLoadingError: false,
    });
  });

  /**
   * Testing the derivation of the initial loading query state
   */
  it("derives the initial loading query state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the status parameter set to pending and the fetch status parameter set to fetching and the hasData parameter set to true; Arrange
     */
    const status: QueryStatus = "pending";
    const fetchStatus: FetchStatus = "fetching";
    const hasData: boolean = true;
  
    /**
     * Deriving the query state from the status and fetch status; Act
     */
    const result = deriveQueryState(
      status,
      fetchStatus,
      hasData,
    );
  
    /**
     * Checking if the query state is derived correctly; Assert
     */
    expect(result).toEqual({
      isPending: true,
      isSuccess: false,
      isError: false,
      isFetching: true,
      isPaused: false,
      isLoading: true,
      isRefetching: false,
      isRefetchError: false,
      isLoadingError: false,
    });
  });

  /**
   * Testing the derivation of the background refetching query state
   */
  it("derives the background refetching query state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the status parameter set to success and the fetch status parameter set to fetching and the hasData parameter set to true; Arrange
     */
    const status: QueryStatus = "success";
    const fetchStatus: FetchStatus = "fetching";
    const hasData: boolean = true;
  
    /**
     * Deriving the query state from the status and fetch status; Act
     */
    const result = deriveQueryState(
      status,
      fetchStatus,
      hasData,
    );
  
    /**
     * Checking if the query state is derived correctly; Assert
     */
    expect(result).toEqual({
      isPending: false,
      isSuccess: true,
      isError: false,
      isFetching: true,
      isPaused: false,
      isLoading: false,
      isRefetching: true,
      isRefetchError: false,
      isLoadingError: false,
    });
  });

  /**
   * Testing the derivation of the initial loading error state
   */
  it("derives the initial loading error state", () => {
    /**
     * Mocking the execution simulation of the useDiscover hook with the status parameter set to error and the fetch status parameter set to fetching and the hasData parameter set to false; Arrange
     */
    const status: QueryStatus = "error";
    const fetchStatus: FetchStatus = "idle";
    const hasData: boolean = false;
  
    /**
     * Deriving the query state from the status and fetch status; Act
     */
    const result = deriveQueryState(
      status,
      fetchStatus,
      hasData,
    );
  
    /**
     * Checking if the query state is derived correctly; Assert
     */
    expect(result).toEqual({
      isPending: false,
      isSuccess: false,
      isError: true,
      isFetching: false,
      isPaused: false,
      isLoading: false,
      isRefetching: false,
      isRefetchError: false,
      isLoadingError: true,
    });
  });
});

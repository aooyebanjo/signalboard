// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  cleanup,
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

/**
 * Import the DiscoverResults component.
 */
import { DiscoverResults } from
  "../components/discover-results";

/**
 * Import the DiscoverSourceCategory type.
 */
import type {
  DiscoverSourceCategory,
} from "../types/discover";

/**
 * Mock DiscoverResultSection.
 *
 * This component is rendered when the
 * selected category is "all".
 */
vi.mock(
  "../components/discover-result-section",
  () => ({
    DiscoverResultSection: ({
      category,
      query,
    }: {
      category: DiscoverSourceCategory;
      query: string;
    }) => (
      <div data-testid={`section-${category}`}>
        {query}
      </div>
    ),
  })
);

/**
 * Mock DiscoverResultPage.
 *
 * This component is rendered when an
 * individual category is selected.
 */
vi.mock(
  "../components/discover-result-page",
  () => ({
    DiscoverResultPage: ({
      params,
    }: {
      params: {
        query: string;
        category: DiscoverSourceCategory;
        page?: number;
      };
    }) => (
      <div data-testid={`page-${params.category}`}>
        {params.query}
      </div>
    ),
  })
);

/**
 * Remove rendered components after each test.
 */
afterEach(() => {
  cleanup();
});

/**
 * Test suite for the DiscoverResults component.
 */
describe("DiscoverResults", () => {

  /**
   * Test the All category.
   */
  it("renders all sections when category is all", () => {
    /**
     * Render the DiscoverResults component.
     */
    render(
      <DiscoverResults
        params={{
          query: "react",
          category: "all",
        }}
      />
    );

    /**
     * Check that the technology section is in the document.
     */
    expect(
      screen.getByTestId("section-technology")
    ).toBeInTheDocument();

    /**
     * Check that the developers section is in the document.
     */
    expect(
      screen.getByTestId("section-developers")
    ).toBeInTheDocument();

    /**
     * Check that the locations section is in the document.
     */
    expect(
      screen.getByTestId("section-locations")
    ).toBeInTheDocument();

    // Exactly three sections should exist.
    /**
     * Check that exactly three sections exist.
     */
    expect(
      screen.getAllByTestId(/^section-/)
    ).toHaveLength(3);

    // No individual result page should exist.
    /**
     * Check that no individual result page exists.
     */
    expect(
      screen.queryAllByTestId(/^page-/)
    ).toHaveLength(0);
  });

  /**
   * Test each individual category.
   */
  it.each([
    "technology",
    "developers",
    "locations",
  ] as const)(
    "renders only the %s result page",
    (category) => {
      /**
       * Render the DiscoverResults component.
       */
      render(
        <DiscoverResults
          params={{
            query: "react",
            category,
          }}
        />
      );

      /**
       * Check that the result page exists.
       */
      expect(
        screen.getByTestId(`page-${category}`)
      ).toBeInTheDocument();

      // Exactly one result page should exist.
      /**
       * Check that exactly one result page exists.
       */
      expect(
        screen.getAllByTestId(/^page-/)
      ).toHaveLength(1);

      // No result sections should exist.
      /**
       * Check that no result sections exist.
       */
      expect(
        screen.queryAllByTestId(/^section-/)
      ).toHaveLength(0);
    }
  );

  /**
   * Test an empty search query.
   */
  it("renders the idle state for an empty query", () => {
    /**
     * Render the DiscoverResults component.
     */
    render(
      <DiscoverResults
        params={{
          query: "",
          category: "all",
        }}
      />
    );

    expect(
      screen.getByText(
        "What would you like to discover?"
      )
    ).toBeInTheDocument();

    expect(
      screen.queryAllByTestId(/^section-/)
    ).toHaveLength(0);

    expect(
      screen.queryAllByTestId(/^page-/)
    ).toHaveLength(0);
  });

  /**
   * Test a whitespace-only search query.
   */
  it("renders the idle state for a whitespace-only query", () => {
    render(
      <DiscoverResults
        params={{
          query: "   ",
          category: "all",
        }}
      />
    );

    expect(
      screen.getByText(
        "What would you like to discover?"
      )
    ).toBeInTheDocument();

    expect(
      screen.queryAllByTestId(/^section-/)
    ).toHaveLength(0);

    expect(
      screen.queryAllByTestId(/^page-/)
    ).toHaveLength(0);
  });

  /**
   * Test query normalization for All.
   */
  it("passes the trimmed query to each result section", () => {
    render(
      <DiscoverResults
        params={{
          query: "  react  ",
          category: "all",
        }}
      />
    );

    const sections =
      screen.getAllByTestId(/^section-/);

    expect(sections).toHaveLength(3);

    sections.forEach((section) => {
      expect(section.textContent).toBe("react");
    });
  });

  /**
   * Test query normalization for an
   * individual category.
   */
  it("passes the trimmed query to the individual result page", () => {
    render(
      <DiscoverResults
        params={{
          query: "  react  ",
          category: "technology",
        }}
      />
    );

    const page = screen.getByTestId(
      "page-technology"
    );

    expect(page.textContent).toBe("react");
  });
});
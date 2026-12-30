"use client";

import { 
  useEffect, 
  useRef, 
  useState, 
} from "react";

/**
 * Hook for managing search params
 */
import { 
  useSearchParams, 
} from "next/navigation";

/**
 * Schema for discover category type
 */
import { 
  discoverCategorySchema, 
} from "../schemas/discover-query.schema";

/**
 * Type for discover category
 */
import { 
  DiscoverCategory, 
} from "../types/discover";

/**
 * Hook for managing discover URL state
 */
export function useDiscoverUrlState(
  delay = 400,
) {
  /**
   * Get the search params from the URL
   */
  const searchParams = useSearchParams();

  /**
   * Get the committed query from the URL
   */
  const committedQuery = searchParams.get("q") ?? "";

  /**
   * Parse the category from the URL
   */
  const parsedCategory = discoverCategorySchema.safeParse(
    searchParams.get("category") ?? "all"
  );

  /**
   * Get the category from the URL
   */
  const category: DiscoverCategory = parsedCategory.success 
                                      ? parsedCategory.data 
                                      : "all";

  /**
   * State for the draft query
   */
  const [ draftQuery, setDraftQuery ] = useState(committedQuery);

  /**
   * Ref for the timeout
   */
  const timeoutRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  /**
   * Cancel the pending update
   */
  function cancelPendingUpdate() {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  /**
   * Update the URL with the new query and category
   */
  function updateUrl(
    query: string,
    nextCategory?: DiscoverCategory,
    mode: "push" | "replace" = "replace", 
  ) {
    /**
     * Get the current URL
     */
    const url = new URL(window.location.href);

    /**
     * Normalize the query
     */
    const normalizedQuery = query.trim();

    /**
     * Set the query in the URL
     */
    if (normalizedQuery) {
      url.searchParams.set("q", normalizedQuery);
    }
    else {
      url.searchParams.delete("q");
    }

    /**
     * Set the category in the URL
     */
    if (nextCategory !== undefined) {
      if (nextCategory === "all") {
        url.searchParams.delete("category");
      }
      else {
        url.searchParams.set(
          "category", 
          nextCategory
        );
      }
    }

    /**
     * Delete the page from the URL
     */
    url.searchParams.delete("page");

    /**
     * If the URL is the same as the current URL, return
     */
    if (url.href === window.location.href) {
      return;
    }

    /**
     * Get the next URL
     */
    const nextUrl = url.pathname + url.search + url.hash;

    /**
     * Push or replace the state
     */
    if (mode === "push") {
      window.history.pushState(null, "", nextUrl);
    }
    else {
      window.history.replaceState(null, "", nextUrl);
    }
  };

  /**
   * Handle the query change
   */
  function handleQueryChange(value: string) {
    /**
     * Set the draft query
     */
    setDraftQuery(value);

    /**
     * Cancel the pending update
     */
    cancelPendingUpdate();

    /**
     * Set the timeout
     */
    timeoutRef.current = setTimeout(
      () => {
        timeoutRef.current = null;

        /**
         * Update the URL
         */
        updateUrl(value);
      },
      delay
    );
  };

  /**
   * Handle the category change
   */
  function handleCategoryChange(
    nextCategory: DiscoverCategory
  ) {
    /**
     * If the next category is the same as the current category, return
     */
    if (nextCategory === category) {
      return;
    }

    /**
     * Cancel the pending update
     */
    cancelPendingUpdate();

    /**
     * Update the URL
     */
    updateUrl(draftQuery, nextCategory, "push");
  };

  /**
   * Handle the pop state
   */
  useEffect(() => {
    /**
     * Handle the pop state
     */
    function handlePopState() {
      /**
       * Cancel the pending update
       */
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      /**
       * Get the current URL
       */
      const url = new URL(window.location.href);

      /**
       * Set the draft query
       */
      setDraftQuery(
        url.searchParams.get("q") ?? ""
      );
    };

    /**
     * Add the popstate event listener
     */
    window.addEventListener(
      "popstate", 
      handlePopState
    );

    return () => {
      /**
       * Remove the popstate event listener
       */
      window.removeEventListener(
        "popstate", 
        handlePopState
      );

      /**
       * Clear the pending update
       */
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  /**
   * Return the hook
   */
  return {
    draftQuery,
    committedQuery,
    category,
    handleQueryChange,
    handleCategoryChange,
  };
};

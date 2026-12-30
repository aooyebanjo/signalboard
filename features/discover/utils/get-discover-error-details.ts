
import { 
  ZodError, 
} from "zod";

/**
 * The Discover API error type.
 * This is used to handle errors from the Discover API.
 */
import { 
  DiscoverApiError, 
} from "../api/discover";

/**
 * The Discover error details type.
 * This is used to store the error details for the Discover component.
 */
interface DiscoverErrorDetails {
  title: string;
  description: string;
  canRetry: boolean;
};

/**
 * The function to get the Discover error details.
 * This is used to get the error details for the Discover component.
 * @param error - The error to get the details for.
 * @returns The Discover error details.
 */
export function getDiscoverErrorDetails(
  error: unknown,
): DiscoverErrorDetails {
  // If the error is a Zod error, return the default error details.
  if (error instanceof ZodError) {
    return {
      title: "Unexpected response",
      description: "The search service returned data we could not process.",
      canRetry: false,
    };
  }

  // If the error is a Discover API error, return the error details based on the error code.
  if (error instanceof DiscoverApiError) {
    switch (error.code) {
      // If the error is a rate limit error, return the error details for a rate limit error.
      case "UPSTREAM_RATE_LIMITED":
        return {
          title: "Search limit reached",
          description: "Too many requests have been made. Please try again later.",
          canRetry: false,
        };

      // If the error is a timeout error, return the error details for a timeout error.
      case "UPSTREAM_TIMEOUT":
        return {
          title: "Request timed out",
          description: "The service took too long to respond. Please try again.",
          canRetry: true,
        };

      // If the error is a service unavailable error, return the error details for a service unavailable error.
      case "UPSTREAM_UNAVAILABLE":
        return {
          title: "Service unavailable",
          description: "The search service is temporarily unavailable.",
          canRetry: true,
        };

      // If the error is a network error, return the error details for a network error.
      case "UPSTREAM_NETWORK_ERROR":
        return {
          title: "Connection failed",
          description: "We could not connect to the search service.",
          canRetry: true,
        };

      // If the error is an invalid response error, return the error details for an invalid response error.
      case "UPSTREAM_INVALID_RESPONSE":
        return {
          title: "Unexpected response",
          description: "The search service returned an unexpected response.",
          canRetry: false,
        };

      // If the error is a request failed error, return the error details for a request failed error.
      case "UPSTREAM_REQUEST_FAILED":
        return {
          title: "Search service error",
          description: "The search service could not complete your request.",
          canRetry: false,
        };

      // If the error is a request aborted error, return the error details for a request aborted error.
      case "REQUEST_ABORTED":
        return {
          title: "Request cancelled",
          description: "The search request was cancelled.",
          canRetry: true,
        };
    }

    // If the error is a 429 status code, return the error details for a rate limit error.
    if (error.status === 429) {
      return {
        title: "Search limit reached",
        description: "Too many requests have many made. Please try again later.",
        canRetry: false,
      };
    }

    // If the error is a 400 status code, return the error details for a client error.
    if(error.status >= 400 && error.status < 500) {
      return {
        title: "Unable to complete search",
        description: "Please check your search and try a different search term.",
        canRetry: false,
      };
    }
  }

  // If the error is not a Zod or Discover API error, return the default error details.
  return {
    title: "Something went wrong",
    description: "We could not complete your search. Please try again.",
    canRetry: true,
  };
};














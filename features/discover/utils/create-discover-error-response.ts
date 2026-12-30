import "server-only"

/**
 * The Discover upstream error type for classifying upstream errors, with respect to the sources: GitHub, Algolia, and Hacker News.
 */
import { 
  DiscoverUpstreamError, 
} from "../errors/discover-upstream-error";

/**
 * Create a Discover error response for the given error.
 * @param error - The error to create a response for.
 * @returns A response with the error message and code.
 */
export function createDiscoverErrorResponse(
  error: unknown,
): Response {
  /**
   * If the error is an instance of DiscoverUpstreamError, create a response with the error message and code.
   */
  if (error instanceof DiscoverUpstreamError) {
    /**
     * Create a new Headers object to store the headers for the response.
     */
    const headers = new Headers();

    /**
     * If the retryAfter property is defined, set the Retry-After header with the value of the retryAfter property.
     */
    if (error.retryAfter !== undefined) {
      headers.set(
        "Retry-After", 
        error.retryAfter,
      );
    }

    /**
     * If the code property is not equal to "REQUEST_ABORTED", log the error to the console.
     */
    if (error.code !== "REQUEST_ABORTED") {
      console.error("Discover upstream error:", {
        source: error.source,
        code: error.code,
        status: error.status,
        upstreamStatus: error.upstreamStatus,        
      });
    }

    /**
     * Create a new Response object with the error message and code.
     */
    return Response.json(
      {
        error: error.message,
        code: error.code,
        source: error.source,
      },
      {
        status: error.status,
        headers,
      }
    );
  }

  /**
   * If the error is not an instance of DiscoverUpstreamError, log the error to the console.
   */
  console.error("Unexpected Discover Error:", {
    name: error instanceof Error 
           ? error.name 
           : "Unknown Error",
  });

  /**
   * Create a new Response object with the error message and code.
   */
  return Response.json(
    {
      error: "Unable to complete search",
      code: "INTERNAL_SERVER_ERROR",
    },
    {
      status: 500
    }
  )
};















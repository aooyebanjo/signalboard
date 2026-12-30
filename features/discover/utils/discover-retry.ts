import { ZodError } from "zod"

/**
 * Discover API error class
 */
import { 
  DiscoverApiError, 
} from "../api/discover";

/**
 * Non-retryable codes set
 */
const nonRetryableCodes = new Set([
  "UPSTREAM_RATE_LIMITED",
  "UPSTREAM_REQUEST_FAILED",
  "UPSTREAM_INVALID_RESPONSE",
  "REQUEST_TIMEOUT",
]);

/**
 * Should retry discover function to determine if a request should be retried
 * @param failureCount - The number of failures
 * @param error - The error
 * @returns True if the request should be retried, false otherwise
 */
export function shouldRetryDiscover(
  /**
   * The number of failures
   */
  failureCount: number,
  /**
   * The error
   */
  error: Error,
): boolean {
  /**
   * If the error is a Zod error, return false
   */
  if (error instanceof ZodError) {
    return false;
  }

  /**
   * If the error is an AbortError, return false
   */
  if (error.name === "AbortError") {
    return false;
  }

  /**
   * If the error is a Discover API error, return false
   */
  if (error instanceof DiscoverApiError) {
    /**
     * If the error status is a client error, return false
     */
    if (error.status >= 400 && error.status < 500) {
      return false;
    }

    /**
     * If the error code is a non-retryable code, return false
     */
    if (error.code && nonRetryableCodes.has(error.code)) {
      return false;
    }
  }

  /**
   * If the failure count is less than 2, return true
   */
  return failureCount < 2;
};

/**
 * Get the discover retry delay function to get the delay in milliseconds for a given attempt index
 * @param attemptIndex - The attempt index
 * @returns The delay in milliseconds
 */
export function getDiscoverRetryDelay(
  attemptIndex: number
): number {
  return Math.min(
    1000 * 2 ** attemptIndex,
    10000
  );
};

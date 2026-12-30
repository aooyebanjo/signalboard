import "server-only";

/**
 * This file contains the implementation of the
 * fetchUpstream function, which is used to fetch
 * data from the upstream source.
 */
import { 
  DiscoverUpstreamError, 
  type DiscoverUpstreamSource, 
} from "../errors/discover-upstream-error";

/**
 * The options for the fetchUpstream function.
 */
interface FetchUpstreamOptions {
  /**
   * The source of the upstream data.
   */
  source: DiscoverUpstreamSource;
  /**
   * The signal to abort the request.
   */
  signal?: AbortSignal;
  /**
   * The timeout in milliseconds.
   */
  timeoutMs?: number;
  /**
   * The headers to send with the request.
   */
  headers?: HeadersInit;
};

/**
 * The result of the fetchUpstream function.
 */
interface FetchUpstreamResult {
  /**
   * The data from the upstream source.
   */
  data: unknown;
  /**
   * The headers from the upstream source.
   */
  headers: Headers;
};

/**
 * Get the retry after header for GitHub.
 */
function getGitHubRetryAfter(
  /**
   * The response from the upstream source.
   */
  response: Response,
  /**
   * The source of the upstream data.
   */
  source: DiscoverUpstreamSource,
): string | undefined {
  // If the source is not GitHub, return undefined.
  if (source !== "github") {
    return undefined;
  }

  // Get the reset header.
  const resetHeader = response.headers.get("x-ratelimit-reset");

  // If the reset header is not set, return undefined.
  if (resetHeader === null) {
    return undefined;
  }

  // Get the reset time.
  const resetTime = Number(resetHeader);

  // If the reset time is not a finite number or is less than or equal to 0, return undefined.
  if (!isFinite(resetTime) || resetTime <= 0) {
    return undefined;
  }

  // Get the current time.
  const currentTime = Date.now() / 1000;

  // Get the seconds until reset.
  const secondsUntilReset = Math.max(
    0, 
    Math.ceil(resetTime - currentTime)
  );

  // Return the seconds until reset.
  return String(secondsUntilReset)
};

/**
 * Classify the upstream error.
 */
function classifyUpstreamError(
  /**
   * The response from the upstream source.
   */
  response: Response,
  /**
   * The source of the upstream data.
   */
  source: DiscoverUpstreamSource,
): DiscoverUpstreamError {
  // Get the upstream status.
  const upstreamStatus = response.status;

  // Get the retry after header.
  const retryAfter = response.headers.get("retry-after");

  // Get the rate limit remaining header.
  const rateLimitRemaining = response.headers.get("x-ratelimit-remaining");

  // Check if the source is GitHub and the upstream status is 403 and the rate limit remaining is 0 or the retry after header is not set.
  const isGitHubRateLimited = source === "github" 
                             && upstreamStatus === 403 
                             && (rateLimitRemaining === "0" || retryAfter !== null);

  // If the upstream status is 429 and the source is GitHub and the rate limit remaining is 0 or the retry after header is not set, return a new DiscoverUpstreamError.
  if (upstreamStatus === 429 && isGitHubRateLimited) {
    return new DiscoverUpstreamError({
      source,
      code: "UPSTREAM_RATE_LIMITED",
      message: `${source} rate limit exceeded`,
      status: 429,
      upstreamStatus,
      retryAfter: retryAfter ?? getGitHubRetryAfter(response, source),
    });
  }

  // If the upstream status is greater than 500, return a new DiscoverUpstreamError.
  if (upstreamStatus > 500) {
    return new DiscoverUpstreamError({
      source,
      code: "UPSTREAM_UNAVAILABLE",
      message: `${source} is temporarily unavailable`,
      status: 503,
      upstreamStatus,
      retryAfter: retryAfter ?? undefined,
    });
  }

  // If the upstream status is not 429 or greater than 500, return a new DiscoverUpstreamError.
  // This is a catch-all for unknown errors.
  return new DiscoverUpstreamError({
    source,
    code: "UPSTREAM_REQUEST_FAILED",
    message: `${source} request failed`,
    status: 502,
    upstreamStatus,
  });
};

/**
 * Fetch the upstream data.
 */
export async function fetchUpstream(
  /**
   * The URL to fetch the upstream data from, as a string or URL object.
   */
  url: string | URL,
  /**
   * The options for the fetchUpstream function.
   */
  options: FetchUpstreamOptions
): Promise<FetchUpstreamResult> {
  // Destructure the options.
  const {
    source,
    signal,
    timeoutMs = 8000,
    headers,
  } = options;

  // Create the timeout signal.
  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  // Create the combined signal.
  const combinedSignal = signal 
                          ? AbortSignal.any([ signal, timeoutSignal ])
                          : signal;

  try {
    // Fetch the upstream data.
    const response = await fetch(url, {
      headers,
      signal: combinedSignal,
      cache: "no-store",
    });

    // Classify the upstream error.
    if (!response.ok) {
      throw classifyUpstreamError(
        response, 
        source,
      );
    }

    // Parse the response body.
    let data: unknown;

    try {
      // The response body is also consumed
      // within our cancellation boundary.
      data = await response.json();
    }
    catch (error) {
      // Allow the outer catch to classify
      // cancellation or timeout errors
      if (combinedSignal?.aborted) {
        throw error;
      }

      // If the response is not valid JSON,
      // throw an error.
      throw new DiscoverUpstreamError({
        source,
        code: "UPSTREAM_INVALID_RESPONSE",
        message: `${source} returned invalid JSON`,
        status: 502,
        cause: error,
      });
    }

    // Return the data and headers.
    return {
      data,
      headers: response.headers,
    };
  }
  catch(error) {
    // Preserve errors that have already 
    // been classified.
    if (error instanceof DiscoverUpstreamError) {
      throw error;
    }

    // Determine which signal caused cancellation
    if (combinedSignal?.aborted) {
      if (timeoutSignal.aborted && combinedSignal.reason === timeoutSignal.reason) {
        throw new DiscoverUpstreamError({
          source,
          code: "UPSTREAM_TIMEOUT",
          message: `${source} request timed out`,
          status: 504,
          cause: error,
        });
      }

      // If the request was cancelled by the user,
      // throw an error.
      throw new DiscoverUpstreamError({
        source,
        code: "REQUEST_ABORTED",
        message: `Request was cancelled`,
        status: 499,
        cause: error,
      });
    }

    // fetch() can reject because of DNS,
    // connectivity or other network failures.
    // Throw an error.
    throw new DiscoverUpstreamError({
      source,
      code: "UPSTREAM_NETWORK_ERROR",
      message: `Unable to connect to ${source}`,
      status: 502,
      cause: error,
    });
  }
};

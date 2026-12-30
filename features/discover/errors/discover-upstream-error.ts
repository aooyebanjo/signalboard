import "server-only";

/**
 * The source of the upstream error.
 */
export type DiscoverUpstreamSource = 
              | "hacker-news" 
              | "github" 
              | "geoapify";

/**
 * The code of the upstream error.
 */
export type DiscoverUpstreamErrorCode = 
              | "UPSTREAM_RATE_LIMITED"
              | "UPSTREAM_UNAVAILABLE"
              | "UPSTREAM_REQUEST_FAILED"
              | "UPSTREAM_TIMEOUT"
              | "UPSTREAM_NETWORK_ERROR"
              | "UPSTREAM_INVALID_RESPONSE"
              | "REQUEST_ABORTED";

/**
 * The options for the DiscoverUpstreamError class.
 */
interface DiscoverUpstreamErrorOptions {
  source: DiscoverUpstreamSource;
  code: DiscoverUpstreamErrorCode;
  message: string;
  status: number;
  upstreamStatus?: number;
  retryAfter?: string;
  cause?: unknown;
};

/**
 * The error class for upstream errors.
 */
export class DiscoverUpstreamError extends Error {
  /**
   * The source of the upstream error.
   */
  readonly source: DiscoverUpstreamSource;

  /**
   * The code of the upstream error.
   */
  readonly code: DiscoverUpstreamErrorCode;

  /**
   * The status of the error.
   */
  readonly status: number;

  /**
   * The status of the upstream error.
   */
  readonly upstreamStatus?: number;

  /**
   * The retry after time.
   */
  readonly retryAfter?: string;

  /**
   * The constructor for the DiscoverUpstreamError class.
   */
  constructor(options: DiscoverUpstreamErrorOptions) {
    super(options.message, {
      cause: options.cause,
    });

    this.name = "DiscoverUpstreamError";

    this.source = options.source;
    this.code = options.code;
    this.status = options.status;
    this.upstreamStatus = options.upstreamStatus;
    this.retryAfter = options.retryAfter;
  };
};

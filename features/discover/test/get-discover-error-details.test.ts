import {
  describe,
  it,
  expect,
} from "vitest";

import { DiscoverApiError } from
  "../api/discover";

import { getDiscoverErrorDetails } from
  "../utils/get-discover-error-details";

describe("getDiscoverErrorDetails", () => {
  it("provides a retryable timeout message", () => {
    const error = new DiscoverApiError(
      "Request timed out",
      504,
      "UPSTREAM_TIMEOUT"
    );

    const details =
      getDiscoverErrorDetails(error);

    expect(details.title).toBe(
      "Request timed out"
    );

    expect(details.canRetry).toBe(true);
  });

  it("does not allow immediate rate-limit retries", () => {
    const error = new DiscoverApiError(
      "Rate limit exceeded",
      429,
      "UPSTREAM_RATE_LIMITED"
    );

    const details =
      getDiscoverErrorDetails(error);

    expect(details.title).toBe(
      "Search limit reached"
    );

    expect(details.canRetry).toBe(false);
  });

  it("does not retry invalid upstream responses", () => {
    const error = new DiscoverApiError(
      "Invalid response",
      502,
      "UPSTREAM_INVALID_RESPONSE"
    );

    const details =
      getDiscoverErrorDetails(error);

    expect(details.canRetry).toBe(false);
  });

  it("provides a fallback for unknown errors", () => {
    const details =
      getDiscoverErrorDetails(
        new Error("Unknown failure")
      );

    expect(details.title).toBe(
      "Something went wrong"
    );

    expect(details.canRetry).toBe(true);
  });
});
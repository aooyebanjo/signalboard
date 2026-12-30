import {
  describe,
  it,
  expect,
} from "vitest";

import { z } from "zod";

import { DiscoverApiError } from
  "../api/discover";

import {
  shouldRetryDiscover,
  getDiscoverRetryDelay,
} from "../utils/discover-retry";

describe("shouldRetryDiscover", () => {
  it.each([
    400,
    401,
    403,
    404,
    429,
    499,
  ])(
    "does not retry HTTP %i errors",
    (status) => {
      const error = new DiscoverApiError(
        "Request failed",
        status
      );

      expect(
        shouldRetryDiscover(0, error)
      ).toBe(false);
    }
  );

  it.each([
    500,
    502,
    503,
    504,
  ])(
    "retries temporary HTTP %i errors",
    (status) => {
      const error = new DiscoverApiError(
        "Temporary failure",
        status
      );

      expect(
        shouldRetryDiscover(0, error)
      ).toBe(true);
    }
  );

  it("stops after two retries", () => {
    const error = new DiscoverApiError(
      "Server unavailable",
      503
    );

    expect(
      shouldRetryDiscover(0, error)
    ).toBe(true);

    expect(
      shouldRetryDiscover(1, error)
    ).toBe(true);

    expect(
      shouldRetryDiscover(2, error)
    ).toBe(false);
  });

  it("does not retry invalid upstream responses", () => {
    const error = new DiscoverApiError(
      "Invalid response",
      502,
      "UPSTREAM_INVALID_RESPONSE"
    );

    expect(
      shouldRetryDiscover(0, error)
    ).toBe(false);
  });

  it("does not retry Zod validation errors", () => {
    const result = z.number().safeParse(
      "invalid"
    );

    if (result.success) {
      throw new Error(
        "Expected validation to fail"
      );
    }

    expect(
      shouldRetryDiscover(0, result.error)
    ).toBe(false);
  });

  it("does not retry aborted requests", () => {
    const error = new Error(
      "Request aborted"
    );

    error.name = "AbortError";

    expect(
      shouldRetryDiscover(0, error)
    ).toBe(false);
  });
});

describe("getDiscoverRetryDelay", () => {
  it("uses exponential backoff", () => {
    expect(
      getDiscoverRetryDelay(0)
    ).toBe(1000);

    expect(
      getDiscoverRetryDelay(1)
    ).toBe(2000);

    expect(
      getDiscoverRetryDelay(2)
    ).toBe(4000);
  });

  it("caps the delay at ten seconds", () => {
    expect(
      getDiscoverRetryDelay(10)
    ).toBe(10000);
  });
});
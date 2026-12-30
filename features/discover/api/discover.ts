/**
 * Discover response schema to validate the response from the API
 */
import { 
  discoverResponseSchema, 
} from "@/features/discover/schemas/discover-response.schema";

/**
 * Discover search params and response types
 */
import type { 
  DiscoverSearchParams, 
  DiscoverSearchResponse, 
} from "@/features/discover/types/discover";

import { z } from "zod";

const discoverApiErrorSchema = z.object({
  error: z.string(),
  code: z.string().optional(),
  source: z.string().optional(),
});

/**
 * Discover API error class to handle errors from the API
 */
export class DiscoverApiError extends Error {
  /**
   * Constructor for the Discover API error class
   * @param message - The error message
   * @param status - The status code of the error
   */
  constructor(
    message: string, 
    /**
     * The status code of the error
     */
    public readonly status: number,
    /**
     * The code of the error
     */
    public readonly code?: string,
    /**
     * The source of the error
     */
    public readonly source?: string,
  ) {
    super(message);
    this.name = "DiscoverApiError";
  }
};

/**
 * Function to get the discover results from the API
 * @param params - The search params
 * @param signal - The abort signal
 * @returns The discover results
 */
export async function getDiscoverResults(
  params: DiscoverSearchParams,
  signal?: AbortSignal,
): Promise<DiscoverSearchResponse> {
  /**
   * Create a new URLSearchParams object from the search params
   */
  const searchParams = new URLSearchParams({
    q: params.query,
    category: params.category,
    page: String(params.page ?? 1),
  });

  /**
   * Fetch the discover results from the API
   */
  const response = await fetch(
    `/api/discover?${searchParams.toString()}`,
    {
      signal
    }
  );

  /**
   * If the response is not ok, throw an error
   */
  if(!response.ok) {
    /**
     * The raw error from the response
     */
    let rawError: unknown;

    try {
      /**
       * Parse the error response as JSON
       */
      rawError = await response.json();
    }
    catch (error) {
      /**
       * If the signal is aborted, throw the error
       */
      if (signal?.aborted) {
        throw error;
      }

      /**
       * If the error is not a JSON error, set the raw error to null
       */
      rawError = null;
    }

    /**
     * Parse the error response as a DiscoverApiError
     */
    const parsedError = discoverApiErrorSchema.safeParse(rawError);

    /**
     * The message of the error
     */
    const message = parsedError.success 
                     ? parsedError.data.error 
                     : `Discover search failed: ${response.status}`;

    /**
     * The code of the error
     */
    const code = parsedError.success 
                     ? parsedError.data.code 
                     : undefined;

    /**
     * Throw a new DiscoverApiError with the parsed error data
     */
    throw new DiscoverApiError(
      message,
      response.status,
      code,
      response.headers.get("retry-after") ?? undefined,
    );
  }

  /**
   * Parse the response as JSON
   */
  const rawData: unknown = await response.json();

  /**
   * Parse the response as a DiscoverSearchResponse
   */
  return discoverResponseSchema.parse(rawData);
};













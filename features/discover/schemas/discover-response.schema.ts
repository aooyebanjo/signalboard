import { z } from "zod";

/**
 * Discover technology result schema
 */
export const discoverTechnologyResultSchema = z.object({
  type: z.literal("technology"),
  id: z.string(),
  title: z.string(),
  url: z.string().nullable(),
  score: z.number(),
  commentCount: z.number(),
});

/**
 * Discover developer result schema
 */
export const discoverDeveloperResultSchema = z.object({
  type: z.literal("developer"),
  id: z.string(),
  username: z.string(),
  avatarUrl: z.string(),
  profileUrl: z.string(),
  bio: z.string().nullable(),
});

/**
 * Discover location result schema
 */
export const discoverLocationResultSchema = z.object({
  type: z.literal("location"),
  id: z.string(),
  name: z.string(),
  formattedAddress: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

/**
 * Discover result schema
 */
export const discoverResultSchema = z.discriminatedUnion(
  "type",
  [
    discoverTechnologyResultSchema,
    discoverDeveloperResultSchema,
    discoverLocationResultSchema,
  ],
);

/**
 * Discover next cursor schema, ensures that the next cursor is a positive integer
 */
export const discoverNextCursorSchema = 
  z
   .string()
   .regex(
      /^[1-9]\d*$/, 
      "Cursor must represent a positive integer",
    )
    .refine(
      (value) => Number.isSafeInteger(Number(value)),
      {
        message: "Cursor exceeds the safe integer range",
      }
    );

/**
 * Discover response schema, ensures that the nextCursor is either null or a non-empty string if the hasMore flag is true
 */
export const discoverResponseSchema = z.object({
  results: z.array(discoverResultSchema),
  hasMore: z.boolean(),
  nextCursor: discoverNextCursorSchema.nullable(),
}).refine(
  (data) => {
    return data.hasMore 
             ? data.nextCursor !== null 
             : data.nextCursor === null;
  },
  {
    message: "nextCursor must agree with hasMore",
    path: ["nextCursor"],
  },
);

/**
 * Discover response type
 */
export type DiscoverResponse = z.infer<
  typeof discoverResponseSchema
>;





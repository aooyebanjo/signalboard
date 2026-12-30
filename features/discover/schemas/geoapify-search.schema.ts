import { z } from "zod";

/**
 * Geoapify feature schema
 */
export const geoapifyFeatureSchema = z.object({
  properties: z.object({
    place_id: z.string().optional(),
    name: z.string().optional(),
    formatted: z.string().optional(),
    lat: z.number(),
    lon: z.number(),
  }),
});

/**
 * Geoapify search schema
 */
export const geoapifySearchSchema = z.object({
  features: z.array(geoapifyFeatureSchema),
});

/**
 * Geoapify feature type
 */
export type GeoapifyFeature = z.infer<
  typeof geoapifyFeatureSchema
>;

/**
 * Geoapify search response type
 */
export type GeoapifySearchResponse = z.infer<
  typeof geoapifySearchSchema
>;

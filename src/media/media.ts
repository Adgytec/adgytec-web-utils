import { z } from "zod";

/**
 * Schema validating CDN URLs for the available image size variants.
 */
export const MediaImageSchema = z.object({
    extraSmall: z.url(),
    small: z.url(),
    medium: z.url(),
    large: z.url(),
    extraLarge: z.url(),
});

/**
 * Contains the CDN URLs for the available image size variants.
 */
export type MediaImage = z.infer<typeof MediaImageSchema>;

/**
 * Schema validating CDN URLs for a processed video's HLS manifest and thumbnail.
 */
export const MediaVideoSchema = z.object({
    manifest: z.url(),
    thumbnail: z.url(),
});

/**
 * Contains the CDN URLs for a processed video's HLS manifest and thumbnail.
 */
export type MediaVideo = z.infer<typeof MediaVideoSchema>;

/**
 * Schema validating a media resource response and its available derived representations.
 */
export const MediaResponseSchema = z.object({
    size: z.int(),
    mimeType: z.string(),
    url: z.url(),
    image: MediaImageSchema.optional(),
    video: MediaVideoSchema.optional(),
});

/**
 * Represents a media resource response and its available derived representations.
 */
export type MediaResponse = z.infer<typeof MediaResponseSchema>;

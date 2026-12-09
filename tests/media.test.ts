import assert from "node:assert/strict";
import { test } from "node:test";
import { miscCodes } from "../src/errorCodes";
import { ApplicationError } from "../src/errors";
import {
    type MediaImage,
    MediaImageSchema,
    type MediaResponse,
    MediaResponseSchema,
    type MediaVideo,
    MediaVideoSchema,
} from "../src/media";
import { decodeAPIResponse } from "../src/response";

test("MediaImageSchema validates image size variant URLs and rejects invalid URLs", () => {
    const valid: MediaImage = {
        extraSmall: "https://cdn.example.com/image/123/extra_small",
        small: "https://cdn.example.com/image/123/small",
        medium: "https://cdn.example.com/image/123/medium",
        large: "https://cdn.example.com/image/123/large",
        extraLarge: "https://cdn.example.com/image/123/extra_large",
    };

    assert.deepEqual(MediaImageSchema.parse(valid), valid);

    assert.throws(() =>
        MediaImageSchema.parse({
            ...valid,
            extraSmall: "not-a-url",
        })
    );

    assert.throws(() =>
        MediaImageSchema.parse({
            extraSmall: valid.extraSmall,
            small: valid.small,
            medium: valid.medium,
            large: valid.large,
        })
    );
});

test("MediaVideoSchema validates video manifest and thumbnail URLs and rejects invalid payloads", () => {
    const valid: MediaVideo = {
        manifest: "https://cdn.example.com/playback/hls/123",
        thumbnail: "https://cdn.example.com/video/123/thumbnail",
    };

    assert.deepEqual(MediaVideoSchema.parse(valid), valid);

    assert.throws(() =>
        MediaVideoSchema.parse({
            manifest: "not-a-url",
            thumbnail: valid.thumbnail,
        })
    );

    assert.throws(() =>
        MediaVideoSchema.parse({
            manifest: valid.manifest,
        })
    );
});

test("MediaResponseSchema validates base, image, and video media responses", () => {
    const baseMedia: MediaResponse = {
        size: 4096,
        mimeType: "application/pdf",
        url: "https://cdn.example.com/media/123",
    };
    assert.deepEqual(MediaResponseSchema.parse(baseMedia), baseMedia);

    const imageMedia: MediaResponse = {
        size: 1024,
        mimeType: "image/jpeg",
        url: "https://cdn.example.com/media/123",
        image: {
            extraSmall: "https://cdn.example.com/image/123/extra_small",
            small: "https://cdn.example.com/image/123/small",
            medium: "https://cdn.example.com/image/123/medium",
            large: "https://cdn.example.com/image/123/large",
            extraLarge: "https://cdn.example.com/image/123/extra_large",
        },
    };
    assert.deepEqual(MediaResponseSchema.parse(imageMedia), imageMedia);

    const videoMedia: MediaResponse = {
        size: 2048,
        mimeType: "video/mp4",
        url: "https://cdn.example.com/media/123",
        video: {
            manifest: "https://cdn.example.com/playback/hls/123",
            thumbnail: "https://cdn.example.com/video/123/thumbnail",
        },
    };
    assert.deepEqual(MediaResponseSchema.parse(videoMedia), videoMedia);

    // Rejects non-integer size
    assert.throws(() =>
        MediaResponseSchema.parse({
            ...baseMedia,
            size: 10.5,
        })
    );

    // Rejects invalid primary URL
    assert.throws(() =>
        MediaResponseSchema.parse({
            ...baseMedia,
            url: "/media/123",
        })
    );

    // Rejects invalid nested image payload
    assert.throws(() =>
        MediaResponseSchema.parse({
            ...baseMedia,
            image: {
                extraSmall: "https://cdn.example.com/image/123/extra_small",
            },
        })
    );
});

test("MediaResponseSchema integrates with decodeAPIResponse", async () => {
    const payload: MediaResponse = {
        size: 1024,
        mimeType: "image/png",
        url: "https://cdn.example.com/media/123",
        image: {
            extraSmall: "https://cdn.example.com/image/123/extra_small",
            small: "https://cdn.example.com/image/123/small",
            medium: "https://cdn.example.com/image/123/medium",
            large: "https://cdn.example.com/image/123/large",
            extraLarge: "https://cdn.example.com/image/123/extra_large",
        },
    };

    const response = new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
    });

    const decoded = await decodeAPIResponse(response, MediaResponseSchema);
    assert.deepEqual(decoded, payload);

    const invalidResponse = new Response(
        JSON.stringify({ size: "1024", mimeType: "image/png", url: "bad" }),
        {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }
    );

    await assert.rejects(
        () => decodeAPIResponse(invalidResponse, MediaResponseSchema),
        (err) => {
            assert.equal(err instanceof ApplicationError, true);
            assert.equal(
                (err as ApplicationError).code,
                miscCodes.invalidResponseShape
            );
            return true;
        }
    );
});

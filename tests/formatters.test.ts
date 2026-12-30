import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createFormatters } from "../src/formatters";

Object.defineProperty(globalThis, "navigator", {
    value: { languages: ["en-US", "en-IN", "de-AT"] },
    configurable: true,
});

const {
    currency,
    datetime,
    defaultQualifiedLngFor,
    fileSize,
    number,
    qualifiedLngFor,
} = createFormatters({
    languages: [
        { key: "en", defaultRegion: "GB" },
        { key: "fr", defaultRegion: "FR" },
    ],
    defaultLanguage: "fr",
});

/** `Intl` puts several kinds of spaces between the parts of a number. */
const plain = (text: string) => text.replaceAll(/\s/g, " ");

describe("createFormatters", () => {
    it("prefers the first region of the browser, then the default one", () => {
        assert.equal(qualifiedLngFor("en"), "en-US");
        assert.equal(qualifiedLngFor("fr"), "fr-FR");
        assert.equal(qualifiedLngFor("ja"), "ja");
    });

    it("has a default that does not depend on the browser", () => {
        assert.equal(defaultQualifiedLngFor("en"), "en-GB");
        assert.equal(defaultQualifiedLngFor("ja"), "ja");
    });

    it("formats numbers and money", () => {
        assert.equal(number(1234.5, "en"), "1,234.5");
        assert.equal(plain(number(1234.5, "fr")), "1 234,5");
        assert.equal(plain(number(1234.5)), "1 234,5");
        assert.equal(currency(1234.5, "en", { currency: "USD" }), "$1,234.50");
    });

    it("formats dates", () => {
        const options = { dateStyle: "long", timeZone: "UTC" } as const;
        const date = new Date("2026-12-30T10:00:00Z");
        assert.equal(datetime(date, "en", options), "December 30, 2026");
        assert.equal(
            datetime(date.getTime(), "fr", options),
            "30 décembre 2026"
        );
    });

    it("formats file sizes", () => {
        assert.equal(fileSize(0, "en"), "0 B");
        assert.equal(fileSize(1023, "en"), "1,023 B");
        assert.equal(fileSize(1024, "en"), "1 KB");
        assert.equal(fileSize(20 * 1024 ** 2, "en"), "20 MB");
        assert.equal(fileSize(1.5 * 1024 ** 3, "fr"), "1,5 GB");
        assert.equal(fileSize(2048 * 1024 ** 4, "en"), "2,048 TB");
        for (const size of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
            assert.equal(fileSize(size, "en"), "");
        }
    });
});

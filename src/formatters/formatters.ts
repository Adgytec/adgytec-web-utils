/** A language of an app, with the region that its formats follow by default. */
export interface FormatterLanguage {
    /** Such as `en`. */
    key: string;
    /** Such as `GB`. */
    defaultRegion: string;
}

export interface FormatterOptions {
    languages: readonly FormatterLanguage[];
    /** The language of a format where none is given. */
    defaultLanguage: string;
}

const FILE_SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/** The languages of the browser by their base language, the preferred one first. */
function browserLanguages(): Map<string, string> {
    const languages = new Map<string, string>();
    if (typeof navigator === "undefined") return languages;

    for (const language of navigator.languages ?? []) {
        const [base] = language.split("-");
        if (!languages.has(base)) languages.set(base, language);
    }
    return languages;
}

/**
 * Creates the formatters of an app for its languages. They have the parameters
 * that i18next gives a formatter.
 */
export function createFormatters({
    languages,
    defaultLanguage,
}: FormatterOptions) {
    const preferred = browserLanguages();
    const defaults = new Map(
        languages.map(({ key, defaultRegion }) => [
            key,
            `${key}-${defaultRegion}`,
        ])
    );

    /** The language with its default region, the same on a server and in a browser. */
    const defaultQualifiedLngFor = (lng: string): string =>
        defaults.get(lng) ?? lng;

    /** The language with the region of the browser, or else its default one. */
    const qualifiedLngFor = (lng: string): string =>
        preferred.get(lng) ?? defaultQualifiedLngFor(lng);

    const number = (
        value: number,
        lng: string = defaultLanguage,
        options?: Intl.NumberFormatOptions
    ): string =>
        new Intl.NumberFormat(qualifiedLngFor(lng), options).format(value);

    /** Needs the `currency` option. */
    const currency = (
        value: number,
        lng: string = defaultLanguage,
        options?: Intl.NumberFormatOptions
    ): string => number(value, lng, { style: "currency", ...options });

    const datetime = (
        value: Date | number,
        lng: string = defaultLanguage,
        options?: Intl.DateTimeFormatOptions
    ): string =>
        new Intl.DateTimeFormat(qualifiedLngFor(lng), options).format(value);

    /** A size in bytes in the unit that fits, from B to TB, with 1 KB as 1024 B. */
    const fileSize = (
        bytes: number,
        lng: string = defaultLanguage,
        _options?: unknown
    ): string => {
        if (!Number.isFinite(bytes) || bytes < 0) return "";

        const unit =
            bytes < 1
                ? 0
                : Math.min(
                      Math.floor(Math.log(bytes) / Math.log(1024)),
                      FILE_SIZE_UNITS.length - 1
                  );
        const size = number(bytes / 1024 ** unit, lng, {
            maximumFractionDigits: 2,
        });
        return `${size} ${FILE_SIZE_UNITS[unit]}`;
    };

    return {
        defaultQualifiedLngFor,
        qualifiedLngFor,
        number,
        currency,
        datetime,
        fileSize,
    };
}

# Formatters

Exports from `src/formatters`.

`createFormatters` makes the formatters for numbers, money, dates and file sizes of an app. They use `Intl` and need no library. The app has its own list of languages and passes it:

```ts
export const {
    number,
    currency,
    datetime,
    fileSize,
    qualifiedLngFor,
    defaultQualifiedLngFor,
} = createFormatters({
    languages: [
        { key: "en", defaultRegion: "GB" },
        { key: "fr", defaultRegion: "FR" },
    ],
    defaultLanguage: "fr",
});
```

| Formatter                       | Example, in American English |
| ------------------------------- | ---------------------------- |
| `number(value, lng, options)`   | `1,234.5`                    |
| `currency(value, lng, options)` | `$1,234.50`                  |
| `datetime(value, lng, options)` | `12/30/2026`                 |
| `fileSize(bytes, lng)`          | `20 MB`                      |

- `options` are those of `Intl`. `currency` needs a `currency`.
- The formats follow the region of the browser for a language, or else its `defaultRegion`. `qualifiedLngFor("en")` returns that, such as `en-US`.
- `defaultQualifiedLngFor` uses only the `defaultRegion`, so that a server and a browser render the same.

They have the parameters that i18next gives a formatter, so that translations can use them:

```ts
i18n.services.formatter?.add("number", number);
i18n.services.formatter?.add("currency", currency);
i18n.services.formatter?.add("datetime", datetime);
i18n.services.formatter?.add("filesize", fileSize);
```

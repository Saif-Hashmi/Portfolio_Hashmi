# OG image fonts

These font files are used **only** to draw the social preview images
(`src/app/opengraph-image.tsx`, `src/app/work/[slug]/opengraph-image.tsx`, `src/app/apple-icon.tsx`).
The image generator (`next/og`) can't use the site's `next/font` fonts, so it needs its own copies.

| File | Font | License |
| --- | --- | --- |
| `InstrumentSerif-Regular.woff`, `InstrumentSerif-Italic.woff` | Instrument Serif (latin) | SIL Open Font License 1.1 — © 2022 The Instrument Serif Project Authors |
| `GeistMono-Regular.woff` | Geist Mono 400 (latin) | SIL Open Font License 1.1 — © 2024 The Geist Project Authors |

Copied from the `@fontsource/instrument-serif` and `@fontsource/geist-mono` packages.
If you change the site fonts in `src/app/fonts.ts`, replace these too (use `.woff` or `.ttf`, not `.woff2`).

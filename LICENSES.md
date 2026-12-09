# Licences and third-party notices

This repository mixes course content, site code and brand assets under
different terms. No single licence covers everything.

## Summary

| Material | Licence |
| --- | --- |
| Site code (`src/`, `scripts/`, build configuration) | MIT |
| Course content (`data/`, site copy, documentation) | CC BY 4.0 |
| Brand kit tokens and assets (`src/styles/rdm-tokens.css`, `public/brand/`) | CC BY-NC-SA 4.0 |
| TU/e logo and favicon | Trademark; excluded from the open licences |
| Freepik cover artwork | Excluded; Freepik terms apply |
| Lucide UI icons (dependency) | ISC |
| Avenir Next | Commercial; not included |

## 1. Site code — MIT

The site code (React/TypeScript, scripts and configuration) is licensed under
the MIT License. The full text is in [`LICENSE`](LICENSE).

Copyright (c) 2026 Eindhoven University of Technology.

The MIT licence does not cover course content, brand assets, the TU/e logo,
the Freepik-derived cover artwork or the Avenir Next typeface.

## 2. Course content and documentation — CC BY 4.0

Course content in [`data/`](data), the site copy and the documentation in this
repository are licensed under the Creative Commons Attribution 4.0
International License. The full legal code and preferred attribution are in
[`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

This includes the internal editorial notes stored in `data/`; they are part of
the public repository. Reuse requires attribution and an indication of changes,
as described in the licence. The CC BY 4.0 licence does not cover the brand
assets or third-party material listed below.

## 3. Brand kit and design tokens — CC BY-NC-SA 4.0

The design system is derived from the **“This is RDM” brand kit v1.0.0** by the
TU/e Data Stewards Team.

- Original kit contents (tokens, CSS, documentation, kit-created SVG/PNG assets)
  are licensed **CC BY-NC-SA 4.0**.
- The copied tokens and assets are excluded from the MIT and CC BY 4.0 licences.
- Attribution: see [`ATTRIBUTION.md`](ATTRIBUTION.md).
- The full kit licence and notices are in the brand kit repository; read them
  before reusing the design system elsewhere.

CC BY-NC-SA 4.0 requires attribution, non-commercial use and share-alike for
derivative works. Commercial use requires permission.

## 4. TU/e logo

The TU/e logo is a registered trademark of Eindhoven University of Technology.
It is excluded from the MIT, CC BY 4.0 and CC BY-NC-SA 4.0 licences.

It must not be reused on other sites or in a way that implies official
endorsement without permission from TU/e Communications.

Files affected:

- `public/brand/tue-logo-*.svg`
- `public/brand/favicon.svg`

## 5. Freepik cover artwork

The cover wallpaper was designed by Freepik (<https://www.freepik.com>) and is
excluded from the MIT, CC BY 4.0 and CC BY-NC-SA 4.0 licences. Its use is
governed by Freepik's terms.

It must not be extracted and reused in other projects without confirming the
applicable Freepik licence.

Files affected:

- `public/brand/wallpaper-dark.svg`

## 6. UI icon set — Lucide

Interface icons come from [Lucide](https://lucide.dev), imported through the
`lucide-react` package. Lucide is licensed under the ISC licence. The icons are
a runtime dependency, not copied into this repository.

## 7. Avenir Next

Avenir Next is a commercial typeface from Linotype/Monotype. It is not included.
The stylesheet references it by name and falls back to Avenir, Helvetica Neue,
Arial, sans-serif. Use the exact typeface only on machines where it is licensed.

## 8. Third-party content sources

Some explanatory passages in module M01 are adapted from the **Data Stewardship
Knowledgebase (DSK)** by Luca Visentin and contributors, which is licensed
CC BY 4.0. Attribution and the scope of the adaptation are recorded in
[`ATTRIBUTION.md`](ATTRIBUTION.md).

## 9. QR code destination

The booklet QR code points to a TU/e service (<https://edu.nl/jyu76>). Verify the
destination before printing or distributing it.

## 10. No warranty

The licences above are granted to the extent permitted by law. The brand kit is
an internal working resource, not an official TU/e brand guideline, and is
provided without warranty. For official brand decisions, contact TU/e
Communications. For research data management content, contact the Data Stewards
Team.

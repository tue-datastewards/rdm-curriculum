# Attribution

## Design system

This site uses the **“This is RDM” brand kit**, version 1.0.0, maintained by the
Data Stewards Team, Library and Information Services, Eindhoven University of
Technology.

- Source: brand kit repository, tag `v1.0.0` (commit `f6c074b`)
- Derived from: *Introduction to Research Data Management*, 2nd edition, 2026
  - DOI: <https://doi.org/10.5281/zenodo.15736840>
- Licence: CC BY-NC-SA 4.0 (see [`LICENSES.md`](LICENSES.md))

### What was copied

- `tokens/tokens.css` → `src/styles/rdm-tokens.css` (unmodified)
- `assets/logos/tue-logo-wordmark-purple.svg`
- `assets/logos/tue-logo-wordmark-white.svg`
- `assets/logos/tue-logo-stacked-purple.svg` (also used as `favicon.svg`)
- `assets/qr/qr-rdm-black.svg` → `qr-rdm.svg`
- `assets/icons/icon-wallpaper-tile.svg` → `wallpaper-dark.svg`

### Modification

The wallpaper tile was recoloured for use on the purple hero: its fill was
changed from `#6E4061` (pattern on light) to `#4A133C` (pattern on brand). No
other brand asset was modified.

## UI icons

Interface icons come from [Lucide](https://lucide.dev), used through the
`lucide-react` package under the ISC licence.

## Weather app example

The weather-app wireframe in module M01 uses the light-theme design tokens of
the open-source KNMI app as a visual reference.

- Source: [KNMI-OSS/KNMI-App](https://gitlab.com/KNMI-OSS/KNMI-App/knmi-app-android),
  `ui/theme/Color.kt` and `ui/theme/Theme.kt`
- Licence: EUPL-1.2
- Tokens used: action `#0169DF`, text primary `#003066`, secondary `#476485`,
  outline `#DEE5ED`, surface `#FFFFFF`, medium-clouded day gradient
  `#BAD9EC` → `#80A5C9`, and a 12px card radius.
- The layout, markup and course content are original. No KNMI code or assets
  were copied.

## Course content

Course and module intended learning outcomes and instructional design content
come from the TU/e Research Data Management curriculum team, Library and
Information Services.

- Copyright: © 2026 Eindhoven University of Technology
- Licence: CC BY 4.0 (see [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md))
- Preferred attribution: “TU/e RDM Curriculum” © 2026 Eindhoven University of
  Technology (TU/e Data Stewards Team), licensed CC BY 4.0. Source:
  <https://github.com/tue-datastewards/rdm-curriculum>. Changes indicated.

The original Word templates are not stored in this repository.

## Site code

Site code © 2026 Eindhoven University of Technology, licensed MIT (see
[`LICENSE`](LICENSE)).

## Content sources

Some explanatory passages in module M01 are adapted from the **Data Stewardship
Knowledgebase (DSK)** by Luca Visentin and contributors.

- Source: <https://github.com/MrHedmad/data-stewardship-knowledgebase>
- Licence: CC BY 4.0
- Used for: framing of research data, research data management and the
  researcher's responsibilities in module M01.

The DSK text was paraphrased and adapted for the TU/e course and is not
reproduced verbatim. DSK pages that only collect external course listings were
not used as course content.

## Typeface

Avenir Next is a commercial typeface by Adrian Frutiger and Akira Kobayashi,
published by Linotype/Monotype. It is not included. The site uses the kit's
fallback stack.

## QR code

The booklet QR code points to <https://edu.nl/jyu76>, the extended digital
version of the RDM booklet. Check that the destination is still current before
printing the page.

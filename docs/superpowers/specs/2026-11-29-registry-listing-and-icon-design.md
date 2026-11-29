# Aberration: registry listing, README and icon

Date: 2026-11-29

## Intent

Get the VS Code Marketplace and Open VSX listings ready before the first publish:
complete package metadata, a README that sells the themes, and an icon and banner
drawn from the Aberrant Engineering style guide (Figma "aberrant - Branding",
Style Guide page).

## Goals

- `package.json` carries everything the registries display or link to.
- A 256×256 PNG icon: the Thermal Stripes motif on a Near Black rounded square.
- A Near Black gallery banner so the listing header matches the icon.
- A README written for someone browsing the store, plus a CHANGELOG.

## Non-goals

- Publishing, creating the publisher or namespace, or tokens.
- Changing any theme colours.
- A new logo or a change to the brand system.

## Anti-goals

- An icon that strays from the guide's geometry or colours (skew, proportions,
  radius and the three hex values come straight from the Figma component).
- Broken images on the store page.

## Approaches (icon)

1. **Thermal Stripes on Near Black (chosen).** Bold and legible at 64–128px, says
   "colour theme", and stays distinct from the company monogram.
2. "Premium Enclosed Light" `ae` monogram: most on-brand, but identifies the company,
   not this extension.
3. Minimal Lockup in a square: recommended by the guide for app icons, but at ~4:1 it
   becomes a thin band and the `ae` is unreadable at 64px.

## Design

**Icon.** Source `images/icon.svg`, rendered to `images/icon.png` (256×256).
Near Black `#191918` rounded square; three stripes in `#D78E38`, `#E76725`,
`#EA2D3A`, using the Figma component's skew (matrix `1 0 -0.342 0.94`), bar
proportions and corner radius, scaled up and optically centred.

**package.json.**
- `repository`, `homepage` (`…#readme`) and `bugs` point to
  `github.com/matthewatkins/aberration-theme`. `publisher` stays `aberrant-engineering`.
- `icon: "images/icon.png"`, `galleryBanner: { color: "#191918", theme: "dark" }`.
- A sharper `description` and more keywords (cream, amber, warm, brand).
- Drop `--allow-missing-repository` from the `package` script.

**README.** A short pitch, what each theme looks like, an install section
(Marketplace, Open VSX, `ext install`), a palette table and the existing development
notes. Screenshots go in `images/screenshots/` and are referenced by relative path;
vsce rewrites them to GitHub URLs once `repository` is set. Until the user captures
them, the screenshot section is left as an HTML comment so no broken images appear.

**CHANGELOG.md.** A 0.1.x entry describing what is in the first release
(the Marketplace shows this in a Changelog tab).

**.vscodeignore.** Ship `images/icon.png`. Exclude `images/icon.svg` and
`images/screenshots/**` from the .vsix.

## Left to the builder

- How to rasterise the SVG (whatever tool is on the machine; record the command).
- Exact README wording and keyword list.
- Whether a test checks that the icon exists and the metadata fields are present.

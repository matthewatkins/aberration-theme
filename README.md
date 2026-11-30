# Aberration

Dark and light color themes for VS Code in the Aberrant Engineering palette. The text is a green-tinted cream. The accents are amber, orange and red, like the brand's thermal stripes, with blue, teal and green for the rest of your code. Syntax colors are strong and comments stay quiet, so the code reads first.

## Themes

- **Aberration Dark**: a calm blue-grey editor (`#111319`) with cream text. Keywords are gold, declarations teal, functions blue, strings green and numbers orange.
- **Aberration Light**: the editor sits on the brand's cream (`#EEFCDC`) with near-black text. It uses the same hues, darkened just enough to read clearly on cream.

<!--
Screenshots: capture them into images/screenshots/, then remove this comment.

![Aberration Dark](images/screenshots/dark.png)
![Aberration Light](images/screenshots/light.png)
-->

## Install

1. Open the Extensions view in VS Code (or VSCodium, Cursor, Windsurf and other editors that use [Open VSX](https://open-vsx.org/)).
2. Search for **Aberration** and install it, or run `ext install aberrant-engineering.aberration-theme` from Quick Open.
3. Run **Preferences: Color Theme** and pick **Aberration Dark** or **Aberration Light**.

## Palette

| Color | Hex | Used for |
| --- | --- | --- |
| Cream | `#EEFCDC` | Dark text, light background |
| Near Black | `#191918` | Icon and store banner |
| Amber | `#D78E38` | Cursor, find matches, buttons, active tabs |
| Orange | `#E76725` | Numbers and constants |
| Red | `#EA2D3A` | Errors, deletions |
| Blue | `#4D89C4` | Functions |
| Teal | `#44A8B6` | Declarations (types use a lighter teal) |
| Green | `#5AB977` | Strings, additions |

These are the Dark values. Light uses darker shades of the same hues.

## Development

Both themes are generated from role-based palettes in `src/palettes/`. Edit a palette, never the files in `themes/`.

```sh
pnpm build    # regenerate themes/*.json
pnpm test     # golden, contrast and freshness checks
pnpm icon     # regenerate images/icon.svg and icon.png (needs ImageMagick)
pnpm package  # build a .vsix for the Marketplace and Open VSX
```

Press F5 in VS Code to preview the themes in an Extension Development Host.

## License

MIT © Aberrant Engineering LLC

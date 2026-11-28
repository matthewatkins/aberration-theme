# Aberration: single palette build + light theme

Date: 2026-11-28

## Intent

Aberration is a VS Code theme built on the Aberrant Engineering brand palette
(cream `#EEFCDC`, near-black, thermal stripes amber `#D78E38` / orange `#E76725` /
red `#EA2D3A`, plus blue `#4D89C4`, teal `#44A8B6`, green `#5AB977`). The dark
theme has been tuned by eye in the Extension Development Host and is now liked.
The next step is a light theme on the brand's cream background, without
maintaining two hand-edited JSON files.

## Goals

- One source of truth: a palette file that names every colour once per variant
  (dark, light), and a build script that generates both theme JSON files.
- The generated dark theme is **identical** to the current
  `themes/aberration-color-theme.json` (same keys, same values). Nothing the user
  tuned changes.
- A light theme ("Aberration Light") on a cream editor background, registered in
  `package.json` as `vs` and previewable through the existing F5 launch config.

## Non-goals

- Re-tuning the dark theme.
- Actually publishing. This round ends at a `.vsix` that would publish cleanly; it does not publish.
- Extension icon and marketplace imagery.
- Theming UI areas the dark theme does not theme yet.

## Anti-goals

- Light syntax colours that are washed out or pastel. The user rejected pastel and
  pink-reading mixes in dark; light must use the original hues at full strength,
  darkened only as much as contrast on cream requires.
- A light theme that is near-white with a cream accent. The editor itself is cream.
- Any change in dark output caused by the refactor.

## Constraints

- No dependencies, including dev dependencies. The build script is plain Node
  (`node build.mjs`, exposed as `pnpm build`). Tests use Node's built-in runner
  (`node --test`, exposed as `pnpm test`). The project uses pnpm, not npm.
- A `.vscodeignore` keeps source, tests, docs and specs out of the packaged `.vsix`.
- Vite+ was considered (the user's usual lint, format and test tooling) and deferred as unnecessary
  for about three small files. Nothing in the layout should prevent adding it later.
- Generated theme files are committed (VS Code loads them directly).
- The palette is expressed by **role** (e.g. `bg.editor`, `fg.muted`,
  `syntax.keyword`, `bracket[1..6]`), and the theme template maps VS Code keys and
  TextMate scopes to roles. Alpha variants (e.g. amber at 25%) are expressed as
  role + alpha, not as new raw hexes.

## Approaches considered

- **A. Palette file + small Node build script (chosen).** One place for every
  change; dark and light cannot drift; no dependencies.
- B. Two hand-edited JSON files. No setup, but every fix is made twice and they
  drift.
- C. A theme-generator library. Adds dependencies and conventions that are more
  than a two-variant theme needs.

## Decisions made with the user (dark theme, carried into the palette as-is)

- Backgrounds are blue-grey for comfort: editor `#111319`, sidebar `#13151C`,
  tabs/widgets `#15171F`, edges `#0D0F13`.
- Sidebar text is muted (`#80887A`, cream mixed toward the background).
- Control keywords are gold `#D4A84B`; declarations (`const`, `async`, `new`, `=>`) are
  teal `#44A8B6`; types are light teal `#7CC5CF`; functions are blue; methods are sky
  `#7DACCB`; parameters are amber italic; properties are `#AABBBA`; strings are green;
  numbers and constants are orange; `this` is red italic; regex and escapes are olive
  `#99A358`.
- Comments are deliberately dull (`#555C6B`) so they recede.
- The selection is solid sage `#3C4E38`. Find matches stay amber.
- Brackets use vibrant original colours, cycling amber, red, green, blue, teal and orange.

## Light theme direction

- **Background:** the editor is cream. Start from `#EEFCDC`, or from the greener
  hero `#E4F8D5` if `#EEFCDC` looks too yellow behind text. Mirror the dark
  layering: the sidebar and tabs sit a hair off the editor, and the edges (activity
  bar, title bar, status bar) are the strongest step.
- **Text:** near-black from the brand (around `#1D1D1B`), with no blue cast.
- **Syntax:** each role uses the same hue as in dark, darkened until it reaches at
  least 4.5:1 contrast on the editor background. Comments stay deliberately dull
  (about 2.8:1, as in dark).
- **Selection:** a sage tint, the light-mode counterpart of `#3C4E38`. Find
  matches stay amber.
- **Brackets:** the same six-colour cycle, darkened only as needed to read on cream.
- **Terminal ANSI:** darkened variants suitable for a cream background. White and
  bright white map to dark text tones.

## Final step: publish-ready tidy-up

The goal is that `pnpm dlx @vscode/vsce package --no-dependencies` produces one `.vsix` with no
warnings, and that the same file can later be uploaded to both the VS Code Marketplace
(`vsce publish --packagePath`) and Open VSX (`ovsx publish`).

- `package.json`: the real `publisher` (it must match the publisher ID on both registries), a
  description without "Firewatch", a `repository` field, a `license` field and `keywords`.
- `LICENSE` file and a short `README.md` covering what the theme is, both variants, and
  screenshots added later.
- `pnpm package` script wrapping the vsce command above.
- **The user decides:** the publisher ID, the license, and the repository URL. Ask at
  this step; don't guess.

## Left to the builder

- The exact light hex values, chosen by contrast checks against the rules above.
  The user will then tune them by eye, as was done for dark.
- The file layout (e.g. `src/palette.mjs`, `src/template.mjs`, `build.mjs`) and
  role names.
- The verification step: a `node --test` test that the generated dark JSON deep-equals
  the committed pre-refactor file, plus a test that the light syntax roles meet their
  contrast floors.

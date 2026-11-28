# Aberration

Dark and light color themes for VS Code, built on the Aberrant Engineering palette: a green-tinted cream, near-black, and the amber, orange and red thermal stripes, with blue, teal and green.

- **Aberration Dark**: a dark theme on calm blue-grey backgrounds.
- **Aberration Light**: a light theme on the brand's cream.

<!-- Screenshots coming soon. -->

## Development

Both themes are generated from role-based palettes in `src/palettes/`. Edit a palette, never the files in `themes/`.

```sh
pnpm build    # regenerate themes/*.json
pnpm test     # golden, contrast and freshness checks
pnpm package  # build a .vsix for the Marketplace and Open VSX
```

Press F5 in VS Code to preview the themes in an Extension Development Host.

## License

MIT

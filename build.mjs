// Generate themes/*.json from the palettes. Run with `pnpm build`.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildTheme } from "./src/template.mjs";
import dark from "./src/palettes/dark.mjs";
import light from "./src/palettes/light.mjs";

export const targets = [
  { palette: dark, file: "themes/aberration-dark-color-theme.json" },
  { palette: light, file: "themes/aberration-light-color-theme.json" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const { palette, file } of targets) {
    writeFileSync(new URL(file, import.meta.url), JSON.stringify(buildTheme(palette), null, 2) + "\n");
    console.log(`wrote ${file}`);
  }
}

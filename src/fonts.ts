import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

// Inter from @fontsource/inter, pinned to an exact version: a font change shifts
// text metrics and line wraps, so treat a bump like a renderer change.
// fonts.browser.ts replaces this file in the browser build (dist/browser/).
const fontFile = (name: string) =>
  createRequire(import.meta.url).resolve(`@fontsource/inter/files/${name}`);

// Satori matches one font per family/weight/style and falls back per glyph to other families.
const subsets = [
  ["latin", "Inter"],
  ["cyrillic", "Inter Cyrillic"],
  ["cyrillic-ext", "Inter Cyrillic Ext"],
] as const;
const weights = [400, 600] as const;

let fontCache: Promise<any[]> | null = null;
export function loadFonts() {
  fontCache ??= Promise.all(
    subsets.flatMap(([subset, name]) =>
      weights.map(async (weight) => ({
        name,
        data: await readFile(fontFile(`inter-${subset}-${weight}-normal.woff`)),
        weight,
        style: "normal",
      })),
    ),
  );
  return fontCache;
}

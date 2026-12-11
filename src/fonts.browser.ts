// The browser build's fonts.ts: the same Inter files, embedded in the bundle as bytes
// (esbuild's binary loader), since a browser has no node_modules to read them from.
import latin400 from "@fontsource/inter/files/inter-latin-400-normal.woff";
import latin600 from "@fontsource/inter/files/inter-latin-600-normal.woff";
import cyrillic400 from "@fontsource/inter/files/inter-cyrillic-400-normal.woff";
import cyrillic600 from "@fontsource/inter/files/inter-cyrillic-600-normal.woff";
import cyrillicExt400 from "@fontsource/inter/files/inter-cyrillic-ext-400-normal.woff";
import cyrillicExt600 from "@fontsource/inter/files/inter-cyrillic-ext-600-normal.woff";

const fonts = Promise.resolve([
  { name: "Inter", data: latin400, weight: 400, style: "normal" },
  { name: "Inter", data: latin600, weight: 600, style: "normal" },
  { name: "Inter Cyrillic", data: cyrillic400, weight: 400, style: "normal" },
  { name: "Inter Cyrillic", data: cyrillic600, weight: 600, style: "normal" },
  { name: "Inter Cyrillic Ext", data: cyrillicExt400, weight: 400, style: "normal" },
  { name: "Inter Cyrillic Ext", data: cyrillicExt600, weight: 600, style: "normal" },
] as const);
export const loadFonts = () => fonts;

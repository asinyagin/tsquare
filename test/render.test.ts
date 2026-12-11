/** Rendering and links: the shipped examples draw, and link encoding round-trips. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { compileWireframe, renderWireframe } from "../src/compile.js";
import { boardLayout } from "../src/render.js";
import { MAX_SHARED_TEXT, decodeWireframe, encodeWireframe } from "../src/share.js";
import { board, list, read } from "./helpers.js";

test("every example renders to SVG and PNG", async () => {
  for (const f of list("examples", ".tsq")) {
    const svg = await renderWireframe(read(f), { format: "svg" });
    assert.match(String(svg), /^<svg /, f);
  }
  const png = await renderWireframe(read("examples/sign-in.tsq"), { format: "png", scale: 1 });
  assert.deepEqual([...(png as Uint8Array).subarray(1, 4)], [0x50, 0x4e, 0x47]); // "PNG"
});

test("Russian labels draw real glyphs in regular and semibold text, not missing-glyph boxes", async () => {
  // Satori draws a character missing from every loaded font with the font's .notdef outline;
  // a private-use code point is never in Inter, so it stands in for "missing".
  const glyphShape = async (component: string, ch: string) => {
    const svg = String(await renderWireframe(board(`${component} "${ch}"`)));
    const paths = [...svg.matchAll(/<path[^>]*\bd="([^"]+)"/g)].map((m) => m[1]);
    const nums = paths.at(-1)!.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
    const [x0, y0] = nums;
    return nums.map((n, i) => Math.round((n - (i % 2 === 0 ? x0 : y0)) * 10) / 10).join(",");
  };
  for (const component of ["text", "button"]) {
    const missing = await glyphShape(component, "\uE000");
    for (const ch of ["П", "р", "и", "в", "е", "т", "Я", "Ё", "ё"]) {
      assert.notEqual(await glyphShape(component, ch), missing, `${component} "${ch}"`);
    }
  }
  const png = await renderWireframe(board('text "Привет, мир!"', 'button "Войти" primary'), { format: "png", scale: 1 });
  assert.deepEqual([...(png as Uint8Array).subarray(1, 4)], [0x50, 0x4e, 0x47]); // "PNG"
});

test("the browser build renders Russian labels like Node (needs npm run build)", async () => {
  const browserBuild = "../dist/browser/index.js";
  const browser: typeof import("../src/index.js") = await import(browserBuild);
  const text = 'board "Демо"\n  screen phone "Вход"\n    text "Привет, мир!"\n    button "Войти" primary\n';
  assert.equal(await browser.renderWireframe(text), await renderWireframe(text));
});

test("invalid text throws with line-numbered problems", async () => {
  await assert.rejects(renderWireframe("board\n  screen phone\n    buton"), /line 3: unknown component "buton"/);
});

test("boardLayout places each screen inside the board", () => {
  const { spec } = compileWireframe(read("examples/notes-mobile.tsq"));
  const { width, height, items } = boardLayout(spec!);
  assert.ok(items.length > 1);
  for (const it of items) assert.ok(it.x >= 0 && it.y >= 0 && it.x + it.width <= width && it.y + it.height <= height);
});

test("link encoding round-trips text, including non-ASCII", () => {
  const text = 'board "Café ☕"\n  screen phone "Ünïcode — ok"\n    text "日本語"\n';
  const data = encodeWireframe(text);
  assert.match(data, /^y[A-Za-z0-9_-]+$/);
  assert.equal(decodeWireframe(data), text);
});

test("links reject an unknown prefix and oversized text", () => {
  assert.throws(() => decodeWireframe("xABC"), /unknown encoding/);
  assert.throws(() => decodeWireframe(encodeWireframe("x".repeat(MAX_SHARED_TEXT + 1))));
});

test("brand logos draw their own shape, not a Lucide icon or the fallback", async () => {
  const draw = async (line: string) => String(await renderWireframe(board(line)));
  const [github, x, lucideX] = await Promise.all([draw("icon brand-github size=40"), draw("icon brand-x size=40"), draw("icon x size=40")]);
  assert.notEqual(github, x);
  assert.notEqual(x, lucideX); // brand-x is the logo, x stays the close icon
});

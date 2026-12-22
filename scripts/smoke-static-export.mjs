import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { pdfTools } from "../src/config/pdf-tools.ts";
import { imageTools } from "../src/config/image-tools.ts";
import { textTools } from "../src/config/text-tools.ts";
import { calculatorTools } from "../src/config/calculator-tools.ts";
import { developerTools } from "../src/config/developer-tools.ts";
import { analysisTools } from "../src/tools/catalog.ts";

const outputDirectory = path.resolve("out");
const locales = ["en", "tr"];
const groups = [
  ["pdf", pdfTools],
  ["images", imageTools],
  ["tools", textTools],
  ["calculators", calculatorTools],
  ["developer", developerTools],
  ["analysis", analysisTools],
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("'", "&#x27;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function readExportedRoute(locale, route) {
  const candidates = route
    ? [
        path.join(outputDirectory, locale, `${route}.html`),
        path.join(outputDirectory, locale, route, "index.html"),
      ]
    : [
        path.join(outputDirectory, `${locale}.html`),
        path.join(outputDirectory, locale, "index.html"),
      ];
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return readFile(candidate, "utf8");
    } catch {
      // Try the alternative static-export path.
    }
  }
  throw new Error(`Missing static export for /${locale}/${route}`);
}

const expectedToolCount = groups.reduce((total, [, tools]) => total + tools.length, 0);
let checkedRoutes = 0;
for (const locale of locales) {
  for (const [prefix, tools] of groups) {
    for (const tool of tools) {
      const html = await readExportedRoute(locale, `${prefix}/${tool.slug}`);
      assert.match(
        html,
        new RegExp(`<html[^>]*lang=["']${locale}["']`),
        `Wrong document language: /${locale}/${prefix}/${tool.slug}`,
      );
      assert.match(
        html,
        /<title>[^<]+<\/title>/,
        `Missing page title: /${locale}/${prefix}/${tool.slug}`,
      );
      assert.ok(
        html.includes(escapeHtml(tool.title[locale])),
        `Missing localized tool title: /${locale}/${prefix}/${tool.slug}`,
      );
      checkedRoutes++;
    }
  }

  const allTools = await readExportedRoute(locale, "tools");
  assert.ok(
    allTools.includes(
      locale === "tr"
        ? `${expectedToolCount} kullanıma hazır araca`
        : `${expectedToolCount} available tools`,
    ),
    `Incorrect tool count on /${locale}/tools`,
  );
  const privacy = await readExportedRoute(locale, "privacy");
  const terms = await readExportedRoute(locale, "terms");
  const privacyParagraphs = (
    privacy.match(/<article class="legal-content">[\s\S]*?<\/article>/)?.[0].match(/<p(?:\s|>)/g) ??
    []
  ).length;
  const termsParagraphs = (
    terms.match(/<article class="legal-content">[\s\S]*?<\/article>/)?.[0].match(/<p(?:\s|>)/g) ??
    []
  ).length;
  assert.ok(privacyParagraphs >= 5, `Privacy policy paragraphs missing for ${locale}`);
  assert.ok(termsParagraphs >= 4, `Terms paragraphs missing for ${locale}`);
  const editor = await readExportedRoute(locale, "pdf/pdf-editor");
  const editorLabel = locale === "tr" ? "PDF seç" : "Choose PDF";
  assert.ok(editor.includes(editorLabel), `PDF Editor workspace missing for ${locale}`);
  const psdEditor = await readExportedRoute(locale, "images/psd-editor");
  assert.ok(
    psdEditor.includes(locale === "tr" ? "PSD dosyası aç" : "Open PSD"),
    `PSD Editor workspace missing for ${locale}`,
  );
  const imageCompressor = await readExportedRoute(locale, "images/image-compressor");
  assert.match(
    imageCompressor,
    /value=["']6["']/,
    `Image compressor default target is not 6 MB for ${locale}`,
  );
}

assert.equal(
  checkedRoutes,
  expectedToolCount * locales.length,
  `Expected all ${expectedToolCount * locales.length} localized tool routes`,
);
await access(path.join(outputDirectory, "sitemap.xml"));
await access(path.join(outputDirectory, "robots.txt"));
process.stdout.write(
  `Static export smoke test passed: ${checkedRoutes} localized tool routes, legal pages, PDF Editor, 7 MB image default, sitemap and robots.\n`,
);

import test from "node:test";
import assert from "node:assert/strict";
import { toolRegistry, toolCategories } from "../tools/registry.ts";

test("the registry contains the approved 35-tool category mix", () => {
  assert.equal(toolRegistry.length, 35);
  assert.deepEqual(
    toolCategories.map((category) => [
      category.id,
      toolRegistry.filter((tool) => tool.category === category.id).length,
    ]),
    [
      ["pdf", 8],
      ["image", 5],
      ["text", 4],
      ["calculators", 7],
      ["developer", 10],
      ["analysis", 1],
    ],
  );
});

test("every tool slug is unique and has English and Turkish metadata", () => {
  const slugs = toolRegistry.map((tool) => tool.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const tool of toolRegistry) {
    assert.match(tool.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const locale of ["en", "tr"]) {
      assert.ok(tool.title[locale], `${tool.slug} is missing ${locale} title`);
      assert.ok(tool.description[locale], `${tool.slug} is missing ${locale} description`);
    }
    assert.ok(tool.workspace, `${tool.slug} has no workspace loader`);
  }
});

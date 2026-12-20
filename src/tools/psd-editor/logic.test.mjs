import test from "node:test";
import assert from "node:assert/strict";
import { readPsd, writePsd } from "ag-psd";
import { flattenLayers, patchLayerTree } from "./logic.ts";

test("flattenLayers preserves layer order and nesting depth", () => {
  const nested = { name: "Nested" };
  const group = { name: "Group", children: [nested] };
  const root = { name: "Root" };

  assert.deepEqual(
    flattenLayers([root, group]).map(({ layer, depth }) => [layer.name, depth]),
    [
      ["Root", 0],
      ["Group", 0],
      ["Nested", 1],
    ],
  );
});

test("flattenLayers returns an empty list for missing layers", () => {
  assert.deepEqual(flattenLayers(undefined), []);
});

test("patchLayerTree updates a nested target without mutating the original tree", () => {
  const target = { name: "Target", hidden: false };
  const sibling = { name: "Sibling" };
  const group = { name: "Group", children: [target, sibling] };
  const original = [group];

  const result = patchLayerTree(original, target, { hidden: true, opacity: 0.5 });

  assert.equal(result.selected?.hidden, true);
  assert.equal(result.selected?.opacity, 0.5);
  assert.equal(result.layers[0].children[0].hidden, true);
  assert.equal(result.layers[0].children[1], sibling);
  assert.equal(original[0], group);
  assert.equal(original[0].children[0], target);
  assert.equal(target.hidden, false);
});

test("patchLayerTree returns no selected layer when the target is absent", () => {
  const existing = { name: "Existing" };
  const result = patchLayerTree([existing], { name: "Missing" }, { hidden: true });

  assert.equal(result.selected, null);
  assert.deepEqual(result.layers, [existing]);
  assert.equal(result.layers[0], existing);
});

test("PSD documents survive a basic write/read round trip", () => {
  const source = {
    width: 8,
    height: 6,
    children: [
      {
        name: "Round-trip layer",
        left: 0,
        top: 0,
        right: 8,
        bottom: 6,
      },
    ],
  };

  const bytes = writePsd(source);
  const restored = readPsd(bytes, {
    skipLayerImageData: true,
    skipCompositeImageData: true,
    skipThumbnail: true,
  });

  assert.equal(restored.width, source.width);
  assert.equal(restored.height, source.height);
  assert.equal(restored.children?.[0]?.name, "Round-trip layer");
});

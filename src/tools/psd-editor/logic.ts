import type { Psd } from "ag-psd";

export type PsdLayer = NonNullable<Psd["children"]>[number];
export type FlattenedPsdLayer = {
  layer: PsdLayer;
  depth: number;
};

export function flattenLayers(
  layers: PsdLayer[] | undefined,
  depth = 0,
): FlattenedPsdLayer[] {
  return (layers ?? []).flatMap((layer) => [
    { layer, depth },
    ...flattenLayers(layer.children, depth + 1),
  ]);
}

export function patchLayerTree(
  items: PsdLayer[] | undefined,
  target: PsdLayer,
  patch: Partial<PsdLayer>,
): {
  layers: PsdLayer[];
  selected: PsdLayer | null;
} {
  let selected: PsdLayer | null = null;

  const layers = (items ?? []).map((layer) => {
    if (layer === target) {
      selected = { ...layer, ...patch };
      return selected;
    }

    if (layer.children) {
      const nested = patchLayerTree(layer.children, target, patch);
      if (nested.selected) {
        selected = nested.selected;
        return { ...layer, children: nested.layers };
      }
    }

    return layer;
  });

  return { layers, selected };
}

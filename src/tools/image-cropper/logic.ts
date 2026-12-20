export type CropRectangle = { x: number; y: number; w: number; h: number };

export function normalizeCropRectangle(
  crop: CropRectangle,
  imageWidth: number,
  imageHeight: number,
): CropRectangle {
  const x = Math.max(0, Math.min(imageWidth - 1, Math.round(crop.x)));
  const y = Math.max(0, Math.min(imageHeight - 1, Math.round(crop.y)));
  const w = Math.max(1, Math.min(imageWidth - x, Math.round(crop.w)));
  const h = Math.max(1, Math.min(imageHeight - y, Math.round(crop.h)));

  return { x, y, w, h };
}

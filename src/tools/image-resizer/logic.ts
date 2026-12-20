export function heightForWidth(
  nextWidth: number,
  sourceWidth: number,
  sourceHeight: number,
): number {
  return Math.max(1, Math.round((nextWidth * sourceHeight) / sourceWidth));
}

export function widthForHeight(
  nextHeight: number,
  sourceWidth: number,
  sourceHeight: number,
): number {
  return Math.max(1, Math.round((nextHeight * sourceWidth) / sourceHeight));
}

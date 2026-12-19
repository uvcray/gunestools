import { ImageCompressorMeta } from "../tools/image-compressor/meta.ts";
import { ImageResizerMeta } from "../tools/image-resizer/meta.ts";
import { ImageConverterMeta } from "../tools/image-converter/meta.ts";
import { ImageCropperMeta } from "../tools/image-cropper/meta.ts";
import { PsdEditorMeta } from "../tools/psd-editor/meta.ts";
import { ColorPickerMeta } from "../tools/color-picker/meta.ts";
import { QrCodeScannerMeta } from "../tools/qr-code-scanner/meta.ts";
import { ImageMetadataCleanerMeta } from "../tools/image-metadata-cleaner/meta.ts";
import { HeicToJpgMeta } from "../tools/heic-to-jpg/meta.ts";

export const imageTools = [
  ImageCompressorMeta,
  ImageResizerMeta,
  ImageConverterMeta,
  ImageCropperMeta,
  PsdEditorMeta,
  ColorPickerMeta,
  QrCodeScannerMeta,
  ImageMetadataCleanerMeta,
  HeicToJpgMeta,
] as const;

export function getImageTool(slug: string) {
  return imageTools.find((tool) => tool.slug === slug);
}

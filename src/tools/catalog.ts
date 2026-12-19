import { PdfMergerMeta } from "./pdf-merger/meta.ts";
import { PdfSplitterMeta } from "./pdf-splitter/meta.ts";
import { PdfCompressorMeta } from "./pdf-compressor/meta.ts";
import { PdfEditorMeta } from "./pdf-editor/meta.ts";
import { PdfTextExtractorMeta } from "./pdf-text-extractor/meta.ts";
import { TextToPdfMeta } from "./text-to-pdf/meta.ts";
import { PdfRotateMeta } from "./pdf-rotate/meta.ts";
import { PdfToImageMeta } from "./pdf-to-image/meta.ts";
import { ImageToPdfMeta } from "./image-to-pdf/meta.ts";
import { ImageCompressorMeta } from "./image-compressor/meta.ts";
import { ImageResizerMeta } from "./image-resizer/meta.ts";
import { ImageConverterMeta } from "./image-converter/meta.ts";
import { ImageCropperMeta } from "./image-cropper/meta.ts";
import { PsdEditorMeta } from "./psd-editor/meta.ts";
import { ColorPickerMeta } from "./color-picker/meta.ts";
import { QrCodeScannerMeta } from "./qr-code-scanner/meta.ts";
import { ImageMetadataCleanerMeta } from "./image-metadata-cleaner/meta.ts";
import { HeicToJpgMeta } from "./heic-to-jpg/meta.ts";
import { WordCounterMeta } from "./word-counter/meta.ts";
import { CaseConverterMeta } from "./case-converter/meta.ts";
import { TextDiffMeta } from "./text-diff/meta.ts";
import { TextCleanerMeta } from "./text-cleaner/meta.ts";
import { FinancialCalculatorsMeta } from "./financial-calculators/meta.ts";
import { DateDifferenceCalculatorMeta } from "./date-difference-calculator/meta.ts";
import { CompoundInterestCalculatorMeta } from "./compound-interest-calculator/meta.ts";
import { UnitConverterMeta } from "./unit-converter/meta.ts";
import { AgeCalculatorMeta } from "./age-calculator/meta.ts";
import { LoanCalculatorMeta } from "./loan-calculator/meta.ts";
import { BusinessDaysCalculatorMeta } from "./business-days-calculator/meta.ts";
import { TimeDurationCalculatorMeta } from "./time-duration-calculator/meta.ts";
import { JsonFormatterMeta } from "./json-formatter/meta.ts";
import { Base64EncoderDecoderMeta } from "./base64-encoder-decoder/meta.ts";
import { UrlEncoderDecoderMeta } from "./url-encoder-decoder/meta.ts";
import { CsvJsonConverterMeta } from "./csv-json-converter/meta.ts";
import { QrCodeGeneratorMeta } from "./qr-code-generator/meta.ts";
import { PasswordGeneratorMeta } from "./password-generator/meta.ts";
import { UuidGeneratorMeta } from "./uuid-generator/meta.ts";
import { Sha256HashMeta } from "./sha256-hash/meta.ts";
import { JwtDecoderMeta } from "./jwt-decoder/meta.ts";
import { TimestampConverterMeta } from "./timestamp-converter/meta.ts";
import { RegexTesterMeta } from "./regex-tester/meta.ts";

export const pdfTools = [
  PdfMergerMeta,
  PdfSplitterMeta,
  PdfCompressorMeta,
  PdfEditorMeta,
  PdfTextExtractorMeta,
  TextToPdfMeta,
  PdfRotateMeta,
  PdfToImageMeta,
  ImageToPdfMeta,
] as const;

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

export const textTools = [
  WordCounterMeta,
  CaseConverterMeta,
  TextDiffMeta,
  TextCleanerMeta,
] as const;

export const calculatorTools = [
  FinancialCalculatorsMeta,
  DateDifferenceCalculatorMeta,
  CompoundInterestCalculatorMeta,
  UnitConverterMeta,
  AgeCalculatorMeta,
  LoanCalculatorMeta,
  BusinessDaysCalculatorMeta,
  TimeDurationCalculatorMeta,
] as const;

export const developerTools = [
  JsonFormatterMeta,
  Base64EncoderDecoderMeta,
  UrlEncoderDecoderMeta,
  CsvJsonConverterMeta,
  QrCodeGeneratorMeta,
  PasswordGeneratorMeta,
  UuidGeneratorMeta,
  Sha256HashMeta,
  JwtDecoderMeta,
  TimestampConverterMeta,
  RegexTesterMeta,
] as const;

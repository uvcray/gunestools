import { PdfMergerMeta } from "./pdf-merger/meta.ts";
import { PdfSplitterMeta } from "./pdf-splitter/meta.ts";
import { PdfCompressorMeta } from "./pdf-compressor/meta.ts";
import { PdfEditorMeta } from "./pdf-editor/meta.ts";
import { PdfTextExtractorMeta } from "./pdf-text-extractor/meta.ts";
import { PdfRotateMeta } from "./pdf-rotate/meta.ts";
import { PdfToImageMeta } from "./pdf-to-image/meta.ts";
import { ImageToPdfMeta } from "./image-to-pdf/meta.ts";
import { ImageCompressorMeta } from "./image-compressor/meta.ts";
import { ImageResizerMeta } from "./image-resizer/meta.ts";
import { ImageConverterMeta } from "./image-converter/meta.ts";
import { PsdEditorMeta } from "./psd-editor/meta.ts";
import { ImageMetadataCleanerMeta } from "./image-metadata-cleaner/meta.ts";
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
import { JsonFormatterMeta } from "./json-formatter/meta.ts";
import { Base64EncoderDecoderMeta } from "./base64-encoder-decoder/meta.ts";
import { CsvJsonConverterMeta } from "./csv-json-converter/meta.ts";
import { QrToolsMeta } from "./qr-code-tools/meta.ts";
import { PasswordGeneratorMeta } from "./password-generator/meta.ts";
import { UuidGeneratorMeta } from "./uuid-generator/meta.ts";
import { Sha256HashMeta } from "./sha256-hash/meta.ts";
import { JwtDecoderMeta } from "./jwt-decoder/meta.ts";
import { TimestampConverterMeta } from "./timestamp-converter/meta.ts";
import { RegexTesterMeta } from "./regex-tester/meta.ts";
import { CvrDropAnalysisMeta } from "./cvr-drop-analysis/meta.ts";
import { AbTestJudgeMeta } from "./ab-test-judge/meta.ts";
import { ProfitabilityAnalysisMeta } from "./profitability-analysis/meta.ts";
import { SearchGapAnalyzerMeta } from "./search-gap-analyzer/meta.ts";
import { DarkPatternAuditorMeta } from "./dark-pattern-auditor/meta.ts";
import { DataMergerMeta } from "./data-merger/meta.ts";

export const pdfTools = [
  PdfMergerMeta,
  PdfSplitterMeta,
  PdfCompressorMeta,
  PdfEditorMeta,
  PdfTextExtractorMeta,
  PdfRotateMeta,
  PdfToImageMeta,
  ImageToPdfMeta,
] as const;

export const imageTools = [
  ImageCompressorMeta,
  ImageResizerMeta,
  ImageConverterMeta,
  PsdEditorMeta,
  ImageMetadataCleanerMeta,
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
] as const;

export const developerTools = [
  JsonFormatterMeta,
  Base64EncoderDecoderMeta,
  CsvJsonConverterMeta,
  QrToolsMeta,
  PasswordGeneratorMeta,
  UuidGeneratorMeta,
  Sha256HashMeta,
  JwtDecoderMeta,
  TimestampConverterMeta,
  RegexTesterMeta,
] as const;

export const analysisTools = [
  CvrDropAnalysisMeta,
  AbTestJudgeMeta,
  ProfitabilityAnalysisMeta,
  SearchGapAnalyzerMeta,
  DarkPatternAuditorMeta,
  DataMergerMeta,
] as const;

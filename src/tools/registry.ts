import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import {
  analysisTools,
  calculatorTools,
  developerTools,
  imageTools,
  pdfTools,
  textTools,
} from "./catalog.ts";

export type ToolLocale = "en" | "tr";
type WorkspaceProps = { locale: ToolLocale };
type ToolWorkspace = LazyExoticComponent<ComponentType<WorkspaceProps>>;

function lazyWorkspace(loader: () => Promise<ComponentType<WorkspaceProps>>): ToolWorkspace {
  return lazy(async () => ({ default: await loader() }));
}

const pdfWorkspaces = {
  "pdf-merger": lazyWorkspace(() =>
    import("@/tools/pdf-merger/workspace").then((module) => module.PdfMergerWorkspace),
  ),
  "pdf-splitter": lazyWorkspace(() =>
    import("@/tools/pdf-splitter/workspace").then((module) => module.PdfSplitterWorkspace),
  ),
  "pdf-compressor": lazyWorkspace(() =>
    import("@/tools/pdf-compressor/workspace").then((module) => module.PdfCompressorWorkspace),
  ),
  "pdf-editor": lazyWorkspace(() =>
    import("@/tools/pdf-editor/workspace").then((module) => module.PdfEditorWorkspace),
  ),
  "pdf-text-extractor": lazyWorkspace(() =>
    import("@/tools/pdf-text-extractor/workspace").then(
      (module) => module.PdfTextExtractorWorkspace,
    ),
  ),
  "pdf-rotate": lazyWorkspace(() =>
    import("@/tools/pdf-rotate/workspace").then((module) => module.PdfRotateWorkspace),
  ),
  "pdf-to-image": lazyWorkspace(() =>
    import("@/tools/pdf-to-image/workspace").then((module) => module.PdfToImageWorkspace),
  ),
  "image-to-pdf": lazyWorkspace(() =>
    import("@/tools/image-to-pdf/workspace").then((module) => module.ImageToPdfWorkspace),
  ),
} satisfies Record<(typeof pdfTools)[number]["slug"], ToolWorkspace>;

const imageWorkspaces = {
  "image-compressor": lazyWorkspace(() =>
    import("@/tools/image-compressor/workspace").then((module) => module.ImageCompressorWorkspace),
  ),
  "image-resizer": lazyWorkspace(() =>
    import("@/tools/image-resizer/workspace").then((module) => module.ImageResizerWorkspace),
  ),
  "image-converter": lazyWorkspace(() =>
    import("@/tools/image-converter/workspace").then((module) => module.ImageConverterWorkspace),
  ),
  "psd-editor": lazyWorkspace(() =>
    import("@/tools/psd-editor/workspace").then((module) => module.PsdEditorWorkspace),
  ),
  "image-metadata-cleaner": lazyWorkspace(() =>
    import("@/tools/image-metadata-cleaner/workspace").then(
      (module) => module.ImageMetadataCleanerWorkspace,
    ),
  ),
} satisfies Record<(typeof imageTools)[number]["slug"], ToolWorkspace>;

const calculatorWorkspaces = {
  "financial-calculators": lazyWorkspace(() =>
    import("@/tools/financial-calculators/workspace").then(
      (module) => module.FinancialCalculatorsWorkspace,
    ),
  ),
  "date-difference-calculator": lazyWorkspace(() =>
    import("@/tools/date-difference-calculator/workspace").then(
      (module) => module.DateDifferenceCalculatorWorkspace,
    ),
  ),
  "compound-interest-calculator": lazyWorkspace(() =>
    import("@/tools/compound-interest-calculator/workspace").then(
      (module) => module.CompoundInterestCalculatorWorkspace,
    ),
  ),
  "unit-converter": lazyWorkspace(() =>
    import("@/tools/unit-converter/workspace").then((module) => module.UnitConverterWorkspace),
  ),
  "age-calculator": lazyWorkspace(() =>
    import("@/tools/age-calculator/workspace").then((module) => module.AgeCalculatorWorkspace),
  ),
  "loan-calculator": lazyWorkspace(() =>
    import("@/tools/loan-calculator/workspace").then((module) => module.LoanCalculatorWorkspace),
  ),
  "business-days-calculator": lazyWorkspace(() =>
    import("@/tools/business-days-calculator/workspace").then(
      (module) => module.BusinessDaysCalculatorWorkspace,
    ),
  ),
} satisfies Record<(typeof calculatorTools)[number]["slug"], ToolWorkspace>;

const developerWorkspaces = {
  "json-formatter": lazyWorkspace(() =>
    import("@/tools/json-formatter/workspace").then((module) => module.JsonFormatterWorkspace),
  ),
  "base64-encoder-decoder": lazyWorkspace(() =>
    import("@/tools/base64-encoder-decoder/workspace").then(
      (module) => module.Base64EncoderDecoderWorkspace,
    ),
  ),
  "csv-json-converter": lazyWorkspace(() =>
    import("@/tools/csv-json-converter/workspace").then(
      (module) => module.CsvJsonConverterWorkspace,
    ),
  ),
  "qr-code-tools": lazyWorkspace(() =>
    import("@/tools/qr-code-tools/workspace").then((module) => module.QrToolsWorkspace),
  ),
  "password-generator": lazyWorkspace(() =>
    import("@/tools/password-generator/workspace").then(
      (module) => module.PasswordGeneratorWorkspace,
    ),
  ),
  "uuid-generator": lazyWorkspace(() =>
    import("@/tools/uuid-generator/workspace").then((module) => module.UuidGeneratorWorkspace),
  ),
  "sha256-hash": lazyWorkspace(() =>
    import("@/tools/sha256-hash/workspace").then((module) => module.Sha256HashWorkspace),
  ),
  "jwt-decoder": lazyWorkspace(() =>
    import("@/tools/jwt-decoder/workspace").then((module) => module.JwtDecoderWorkspace),
  ),
  "timestamp-converter": lazyWorkspace(() =>
    import("@/tools/timestamp-converter/workspace").then(
      (module) => module.TimestampConverterWorkspace,
    ),
  ),
  "regex-tester": lazyWorkspace(() =>
    import("@/tools/regex-tester/workspace").then((module) => module.RegexTesterWorkspace),
  ),
} satisfies Record<(typeof developerTools)[number]["slug"], ToolWorkspace>;

const analysisWorkspaces = {
  "cvr-drop-analysis": lazyWorkspace(() =>
    import("@/tools/cvr-drop-analysis/workspace").then((module) => module.CvrDropAnalysisWorkspace),
  ),
  "ab-test-judge": lazyWorkspace(() =>
    import("@/tools/ab-test-judge/workspace").then((module) => module.AbTestJudgeWorkspace),
  ),
  "profitability-analysis": lazyWorkspace(() =>
    import("@/tools/profitability-analysis/workspace").then(
      (module) => module.ProfitabilityAnalysisWorkspace,
    ),
  ),
  "search-gap-analyzer": lazyWorkspace(() =>
    import("@/tools/search-gap-analyzer/workspace").then(
      (module) => module.SearchGapAnalyzerWorkspace,
    ),
  ),
  "dark-pattern-auditor": lazyWorkspace(() =>
    import("@/tools/dark-pattern-auditor/workspace").then(
      (module) => module.DarkPatternAuditorWorkspace,
    ),
  ),
  "data-merger": lazyWorkspace(() =>
    import("@/tools/data-merger/workspace").then((module) => module.DataMergerWorkspace),
  ),
} satisfies Record<(typeof analysisTools)[number]["slug"], ToolWorkspace>;

const textWorkspaces = {
  "word-counter": lazyWorkspace(() =>
    import("@/tools/word-counter/workspace").then((module) => module.WordCounterWorkspace),
  ),
  "case-converter": lazyWorkspace(() =>
    import("@/tools/case-converter/workspace").then((module) => module.CaseConverterWorkspace),
  ),
  "text-diff": lazyWorkspace(() =>
    import("@/tools/text-diff/workspace").then((module) => module.TextDiffWorkspace),
  ),
  "text-cleaner": lazyWorkspace(() =>
    import("@/tools/text-cleaner/workspace").then((module) => module.TextCleanerWorkspace),
  ),
} satisfies Record<(typeof textTools)[number]["slug"], ToolWorkspace>;

export const toolCategories = [
  {
    id: "pdf",
    routePrefix: "pdf",
    namespace: "PdfPage",
    titleKey: "title",
    descriptionKey: "description",
    labelKey: "pdf",
    icon: "pdf",
  },
  {
    id: "image",
    routePrefix: "images",
    namespace: "ImagePage",
    titleKey: "title",
    descriptionKey: "description",
    labelKey: "image",
    icon: "image",
  },
  {
    id: "text",
    routePrefix: "tools",
    namespace: "ToolPage",
    titleKey: "textToolsTitle",
    descriptionKey: "textToolsDescription",
    labelKey: "text",
    icon: "text",
  },
  {
    id: "calculators",
    routePrefix: "calculators",
    namespace: "CalculatorPage",
    titleKey: "title",
    descriptionKey: "description",
    labelKey: "calculators",
    icon: "calculators",
  },
  {
    id: "developer",
    routePrefix: "developer",
    namespace: "DeveloperPage",
    titleKey: "title",
    descriptionKey: "description",
    labelKey: "developer",
    icon: "developer",
  },
  {
    id: "analysis",
    routePrefix: "analysis",
    namespace: "AnalysisPage",
    titleKey: "title",
    descriptionKey: "description",
    labelKey: "analysis",
    icon: "analysis",
  },
] as const;

export type ToolCategoryId = (typeof toolCategories)[number]["id"];

export const toolRegistry = [
  ...pdfTools.map((meta) => ({
    ...meta,
    category: "pdf" as const,
    routePrefix: "pdf",
    namespace: "PdfPage",
    workspace: pdfWorkspaces[meta.slug],
  })),
  ...imageTools.map((meta) => ({
    ...meta,
    category: "image" as const,
    routePrefix: "images",
    namespace: "ImagePage",
    workspace: imageWorkspaces[meta.slug],
  })),
  ...textTools.map((meta) => ({
    ...meta,
    category: "text" as const,
    routePrefix: "tools",
    namespace: "ToolPage",
    workspace: textWorkspaces[meta.slug],
  })),
  ...calculatorTools.map((meta) => ({
    ...meta,
    category: "calculators" as const,
    routePrefix: "calculators",
    namespace: "CalculatorPage",
    workspace: calculatorWorkspaces[meta.slug],
  })),
  ...analysisTools.map((meta) => ({
    ...meta,
    category: "analysis" as const,
    routePrefix: "analysis",
    namespace: "AnalysisPage",
    workspace: analysisWorkspaces[meta.slug],
  })),
  ...developerTools.map((meta) => ({
    ...meta,
    category: "developer" as const,
    routePrefix: "developer",
    namespace: "DeveloperPage",
    workspace: developerWorkspaces[meta.slug],
  })),
];

export function getToolByRoute(routePrefix: string, slug: string) {
  return toolRegistry.find((tool) => tool.routePrefix === routePrefix && tool.slug === slug);
}

export function getToolCategory(routePrefix: string) {
  return toolCategories.find((category) => category.routePrefix === routePrefix);
}

export function getToolsByCategory(category: ToolCategoryId) {
  return toolRegistry.filter((tool) => tool.category === category);
}

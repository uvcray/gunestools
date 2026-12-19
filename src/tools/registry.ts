import { createElement, lazy, type ComponentType, type LazyExoticComponent } from "react";
import { pdfTools } from "../config/pdf-tools.ts";
import { imageTools } from "../config/image-tools.ts";
import { textTools } from "../config/text-tools.ts";
import { calculatorTools } from "../config/calculator-tools.ts";
import { developerTools } from "../config/developer-tools.ts";

export type ToolLocale = "en" | "tr";
type WorkspaceProps = { locale: ToolLocale };
type SlugWorkspaceProps<Slug extends string = string> = WorkspaceProps & { slug: Slug };
type ToolWorkspace = LazyExoticComponent<ComponentType<WorkspaceProps>>;

function lazyWorkspace(
  loader: () => Promise<ComponentType<WorkspaceProps>>,
): ToolWorkspace {
  return lazy(async () => ({ default: await loader() }));
}

function lazySlugWorkspace(
  loader: () => Promise<ComponentType<SlugWorkspaceProps>>,
  slug: string,
): ToolWorkspace {
  return lazy(async () => {
    const Workspace = await loader();
    return {
      default: ({ locale }: WorkspaceProps) => createElement(Workspace, { locale, slug }),
    };
  });
}

const pdfWorkspaces = {
  "pdf-merger": lazySlugWorkspace(
    () => import("@/components/pdf-tool-workspace").then((module) => module.PdfToolWorkspace),
    "pdf-merger",
  ),
  "pdf-splitter": lazySlugWorkspace(
    () => import("@/components/pdf-tool-workspace").then((module) => module.PdfToolWorkspace),
    "pdf-splitter",
  ),
  "pdf-compressor": lazyWorkspace(() =>
    import("@/components/pdf-compressor-workspace").then((module) => module.PdfCompressorWorkspace),
  ),
  "pdf-editor": lazyWorkspace(() =>
    import("@/components/pdf-advanced-workspace").then((module) => module.PdfAdvancedWorkspace),
  ),
  "pdf-text-extractor": lazy(async () => {
    const Workspace = (await import("@/components/pdf-utility-workspace")).PdfUtilityWorkspace;
    return {
      default: ({ locale }: WorkspaceProps) =>
        createElement(Workspace, { locale, slug: "pdf-text-extractor" }),
    };
  }),
  "text-to-pdf": lazy(async () => {
    const Workspace = (await import("@/components/pdf-utility-workspace")).PdfUtilityWorkspace;
    return {
      default: ({ locale }: WorkspaceProps) =>
        createElement(Workspace, { locale, slug: "text-to-pdf" }),
    };
  }),
  "pdf-rotate": lazySlugWorkspace(
    () => import("@/components/pdf-tool-workspace").then((module) => module.PdfToolWorkspace),
    "pdf-rotate",
  ),
  "pdf-to-image": lazySlugWorkspace(
    () => import("@/components/pdf-tool-workspace").then((module) => module.PdfToolWorkspace),
    "pdf-to-image",
  ),
  "image-to-pdf": lazySlugWorkspace(
    () => import("@/components/pdf-tool-workspace").then((module) => module.PdfToolWorkspace),
    "image-to-pdf",
  ),
} satisfies Record<(typeof pdfTools)[number]["slug"], ToolWorkspace>;

const imageWorkspaces = {
  "image-compressor": lazyWorkspace(() =>
    import("@/components/image-compressor-workspace").then(
      (module) => module.ImageCompressorWorkspace,
    ),
  ),
  "image-resizer": lazySlugWorkspace(
    () => import("@/components/image-tool-workspace").then((module) => module.ImageToolWorkspace),
    "image-resizer",
  ),
  "image-converter": lazySlugWorkspace(
    () => import("@/components/image-tool-workspace").then((module) => module.ImageToolWorkspace),
    "image-converter",
  ),
  "image-cropper": lazySlugWorkspace(
    () => import("@/components/image-tool-workspace").then((module) => module.ImageToolWorkspace),
    "image-cropper",
  ),
  "psd-editor": lazyWorkspace(() =>
    import("@/components/psd-editor-workspace").then((module) => module.PsdEditorWorkspace),
  ),
  "color-picker": lazySlugWorkspace(
    () => import("@/components/image-tool-workspace").then((module) => module.ImageToolWorkspace),
    "color-picker",
  ),
  "qr-code-scanner": lazyWorkspace(() =>
    import("@/components/qr-scanner-workspace").then((module) => module.QrScannerWorkspace),
  ),
  "image-metadata-cleaner": lazy(async () => {
    const Workspace = (await import("@/components/image-metadata-workspace")).ImageMetadataWorkspace;
    return {
      default: ({ locale }: WorkspaceProps) =>
        createElement(Workspace, { locale, slug: "image-metadata-cleaner" }),
    };
  }),
  "heic-to-jpg": lazy(async () => {
    const Workspace = (await import("@/components/image-metadata-workspace")).ImageMetadataWorkspace;
    return {
      default: ({ locale }: WorkspaceProps) =>
        createElement(Workspace, { locale, slug: "heic-to-jpg" }),
    };
  }),
} satisfies Record<(typeof imageTools)[number]["slug"], ToolWorkspace>;

const calculatorWorkspaces = {
  "financial-calculators": lazyWorkspace(() =>
    import("@/components/financial-calculators-workspace").then(
      (module) => module.FinancialCalculatorsWorkspace,
    ),
  ),
  "date-difference-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "date-difference-calculator",
  ),
  "compound-interest-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "compound-interest-calculator",
  ),
  "unit-converter": lazyWorkspace(() =>
    import("@/components/unit-converter-workspace").then((module) => module.UnitConverterWorkspace),
  ),
  "age-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "age-calculator",
  ),
  "loan-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "loan-calculator",
  ),
  "business-days-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "business-days-calculator",
  ),
  "time-duration-calculator": lazySlugWorkspace(
    () =>
      import("@/components/calculator-workspace").then((module) => module.CalculatorWorkspace),
    "time-duration-calculator",
  ),
} satisfies Record<(typeof calculatorTools)[number]["slug"], ToolWorkspace>;

const developerWorkspaces = {
  "json-formatter": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "json-formatter",
  ),
  "base64-encoder-decoder": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "base64-encoder-decoder",
  ),
  "url-encoder-decoder": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "url-encoder-decoder",
  ),
  "csv-json-converter": lazyWorkspace(() =>
    import("@/components/csv-converter-workspace").then((module) => module.CsvConverterWorkspace),
  ),
  "qr-code-generator": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "qr-code-generator",
  ),
  "password-generator": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "password-generator",
  ),
  "uuid-generator": lazySlugWorkspace(
    () =>
      import("@/components/generator-developer-workspace").then(
        (module) => module.GeneratorDeveloperWorkspace,
      ),
    "uuid-generator",
  ),
  "sha256-hash": lazySlugWorkspace(
    () =>
      import("@/components/developer-utility-workspace").then(
        (module) => module.DeveloperUtilityWorkspace,
      ),
    "sha256-hash",
  ),
  "jwt-decoder": lazySlugWorkspace(
    () =>
      import("@/components/developer-utility-workspace").then(
        (module) => module.DeveloperUtilityWorkspace,
      ),
    "jwt-decoder",
  ),
  "timestamp-converter": lazySlugWorkspace(
    () =>
      import("@/components/developer-utility-workspace").then(
        (module) => module.DeveloperUtilityWorkspace,
      ),
    "timestamp-converter",
  ),
  "regex-tester": lazySlugWorkspace(
    () =>
      import("@/components/developer-utility-workspace").then(
        (module) => module.DeveloperUtilityWorkspace,
      ),
    "regex-tester",
  ),
} satisfies Record<(typeof developerTools)[number]["slug"], ToolWorkspace>;

const textWorkspaces = {
  "word-counter": lazySlugWorkspace(
    () => import("@/components/text-tool-workspace").then((module) => module.TextToolWorkspace),
    "word-counter",
  ),
  "case-converter": lazySlugWorkspace(
    () => import("@/components/text-tool-workspace").then((module) => module.TextToolWorkspace),
    "case-converter",
  ),
  "text-diff": lazySlugWorkspace(
    () => import("@/components/text-tool-workspace").then((module) => module.TextToolWorkspace),
    "text-diff",
  ),
  "text-cleaner": lazyWorkspace(() =>
    import("@/components/text-cleaner-workspace").then((module) => module.TextCleanerWorkspace),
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
  ...developerTools.map((meta) => ({
    ...meta,
    category: "developer" as const,
    routePrefix: "developer",
    namespace: "DeveloperPage",
    workspace: developerWorkspaces[meta.slug],
  })),
];

export function getToolByRoute(routePrefix: string, slug: string) {
  return toolRegistry.find(
    (tool) => tool.routePrefix === routePrefix && tool.slug === slug,
  );
}

export function getToolCategory(routePrefix: string) {
  return toolCategories.find((category) => category.routePrefix === routePrefix);
}

export function getToolsByCategory(category: ToolCategoryId) {
  return toolRegistry.filter((tool) => tool.category === category);
}

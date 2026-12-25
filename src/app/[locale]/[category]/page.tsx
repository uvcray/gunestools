import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Braces,
  Calculator,
  Coins,
  FileStack,
  GitCompare,
  GitMerge,
  Image as ImageIcon,
  Scale,
  SearchCheck,
  ShieldAlert,
  TrendingUp,
  Type,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { getToolCategory, getToolsByCategory } from "@/tools/registry";

export const dynamic = "force-static";

const locales = ["en", "tr"] as const;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    ["pdf", "images", "calculators", "developer", "analysis"].map((category) => ({
      locale,
      category,
    })),
  );
}

const analysisIconMap: Record<string, typeof TrendingUp> = {
  "cvr-drop-analysis": GitCompare,
  "ab-test-judge": Scale,
  "profitability-analysis": Coins,
  "search-gap-analyzer": SearchCheck,
  "dark-pattern-auditor": ShieldAlert,
  "data-merger": GitMerge,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category: routePrefix } = await params;
  const category = getToolCategory(routePrefix);
  if (!category) return {};
  const t = await getTranslations({ locale, namespace: category.namespace });
  return pageMetadata(locale, "/" + routePrefix, t(category.titleKey), t(category.descriptionKey));
}

export default async function ToolCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: routePrefix } = await params;
  const category = getToolCategory(routePrefix);
  if (!category) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: category.namespace });
  const lang = locale === "tr" ? "tr" : "en";
  const tools = getToolsByCategory(category.id);

  return (
    <section className={`tool-page el-container el-cat-page el-cat-${category.id}`}>
      <Link href="/tools" className="el-back-link">
        <ArrowLeft size={15} aria-hidden="true" />
        {lang === "tr" ? "Tüm araçlara dön" : "Back to all tools"}
      </Link>
      <div className="el-page-head">
        <span className="el-eyebrow">{t("category")}</span>
        <h1>{t(category.titleKey)}</h1>
        <p className="el-page-desc">{t(category.descriptionKey)}</p>
      </div>
      <div className="el-dir-grid">
        {tools.map((tool) => {
          const Icon =
            category.id === "analysis"
              ? (analysisIconMap[tool.slug] ?? TrendingUp)
              : category.id === "pdf"
                ? FileStack
                : category.id === "image"
                  ? ImageIcon
                  : category.id === "text"
                    ? Type
                    : category.id === "calculators"
                      ? Calculator
                      : Braces;
          return (
            <Link
              href={`/${routePrefix}/${tool.slug}`}
              className={`el-tool-card el-cat-${category.id}`}
              key={tool.slug}
            >
              <span className="el-tool-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className="el-tool-copy">
                <strong>{tool.title[lang]}</strong>
                <small>{tool.description[lang]}</small>
              </span>
              <ArrowUpRight size={16} className="el-tool-arrow" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

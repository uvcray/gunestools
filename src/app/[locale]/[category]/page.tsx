import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Calculator,
  Code2,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { getToolCategory, getToolsByCategory } from "@/tools/registry";
import { AnalysisWorkflow } from "@/components/analysis-workflow";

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
  const Icon =
    category.icon === "pdf" || category.icon === "text"
      ? FileText
      : category.icon === "image"
        ? ImageIcon
        : category.icon === "calculators"
          ? Calculator
          : category.icon === "analysis"
            ? BarChart3
            : Code2;

  return (
    <section className={`tool-page section-wrap${category.id === "pdf" ? " pdf-tools-page" : ""}`}>
      <Link href="/" className="back-link">
        {t("backHome")}
      </Link>
      <div className="tool-page-heading">
        <span className="section-eyebrow">{t("category")}</span>
        <h1>{t(category.titleKey)}</h1>
        <p>{t(category.descriptionKey)}</p>
      </div>
      {category.id === "analysis" && tools.length === 0 ? (
        <div className="workspace-card gen-workspace">
          <div className="tool-list-icon">
            <Icon size={19} />
          </div>
          <h2>{t("emptyTitle")}</h2>
          <p>{t("emptyDescription")}</p>
          <div className="workspace-heading">
            <span className="workspace-label">{t("workflowTitle")}</span>
          </div>
          <p>{t("workflowDescription")}</p>
          <AnalysisWorkflow locale={lang} />
        </div>
      ) : null}
      <div className="text-tool-list">
        {tools.map((tool) => (
          <Link
            href={`/${routePrefix}/${tool.slug}`}
            className={`text-tool-card${category.id === "pdf" ? " pdf-tool-card" : ""}`}
            key={tool.slug}
          >
            <span className="tool-list-icon">
              <Icon size={19} />
            </span>
            <span className="tool-list-copy">
              <strong>{tool.title[lang]}</strong>
              <small>{tool.description[lang]}</small>
            </span>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </section>
  );
}

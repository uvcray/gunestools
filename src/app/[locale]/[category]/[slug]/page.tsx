import type { Metadata } from "next";
import { Suspense, createElement } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { ToolStructuredData } from "@/components/tool-structured-data";
import { getToolByRoute, getToolCategory, toolRegistry } from "@/tools/registry";

export const dynamic = "force-static";

export function generateStaticParams() {
  return ["en", "tr"].flatMap((locale) =>
    toolRegistry.map((tool) => ({
      locale,
      category: tool.routePrefix,
      slug: tool.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, category, slug } = await params;
  const tool = getToolByRoute(category, slug);
  if (!tool) return {};
  const lang = locale === "tr" ? "tr" : "en";
  return pageMetadata(locale, `/${category}/${slug}`, tool.title[lang], tool.description[lang]);
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category: routePrefix, slug } = await params;
  const tool = getToolByRoute(routePrefix, slug);
  const category = getToolCategory(routePrefix);
  if (!tool || !category) notFound();

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: tool.namespace });
  const lang = locale === "tr" ? "tr" : "en";
  const family = tool.category === "pdf" ? "pdf" : tool.category === "image" ? "visual" : "data";
  const backHref = category.id === "text" ? "/tools/text" : `/${routePrefix}`;

  return (
    <>
      <ToolStructuredData
        name={tool.title[lang]}
        description={tool.description[lang]}
        locale={locale}
        path={`/${routePrefix}/${slug}`}
        category={tool.category === "developer" ? "DeveloperApplication" : "UtilitiesApplication"}
      />
      <section className={`tool-page section-wrap gt2-tool-page gt2-tool-${family}`}>
        <Link href={backHref} className="el-back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          {t("back")}
        </Link>
        <div className="tool-page-heading el-tool-heading">
          <span className="el-eyebrow">{t("category")}</span>
          <h1>{tool.title[lang]}</h1>
          <p>{tool.description[lang]}</p>
          <div className="local-badge">
            <CheckCircle2 size={14} aria-hidden="true" />
            {t("localBadge")}
          </div>
        </div>
        <Suspense fallback={<div className="workspace-loading" aria-live="polite" />}>
          {createElement(tool.workspace, { locale: lang })}
        </Suspense>
      </section>
    </>
  );
}

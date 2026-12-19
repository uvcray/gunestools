import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowUpRight, FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getToolsByCategory } from "@/tools/registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("ToolPage");
  return pageMetadata(locale, "/tools/text", t("textToolsTitle"), t("textToolsDescription"));
}
export default async function TextToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("ToolPage");
  const lang = locale === "tr" ? "tr" : "en";
  const textTools = getToolsByCategory("text");
  return (
    <section className="tool-page section-wrap">
      <Link href="/" className="back-link">
        {t("backHome")}
      </Link>
      <div className="tool-page-heading">
        <span className="section-eyebrow">{t("category")}</span>
        <h1>{t("textToolsTitle")}</h1>
        <p>{t("textToolsDescription")}</p>
      </div>
      <div className="text-tool-list">
        {textTools.map((tool) => (
          <Link href={`/tools/${tool.slug}`} className="text-tool-card" key={tool.slug}>
            <span className="tool-list-icon">
              <FileText size={19} />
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

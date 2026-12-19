import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ToolDirectory } from "@/components/tool-directory";
import { toolRegistry } from "@/tools/registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("AllToolsPage");
  return pageMetadata(locale, "/tools", t("title"), t("description"));
}

export default async function AllToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("AllToolsPage");
  const categories = await getTranslations("Categories");
  const lang = locale === "tr" ? "tr" : "en";
  const items = toolRegistry.map((tool) => ({
    slug: tool.slug,
    title: tool.title[lang],
    description: tool.description[lang],
    href: "/" + tool.routePrefix + "/" + tool.slug,
    category: tool.category,
    categoryLabel: categories(tool.category === "image" ? "image" : tool.category),
  }));

  return (
    <ToolDirectory
      locale={lang}
      items={items}
      labels={{
        search: t("search"),
        all: t("all"),
        empty: t("empty"),
        result: t("results"),
        back: t("backHome"),
        eyebrow: t("eyebrow"),
        title: t("title"),
        description: t("description"),
      }}
    />
  );
}

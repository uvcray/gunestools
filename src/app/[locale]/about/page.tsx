import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("Legal");
  return pageMetadata(locale, "/about", t("aboutTitle"), t("aboutIntro"), ["en", "tr"]);
}
export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Legal");
  const title = t("aboutTitle");
  const intro = t("aboutIntro");
  const body = t("aboutBody");
  return (
    <section className="tool-page section-wrap legal-page">
      <Link href="/" className="back-link">
        {t("backHome")}
      </Link>
      <div className="tool-page-heading">
        <span className="section-eyebrow">GUNESTOOLS</span>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <article className="legal-content">
        <p>{body}</p>
      </article>
      <p className="legal-updated">{t("lastUpdated")}</p>
    </section>
  );
}

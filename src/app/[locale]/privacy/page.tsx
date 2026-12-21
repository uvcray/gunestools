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
  return pageMetadata(locale, "/privacy", t("privacyTitle"), t("privacyIntro"), ["en", "tr"]);
}
export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Legal");
  const title = t("privacyTitle");
  const intro = t("privacyIntro");
  const body = t("privacyBody");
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
        {body.split(/\n{2,}/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </article>
      <p className="legal-updated">{t("lastUpdated")}</p>
    </section>
  );
}

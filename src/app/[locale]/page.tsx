import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteSiteUrl } from "@/config/site";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ShieldCheck,
  UserRoundCheck,
  Zap,
  FileText,
  Image as ImageIcon,
  Check,
  Download,
  ScanLine,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ToolSearch } from "@/components/tool-search";
import { pdfTools } from "@/config/pdf-tools";
import { imageTools } from "@/config/image-tools";
import { developerTools } from "@/config/developer-tools";
import { calculatorTools } from "@/config/calculator-tools";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("Home");
  return pageMetadata(locale, "/", t("titleStart") + " " + t("titleAccent"), t("description"), [
    "en",
    "tr",
  ]);
}
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const c = await getTranslations("Categories");
  const lang = locale === "tr" ? "tr" : "en";
  const featured = [
    {
      tool: pdfTools.find((x) => x.slug === "pdf-editor")!,
      href: "/pdf/pdf-editor",
      category: "pdf",
    },
    {
      tool: imageTools.find((x) => x.slug === "image-compressor")!,
      href: "/images/image-compressor",
      category: "image",
    },
    {
      tool: developerTools.find((x) => x.slug === "csv-json-converter")!,
      href: "/developer/csv-json-converter",
      category: "developer",
    },
    {
      tool: calculatorTools.find((x) => x.slug === "financial-calculators")!,
      href: "/calculators/financial-calculators",
      category: "calculators",
    },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: absoluteSiteUrl("/"),
        description: t("description"),
      },
      { "@type": "Organization", name: SITE_NAME, url: absoluteSiteUrl("/") },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <section className="hero-section hero-v2">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-inner-v2">
          <div className="hero-content hero-copy-v2">
            <h1 className="hero-enter delay-1">
              {t("titleStart")}
              <br />
              <span>{t("titleAccent")}</span>
            </h1>
            <p className="hero-description hero-enter delay-2">{t("description")}</p>
            <div className="hero-search-enter">
              <ToolSearch />
            </div>
          </div>
          <div
            className="hero-visual product-showcase"
            aria-label={
              locale === "tr" ? "Raykit araç arayüzü önizlemesi" : "Raykit tool interface preview"
            }
          >
            <div className="showcase-orbit showcase-orbit-one" />
            <div className="showcase-orbit showcase-orbit-two" />
            <div className="showcase-window">
              <div className="showcase-window-top">
                <div className="showcase-brand">
                  <Image src="/raykit-logo.svg" alt="" width={25} height={25} />
                  <span>raykit</span>
                </div>
                <div className="showcase-window-controls">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="showcase-app">
                <aside className="showcase-sidebar">
                  <span className="showcase-sidebar-label">
                    {locale === "tr" ? "ÇALIŞMA ALANI" : "WORKSPACE"}
                  </span>
                  <span className="showcase-side-item active">
                    <FileText size={14} />
                    {locale === "tr" ? "PDF Düzenle" : "Edit PDF"}
                  </span>
                  <span className="showcase-side-item">
                    <ImageIcon size={14} />
                    {locale === "tr" ? "Görsel araçları" : "Image tools"}
                  </span>
                  <span className="showcase-side-item">
                    <ScanLine size={14} />
                    {locale === "tr" ? "Dönüştür" : "Convert"}
                  </span>
                  <div className="showcase-sidebar-bottom">
                    <ShieldCheck size={13} />
                    <span>{locale === "tr" ? "Gizlilik odaklı" : "Privacy first"}</span>
                  </div>
                </aside>
                <div className="showcase-workspace">
                  <div className="showcase-workspace-heading">
                    <div>
                      <small>{locale === "tr" ? "PDF ARAÇLARI" : "PDF TOOLS"}</small>
                      <strong>{locale === "tr" ? "PDF Editor" : "PDF Editor"}</strong>
                    </div>
                    <span className="showcase-save-state">
                      <Check size={11} />
                      {locale === "tr" ? "Kaydedildi" : "Saved"}
                    </span>
                  </div>
                  <div className="showcase-editor">
                    <div className="showcase-editor-toolbar">
                      <span />
                      <span />
                      <span />
                      <b />
                      <span />
                      <span />
                    </div>
                    <div className="showcase-document">
                      <div className="showcase-document-brand">
                        RAYKIT <span>DOCUMENT</span>
                      </div>
                      <div className="showcase-document-title" />
                      <div className="showcase-document-line long" />
                      <div className="showcase-document-line" />
                      <div className="showcase-document-line medium" />
                      <div className="showcase-document-block">
                        <div />
                        <div />
                        <div />
                      </div>
                      <div className="showcase-document-line long" />
                      <div className="showcase-document-line medium" />
                    </div>
                  </div>
                  <div className="showcase-workspace-footer">
                    <span>{locale === "tr" ? "1 sayfa" : "1 page"}</span>
                    <span>PDF · 2.4 MB</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="showcase-float-card showcase-float-top">
              <span className="showcase-float-icon">
                <ImageIcon size={16} />
              </span>
              <span>
                <b>{locale === "tr" ? "Görsel sıkıştırma" : "Image compression"}</b>
                <small>{locale === "tr" ? "Boyut optimize edildi" : "Size optimized"}</small>
              </span>
              <Check size={15} className="showcase-float-check" />
            </div>
            <div className="showcase-float-card showcase-float-bottom">
              <span className="showcase-download-icon">
                <Download size={16} />
              </span>
              <span>
                <b>{locale === "tr" ? "Dosyan hazır" : "Your file is ready"}</b>
                <small>
                  {locale === "tr" ? "PDF başarıyla düzenlendi" : "PDF edited successfully"}
                </small>
              </span>
              <span className="showcase-ready-dot" />
            </div>
            <div className="showcase-caption">
              <span className="showcase-caption-dot" />
              {locale === "tr"
                ? "GERÇEK İŞLER İÇİN PRATİK ARAÇLAR"
                : "PRACTICAL TOOLS FOR REAL WORK"}
            </div>
          </div>
        </div>
        <div className="hero-bottom-note">
          <span />
          <span>{locale === "tr" ? "GÜNLÜK İŞLER İÇİN ARAÇLAR" : "TOOLS FOR EVERYDAY WORK"}</span>
          <span />
        </div>
      </section>
      <section className="featured-tools-section section-wrap">
        <div className="featured-tools-heading">
          <span className="section-eyebrow">{t("featuredEyebrow")}</span>
          <h2>{t("featuredTitle")}</h2>
          <p>{t("featuredDescription")}</p>
        </div>
        <div className="featured-tools-grid">
          {featured.map(({ tool, href, category }) => (
            <Link
              href={href}
              key={tool.slug}
              className={`featured-tool-card accent-${category === "pdf" ? "red" : category === "image" ? "violet" : category === "developer" ? "green" : "amber"}`}
            >
              <span className="featured-tool-category">
                {c(category as "pdf" | "image" | "developer" | "calculators")}
              </span>
              <strong>{tool.title[lang]}</strong>
              <small>{tool.description[lang]}</small>
              <span className="featured-tool-link">
                {t("featuredAction")} <span aria-hidden="true">↗</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      \n{" "}
      <section
        className="privacy-section section-wrap"
        aria-label={locale === "tr" ? "Raykit kullanım ilkeleri" : "Raykit principles"}
      >
        <div className="privacy-panel privacy-panel-v2 principles-panel">
          <article className="principle-item">
            <span className="principle-item-icon">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h2>{t("principlePrivacy")}</h2>
              <p>{t("principlePrivacySub")}</p>
            </div>
          </article>
          <article className="principle-item">
            <span className="principle-item-icon">
              <UserRoundCheck size={22} />
            </span>
            <div>
              <h2>{t("principleNoAccount")}</h2>
              <p>{t("principleNoAccountSub")}</p>
            </div>
          </article>
          <article className="principle-item">
            <span className="principle-item-icon">
              <Zap size={22} />
            </span>
            <div>
              <h2>{t("principleFast")}</h2>
              <p>{t("principleFastSub")}</p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}

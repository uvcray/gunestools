import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteSiteUrl } from "@/config/site";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Calculator,
  Coins,
  FileStack,
  GitCompare,
  Image as ImageIcon,
  LockKeyhole,
  Scale,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Type,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ToolSearch } from "@/components/tool-search";
import { totalToolCount, categories } from "@/config/categories";
import { getToolsByCategory } from "@/tools/registry";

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

const analysisIconMap = {
  "cvr-drop-analysis": GitCompare,
  "ab-test-judge": Scale,
  "profitability-analysis": Coins,
  "search-gap-analyzer": SearchCheck,
  "dark-pattern-auditor": ShieldAlert,
} as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const tc = await getTranslations("Categories");
  const lang = locale === "tr" ? "tr" : "en";
  const tr = locale === "tr";

  const analysisTools = getToolsByCategory("analysis");
  const summaryMap: Record<string, string> = tr
    ? {
        pdf: "Birleştir, böl, sıkıştır, düzenle ve metin çıkar.",
        image: "Boyutlandır, sıkıştır, dönüştür ve EXIF temizle.",
        text: "Kelime say, dönüştür, temizle ve karşılaştır.",
        calculators: "KDV, indirim, kredi, faiz, tarih ve birim.",
        developer: "JSON/CSV, Base64, JWT, QR, Regex ve Hash.",
      }
    : {
        pdf: "Merge, split, compress, edit and extract text.",
        image: "Resize, compress, convert and clean EXIF data.",
        text: "Count words, change case, clean and diff text.",
        calculators: "VAT, discounts, loans, interest, dates and units.",
        developer: "JSON/CSV, Base64, JWT, QR, Regex and Hash.",
      };
  const otherCategories = categories
    .filter((cat) => cat.id !== "analysis")
    .map((cat) => ({
      ...cat,
      href: cat.id === "text" ? "/tools/text" : cat.id === "image" ? "/images" : `/${cat.id}`,
      label: tc(cat.id),
      summary: summaryMap[cat.id] ?? "",
    }));

  const quickLinks = tr
    ? [
        { label: "Kârlılık & POAS", href: "/analysis/profitability-analysis" },
        { label: "CVR Düşüşü", href: "/analysis/cvr-drop-analysis" },
        { label: "PDF Birleştir", href: "/pdf/pdf-merger" },
        { label: "Görsel Sıkıştır", href: "/images/image-compressor" },
      ]
    : [
        { label: "Profitability & POAS", href: "/analysis/profitability-analysis" },
        { label: "CVR Drop", href: "/analysis/cvr-drop-analysis" },
        { label: "Merge PDF", href: "/pdf/pdf-merger" },
        { label: "Compress Image", href: "/images/image-compressor" },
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

      <section className="el-hero gt2-hero">
        <div className="el-container el-hero-grid">
          <div className="el-hero-copy">
            <span className="el-eyebrow">
              {tr ? "E-TİCARET & TARAYICI ARAÇLARI" : "E-COMMERCE & BROWSER UTILITIES"}
            </span>
            <h1 className="el-hero-title">
              {tr ? (
                <>
                  Günlük operasyonlar için sade, hızlı ve <span>yerel çalışma masası.</span>
                </>
              ) : (
                <>
                  A quiet, fast and <span>local workbench</span> for everyday ops.
                </>
              )}
            </h1>
            <p className="el-hero-desc">
              {tr
                ? `PDF, görsel, metin, geliştirici, hesaplama ve e-ticaret analizini tek yerde toplayan ${totalToolCount} araç. Dosyalar sunucuya yüklenmez.`
                : `${totalToolCount} focused tools for PDF, images, text, developer tasks, calculations and e-commerce analytics. Nothing leaves your browser.`}
            </p>

            <div className="el-hero-search">
              <ToolSearch />
            </div>

            <div className="gt2-hero-trust el-hero-trust">
              <span>
                <LockKeyhole size={14} aria-hidden="true" />
                {tr ? "Hesap gerekmez" : "No account needed"}
              </span>
              <span className="el-dot" aria-hidden="true" />
              <span>
                <ShieldCheck size={14} aria-hidden="true" />
                {tr ? "Dosyalar cihazında kalır" : "Files stay on device"}
              </span>
            </div>

            <div className="el-quick-chips" aria-label={tr ? "Hızlı erişim" : "Quick access"}>
              {quickLinks.map((item) => (
                <Link key={item.href} href={item.href} className="el-chip">
                  {item.label}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <aside
            className="el-ledger-preview"
            aria-label={tr ? "Analiz kokpiti özeti" : "Analytics cockpit preview"}
          >
            <div className="el-ledger-head">
              <div>
                <span className="el-ledger-kicker">
                  {tr ? "E-TİCARET KARAR KOKPİTİ" : "E-COMMERCE DECISION COCKPIT"}
                </span>
                <h2>{tr ? "Haftalık Birim Ekonomi Özeti" : "Weekly Unit Economics"}</h2>
              </div>
              <span className="el-ledger-badge">{tr ? "Canlı örnek" : "Sample"}</span>
            </div>

            <div className="el-ledger-metrics">
              <div className="el-ledger-metric">
                <span>{tr ? "NET CVR" : "NET CVR"}</span>
                <strong>{tr ? "%3,84" : "3.84%"}</strong>
                <small className="is-positive">{tr ? "+0,42p" : "+0.42pp"}</small>
              </div>
              <div className="el-ledger-metric">
                <span>POAS</span>
                <strong>{tr ? "2,14x" : "2.14x"}</strong>
                <small className="is-positive">{tr ? "Başabaş üstü" : "Above break-even"}</small>
              </div>
              <div className="el-ledger-metric">
                <span>{tr ? "KATKI MARJI" : "CONTRIBUTION"}</span>
                <strong>{tr ? "%24,6" : "24.6%"}</strong>
                <small className="is-muted">{tr ? "Reklam öncesi" : "Before ads"}</small>
              </div>
            </div>

            <div className="el-ledger-bars" aria-hidden="true">
              <div className="el-ledger-bars-head">
                <span>{tr ? "KANAL KATKISI" : "CHANNEL CONTRIBUTION"}</span>
                <span>{tr ? "SON 7 GÜN" : "LAST 7 DAYS"}</span>
              </div>
              <div className="el-bar-row">
                <span>Organic</span>
                <div className="el-bar-track">
                  <div className="el-bar-fill is-forest" style={{ width: "82%" }} />
                </div>
                <strong>{tr ? "+%0,33" : "+0.33%"}</strong>
              </div>
              <div className="el-bar-row">
                <span>Direct</span>
                <div className="el-bar-track">
                  <div className="el-bar-fill is-brass" style={{ width: "56%" }} />
                </div>
                <strong>{tr ? "+%0,18" : "+0.18%"}</strong>
              </div>
              <div className="el-bar-row">
                <span>Paid Search</span>
                <div className="el-bar-track">
                  <div className="el-bar-fill is-danger" style={{ width: "38%" }} />
                </div>
                <strong>{tr ? "-%0,09" : "-0.09%"}</strong>
              </div>
            </div>

            <Link href="/analysis" className="el-ledger-cta">
              <span>{tr ? "Analiz araçlarını aç" : "Open analytics tools"}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="el-section el-analysis-band" aria-labelledby="home-analysis-title">
        <div className="el-container">
          <div className="el-section-head">
            <div>
              <span className="el-eyebrow">{tr ? "ÖNE ÇIKAN KATEGORİ" : "FEATURED CATEGORY"}</span>
              <h2 id="home-analysis-title">
                {tr ? "E-Ticaret Karar Araçları" : "E-Commerce Decision Tools"}
              </h2>
            </div>
            <Link href="/analysis" className="el-section-link">
              {tr ? "Tüm analizleri gör" : "View all analytics"}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="el-analysis-grid">
            {analysisTools.map((tool) => {
              const Icon = analysisIconMap[tool.slug as keyof typeof analysisIconMap] ?? TrendingUp;
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.routePrefix}/${tool.slug}`}
                  className="el-tool-card el-cat-analysis"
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
        </div>
      </section>

      <section className="el-section" aria-labelledby="home-categories-title">
        <div className="el-container">
          <div className="el-section-head">
            <div>
              <span className="el-eyebrow">{tr ? "TÜM ÇALIŞMA ALANLARI" : "ALL WORKSPACES"}</span>
              <h2 id="home-categories-title">
                {tr
                  ? "Günlük işler için beş odak kategori"
                  : "Five focused categories for daily work"}
              </h2>
            </div>
            <Link href="/tools" className="el-section-link">
              {tr ? `Tüm ${totalToolCount} aracı keşfet` : `Explore all ${totalToolCount} tools`}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="el-cat-grid">
            {otherCategories.map((cat) => {
              const Icon =
                cat.id === "pdf"
                  ? FileStack
                  : cat.id === "image"
                    ? ImageIcon
                    : cat.id === "text"
                      ? Type
                      : cat.id === "calculators"
                        ? Calculator
                        : Braces;
              return (
                <Link key={cat.id} href={cat.href} className={`el-cat-card el-cat-${cat.id}`}>
                  <div className="el-cat-top">
                    <span className="el-tool-icon" aria-hidden="true">
                      <Icon size={19} />
                    </span>
                    <span className="el-cat-count">{String(cat.count).padStart(2, "0")}</span>
                  </div>
                  <strong>{cat.label}</strong>
                  <p>{cat.summary}</p>
                  <span className="el-cat-link">
                    {tr ? "Kategoriye git" : "Open category"}
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="el-section el-privacy-section">
        <div className="el-container">
          <div className="el-privacy-bar">
            <div className="el-privacy-icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </div>
            <div className="el-privacy-copy">
              <h2>
                {tr ? "Dosyaların cihazından çıkmaz." : "Your files never leave your device."}
              </h2>
              <p>
                {tr
                  ? "PDF, görsel, metin ve analiz işlemleri doğrudan tarayıcında çalışır. Hesap açmadan, gereksiz yükleme olmadan kullanabilirsin."
                  : "PDF, image, text and analysis workflows run directly in your browser. No sign-up, no unnecessary uploads."}
              </p>
            </div>
            <Link href="/privacy" className="el-privacy-link">
              {tr ? "Gizlilik ilkeleri" : "Privacy policy"}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

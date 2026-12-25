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
  GitMerge,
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
  "data-merger": GitMerge,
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
        { label: "Kârlılık", href: "/analysis/profitability-analysis" },
        { label: "CVR Düşüşü", href: "/analysis/cvr-drop-analysis" },
        { label: "Veri Birleştir", href: "/analysis/data-merger" },
        { label: "PDF Düzenleyici", href: "/pdf/pdf-editor" },
      ]
    : [
        { label: "Profitability", href: "/analysis/profitability-analysis" },
        { label: "CVR Drop", href: "/analysis/cvr-drop-analysis" },
        { label: "Data Merger", href: "/analysis/data-merger" },
        { label: "PDF Editor", href: "/pdf/pdf-editor" },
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

      <section className="gt4-hero gt2-hero">
        <div className="gt4-grid-bg" aria-hidden="true" />
        <div className="gt4-sheen" aria-hidden="true" />
        <div className="gt4-horizon-line" aria-hidden="true" />

        <div className="el-container gt4-hero-inner">
          <div className="gt4-hero-copy">
            <span className="gt4-badge gt4-enter gt4-d1">
              {tr
                ? `${totalToolCount} Araç · %100 Tarayıcı İçi`
                : `${totalToolCount} Tools · 100% Client-Side`}
            </span>

            <h1 className="gt4-title gt4-enter gt4-d2">
              {tr ? (
                <>
                  E-ticaret ve günlük işler için{" "}
                  <span className="gt4-accent-word">odaklı araç kutusu.</span>
                </>
              ) : (
                <>
                  A focused toolbox for{" "}
                  <span className="gt4-accent-word">e-commerce and daily work.</span>
                </>
              )}
            </h1>

            <p className="gt4-desc gt4-enter gt4-d3">
              {tr
                ? "Hesap açmadan, dosya yüklemeden analiz et, düzenle ve dönüştür."
                : "Analyze, edit and convert locally — no sign-up, no uploads."}
            </p>

            <div className="el-hero-search gt4-hero-search gt4-enter gt4-d4">
              <ToolSearch />
            </div>

            <div className="gt2-hero-trust gt4-trust gt4-enter gt4-d4">
              <span>
                <LockKeyhole size={14} aria-hidden="true" />
                {tr ? "Hesap gerekmez" : "No account needed"}
              </span>
              <span className="gt4-dot" aria-hidden="true" />
              <span>
                <ShieldCheck size={14} aria-hidden="true" />
                {tr ? "Dosyalar cihazında kalır" : "Files stay on device"}
              </span>
            </div>

            <div
              className="gt4-chips gt4-enter gt4-d5"
              aria-label={tr ? "Hızlı erişim" : "Quick access"}
            >
              {quickLinks.map((item) => (
                <Link key={item.href} href={item.href} className="gt4-chip">
                  {item.label}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="gt4-hero-emblem gt4-enter gt4-d3" aria-hidden="true">
            <svg viewBox="0 0 320 320" width="300" height="300" fill="none">
              <g className="gt4-orbit-rev" opacity="0.52">
                <circle
                  cx="160"
                  cy="160"
                  r="142"
                  stroke="#D9B97E"
                  strokeWidth="0.9"
                  strokeDasharray="3 9"
                />
                <line x1="160" y1="8" x2="160" y2="22" stroke="#D9B97E" strokeWidth="1.2" />
                <line x1="160" y1="298" x2="160" y2="312" stroke="#D9B97E" strokeWidth="1.2" />
                <line x1="8" y1="160" x2="22" y2="160" stroke="#D9B97E" strokeWidth="1.2" />
                <line x1="298" y1="160" x2="312" y2="160" stroke="#D9B97E" strokeWidth="1.2" />
              </g>
              <g className="gt4-orbit-slow" opacity="0.78">
                <circle cx="160" cy="160" r="108" stroke="rgba(217,185,126,0.45)" strokeWidth="1" />
                <path
                  d="M160 52 A108 108 0 0 1 268 160"
                  stroke="#D9B97E"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="268" cy="160" r="3.5" fill="#D9B97E" />
              </g>
              <circle cx="160" cy="160" r="76" stroke="rgba(217,185,126,0.28)" strokeWidth="1" />
              <line
                x1="84"
                y1="176"
                x2="236"
                y2="176"
                stroke="#D9B97E"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="108"
                y1="189"
                x2="212"
                y2="189"
                stroke="rgba(217,185,126,0.45)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="132"
                y1="200"
                x2="188"
                y2="200"
                stroke="rgba(217,185,126,0.28)"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <path
                d="M124 176 A36 36 0 0 1 196 176"
                fill="rgba(217,185,126,0.18)"
                stroke="#D9B97E"
                strokeWidth="2"
              />
              <path
                d="M160 112v14M116 130l10 10M204 130l-10 10M98 158h14M208 158h14"
                stroke="#D9B97E"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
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

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteSiteUrl } from "@/config/site";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Braces,
  Check,
  FileText,
  Image as ImageIcon,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ToolSearch } from "@/components/tool-search";
import { ScrollReveal } from "@/components/scroll-reveal";
import { pdfTools } from "@/config/pdf-tools";
import { imageTools } from "@/config/image-tools";
import { developerTools } from "@/config/developer-tools";
import { calculatorTools } from "@/config/calculator-tools";
import { toolRegistry } from "@/tools/registry";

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
  const lang = locale === "tr" ? "tr" : "en";
  const tr = locale === "tr";
  const featured = [
    {
      tool: pdfTools.find((x) => x.slug === "pdf-editor")!,
      href: "/pdf/pdf-editor",
      category: "pdf",
      number: "01",
    },
    {
      tool: imageTools.find((x) => x.slug === "image-compressor")!,
      href: "/images/image-compressor",
      category: "image",
      number: "02",
    },
    {
      tool: developerTools.find((x) => x.slug === "csv-json-converter")!,
      href: "/developer/csv-json-converter",
      category: "developer",
      number: "03",
    },
    {
      tool: calculatorTools.find((x) => x.slug === "financial-calculators")!,
      href: "/calculators/financial-calculators",
      category: "calculators",
      number: "04",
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
      <ScrollReveal />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <section className="gt2-hero" data-reveal="hero">
        <div className="gt2-hero-noise" aria-hidden="true" />
        <div className="gt2-hero-inner">
          <div className="gt2-hero-copy" data-reveal="hero-copy">
            <div className="gt2-kicker">
              <span className="gt2-kicker-mark">
                <Sparkles size={13} />
              </span>
              {tr ? "DİJİTAL İŞLERİN İÇİN TASARLANDI" : "MADE FOR YOUR DIGITAL EVERYDAY"}
            </div>
            <h1>
              {tr ? (
                <>
                  Daha az uğraş.
                  <br />
                  <em>Daha çok iş.</em>
                </>
              ) : (
                <>
                  Less busywork.
                  <br />
                  <em>More done.</em>
                </>
              )}
            </h1>
            <p className="gt2-hero-description">
              {tr
                ? "Belgelerini düzenle, görsellerini dönüştür, verilerini hazırla. İhtiyacın olan pratik araçlar tek bir yerde."
                : "Edit documents, transform images and shape your data. The practical tools you need, all in one place."}
            </p>
            <div className="gt2-search">
              <ToolSearch />
            </div>
            <div className="gt2-hero-trust">
              <span>
                <LockKeyhole size={14} />
                {tr ? "Hesap gerekmez" : "No account needed"}
              </span>
              <i />
              <span>
                <ShieldCheck size={14} />
                {tr ? "Gizlilik odaklı" : "Privacy-minded"}
              </span>
            </div>
          </div>

          <div className="gt2-hero-art" aria-hidden="true" data-reveal="hero-art">
            <div className="gt2-art-label">
              <span /> GUNESTOOLS / WORKSPACES
            </div>
            <div className="gt2-art-stage">
              <div className="gt2-art-index">01 — 03</div>
              <div className="gt2-art-window">
                <div className="gt2-art-window-bar">
                  <span className="gt2-art-logo">
                    <span>g</span> gunestools
                  </span>
                  <span className="gt2-art-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <div className="gt2-art-app">
                  <div className="gt2-art-rail">
                    <b className="active">
                      <FileText size={14} />
                    </b>
                    <b>
                      <ImageIcon size={14} />
                    </b>
                    <b>
                      <Braces size={14} />
                    </b>
                  </div>
                  <div className="gt2-art-document">
                    <div className="gt2-art-doc-meta">DOCUMENT / 001</div>
                    <div className="gt2-art-doc-title" />
                    <div className="gt2-art-doc-line wide" />
                    <div className="gt2-art-doc-line" />
                    <div className="gt2-art-doc-line mid" />
                    <div className="gt2-art-doc-block">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="gt2-art-doc-line wide" />
                    <div className="gt2-art-doc-line mid" />
                  </div>
                  <div className="gt2-art-inspector">
                    <span>{tr ? "SAYFALAR" : "PAGES"}</span>
                    <b className="selected">01</b>
                    <b>02</b>
                    <b>03</b>
                    <div className="gt2-art-inspector-rule" />
                    <span>{tr ? "DURUM" : "STATUS"}</span>
                    <strong>
                      <Check size={11} /> {tr ? "Hazır" : "Ready"}
                    </strong>
                  </div>
                </div>
              </div>
              <div className="gt2-art-note gt2-art-note-top">
                <span className="gt2-art-note-icon">
                  <ScanLine size={16} />
                </span>
                <span>
                  <b>{tr ? "Düzenle" : "Edit"}</b>
                  <small>{tr ? "Kontrol sende" : "You're in control"}</small>
                </span>
              </div>
              <div className="gt2-art-note gt2-art-note-bottom">
                <span className="gt2-art-note-icon">
                  <ShieldCheck size={16} />
                </span>
                <span>
                  <b>{tr ? "Yerel işlem" : "Local processing"}</b>
                  <small>{tr ? "Dosyaların cihazında" : "Files stay on device"}</small>
                </span>
              </div>
            </div>
            <div className="gt2-art-caption">
              <span>
                {tr ? "ARAÇLAR DEĞİL, İŞ AKIŞLARI." : "NOT JUST TOOLS. BETTER WORKFLOWS."}
              </span>
              <ArrowDownRight size={17} />
            </div>
          </div>
        </div>
        <div className="gt2-hero-bottom">
          <span>{tr ? "GÜNLÜK DİJİTAL İŞLER İÇİN" : "FOR EVERYDAY DIGITAL WORK"}</span>
          <span>
            IST / ONLINE <i /> 2026
          </span>
        </div>
      </section>

      <section className="gt2-workspaces section-wrap" id="workspaces">
        <div className="gt2-section-intro" data-reveal>
          <div>
            <span className="gt2-overline">
              {tr ? "ÜÇ ODAK. TEK DENEYİM." : "THREE FOCUSES. ONE EXPERIENCE."}
            </span>
            <h2>
              {tr ? (
                <>
                  İşine göre şekillenen
                  <br />
                  <em>çalışma alanları.</em>
                </>
              ) : (
                <>
                  Workspaces shaped
                  <br />
                  <em>around your task.</em>
                </>
              )}
            </h2>
          </div>
          <p>
            {tr
              ? "Her iş aynı şekilde yapılmaz. Bu yüzden her araç grubu, yaptığı işe uygun bir arayüzle tasarlanır."
              : "Different work deserves different tools. Each workspace is designed around the way that task actually works."}
          </p>
        </div>

        <div className="gt2-workspace-grid">
          <Link href="/pdf/pdf-editor" className="gt2-workspace-card gt2-pdf-card" data-reveal>
            <div className="gt2-workspace-card-top">
              <span>01 / DOCUMENTS</span>
              <ArrowUpRight size={18} />
            </div>
            <div className="gt2-pdf-preview">
              <div className="gt2-pdf-sidebar">
                <b />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="gt2-pdf-page">
                <span className="gt2-preview-micro">GUNESTOOLS / DOCUMENT</span>
                <b />
                <i className="long" />
                <i />
                <i className="short" />
                <div className="gt2-pdf-graphic">
                  <span />
                  <span />
                  <span />
                </div>
                <i className="long" />
                <i className="short" />
              </div>
              <div className="gt2-pdf-tools">
                <b />
                <b />
                <b />
                <b />
              </div>
            </div>
            <div className="gt2-workspace-card-copy">
              <div>
                <FileText size={17} />
                <span>{tr ? "PDF ÇALIŞMA ALANI" : "PDF WORKSPACE"}</span>
              </div>
              <h3>{tr ? "Belgelerin üzerinde tam kontrol." : "Take control of every page."}</h3>
              <p>
                {tr
                  ? "Sayfaları düzenle, birleştir, dönüştür ve çıktını yönet."
                  : "Organize pages, edit documents, convert files and manage your output."}
              </p>
              <span className="gt2-card-link">
                {tr ? "PDF araçlarını keşfet" : "Explore PDF tools"} <ArrowRight size={15} />
              </span>
            </div>
          </Link>

          <Link
            href="/images/image-compressor"
            className="gt2-workspace-card gt2-visual-card"
            data-reveal
          >
            <div className="gt2-workspace-card-top">
              <span>02 / VISUALS</span>
              <ArrowUpRight size={18} />
            </div>
            <div className="gt2-visual-preview">
              <div className="gt2-visual-canvas">
                <div className="gt2-visual-photo">
                  <div className="gt2-sun" />
                  <div className="gt2-mountain one" />
                  <div className="gt2-mountain two" />
                </div>
                <div className="gt2-compare-line">
                  <span />
                </div>
                <span className="gt2-before">{tr ? "ÖNCE" : "BEFORE"}</span>
                <span className="gt2-after">{tr ? "SONRA" : "AFTER"}</span>
              </div>
              <div className="gt2-visual-controls">
                <span>
                  {tr ? "KALİTE" : "QUALITY"}
                  <b>86%</b>
                </span>
                <i>
                  <b />
                </i>
                <span>
                  {tr ? "ÇIKTI BOYUTU" : "OUTPUT SIZE"}
                  <b>−42%</b>
                </span>
              </div>
            </div>
            <div className="gt2-workspace-card-copy">
              <div>
                <ImageIcon size={17} />
                <span>{tr ? "GÖRSEL ÇALIŞMA ALANI" : "VISUAL WORKSPACE"}</span>
              </div>
              <h3>{tr ? "Her piksel yerli yerinde." : "Every pixel in its place."}</h3>
              <p>
                {tr
                  ? "Görsellerini önizle, boyutlandır, sıkıştır ve dönüştür."
                  : "Preview, resize, compress and convert your images with precision."}
              </p>
              <span className="gt2-card-link">
                {tr ? "Görsel araçlarını keşfet" : "Explore image tools"} <ArrowRight size={15} />
              </span>
            </div>
          </Link>

          <Link
            href="/developer/csv-json-converter"
            className="gt2-workspace-card gt2-data-card"
            data-reveal
          >
            <div className="gt2-workspace-card-top">
              <span>03 / DATA</span>
              <ArrowUpRight size={18} />
            </div>
            <div className="gt2-data-preview">
              <div className="gt2-code-panel">
                <div className="gt2-code-tabs">
                  <span>INPUT.CSV</span>
                  <i />
                  <i />
                  <i />
                </div>
                <div>
                  <b>01</b>
                  <code>name, price, stock</code>
                </div>
                <div>
                  <b>02</b>
                  <code>
                    <em>Desk lamp</em>, 24.90, 18
                  </code>
                </div>
                <div>
                  <b>03</b>
                  <code>
                    <em>Notebook</em>, 8.50, 42
                  </code>
                </div>
                <div>
                  <b>04</b>
                  <code>
                    <em>Wall clock</em>, 31.00, 7
                  </code>
                </div>
              </div>
              <div className="gt2-data-arrow">
                <ArrowRight size={16} />
              </div>
              <div className="gt2-code-panel output">
                <div className="gt2-code-tabs">
                  <span>OUTPUT.JSON</span>
                  <i />
                  <i />
                  <i />
                </div>
                <div>
                  <b>01</b>
                  <code>[</code>
                </div>
                <div>
                  <b>02</b>
                  <code>
                    {"{"} <em>&quot;name&quot;</em>:
                  </code>
                </div>
                <div>
                  <b>03</b>
                  <code>
                    {" "}
                    <em>&quot;Desk lamp&quot;</em>
                  </code>
                </div>
                <div>
                  <b>04</b>
                  <code>{"}"}</code>
                </div>
              </div>
            </div>
            <div className="gt2-workspace-card-copy">
              <div>
                <Braces size={17} />
                <span>{tr ? "VERİ ÇALIŞMA ALANI" : "DATA WORKSPACE"}</span>
              </div>
              <h3>{tr ? "Veri akışını netleştir." : "Make your data make sense."}</h3>
              <p>
                {tr
                  ? "Veriyi düzenle, doğrula ve formatlar arasında dönüştür."
                  : "Format, validate and convert structured data in a focused workspace."}
              </p>
              <span className="gt2-card-link">
                {tr ? "Veri araçlarını keşfet" : "Explore data tools"} <ArrowRight size={15} />
              </span>
            </div>
          </Link>

          <Link href="/analysis" className="gt2-workspace-card gt2-analysis-card" data-reveal>
            <div className="gt2-workspace-card-top">
              <span>04 / ANALYTICS</span>
              <ArrowUpRight size={18} />
            </div>
            <div className="gt2-analysis-preview" aria-hidden="true">
              <div className="gt2-analysis-preview-head">
                <span>{tr ? "PERFORMANS ÖZETİ" : "PERFORMANCE OVERVIEW"}</span>
                <i />
              </div>
              <div className="gt2-analysis-preview-metrics">
                <span><b>3.8%</b><small>CVR</small></span>
                <span><b>24.6%</b><small>{tr ? "MARJ" : "MARGIN"}</small></span>
              </div>
              <div className="gt2-analysis-chart">
                <i /><i /><i /><i /><i /><i /><i /><i />
              </div>
              <div className="gt2-analysis-preview-foot">
                <span>{tr ? "HAFTALIK TREND" : "WEEKLY TREND"}</span>
                <b>+12.4%</b>
              </div>
            </div>
            <div className="gt2-workspace-card-copy">
              <div>
                <BarChart3 size={17} />
                <span>{tr ? "E-TİCARET ANALİZ ALANI" : "E-COMMERCE ANALYTICS"}</span>
              </div>
              <h3>{tr ? "Veriyi karara dönüştür." : "Turn data into decisions."}</h3>
              <p>
                {tr
                  ? "Dönüşüm, kârlılık ve arama performansını tek yerde analiz et."
                  : "Analyze conversion, profitability and search performance in one place."}
              </p>
              <span className="gt2-card-link">
                {tr ? "Analiz araçlarını keşfet" : "Explore analytics"} <ArrowRight size={15} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="gt2-discover">
        <div className="section-wrap gt2-discover-inner">
          <div className="gt2-discover-copy" data-reveal>
            <span className="gt2-overline">
              {tr ? "İHTİYACIN OLANI BUL" : "FIND WHAT YOU NEED"}
            </span>
            <h2>
              {tr ? (
                <>
                  Küçük işler,
                  <br />
                  <em>akıcı çözümler.</em>
                </>
              ) : (
                <>
                  Small tasks.
                  <br />
                  <em>Smoother days.</em>
                </>
              )}
            </h2>
            <p>
              {tr
                ? "PDF ve belgelerden görsellere, metinden geliştirici araçlarına ve e-ticaret analizlerine kadar günlük işlerini kolaylaştıran 39 araç."
                : "39 practical tools for documents, images, text, calculations, developer workflows and e-commerce analysis."}
            </p>
            <Link href="/tools" className="gt2-primary-link">
              {tr ? "Tüm araçları keşfet" : "Explore all tools"} <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="gt2-featured-list" data-reveal>
            {featured.map(({ tool, href, category, number }) => (
              <Link href={href} key={tool.slug} className="gt2-featured-row">
                <span className="gt2-featured-number">{number}</span>
                <span className={"gt2-featured-icon " + category}>
                  {category === "pdf" ? (
                    <FileText size={18} />
                  ) : category === "image" ? (
                    <ImageIcon size={18} />
                  ) : category === "developer" ? (
                    <Braces size={18} />
                  ) : (
                    <WandSparkles size={18} />
                  )}
                </span>
                <span className="gt2-featured-copy">
                  <b>{tool.title[lang]}</b>
                  <small>{tool.description[lang]}</small>
                </span>
                <ArrowUpRight size={17} className="gt2-featured-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="gt2-tools-section section-wrap" id="all-tools">
        <div className="gt2-section-intro" data-reveal>
          <div>
            <span className="gt2-overline">{tr ? "ARAÇ KÜTÜPHANESİ" : "TOOL LIBRARY"}</span>
            <h2>{tr ? <>İhtiyacın olan araçlar,<br /><em>tek bir yerde.</em></> : <>The tools you need,<br /><em>all in one place.</em></>}</h2>
          </div>
          <p>{tr ? "Günlük işlerini kolaylaştıran tüm araçlara doğrudan buradan ulaş." : "Browse the complete collection and open the tool you need directly."}</p>
        </div>
        <div className="tool-directory-grid gt2-home-tools-grid">
          {toolRegistry.map((tool) => (
            <Link
              key={tool.slug}
              href={"/" + tool.routePrefix + "/" + tool.slug}
              className={"tool-directory-card accent-" + (tool.category === "pdf" ? "red" : tool.category === "image" ? "violet" : tool.category === "text" ? "cyan" : tool.category === "calculators" ? "amber" : tool.category === "developer" ? "green" : "blue")}
            >
              <span className="tool-directory-card-copy">
                <strong>{tool.title[lang]}</strong>
                <small>{tool.description[lang]}</small>
              </span>
              <span className="tool-directory-card-arrow"><ArrowUpRight size={18} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="gt2-privacy section-wrap">
        <div className="gt2-privacy-panel" data-reveal>
          <div className="gt2-privacy-mark">
            <ShieldCheck size={25} />
          </div>
          <div className="gt2-privacy-copy">
            <span className="gt2-overline">
              {tr ? "GİZLİLİK ÖNCELİĞİMİZ" : "PRIVACY IS A PRIORITY"}
            </span>
            <h2>{tr ? "Dosyaların seninle kalır." : "Your files stay yours."}</h2>
            <p>
              {tr
                ? "Araçlarımız, desteklenen işlemleri tarayıcında gerçekleştirir. Hesap açmadan çalışabilir, dosyalarını gereksiz yere sunucuya yüklemeden işini tamamlayabilirsin."
                : "Where supported, tools process your files directly in your browser. Work without an account and avoid unnecessary file uploads."}
            </p>
          </div>
          <div className="gt2-privacy-stamp">
            <LockKeyhole size={17} />
            <span>{tr ? "CİHAZINDA İŞLENİR" : "PROCESSED ON DEVICE"}</span>
          </div>
        </div>
      </section>
    </>
  );
}

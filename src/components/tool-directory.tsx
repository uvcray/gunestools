"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Calculator,
  Coins,
  FileStack,
  GitCompare,
  GitMerge,
  Image as ImageIcon,
  Scale,
  Search,
  SearchCheck,
  ShieldAlert,
  TrendingUp,
  Type,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

type Item = {
  slug: string;
  title: string;
  description: string;
  href: string;
  category: string;
  categoryLabel: string;
};

type Props = { items: Item[]; labels: Record<string, string>; locale: "en" | "tr" };

const categoryOrder = ["analysis", "pdf", "image", "text", "calculators", "developer"];

const categoryHref: Record<string, string> = {
  analysis: "/analysis",
  pdf: "/pdf",
  image: "/images",
  text: "/tools/text",
  calculators: "/calculators",
  developer: "/developer",
};

const analysisIconMap: Record<string, typeof TrendingUp> = {
  "cvr-drop-analysis": GitCompare,
  "ab-test-judge": Scale,
  "profitability-analysis": Coins,
  "search-gap-analyzer": SearchCheck,
  "dark-pattern-auditor": ShieldAlert,
  "data-merger": GitMerge,
};

function CategoryIcon({ category, slug }: { category: string; slug: string }) {
  if (category === "analysis") {
    const Icon = analysisIconMap[slug] ?? TrendingUp;
    return <Icon size={18} aria-hidden="true" />;
  }
  if (category === "pdf") return <FileStack size={18} aria-hidden="true" />;
  if (category === "image") return <ImageIcon size={18} aria-hidden="true" />;
  if (category === "text") return <Type size={18} aria-hidden="true" />;
  if (category === "calculators") return <Calculator size={18} aria-hidden="true" />;
  return <Braces size={18} aria-hidden="true" />;
}

function normalizeSearch(value: string, locale: "en" | "tr") {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase(locale === "tr" ? "tr-TR" : "en-US")
    .replace(/ı/g, "i");
}

export function ToolDirectory({ items, labels, locale }: Props) {
  const tr = locale === "tr";
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categoryCounts = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const id of categoryOrder) {
      const matched = items.filter((item) => item.category === id);
      if (matched.length) {
        map.set(id, { label: matched[0].categoryLabel, count: matched.length });
      }
    }
    return map;
  }, [items]);

  const results = useMemo(() => {
    const q = normalizeSearch(query.trim(), locale);
    const aliases: Record<string, string> = {
      "financial-calculators": "kdv vergi yüzde indirim bahşiş oran hesaplama",
      "profitability-analysis": "kar marji poas roas reklam iade iptal e-ticaret",
      "cvr-drop-analysis": "donusum orani segment kanal analiz e-ticaret",
      "ab-test-judge": "deney istatistik srm guven araligi e-ticaret",
      "search-gap-analyzer": "site ici arama yazim hatasi katalog e-ticaret",
      "dark-pattern-auditor": "karanlik desen ux denetim html e-ticaret",
    };
    return items.filter((x) => {
      if (activeCategory !== "all" && x.category !== activeCategory) return false;
      if (!q) return true;
      return normalizeSearch(
        `${x.title} ${x.description} ${x.slug} ${x.categoryLabel} ${aliases[x.slug] ?? ""}`,
        locale,
      ).includes(q);
    });
  }, [items, query, locale, activeCategory]);

  const groups = categoryOrder
    .map((id) => ({
      id,
      label: items.find((x) => x.category === id)?.categoryLabel ?? "",
      items: results.filter((x) => x.category === id),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section className="tool-page el-container el-directory-page">
      <Link href="/" className="el-back-link">
        <ArrowLeft size={15} aria-hidden="true" />
        {labels.back}
      </Link>

      <div className="el-page-head">
        <span className="el-eyebrow">{tr ? "TÜM ÇALIŞMA ALANLARI" : "ALL WORKSPACES"}</span>
        <h1>{labels.title}</h1>
        <p className="el-page-desc">
          {tr
            ? "E-ticaret analiz araçları dahil tüm tarayıcı tabanlı araçlara tek yerden ulaş."
            : "Browse every browser-based tool, including e-commerce analytics, in one place."}
        </p>
      </div>

      <div className="el-directory-controls">
        <div className="search-shell el-directory-search">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                setQuery("");
              }
            }}
            placeholder={labels.search}
            aria-label={labels.search}
          />
          {query ? (
            <button
              type="button"
              className="tool-directory-clear"
              aria-label={tr ? "Aramayı temizle" : "Clear search"}
              onClick={() => setQuery("")}
            >
              <X size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          className="el-filter-tabs"
          role="tablist"
          aria-label={tr ? "Kategori filtreleri" : "Category filters"}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            className={`el-filter-tab${activeCategory === "all" ? " is-active" : ""}`}
            onClick={() => setActiveCategory("all")}
          >
            <span>{labels.all}</span>
            <small>{items.length}</small>
          </button>
          {categoryOrder.map((id) => {
            const meta = categoryCounts.get(id);
            if (!meta) return null;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeCategory === id}
                className={`el-filter-tab el-filter-${id}${activeCategory === id ? " is-active" : ""}`}
                onClick={() => setActiveCategory(id)}
              >
                <span>{meta.label}</span>
                <small>{String(meta.count).padStart(2, "0")}</small>
              </button>
            );
          })}
        </div>
      </div>

      <p className="el-directory-count" role="status" aria-live="polite">
        {results.length} {labels.result}
      </p>

      {groups.map((group) => (
        <section
          className={`el-dir-section el-cat-${group.id}`}
          key={group.id}
          aria-labelledby={`tool-category-${group.id}`}
        >
          <div className="el-dir-head">
            <div className="el-dir-title-wrap">
              <h2 id={`tool-category-${group.id}`}>{group.label}</h2>
              <span className="el-cat-count">{String(group.items.length).padStart(2, "0")}</span>
            </div>
            {categoryHref[group.id] ? (
              <Link href={categoryHref[group.id]} className="el-section-link">
                {group.id === "analysis"
                  ? tr
                    ? "Analiz sayfasını aç"
                    : "Open analysis page"
                  : tr
                    ? "Kategori sayfası"
                    : "Category page"}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <div className="el-dir-grid">
            {group.items.map((item) => (
              <Link
                href={item.href}
                className={`el-tool-card el-cat-${item.category}`}
                key={item.slug}
              >
                <span className="el-tool-icon" aria-hidden="true">
                  <CategoryIcon category={item.category} slug={item.slug} />
                </span>
                <span className="el-tool-copy">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <ArrowUpRight size={16} className="el-tool-arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ))}

      {!results.length ? (
        <div className="el-empty-state" role="status">
          <p>{labels.empty}</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setQuery("");
              setActiveCategory("all");
            }}
          >
            {tr ? "Filtreleri temizle" : "Clear filters"}
          </button>
        </div>
      ) : null}
    </section>
  );
}

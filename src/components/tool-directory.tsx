"use client";
import { useMemo, useState } from "react";
import { Search, ArrowUpRight, ArrowLeft, X } from "lucide-react";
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
const categoryOrder = ["pdf", "image", "text", "calculators", "developer", "analysis"];
const categoryAccent: Record<string, string> = {
  pdf: "red",
  image: "violet",
  text: "cyan",
  calculators: "amber",
  developer: "green",
  analysis: "blue",
};
function normalizeSearch(value: string, locale: "en" | "tr") {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase(locale === "tr" ? "tr-TR" : "en-US")
    .replace(/ı/g, "i");
}
export function ToolDirectory({ items, labels, locale }: Props) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = normalizeSearch(query.trim(), locale);
    const aliases: Record<string, string> = {
      "financial-calculators": "kdv vergi yüzde indirim bahşiş oran hesaplama",
    };
    return items.filter(
      (x) =>
        !q ||
        normalizeSearch(
          `${x.title} ${x.description} ${x.slug} ${aliases[x.slug] ?? ""}`,
          locale,
        ).includes(q),
    );
  }, [items, query, locale]);
  const groups = categoryOrder
    .map((id) => ({
      id,
      label: items.find((x) => x.category === id)?.categoryLabel ?? "",
      items: results.filter((x) => x.category === id),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <section className="tool-page section-wrap">
      <Link href="/" className="back-link">
        <ArrowLeft size={15} />
        {labels.back}
      </Link>
      <div className="tool-page-heading">
        <h1>{labels.title}</h1>
      </div>
      <div className="search-shell tool-directory-search">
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
            aria-label={locale === "tr" ? "Aramayı temizle" : "Clear search"}
            onClick={() => setQuery("")}
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <p className="tool-hint tool-directory-count" role="status" aria-live="polite">
        {results.length} {labels.result}
      </p>
      {groups.map((group) => (
        <section
          className={`tool-category-section tools-accent-${group.id}`}
          key={group.id}
          aria-labelledby={`tool-category-${group.id}`}
        >
          <div className="tool-category-heading">
            <h2 id={`tool-category-${group.id}`}>{group.label}</h2>
            <span>{group.items.length.toString().padStart(2, "0")}</span>
          </div>
          <div className="tool-directory-grid">
            {group.items.map((item) => (
              <Link
                href={item.href}
                className={`tool-directory-card accent-${categoryAccent[item.category] ?? "blue"}`}
                key={item.slug}
              >
                <span className="tool-directory-card-copy">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
                <span className="tool-directory-card-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
      {!results.length ? (
        <div className="tool-directory-empty" role="status">
          <p className="calc-empty">{labels.empty}</p>
          {query ? (
            <button type="button" className="secondary-button" onClick={() => setQuery("")}>
              {locale === "tr" ? "Aramayı temizle" : "Clear search"}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

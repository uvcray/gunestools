"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { toolRegistry } from "@/tools/registry";

function normalizeSearch(value: string, locale: "en" | "tr") {
  const language = locale === "tr" ? "tr-TR" : "en-US";
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase(language)
    .replace(/ı/g, "i")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\\s+/g, " ")
    .trim();
}

const searchAliases: Record<
  string,
  { tr: string[]; en: string[]; output: { tr: string; en: string } }
> = {
  "pdf-editor": {
    tr: [
      "imza",
      "imzala",
      "pdf imzala",
      "filigran",
      "sayfa ekle",
      "sayfa sil",
      "pdf duzenle",
      "belge imzala",
    ],
    en: ["sign", "signature", "sign pdf", "watermark", "edit pdf", "add page", "delete page"],
    output: { tr: "Düzenlenmiş PDF dosyası", en: "Edited PDF file" },
  },
  "image-compressor": {
    tr: [
      "sikistir",
      "sıkıştır",
      "fotoğraf küçült",
      "fotograf kucult",
      "görsel küçült",
      "boyut küçült",
      "resim boyutu",
    ],
    en: ["compress", "compress image", "resize image", "reduce image size", "smaller photo"],
    output: { tr: "Daha küçük boyutlu görsel", en: "Smaller image file" },
  },
  "csv-json-converter": {
    tr: ["json", "csv", "donustur", "dönüştür", "veri formatı", "tabloyu json yap", "json csv"],
    en: ["json", "csv", "convert data", "data format", "csv to json", "json to csv"],
    output: { tr: "Dönüştürülmüş veri dosyası", en: "Converted data" },
  },
  "image-converter": {\n    tr: ["heic", "heif", "jpg", "jpeg", "png", "webp", "bmp", "gif", "format dönüştür"],\n    en: ["heic", "heif", "jpg", "jpeg", "png", "webp", "bmp", "gif", "convert image format"],\n    output: { tr: "JPEG veya PNG görseli", en: "JPEG or PNG image" },\n  },\n  "financial-calculators": {
    tr: [
      "kdv",
      "vergi",
      "indirim",
      "yüzde",
      "faiz",
      "kar marji",
      "kar marjı",
      "zam",
      "iskonto",
      "taksit",
      "hesapla",
    ],
    en: ["vat", "tax", "discount", "percentage", "interest", "margin", "installment", "calculate"],
    output: { tr: "Hesaplanmış finansal sonuç", en: "Calculated financial result" },
  },
};

export function ToolSearch() {
  const activeLocale = useLocale();
  const locale = activeLocale === "tr" ? "tr" : "en";
  const t = useTranslations("Home");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = "tool-search-results";

  const tools = useMemo(
    () => toolRegistry.map((tool) => ({ ...tool, href: `/${tool.routePrefix}/${tool.slug}` })),
    [],
  );

  const results = useMemo(() => {
    const normalized = normalizeSearch(query, locale);
    if (!normalized) return [];
    const queryTerms = normalized.split(" ").filter(Boolean);
    return tools
      .map((tool) => {
        const title = normalizeSearch(tool.title[locale], locale);
        const description = normalizeSearch(tool.description[locale], locale);
        const slug = normalizeSearch(tool.slug.replaceAll("-", " "), locale);
        const aliases = (searchAliases[tool.slug]?.[locale] ?? []).map((value) =>
          normalizeSearch(value, locale),
        );
        const haystack = [title, description, slug, ...aliases].join(" ");
        const allTermsMatch = queryTerms.every((term) => haystack.includes(term));
        if (!allTermsMatch) return null;
        let score = 0;
        if (title === normalized) score += 100;
        if (title.includes(normalized)) score += 40;
        if (slug.includes(normalized)) score += 25;
        if (aliases.some((alias) => alias === normalized)) score += 50;
        if (aliases.some((alias) => alias.includes(normalized))) score += 30;
        if (description.includes(normalized)) score += 10;
        score += queryTerms.length * 2;
        return { ...tool, score, output: searchAliases[tool.slug]?.output[locale] };
      })
      .filter((tool): tool is NonNullable<typeof tool> => tool !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [locale, query, tools]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapperRef.current?.contains(event.target))
        setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const effectiveActiveIndex = results.length ? Math.min(activeIndex, results.length - 1) : -1;
  const selectResult = () => {
    if (effectiveActiveIndex < 0 || !results[effectiveActiveIndex]) return;
    router.push(results[effectiveActiveIndex].href);
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
  };

  return (
    <div className="tool-search-wrap" ref={wrapperRef}>
      <div className="search-shell">
        <Search size={19} aria-hidden="true" />
        <input
          ref={inputRef}
          role="combobox"
          aria-label={t("searchPlaceholder")}
          aria-autocomplete="list"
          aria-expanded={open && Boolean(query.trim())}
          aria-controls={listId}
          aria-activedescendant={
            open && effectiveActiveIndex >= 0
              ? `tool-search-option-${effectiveActiveIndex}`
              : undefined
          }
          placeholder={t("searchPlaceholder")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              setActiveIndex(-1);
            } else if (event.key === "ArrowDown" && results.length) {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((index) => Math.min(index + 1, results.length - 1));
            } else if (event.key === "ArrowUp" && results.length) {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter" && open) {
              event.preventDefault();
              selectResult();
            }
          }}
        />
        <kbd aria-hidden="true">⌘ K</kbd>
      </div>
      <p className="search-hint">{t("searchHint")}</p>
      {open && query.trim() ? (
        <div
          className="search-results"
          id={listId}
          role="listbox"
          aria-label={t("searchPlaceholder")}
        >
          {results.length ? (
            results.map((tool, index) => (
              <Link
                href={tool.href}
                className={`search-result${index === effectiveActiveIndex ? " search-result-active" : ""}`}
                key={tool.slug}
                id={`tool-search-option-${index}`}
                role="option"
                aria-selected={index === effectiveActiveIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  setActiveIndex(-1);
                }}
              >
                <span>
                  <strong>{tool.title[locale]}</strong>
                  <small>{tool.description[locale]}</small>
                  {tool.output ? (
                    <small className="search-result-output">
                      {locale === "tr" ? "Çıktı: " : "Output: "}
                      {tool.output}
                    </small>
                  ) : null}
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))
          ) : (
            <p className="search-no-results" role="status">
              {t("noSearchResults")}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

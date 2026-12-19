"use client";

import { useMemo, useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { diffLines } from "@/tools/text-diff/logic";

type Props = { slug: string; locale: "en" | "tr" };
const copy = {
  en: {
    input: "Input text",
    output: "Result",
    placeholder: "Type or paste your text here…",
    second: "Second text",
    secondPlaceholder: "Paste the text to compare…",
    copy: "Copy result",
    copied: "Copied",
    clear: "Clear",
    words: "Words",
    characters: "Characters",
    charactersNoSpaces: "Characters (no spaces)",
    sentences: "Sentences",
    paragraphs: "Paragraphs",
    upper: "UPPERCASE",
    lower: "lowercase",
    title: "Title Case",
    sentence: "Sentence case",
    changed: "Changed lines are highlighted below.",
    empty: "Your result will appear here.",
    slugHint: "Use the result in page URLs, filenames or content management systems.",
    find: "Find",
    replaceWith: "Replace with",
    ascending: "A to Z",
    descending: "Z to A",
    charactersMode: "Characters",
    wordsMode: "Words",
    linesMode: "Lines",
  },
  tr: {
    input: "Giriş metni",
    output: "Sonuç",
    placeholder: "Metnini buraya yaz veya yapıştır…",
    second: "İkinci metin",
    secondPlaceholder: "Karşılaştırmak istediğin metni yapıştır…",
    copy: "Sonucu kopyala",
    copied: "Kopyalandı",
    clear: "Temizle",
    words: "Kelime",
    characters: "Karakter",
    charactersNoSpaces: "Karakter (boşluksuz)",
    sentences: "Cümle",
    paragraphs: "Paragraf",
    upper: "BÜYÜK HARF",
    lower: "küçük harf",
    title: "Başlık Biçimi",
    sentence: "Cümle biçimi",
    changed: "Değişen satırlar aşağıda vurgulanır.",
    empty: "Sonuç burada görünecek.",
    slugHint: "Sonucu sayfa URL'lerinde, dosya adlarında veya içerik yönetim sistemlerinde kullan.",
    find: "Aranacak metin",
    replaceWith: "Yeni metin",
    ascending: "A'dan Z'ye",
    descending: "Z'den A'ya",
    charactersMode: "Karakterler",
    wordsMode: "Kelimeler",
    linesMode: "Satırlar",
  },
};
function makeSlug(value: string, locale: "en" | "tr") {
  const language = locale === "tr" ? "tr-TR" : "en-US";
  const lowered = value.toLocaleLowerCase(language);
  const transliterated = lowered;
  return transliterated
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function titleCase(value: string, locale: "en" | "tr") {
  const language = locale === "tr" ? "tr-TR" : "en-US";
  return value
    .toLocaleLowerCase(language)
    .replace(/(^|[\s-])([\p{L}\p{N}])/gu, (match) => match.toLocaleUpperCase(language));
}
export function TextToolWorkspace({ slug, locale }: Props) {
  const t = copy[locale];
  const language = locale === "tr" ? "tr-TR" : "en-US";
  const [value, setValue] = useState("");
  const [second, setSecond] = useState("");
  const [mode, setMode] = useState<"upper" | "lower" | "title" | "sentence">("upper");
  const [copied, setCopied] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [descending, setDescending] = useState(false);
  const [reverseMode, setReverseMode] = useState<"characters" | "words" | "lines">("characters");
  const stats = useMemo(() => {
    const trimmed = value.trim();
    return {
      words: (value.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length,
      chars: Array.from(value).length,
      noSpaces: Array.from(value.replace(/\s/gu, "")).length,
      sentences: (value.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/gu) || []).filter((sentence) =>
        sentence.trim(),
      ).length,
      paragraphs: trimmed
        ? trimmed.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).length
        : 0,
    };
  }, [value]);
  const result = useMemo(() => {
    if (slug === "case-converter") {
      if (mode === "upper") return value.toLocaleUpperCase(language);
      if (mode === "lower") return value.toLocaleLowerCase(language);
      if (mode === "title") return titleCase(value, locale);
      return value
        .toLocaleLowerCase(language)
        .replace(/(^\s*\p{L}|[.!?…]\s+\p{L})/gu, (match) => match.toLocaleUpperCase(language));
    }
    if (slug === "remove-extra-spaces")
      return value
        .split("\n")
        .map((line) => line.replace(/[\t ]+/g, " ").trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n");
    if (slug === "duplicate-line-remover") {
      const seen = new Set<string>();
      return value
        .split("\n")
        .filter((line) => {
          const key = line.trim();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join("\n");
    }
    if (slug === "slug-generator") return makeSlug(value, locale);
    if (slug === "find-replace") return findText ? value.split(findText).join(replaceText) : value;
    if (slug === "line-sorter")
      return value
        .split("\n")
        .sort((a, b) => a.localeCompare(b, locale, { sensitivity: "base" }) * (descending ? -1 : 1))
        .join("\n");
    if (slug === "text-reverser") {
      if (reverseMode === "words") return value.split(/(\s+)/).filter(Boolean).reverse().join("");
      if (reverseMode === "lines") return value.split("\n").reverse().join("\n");
      return Array.from(value).reverse().join("");
    }
    return value;
  }, [slug, value, mode, locale, language, findText, replaceText, descending, reverseMode]);
  const diff = useMemo(() => diffLines(value, second), [value, second]);
  const handleCopy = async () => {
    const text =
      slug === "text-diff"
        ? diff
            .map(
              (row) =>
                (row.kind === "added" ? "+ " : row.kind === "removed" ? "- " : "  ") + row.text,
            )
            .join("\n")
        : result;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="workspace-card">
      <div className="workspace-heading">
        <div>
          <span className="workspace-label">{t.input}</span>
          <p>{slug === "text-diff" ? t.changed : t.placeholder}</p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setValue("");
            setSecond("");
            setFindText("");
            setReplaceText("");
          }}
        >
          <RotateCcw size={14} />
          {t.clear}
        </button>
      </div>
      <label className="sr-only" htmlFor="primary-text">
        {t.input}
      </label>
      <textarea
        id="primary-text"
        className="tool-textarea"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t.placeholder}
        spellCheck={false}
      />
      {slug === "text-diff" ? (
        <>
          <div className="workspace-heading second-heading">
            <span className="workspace-label">{t.second}</span>
          </div>
          <label className="sr-only" htmlFor="secondary-text">
            {t.second}
          </label>
          <textarea
            id="secondary-text"
            className="tool-textarea"
            value={second}
            onChange={(event) => setSecond(event.target.value)}
            placeholder={t.secondPlaceholder}
            spellCheck={false}
          />
          <div className="diff-result">
            {diff.map((row, index) => (
              <div className={`diff-row diff-${row.kind}`} key={index}>
                <span>{row.kind === "added" ? "+" : row.kind === "removed" ? "−" : " "}</span>
                <code>{row.text || " "}</code>
              </div>
            ))}
          </div>
        </>
      ) : null}
      {slug === "word-counter" ? (
        <div className="stats-grid">
          {[
            [t.words, stats.words],
            [t.characters, stats.chars],
            [t.charactersNoSpaces, stats.noSpaces],
            [t.sentences, stats.sentences],
            [t.paragraphs, stats.paragraphs],
          ].map(([label, count]) => (
            <div className="stat-box" key={label}>
              <strong>{count}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      ) : null}
      {slug === "case-converter" ? (
        <div className="mode-row">
          {(["upper", "lower", "title", "sentence"] as const).map((item) => (
            <button
              type="button"
              key={item}
              className={mode === item ? "mode-button active" : "mode-button"}
              onClick={() => setMode(item)}
            >
              {t[item]}
            </button>
          ))}
        </div>
      ) : null}
      {slug === "find-replace" ? (
        <div className="calc-fields text-transform-fields">
          <label className="calc-field">
            <span>{t.find}</span>
            <input value={findText} onChange={(event) => setFindText(event.target.value)} />
          </label>
          <label className="calc-field">
            <span>{t.replaceWith}</span>
            <input value={replaceText} onChange={(event) => setReplaceText(event.target.value)} />
          </label>
        </div>
      ) : null}
      {slug === "line-sorter" ? (
        <div className="mode-row">
          <button
            type="button"
            className={!descending ? "mode-button active" : "mode-button"}
            onClick={() => setDescending(false)}
          >
            {t.ascending}
          </button>
          <button
            type="button"
            className={descending ? "mode-button active" : "mode-button"}
            onClick={() => setDescending(true)}
          >
            {t.descending}
          </button>
        </div>
      ) : null}
      {slug === "text-reverser" ? (
        <div className="mode-row">
          {(["characters", "words", "lines"] as const).map((item) => (
            <button
              type="button"
              key={item}
              className={reverseMode === item ? "mode-button active" : "mode-button"}
              onClick={() => setReverseMode(item)}
            >
              {t[`${item}Mode`]}
            </button>
          ))}
        </div>
      ) : null}
      {slug !== "word-counter" && slug !== "text-diff" ? (
        <div className="result-area">
          <div className="workspace-heading">
            <span className="workspace-label">{t.output}</span>
            <button type="button" className="text-button" onClick={handleCopy}>
              <Copy size={14} />
              {copied ? t.copied : t.copy}
            </button>
          </div>
          <pre className="result-text">{result || t.empty}</pre>
          {slug === "slug-generator" ? <p className="tool-hint">{t.slugHint}</p> : null}
        </div>
      ) : null}
      {slug === "text-diff" ? (
        <div className="workspace-actions">
          <button type="button" className="primary-button" onClick={handleCopy}>
            <Copy size={15} />
            {copied ? t.copied : t.copy}
          </button>
        </div>
      ) : null}
    </div>
  );
}

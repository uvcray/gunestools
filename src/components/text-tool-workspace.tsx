"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { validateDiffInput, type DiffRow } from "@/tools/text-diff/logic";
import { convertCase, type CaseMode } from "@/tools/case-converter/logic";
import { countTextStats } from "@/tools/word-counter/logic";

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
    diffLimit: "Comparison is limited to 200,000 characters in total and 1,000 lines per input.",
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
    diffLimit: "Karşılaştırma toplam 200.000 karakter ve her girdi için 1.000 satırla sınırlıdır.",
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
export function TextToolWorkspace({ slug, locale }: Props) {
  const t = copy[locale];
  const language = locale === "tr" ? "tr-TR" : "en-US";
  const [value, setValue] = useState("");
  const [second, setSecond] = useState("");
  const [mode, setMode] = useState<CaseMode>("upper");
  const [copied, setCopied] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [descending, setDescending] = useState(false);
  const [reverseMode, setReverseMode] = useState<"characters" | "words" | "lines">("characters");
  const [diff, setDiff] = useState<DiffRow[]>([]);
  const diffWorkerRef = useRef<Worker | null>(null);
  const diffRequestRef = useRef(0);
  const diffLimitExceeded = slug === "text-diff" && !validateDiffInput(value, second).ok;
  const stats = useMemo(() => countTextStats(value), [value]);
  const result = useMemo(() => {
    if (slug === "case-converter") return convertCase(value, mode, locale);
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
  }, [slug, value, mode, locale, findText, replaceText, descending, reverseMode]);
  useEffect(() => {
    if (slug !== "text-diff") return;
    const worker = new Worker(new URL("../workers/text-diff.worker.ts", import.meta.url), {
      type: "module",
    });
    diffWorkerRef.current = worker;
    worker.onmessage = (
      event: MessageEvent<{ id: number; rows?: DiffRow[]; error?: boolean }>,
    ) => {
      if (event.data.id !== diffRequestRef.current) return;
      setDiff(event.data.rows ?? []);
    };
    worker.onerror = () => setDiff([]);
    return () => {
      worker.terminate();
      if (diffWorkerRef.current === worker) diffWorkerRef.current = null;
    };
  }, [slug]);

  useEffect(() => {
    if (slug !== "text-diff") return;
    const id = ++diffRequestRef.current;
    diffWorkerRef.current?.postMessage({ id, leftText: value, rightText: second });
  }, [slug, value, second]);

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
          {diffLimitExceeded ? (
            <p className="tool-hint" role="alert">
              {t.diffLimit}
            </p>
          ) : null}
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

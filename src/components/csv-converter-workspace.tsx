"use client";

import { useCallback, useState } from "react";
import { ArrowLeftRight, Copy, Download, LoaderCircle } from "lucide-react";
import { csvToJson, jsonToCsv } from "@/tools/csv-json-converter/logic";
import { downloadText } from "@/lib/browser-files";
import { validateFileSize } from "@/lib/file-validation";
import { useGlobalFileDrop } from "@/lib/global-file-drop";

type Locale = "en" | "tr";
type Direction = "csv" | "json";
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const labels = {
  en: {
    input: "Input",
    file: "Choose a CSV or JSON file",
    output: "Converted data",
    placeholder: "Paste CSV or a JSON array of objects…",
    convert: "Convert",
    copy: "Copy",
    download: "Download",
    clear: "Clear",
    empty: "Enter data to convert.",
    csvHint: "The first CSV row is used as the column header.",
    jsonHint: "Provide a JSON array containing objects.",
    success: "Conversion completed.",
    error: "Could not parse this data. Check the format and try again.",
    fileError: "The file is empty or exceeds the 5 MB limit.",
    fileTypeError: "Choose a file that matches the selected conversion format.",
    copyError: "Clipboard access is unavailable in this browser.",
    copied: "Copied to clipboard.",
    local: "Your data is converted locally in this browser.",
    loading: "Reading file…",
    csv: "CSV → JSON",
    json: "JSON → CSV",
  },
  tr: {
    input: "Girdi",
    file: "CSV veya JSON dosyası seç",
    output: "Dönüştürülmüş veri",
    placeholder: "CSV veya nesne dizisi içeren JSON yapıştır…",
    convert: "Dönüştür",
    copy: "Kopyala",
    download: "İndir",
    clear: "Temizle",
    empty: "Dönüştürmek için veri gir.",
    csvHint: "CSV dosyasının ilk satırı sütun başlığı olarak kullanılır.",
    jsonHint: "Nesneler içeren bir JSON dizisi gir.",
    success: "Dönüşüm tamamlandı.",
    error: "Veri çözümlenemedi. Biçimi kontrol edip tekrar dene.",
    fileError: "Dosya boş veya 5 MB sınırını aşıyor.",
    fileTypeError: "Seçili dönüşüm biçimine uygun bir dosya seç.",
    copyError: "Bu tarayıcıda panoya erişilemiyor.",
    copied: "Panoya kopyalandı.",
    local: "Verilerin bu tarayıcıda yerel olarak dönüştürülür.",
    loading: "Dosya okunuyor…",
    csv: "CSV → JSON",
    json: "JSON → CSV",
  },
};

export function CsvConverterWorkspace({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const [direction, setDirection] = useState<Direction>("csv");
  const [input, setInput] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileLoading, setFileLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const toJson = direction === "csv";
  const delimiter = locale === "en" ? "," : ";";

  const changeDirection = (next: Direction) => {
    setDirection(next);
    setInput("");
    setOutput("");
    setError("");
    setStatus("");
    setFileName("");
  };

  const convert = () => {
    setError("");
    setStatus("");
    setOutput("");
    if (!input.trim()) {
      setError(t.empty);
      return;
    }
    try {
      const converted = toJson
        ? JSON.stringify(csvToJson(input), null, 2)
        : jsonToCsv(input, delimiter);
      setOutput(converted);
      setStatus(t.success);
    } catch {
      setError(t.error);
    }
  };

  const loadFile = useCallback(
    async (file?: File) => {
      if (!file) return;
      setError("");
      setStatus("");
      setOutput("");
      if (!validateFileSize(file, MAX_FILE_BYTES).ok) {
        setError(t.fileError);
        return;
      }
      const matchesFormat = toJson
        ? file.type === "text/csv" || /\.csv$/i.test(file.name)
        : file.type === "application/json" || /\.json$/i.test(file.name);
      if (!matchesFormat) {
        setError(t.fileTypeError);
        return;
      }
      setFileLoading(true);
      try {
        const value = await file.text();
        setInput(value);
        setFileName(file.name);
      } catch {
        setError(t.error);
      } finally {
        setFileLoading(false);
      }
    },
    [t, toJson],
  );

  const handleGlobalFiles = useCallback(
    (files: File[]) => {
      void loadFile(files[0]);
    },
    [loadFile],
  );
  useGlobalFileDrop(handleGlobalFiles);

  const copy = async () => {
    if (!output) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard-unavailable");
      await navigator.clipboard.writeText(output);
      setStatus(t.copied);
      setError("");
    } catch {
      setError(t.copyError);
    }
  };

  const download = () => {
    if (!output) return;
    const value = toJson ? output : "\uFEFF" + output;
    downloadText(
      value,
      toJson ? "converted.json" : "converted.csv",
      toJson ? "application/json;charset=utf-8" : "text/csv;charset=utf-8",
      15000,
    );
  };

  const clear = () => {
    setInput("");
    setFileName("");
    setOutput("");
    setError("");
    setStatus("");
  };

  return (
    <div className="workspace-card gen-workspace">
      <div className="gen-actions">
        <button
          type="button"
          className={toJson ? "primary-button" : "secondary-button"}
          onClick={() => changeDirection("csv")}
        >
          {t.csv}
        </button>
        <button
          type="button"
          className={!toJson ? "primary-button" : "secondary-button"}
          onClick={() => changeDirection("json")}
        >
          {t.json}
        </button>
      </div>
      <div className="workspace-heading">
        <span className="workspace-label">{t.input}</span>
        <span className="tool-hint">{toJson ? t.csvHint : t.jsonHint}</span>
      </div>
      <label className="calc-field">
        <span>{fileName || t.file}</span>
        <input
          type="file"
          accept={toJson ? ".csv,text/csv" : ".json,application/json"}
          onChange={(event) => {
            void loadFile(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
      </label>
      {fileLoading ? (
        <p className="tool-hint" role="status" aria-live="polite">
          <LoaderCircle className="spin" size={15} aria-hidden="true" /> {t.loading}
        </p>
      ) : null}
      <textarea
        className="tool-textarea gen-input"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput("");
          setError("");
          setStatus("");
        }}
        placeholder={t.placeholder}
        aria-label={t.input}
        spellCheck={false}
      />
      <div className="gen-actions">
        <button type="button" className="primary-button" onClick={convert}>
          <ArrowLeftRight size={15} />
          {t.convert}
        </button>
        <button type="button" className="text-button" onClick={clear}>
          {t.clear}
        </button>
      </div>
      {output ? (
        <div className="gen-output">
          <div className="workspace-heading">
            <span className="workspace-label">{t.output}</span>
            <div>
              <button type="button" className="text-button" onClick={() => void copy()}>
                <Copy size={14} />
                {t.copy}
              </button>
              <button type="button" className="text-button" onClick={download}>
                <Download size={14} />
                {t.download}
              </button>
            </div>
          </div>
          <pre className="result-text csv-output">{output}</pre>
        </div>
      ) : null}
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="gen-status" role="status">
          {status}
        </p>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}

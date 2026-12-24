"use client";
import { useCallback, useState } from "react";
import { FileLoadingBanner } from "@/components/ui/file-loading-banner";
import { Copy } from "lucide-react";
import { cleanText } from "@/tools/text-cleaner/logic";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
type Locale = "en" | "tr";
const labels = {
  en: {
    input: "Input text",
    file: "Load a .txt file",
    fileError: "Choose a valid .txt file no larger than 5 MB.",
    output: "Cleaned text",
    trim: "Trim line edges",
    spaces: "Collapse repeated spaces",
    blank: "Remove blank lines",
    duplicates: "Remove duplicate lines",
    invisible: "Remove invisible control characters",
    run: "Clean text",
    copy: "Copy",
    clear: "Clear",
    local: "Text is processed locally in your browser.",
  },
  tr: {
    input: "Girdi metni",
    file: "TXT dosyası yükle",
    fileError: "5 MB sınırını aşmayan geçerli bir .txt dosyası seç.",
    output: "Temizlenmiş metin",
    trim: "Satır başı ve sonundaki boşlukları sil",
    spaces: "Tekrarlanan boşlukları birleştir",
    blank: "Boş satırları kaldır",
    duplicates: "Yinelenen satırları kaldır",
    invisible: "Görünmeyen kontrol karakterlerini kaldır",
    run: "Metni temizle",
    copy: "Kopyala",
    clear: "Temizle",
    local: "Metin tarayıcında yerel olarak işlenir.",
  },
};
export function TextCleanerWorkspace({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [fileError, setFileError] = useState("");
  const [loadingFile, setLoadingFile] = useState(false);
  const [trim, setTrim] = useState(true),
    [spaces, setSpaces] = useState(true),
    [blank, setBlank] = useState(false),
    [duplicates, setDuplicates] = useState(false),
    [invisible, setInvisible] = useState(true);
  const loadFile = useCallback(
    async (file?: File) => {
      if (!file) return;
      if (
        file.size > 5 * 1024 * 1024 ||
        (!/\.txt$/i.test(file.name) && file.type !== "text/plain")
      ) {
        setFileError(t.fileError);
        return;
      }
      setLoadingFile(true);
      try {
        setInput(await file.text());
        setFileError("");
      } catch {
        setFileError(t.fileError);
      } finally {
        setLoadingFile(false);
      }
    },
    [t],
  );
  const handleGlobalFiles = useCallback(
    (files: File[]) => {
      void loadFile(files[0]);
    },
    [loadFile],
  );
  useGlobalFileDrop(handleGlobalFiles);
  const clean = () => {
    setOutput(
      cleanText(input, {
        trim,
        collapseSpaces: spaces,
        removeBlankLines: blank,
        removeDuplicateLines: duplicates,
        removeInvisibleControlCharacters: invisible,
      }),
    );
  };
  return (
    <div className="workspace-card gen-workspace">
      <label className="calc-field">
        <span>{t.file}</span>
        <input
          type="file"
          accept=".txt,text/plain"
          disabled={loadingFile}
          onChange={(e) => void loadFile(e.target.files?.[0])}
        />
      </label>
      {loadingFile ? <FileLoadingBanner /> : null}
      {fileError ? (
        <p className="gen-error" role="alert">
          {fileError}
        </p>
      ) : null}
      <label className="calc-field">
        <span>{t.input}</span>
        <textarea
          className="tool-textarea"
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </label>
      <div className="gen-checks">
        {[
          [trim, setTrim, t.trim],
          [spaces, setSpaces, t.spaces],
          [blank, setBlank, t.blank],
          [duplicates, setDuplicates, t.duplicates],
          [invisible, setInvisible, t.invisible],
        ].map(([value, set, label]) => (
          <label key={String(label)}>
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => (set as (v: boolean) => void)(e.target.checked)}
            />
            {label as string}
          </label>
        ))}
      </div>
      <div className="gen-actions">
        <button className="primary-button" onClick={clean}>
          {t.run}
        </button>
        <button
          className="text-button"
          onClick={() => {
            setInput("");
            setOutput("");
            setFileError("");
          }}
        >
          {t.clear}
        </button>
      </div>
      {output ? (
        <div className="gen-output">
          <div className="workspace-heading">
            <strong>{t.output}</strong>
            <button className="text-button" onClick={() => navigator.clipboard.writeText(output)}>
              <Copy size={14} />
              {t.copy}
            </button>
          </div>
          <pre className="result-text">{output}</pre>
        </div>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}

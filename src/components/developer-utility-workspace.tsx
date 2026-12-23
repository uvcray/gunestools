"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, Download } from "lucide-react";
import { sha256Hex } from "@/tools/sha256-hash/logic";
import { decodeJwt } from "@/tools/jwt-decoder/logic";
import { parseUnixTimestamp } from "@/tools/timestamp-converter/logic";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
type Locale = "en" | "tr";
type Props = { slug: string; locale: Locale };
export function DeveloperUtilityWorkspace({ slug, locale }: Props) {
  const t = useTranslations("DeveloperWorkspace");
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [flags, setFlags] = useState("gm");
  const [pattern, setPattern] = useState("");
  const [testText, setTestText] = useState("");
  const handleGlobalFiles = useCallback(
    (files: File[]) => {
      if (slug !== "sha256-hash" || !files[0]) return;
      setFile(files[0]);
      setInput("");
      setOutput("");
      setError("");
    },
    [slug],
  );
  useGlobalFileDrop(handleGlobalFiles, slug === "sha256-hash");
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      workerRef.current?.terminate();
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const process = async () => {
    setError("");
    setOutput("");
    if (slug === "regex-tester") {
      workerRef.current?.terminate();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (pattern.length > 1000 || testText.length > 100000) {
        setError(t("invalidInput"));
        return;
      }
      const worker = new Worker(new URL("../workers/regex.worker.ts", import.meta.url), {
        type: "module",
      });
      workerRef.current = worker;
      timerRef.current = setTimeout(() => {
        worker.terminate();
        workerRef.current = null;
        setError(t("timeout"));
      }, 750);
      worker.onmessage = (
        event: MessageEvent<{
          matches?: { match: string; index: number | undefined; groups: (string | undefined)[] }[];
          error?: boolean;
        }>,
      ) => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null;
        worker.terminate();
        workerRef.current = null;
        if (event.data.error) {
          setError(t("invalidInput"));
          return;
        }
        const matches = event.data.matches ?? [];
        setOutput(matches.length ? JSON.stringify(matches, null, 2) : t("noMatches"));
      };
      worker.onerror = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null;
        worker.terminate();
        workerRef.current = null;
        setError(t("invalidInput"));
      };
      worker.postMessage({ pattern, flags, text: testText });
      return;
    }
    try {
      if (slug === "sha256-hash") {
        const data = file ? await file.arrayBuffer() : new TextEncoder().encode(input);
        setOutput(await sha256Hex(data));
      } else if (slug === "jwt-decoder") {
        setOutput(JSON.stringify(decodeJwt(input), null, 2));
      } else if (slug === "timestamp-converter") {
        const timestamp = parseUnixTimestamp(input);
        setOutput(
          JSON.stringify(
            {
              ...timestamp,
              local: new Date(timestamp.milliseconds).toLocaleString(
                locale === "tr" ? "tr-TR" : "en-US",
              ),
            },
            null,
            2,
          ),
        );
      } else throw Error();
    } catch {
      setError(t("invalidInput"));
    }
  };
  const copyOut = () => navigator.clipboard.writeText(output);
  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" })),
      a = document.createElement("a");
    a.href = url;
    a.download = slug + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="workspace-card gen-workspace">
      {slug === "regex-tester" ? (
        <>
          <label className="calc-field">
            <span>{t("pattern")}</span>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="^([A-Z]+)"
            />
          </label>
          <label className="calc-field">
            <span>{t("flags")}</span>
            <input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gm" />
          </label>
          <label className="calc-field">
            <span>{t("test")}</span>
            <textarea
              className="tool-textarea"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              rows={6}
            />
          </label>
        </>
      ) : (
        <>
          <label className="calc-field">
            <span>{t("input")}</span>
            <textarea
              className="tool-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={slug === "jwt-decoder" ? 4 : 6}
              placeholder={slug === "timestamp-converter" ? t("timestamp") : t("placeholder")}
            />
          </label>
          {slug === "sha256-hash" ? (
            <label className="calc-field">
              <span>{locale === "tr" ? "Dosya (isteğe bağlı)" : "File (optional)"}</span>
              <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
          ) : null}
          {slug === "jwt-decoder" ? <p className="tool-hint">{t("jwtNote")}</p> : null}
        </>
      )}
      <div className="gen-actions">
        <button className="primary-button" onClick={process}>
          {t("run")}
        </button>
        <button
          className="text-button"
          onClick={() => {
            setInput("");
            setFile(null);
            setPattern("");
            setTestText("");
            setOutput("");
            setError("");
          }}
        >
          {t("clear")}
        </button>
      </div>
      {error ? (
        <p className="gen-error" role="alert">
          {error}
        </p>
      ) : null}
      {output ? (
        <div className="gen-output">
          <div className="workspace-heading">
            <strong>{t("output")}</strong>
            <div>
              <button className="text-button" onClick={copyOut}>
                <Copy size={14} />
                {t("copy")}
              </button>
              <button className="text-button" onClick={download}>
                <Download size={14} />
                {t("download")}
              </button>
            </div>
          </div>
          <pre className="result-text">{output}</pre>
        </div>
      ) : null}
      <p className="calc-local-note">{t("local")}</p>
    </div>
  );
}

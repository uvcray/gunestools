"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, Download } from "lucide-react";
import { generatePasswords } from "@/tools/password-generator/logic";
import { generateUuids } from "@/tools/uuid-generator/logic";
import { formatJson } from "@/tools/json-formatter/logic";
import { convertBase64 } from "@/tools/base64-encoder-decoder/logic";
import { convertUrl } from "@/tools/url-encoder-decoder/logic";

type Props = { slug: string; locale: "en" | "tr" };
async function createQrSvg(text: string, size: number): Promise<string> {
  if (typeof Worker !== "undefined") {
    try {
      return await new Promise<string>((resolve, reject) => {
        const worker = new Worker(new URL("../workers/qr.worker.ts", import.meta.url), {
          type: "module",
        });
        const id = Date.now() + Math.floor(Math.random() * 100000);
        const timeout = window.setTimeout(() => {
          worker.terminate();
          reject(new Error("worker-timeout"));
        }, 8000);
        worker.onmessage = (event: MessageEvent<{ id: number; ok: boolean; svg?: string }>) => {
          if (event.data.id !== id) return;
          window.clearTimeout(timeout);
          worker.terminate();
          if (event.data.ok && event.data.svg) resolve(event.data.svg);
          else reject(new Error("worker-failed"));
        };
        worker.onerror = () => {
          window.clearTimeout(timeout);
          worker.terminate();
          reject(new Error("worker-failed"));
        };
        worker.postMessage({ id, text, size });
      });
    } catch {}
  }
  const QRCode = (await import("qrcode")).default;
  return QRCode.toString(text, { type: "svg", width: size, margin: 2, errorCorrectionLevel: "M" });
}
function downloadText(value: string, name: string, mime = "text/plain") {
  const url = URL.createObjectURL(new Blob([value], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function GeneratorDeveloperWorkspace({ slug, locale }: Props) {
  const translate = useTranslations("DeveloperWorkspace");
  const t = {
    input: translate("input"),
    output: translate("output"),
    copy: translate("copy"),
    copied: translate("copied"),
    download: translate("download"),
    generate: translate("generate"),
    clear: translate("clear"),
    format: translate("format"),
    minify: translate("minify"),
    validate: translate("validate"),
    valid: translate("valid"),
    invalid: translate("invalid"),
    encode: translate("encode"),
    decode: translate("decode"),
    mode: translate("mode"),
    length: translate("length"),
    count: translate("count"),
    uppercase: translate("uppercase"),
    lowercase: translate("lowercase"),
    numbers: translate("numbers"),
    symbols: translate("symbols"),
    exclude: translate("exclude"),
    qrSize: translate("qrSize"),
    qrHint: translate("qrHint"),
    placeholder: translate("placeholder"),
    empty: translate("empty"),
    secure: translate("secure"),
    local: translate("local"),
    uuidHint: translate("uuidHint"),
    error: translate("error"),
    copiedStatus: translate("copiedStatus"),
    jsonError: translate("jsonError"),
    passwordError: translate("passwordError"),
    limit: translate("limit"),
  };
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(1);
  const [size, setSize] = useState(320);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [exclude, setExclude] = useState(true);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setStatus(t.copiedStatus);
    } catch {
      setError(t.error);
    }
  };
  const process = async () => {
    setError("");
    setStatus("");
    try {
      if (slug === "password-generator") {
        const groups = [
          upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
          lower ? "abcdefghijklmnopqrstuvwxyz" : "",
          numbers ? "0123456789" : "",
          useSymbols ? "!@#$%^&*()-_=+[]{};:,.?" : "",
        ].filter(Boolean);
        setOutput(generatePasswords(length, count, groups, exclude).join("\n"));
        return;
      }
      if (slug === "uuid-generator") {
        setOutput(generateUuids(count).join("\n"));
        return;
      }
      if (slug === "json-formatter") {
        setOutput(formatJson(input, mode === "encode"));
        setStatus(t.valid);
        return;
      }
      if (slug === "base64-encoder-decoder") {
        setOutput(convertBase64(input, mode));
        return;
      }
      if (slug === "url-encoder-decoder") {
        setOutput(convertUrl(input, mode));
        return;
      }
      if (slug === "qr-code-generator") {
        if (!input.trim()) throw new Error("empty");
        try {
          const svg = await createQrSvg(input, size);
          setOutput("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
        } catch {
          const QRCode = (await import("qrcode")).default;
          setOutput(
            await QRCode.toDataURL(input, { width: size, margin: 2, errorCorrectionLevel: "M" }),
          );
        }
        return;
      }
    } catch (e) {
      setError(
        e instanceof Error && e.message === "groups"
          ? t.passwordError
          : e instanceof Error && e.message === "empty"
            ? t.empty
            : slug === "json-formatter"
              ? t.jsonError
              : t.error,
      );
    }
  };
  const isQr = slug === "qr-code-generator";
  const isPassword = slug === "password-generator";
  const isUuid = slug === "uuid-generator";
  const isJson = slug === "json-formatter";
  const isCodec = slug === "base64-encoder-decoder" || slug === "url-encoder-decoder";
  return (
    <div className="workspace-card gen-workspace">
      {isPassword || isUuid ? (
        <div className="gen-settings">
          {isPassword ? (
            <>
              <label className="gen-field">
                <span>
                  {t.length}: {length}
                </span>
                <input
                  type="range"
                  min="8"
                  max="128"
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                />
              </label>
              <label className="gen-field">
                <span>{t.count}</span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) =>
                    setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                  }
                />
              </label>
              <div className="gen-checks">
                {[
                  { value: upper, set: setUpper, label: t.uppercase },
                  { value: lower, set: setLower, label: t.lowercase },
                  { value: numbers, set: setNumbers, label: t.numbers },
                  { value: useSymbols, set: setUseSymbols, label: t.symbols },
                  { value: exclude, set: setExclude, label: t.exclude },
                ].map((item) => (
                  <label key={item.label}>
                    <input
                      type="checkbox"
                      checked={item.value}
                      onChange={(e) => item.set(e.target.checked)}
                    />
                    {item.label}
                  </label>
                ))}
              </div>
            </>
          ) : (
            <label className="gen-field">
              <span>{t.count}</span>
              <input
                type="number"
                min="1"
                max="100"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              />
            </label>
          )}
        </div>
      ) : null}
      {isQr ? (
        <>
          <label className="gen-field">
            <span>{t.input}</span>
            <textarea
              className="tool-textarea gen-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
            />
          </label>
          <div className="gen-settings">
            <label className="gen-field">
              <span>
                {t.qrSize}: {size}px
              </span>
              <input
                type="range"
                min="160"
                max="1024"
                step="32"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
            </label>
          </div>
          <p className="tool-hint">{t.qrHint}</p>
        </>
      ) : null}
      {isJson || isCodec ? (
        <>
          <div className="gen-mode">
            <span>{t.mode}</span>
            <button
              className={mode === "encode" ? "active" : ""}
              onClick={() => {
                setMode("encode");
                setOutput("");
              }}
            >
              {isJson ? t.format : t.encode}
            </button>
            <button
              className={mode === "decode" ? "active" : ""}
              onClick={() => {
                setMode("decode");
                setOutput("");
              }}
            >
              {isJson ? t.minify : t.decode}
            </button>
            {isJson ? (
              <button
                onClick={() => {
                  try {
                    JSON.parse(input);
                    setError("");
                    setStatus(t.valid);
                  } catch {
                    setError(t.jsonError);
                    setStatus("");
                  }
                }}
              >
                {t.validate}
              </button>
            ) : null}
          </div>
          <label className="gen-field">
            <span>{t.input}</span>
            <textarea
              className="tool-textarea gen-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
            />
          </label>
        </>
      ) : null}
      <div className="gen-actions">
        <button className="primary-button" onClick={process}>
          {isJson
            ? mode === "encode"
              ? t.format
              : t.minify
            : isCodec
              ? mode === "encode"
                ? t.encode
                : t.decode
              : t.generate}
        </button>
        <button
          className="text-button"
          onClick={() => {
            setInput("");
            setOutput("");
            setError("");
            setStatus("");
          }}
        >
          {t.clear}
        </button>
      </div>
      {output ? (
        <div className="gen-output">
          <div className="workspace-heading">
            <span className="workspace-label">{t.output}</span>
            <div>
              <button className="text-button" onClick={copy}>
                <Copy size={14} />
                {t.copy}
              </button>
              {isQr ? (
                <button
                  className="text-button"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = output;
                    a.download = output.startsWith("data:image/svg+xml")
                      ? "raykit-qr.svg"
                      : "raykit-qr.png";
                    a.click();
                  }}
                >
                  <Download size={14} />
                  {t.download}
                </button>
              ) : (
                <button
                  className="text-button"
                  onClick={() => downloadText(output, "explore-output.txt")}
                >
                  <Download size={14} />
                  {t.download}
                </button>
              )}
            </div>
          </div>
          {isQr ? (
            /* eslint-disable-next-line @next/next/no-img-element */ <img
              className="qr-preview"
              src={output}
              alt={locale === "tr" ? "Oluşturulan QR kodu" : "Generated QR code"}
            />
          ) : (
            <pre className="result-text">{output}</pre>
          )}
        </div>
      ) : null}
      {isPassword ? <p className="tool-hint">{t.secure}</p> : null}
      {isUuid ? <p className="tool-hint">{t.uuidHint}</p> : null}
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

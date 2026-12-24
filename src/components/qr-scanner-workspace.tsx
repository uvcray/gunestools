"use client";
import { useEffect, useRef, useState } from "react";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
import { useTranslations } from "next-intl";
import {
  FILE_LIMITS,
  hasCommonImageSignature,
  validateImageDimensions,
} from "@/lib/file-validation";
import { Camera, CameraOff, ImagePlus, Copy } from "lucide-react";
import { FileLoadingBanner } from "@/components/ui/file-loading-banner";
type Props = { embedded?: boolean };
type Detector = {
  detect: (source: ImageBitmap | HTMLVideoElement) => Promise<{ rawValue: string }[]>;
};
type DetectorCtor = new (options: { formats: string[] }) => Detector;

export function QrScannerWorkspace({ embedded = false }: Props) {
  const t = useTranslations("QrScannerWorkspace");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const detecting = useRef(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const getDetector = () => {
    const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
    return Ctor ? new Ctor({ formats: ["qr_code"] }) : null;
  };
  const stop = (update = true) => {
    if (timer.current !== undefined) window.clearInterval(timer.current);
    timer.current = undefined;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (update) setScanning(false);
    if (video.current) video.current.srcObject = null;
  };
  useEffect(() => () => stop(false), []);
  const scanFile = async (file?: File) => {
    setError("");
    setResult("");
    if (!file) return;
    setLoadingFile(true);
    try {
      if (
        file.size <= 0 ||
        file.size > FILE_LIMITS.imageBytes ||
        !(await hasCommonImageSignature(file))
      ) {
        setError(t("fileError"));
        return;
      }
      const detector = getDetector();
      if (!detector) {
        setError(t("unsupported"));
        return;
      }
      const bitmap = await createImageBitmap(file);
      try {
        if (!validateImageDimensions(bitmap.width, bitmap.height).ok) {
          setError(t("fileError"));
          return;
        }
        const codes = await detector.detect(bitmap);
        if (codes[0]) setResult(codes[0].rawValue);
        else setError(t("empty"));
      } finally {
        bitmap.close();
      }
    } catch {
      setError(t("empty"));
    } finally {
      setLoadingFile(false);
    }
  };
  useGlobalFileDrop((files) => {
    if (!files[0]) return;
    stop();
    void scanFile(files[0]);
  });
  const start = async () => {
    setError("");
    setResult("");
    const detector = getDetector();
    if (!detector) {
      setError(t("unsupported"));
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("camera-unavailable");
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      stream.current = media;
      setScanning(true);
      if (video.current) {
        video.current.srcObject = media;
        await video.current.play();
      }
      timer.current = window.setInterval(async () => {
        if (!video.current || video.current.readyState < 2 || detecting.current) return;
        detecting.current = true;
        try {
          const codes = await detector.detect(video.current);
          if (codes[0]) {
            setResult(codes[0].rawValue);
            stop();
          }
        } catch {
        } finally {
          detecting.current = false;
        }
      }, 350);
    } catch {
      stop();
      setError(t("cameraError"));
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setError(t("cameraError"));
    }
  };
  return (
    <div className={embedded ? "qr-scanner-panel" : "workspace-card qr-scanner-workspace"}>
      <div className="qr-scanner-actions">
        <label className="image-upload qr-file-upload">
          <ImagePlus size={25} />
          <strong>{t("upload")}</strong>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            disabled={loadingFile}
            onChange={(e) => {
              void scanFile(e.target.files?.[0]);
            }}
          />
        </label>
        <div className="qr-camera-panel">
          <video ref={video} playsInline muted />
          <button className="primary-button" onClick={() => (scanning ? stop() : start())}>
            {scanning ? <CameraOff size={15} /> : <Camera size={15} />}{" "}
            {scanning ? t("stop") : t("camera")}
          </button>
        </div>
      </div>
      {loadingFile ? <FileLoadingBanner /> : null}
      {result ? (
        <div className="result-area">
          <div className="workspace-heading">
            <span className="workspace-label">{t("result")}</span>
            <button className="text-button" onClick={copy}>
              <Copy size={14} />
              {copied ? t("copied") : t("copy")}
            </button>
          </div>
          <pre className="result-text">{result}</pre>
        </div>
      ) : null}
      {error ? (
        <p className="image-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="calc-local-note">{t("local")}</p>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, EyeOff, FilePlus2, Save, ZoomIn, ZoomOut } from "lucide-react";
import { readPsd, writePsd } from "ag-psd";
import { downloadBlob as download } from "@/lib/browser-files";
import { validateFileSize } from "@/lib/file-validation";

type Locale = "en" | "tr";
type PsdLayer = {
  name?: string;
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
  opacity?: number;
  hidden?: boolean;
  canvas?: HTMLCanvasElement;
  children?: PsdLayer[];
};
type PsdDocument = { width: number; height: number; children?: PsdLayer[]; [key: string]: unknown };

const words = {
  en: {
    open: "Open PSD",
    hint: "Layered Photoshop files up to 100 MB. Processing stays in your browser.",
    layers: "Layers",
    properties: "Layer properties",
    canvas: "Canvas",
    width: "Width",
    height: "Height",
    x: "X position",
    y: "Y position",
    layerWidth: "Layer width",
    layerHeight: "Layer height",
    rotation: "Rotation",
    apply: "Apply transform",
    save: "Export PSD",
    png: "Export PNG",
    loading: "Processing…",
    empty: "Open a PSD file to start editing.",
    noLayer: "Select a layer to edit its properties.",
    visible: "Toggle visibility",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    error: "This PSD could not be opened or exported.",
    invalid: "Choose a valid PSD file smaller than 100 MB.",
    local: "Your PSD is processed locally and is never uploaded.",
    canvasApply: "Apply canvas size",
    groups: "Group",
    layer: "Layer",
  },
  tr: {
    open: "PSD dosyası aç",
    hint: "100 MB'a kadar katmanlı Photoshop dosyaları. İşlem tarayıcında yapılır.",
    layers: "Katmanlar",
    properties: "Katman özellikleri",
    canvas: "Tuval",
    width: "Genişlik",
    height: "Yükseklik",
    x: "X konumu",
    y: "Y konumu",
    layerWidth: "Katman genişliği",
    layerHeight: "Katman yüksekliği",
    rotation: "Döndürme",
    apply: "Dönüşümü uygula",
    save: "PSD olarak dışa aktar",
    png: "PNG olarak dışa aktar",
    loading: "İşleniyor…",
    empty: "Düzenlemeye başlamak için bir PSD dosyası aç.",
    noLayer: "Özelliklerini düzenlemek için bir katman seç.",
    visible: "Görünürlüğü değiştir",
    zoomIn: "Yakınlaştır",
    zoomOut: "Uzaklaştır",
    error: "PSD açılamadı veya dışa aktarılamadı.",
    invalid: "100 MB altında geçerli bir PSD dosyası seç.",
    local: "PSD dosyan tarayıcında işlenir. Sunucuya yüklenmez.",
    canvasApply: "Tuval boyutunu uygula",
    groups: "Grup",
    layer: "Katman",
  },
};

function flatten(
  layers: PsdLayer[] | undefined,
  depth = 0,
): Array<{ layer: PsdLayer; depth: number }> {
  return (layers ?? []).flatMap((layer) => [
    { layer, depth },
    ...flatten(layer.children, depth + 1),
  ]);
}
function patchLayerTree(
  items: PsdLayer[] | undefined,
  target: PsdLayer,
  patch: Partial<PsdLayer>,
): { layers: PsdLayer[]; selected: PsdLayer | null } {
  let selected: PsdLayer | null = null;
  const layers = (items ?? []).map((layer) => {
    if (layer === target) {
      selected = { ...layer, ...patch };
      return selected;
    }
    if (layer.children) {
      const nested = patchLayerTree(layer.children, target, patch);
      if (nested.selected) {
        selected = nested.selected;
        return { ...layer, children: nested.layers };
      }
      return layer;
    }
    return layer;
  });
  return { layers, selected };
}
const MAX_PSD_PIXELS = 40_000_000;
const MAX_PSD_DIMENSION = 30_000;

async function validatePsdHeader(file: File) {
  const buffer = await file.slice(0, 26).arrayBuffer();
  if (buffer.byteLength !== 26) return false;
  const view = new DataView(buffer);
  const signature = new TextDecoder().decode(new Uint8Array(buffer, 0, 4));
  const version = view.getUint16(4, false);
  const height = view.getUint32(14, false);
  const width = view.getUint32(18, false);
  return (
    signature === "8BPS" &&
    version === 1 &&
    width > 0 &&
    height > 0 &&
    width <= MAX_PSD_DIMENSION &&
    height <= MAX_PSD_DIMENSION &&
    width * height <= MAX_PSD_PIXELS
  );
}

function useLayerPreviewUrls(layers: Array<{ layer: PsdLayer }>) {
  const [urls, setUrls] = useState<Map<HTMLCanvasElement, string>>(() => new Map());
  const urlsRef = useRef(new Map<HTMLCanvasElement, string>());

  useEffect(() => {
    let cancelled = false;
    const canvases = Array.from(
      new Set(
        layers
          .map(({ layer }) => layer.canvas)
          .filter((canvas): canvas is HTMLCanvasElement => Boolean(canvas)),
      ),
    );
    const active = new Set(canvases);

    for (const [canvas, url] of urlsRef.current) {
      if (!active.has(canvas)) {
        URL.revokeObjectURL(url);
        urlsRef.current.delete(canvas);
      }
    }

    const missing = canvases.filter((canvas) => !urlsRef.current.has(canvas));
    const createMissingUrls = async () => {
      await Promise.resolve();
      for (const canvas of missing) {
        if (cancelled) return;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
        if (cancelled) return;
        if (blob) urlsRef.current.set(canvas, URL.createObjectURL(blob));
      }
      if (!cancelled) setUrls(new Map(urlsRef.current));
    };
    void createMissingUrls();

    return () => {
      cancelled = true;
    };
  }, [layers]);

  useEffect(
    () => () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current.clear();
    },
    [],
  );

  return urls;
}

export function PsdEditorWorkspace({ locale }: { locale: Locale }) {
  const t = words[locale];
  const [psd, setPsd] = useState<PsdDocument | null>(null);
  const [filename, setFilename] = useState("design");
  const [selected, setSelected] = useState<PsdLayer | null>(null);
  const [zoom, setZoom] = useState(0.6);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [form, setForm] = useState({ x: 0, y: 0, width: 1, height: 1, rotation: 0 });
  const layers = useMemo(() => flatten(psd?.children), [psd]);
  const previewUrls = useLayerPreviewUrls(layers);

  const chooseFile = async (file?: File) => {
    if (!file) return;
    setError("");
    if (
      !file.name.toLowerCase().endsWith(".psd") ||
      !validateFileSize(file, 100 * 1024 * 1024).ok
    ) {
      setError(t.invalid);
      return;
    }
    setBusy(true);
    try {
      if (!(await validatePsdHeader(file))) throw new Error("invalid-psd-header");
      const parsed = readPsd(await file.arrayBuffer(), {
        skipThumbnail: true,
        logMissingFeatures: false,
      }) as unknown as PsdDocument;
      if (
        !parsed.width ||
        !parsed.height ||
        parsed.width > MAX_PSD_DIMENSION ||
        parsed.height > MAX_PSD_DIMENSION ||
        parsed.width * parsed.height > MAX_PSD_PIXELS
      )
        throw new Error("dimensions");
      setPsd(parsed);
      setFilename(file.name.replace(/\.psd$/i, "") || "design");
      setCanvasSize({ width: parsed.width, height: parsed.height });
      const firstLayer = flatten(parsed.children).find((item) => item.layer.canvas)?.layer ?? null;
      setSelected(firstLayer);
      if (firstLayer) {
        setForm({
          x: firstLayer.left ?? 0,
          y: firstLayer.top ?? 0,
          width:
            firstLayer.canvas?.width ??
            Math.max(1, (firstLayer.right ?? 1) - (firstLayer.left ?? 0)),
          height:
            firstLayer.canvas?.height ??
            Math.max(1, (firstLayer.bottom ?? 1) - (firstLayer.top ?? 0)),
          rotation: 0,
        });
      }
      setZoom(Math.min(0.8, 720 / parsed.width, 560 / parsed.height));
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };

  const updateSelected = () => {
    if (
      !selected ||
      !psd ||
      !Number.isInteger(form.width) ||
      !Number.isInteger(form.height) ||
      form.width < 1 ||
      form.height < 1 ||
      form.width > MAX_PSD_DIMENSION ||
      form.height > MAX_PSD_DIMENSION ||
      form.width * form.height > MAX_PSD_PIXELS ||
      !Number.isFinite(form.x) ||
      !Number.isFinite(form.y) ||
      Math.abs(form.x) > MAX_PSD_DIMENSION ||
      Math.abs(form.y) > MAX_PSD_DIMENSION ||
      !Number.isFinite(form.rotation) ||
      Math.abs(form.rotation) > 360
    )
      return;
    const source = selected.canvas;
    let patch: Partial<PsdLayer>;
    if (source) {
      const radians = (form.rotation * Math.PI) / 180;
      const w = Math.max(
        1,
        Math.ceil(
          Math.abs(form.width * Math.cos(radians)) + Math.abs(form.height * Math.sin(radians)),
        ),
      );
      const h = Math.max(
        1,
        Math.ceil(
          Math.abs(form.width * Math.sin(radians)) + Math.abs(form.height * Math.cos(radians)),
        ),
      );
      if (w > MAX_PSD_DIMENSION || h > MAX_PSD_DIMENSION || w * h > MAX_PSD_PIXELS) {
        setError(t.error);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.translate(w / 2, h / 2);
      ctx.rotate(radians);
      ctx.drawImage(source, -form.width / 2, -form.height / 2, form.width, form.height);
      patch = {
        canvas,
        right: Math.round(form.x) + w,
        bottom: Math.round(form.y) + h,
        left: Math.round(form.x),
        top: Math.round(form.y),
      };
    } else {
      patch = {
        right: Math.round(form.x) + form.width,
        bottom: Math.round(form.y) + form.height,
        left: Math.round(form.x),
        top: Math.round(form.y),
      };
    }
    const updated = patchLayerTree(psd.children, selected, patch);
    if (updated.selected) {
      setPsd({ ...psd, children: updated.layers });
      setSelected(updated.selected);
    }
  };

  const exportPsd = async () => {
    if (!psd) return;
    setBusy(true);
    setError("");
    try {
      const bytes = writePsd(psd as never);
      download(new Blob([bytes], { type: "image/vnd.adobe.photoshop" }), filename + "-edited.psd");
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };

  const exportPng = () => {
    if (!psd) return;
    const canvas = document.createElement("canvas");
    canvas.width = psd.width;
    canvas.height = psd.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const drawLayers = (items: PsdLayer[]) =>
      items.forEach((layer) => {
        if (layer.hidden) return;
        if (layer.canvas) {
          ctx.globalAlpha =
            layer.opacity === undefined
              ? 1
              : layer.opacity > 1
                ? layer.opacity / 255
                : layer.opacity;
          ctx.drawImage(layer.canvas, layer.left ?? 0, layer.top ?? 0);
        }
        if (layer.children) drawLayers(layer.children);
      });
    drawLayers(psd.children ?? []);
    canvas.toBlob((blob) => {
      if (blob) download(blob, filename + ".png");
    }, "image/png");
  };

  const resizeCanvas = () => {
    if (
      !psd ||
      !Number.isInteger(canvasSize.width) ||
      !Number.isInteger(canvasSize.height) ||
      canvasSize.width < 1 ||
      canvasSize.height < 1 ||
      canvasSize.width > MAX_PSD_DIMENSION ||
      canvasSize.height > MAX_PSD_DIMENSION ||
      canvasSize.width * canvasSize.height > MAX_PSD_PIXELS
    )
      return;
    setPsd({ ...psd, width: canvasSize.width, height: canvasSize.height });
  };

  return (
    <div className="psd-editor-shell">
      <div className="psd-editor-toolbar">
        <label className="psd-editor-open">
          <FilePlus2 size={17} />
          <span>{t.open}</span>
          <input
            type="file"
            accept=".psd,image/vnd.adobe.photoshop"
            disabled={busy}
            onChange={(event) => {
              void chooseFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
        </label>
        <span className="psd-editor-filename">{psd ? filename + ".psd" : "PSD Editor"}</span>
        <div className="psd-editor-actions">
          <button
            type="button"
            disabled={!psd}
            aria-label={t.zoomOut}
            onClick={() => setZoom((value) => Math.max(0.1, value / 1.2))}
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            disabled={!psd}
            aria-label={t.zoomIn}
            onClick={() => setZoom((value) => Math.min(2, value * 1.2))}
          >
            <ZoomIn size={16} />
          </button>
          <button type="button" disabled={!psd || busy} onClick={() => void exportPsd()}>
            <Save size={16} />
            {t.save}
          </button>
        </div>
      </div>
      <p className="psd-editor-hint">{t.hint}</p>
      {busy ? (
        <p className="psd-editor-status" role="status">
          {t.loading}
        </p>
      ) : null}
      {error ? (
        <p className="image-error" role="alert">
          {error}
        </p>
      ) : null}
      {!psd ? (
        <div className="psd-editor-empty">
          <FilePlus2 size={32} />
          <strong>{t.empty}</strong>
          <span>{t.hint}</span>
        </div>
      ) : (
        <>
          <div className="psd-editor-layout">
            <aside className="psd-editor-panel psd-editor-layers">
              <h3>
                {t.layers}
                <span>{layers.length}</span>
              </h3>
              <div className="psd-layer-list">
                {layers.map(({ layer, depth }, index) => (
                  <div
                    className={"psd-layer-row" + (selected === layer ? " is-selected" : "")}
                    style={{ paddingInlineStart: 9 + depth * 13 }}
                    key={index}
                  >
                    <button
                      type="button"
                      className="psd-layer-select"
                      onClick={() => {
                        setSelected(layer);
                        setForm({
                          x: layer.left ?? 0,
                          y: layer.top ?? 0,
                          width:
                            layer.canvas?.width ??
                            Math.max(1, (layer.right ?? 1) - (layer.left ?? 0)),
                          height:
                            layer.canvas?.height ??
                            Math.max(1, (layer.bottom ?? 1) - (layer.top ?? 0)),
                          rotation: 0,
                        });
                      }}
                    >
                      <span className="psd-layer-thumb">
                        {layer.canvas ? (
                          <img src={previewUrls.get(layer.canvas)} alt="" />
                        ) : (
                          <span />
                        )}
                      </span>
                      <span>{layer.name || (layer.children ? t.groups : t.layer)}</span>
                    </button>
                    <button
                      type="button"
                      className="psd-layer-visibility"
                      aria-label={t.visible}
                      onClick={() => {
                        if (!psd) return;
                        const updated = patchLayerTree(psd.children, layer, {
                          hidden: !layer.hidden,
                        });
                        setPsd({ ...psd, children: updated.layers });
                        if (updated.selected && selected === layer) setSelected(updated.selected);
                      }}
                    >
                      {layer.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                ))}
              </div>
            </aside>
            <main className="psd-editor-stage-wrap">
              <div className="psd-editor-stage-top">
                <span>
                  {psd.width} × {psd.height} px
                </span>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className="psd-editor-stage-scroll">
                <div
                  className="psd-editor-stage"
                  style={{ width: psd.width * zoom, height: psd.height * zoom }}
                >
                  <div
                    className="psd-editor-artboard"
                    style={{ width: psd.width, height: psd.height, transform: `scale(${zoom})` }}
                  >
                    {layers
                      .filter((item) => item.layer.canvas && !item.layer.hidden)
                      .map(({ layer }, index) => (
                        <img
                          key={index}
                          src={previewUrls.get(layer.canvas!)}
                          alt=""
                          draggable={false}
                          style={{
                            position: "absolute",
                            left: layer.left ?? 0,
                            top: layer.top ?? 0,
                            width: layer.canvas!.width,
                            height: layer.canvas!.height,
                            opacity:
                              layer.opacity === undefined
                                ? 1
                                : layer.opacity > 1
                                  ? layer.opacity / 255
                                  : layer.opacity,
                            outline: selected === layer ? "1px solid #dfc18d" : "none",
                          }}
                          onClick={() => {
                            setSelected(layer);
                            setForm({
                              x: layer.left ?? 0,
                              y: layer.top ?? 0,
                              width: layer.canvas!.width,
                              height: layer.canvas!.height,
                              rotation: 0,
                            });
                          }}
                        />
                      ))}
                  </div>
                </div>
              </div>
            </main>
            <aside className="psd-editor-panel psd-editor-properties">
              <h3>{t.properties}</h3>
              {selected ? (
                <>
                  <label>
                    {t.x}
                    <input
                      type="number"
                      value={form.x}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, x: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <label>
                    {t.y}
                    <input
                      type="number"
                      value={form.y}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, y: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <label>
                    {t.layerWidth}
                    <input
                      type="number"
                      min="1"
                      value={form.width}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, width: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <label>
                    {t.layerHeight}
                    <input
                      type="number"
                      min="1"
                      value={form.height}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, height: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <label>
                    {t.rotation}
                    <input
                      type="number"
                      min="-360"
                      max="360"
                      value={form.rotation}
                      onChange={(event) =>
                        setForm((value) => ({ ...value, rotation: Number(event.target.value) }))
                      }
                    />
                  </label>
                  <button type="button" className="psd-editor-primary" onClick={updateSelected}>
                    {t.apply}
                  </button>
                </>
              ) : (
                <p>{t.noLayer}</p>
              )}
              <div className="psd-editor-canvas-settings">
                <h3>{t.canvas}</h3>
                <label>
                  {t.width}
                  <input
                    type="number"
                    min="1"
                    max="30000"
                    value={canvasSize.width}
                    onChange={(event) =>
                      setCanvasSize((value) => ({ ...value, width: Number(event.target.value) }))
                    }
                  />
                </label>
                <label>
                  {t.height}
                  <input
                    type="number"
                    min="1"
                    max="30000"
                    value={canvasSize.height}
                    onChange={(event) =>
                      setCanvasSize((value) => ({ ...value, height: Number(event.target.value) }))
                    }
                  />
                </label>
                <button type="button" onClick={resizeCanvas}>
                  {t.canvasApply}
                </button>
              </div>
            </aside>
          </div>
          <div className="psd-editor-footer">
            <button type="button" onClick={exportPng}>
              <Download size={16} />
              {t.png}
            </button>
            <span>{t.local}</span>
          </div>
        </>
      )}
    </div>
  );
}

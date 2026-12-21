import { ImageResponse } from "next/og";
import { SITE_URL } from "@/config/site";

export const dynamic = "force-static";
export const alt = "gunestools, useful browser-based tools";
const siteDomain = new URL(SITE_URL).host;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "76px",
          background: "linear-gradient(135deg,#111214,#24211a)",
          color: "#f6f0e4",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: 104,
              height: 65,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: "48px solid transparent",
                borderRight: "48px solid transparent",
                borderBottom: "62px solid #c99b42",
                position: "absolute",
                top: 0,
              }}
            />
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                background: "radial-gradient(circle at 40% 35%,#fff0b3,#dfb14b 60%,#8f6319)",
                border: "2px solid #6b4b12",
                position: "absolute",
                top: 22,
              }}
            />
          </div>
          <div style={{ fontSize: "46px", fontWeight: 800, letterSpacing: "-2px" }}>gunestools</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "930px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "70px",
              lineHeight: 1.06,
              fontWeight: 750,
            }}
          >
            <div>Make room for</div>
            <div style={{ color: "#d6ad5c" }}>better work.</div>
          </div>
          <div style={{ fontSize: "27px", color: "#c1b9a9" }}>
            Private, practical tools for everyday digital work.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#d6ad5c",
          }}
        >
          <span>PDF · Images · Calculators · Developer tools</span>
          <span>{siteDomain}</span>
        </div>
      </div>
    ),
    size,
  );
}

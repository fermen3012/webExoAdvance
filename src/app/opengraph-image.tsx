import { ImageResponse } from "next/og";

export const alt =
  "Exo Advance LLC — OrderPoint Kiosks, Digital Menu Boards, ExoKronos, Landing Pages & Florida LLCs";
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
          padding: "64px",
          background: "linear-gradient(135deg, #070B14 0%, #0A1428 65%, #11224D 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(0,229,255,0.45)",
              background: "rgba(0,229,255,0.12)",
              color: "#00E5FF",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}
          >
            TAMPA BAY • FLORIDA
          </div>
          <div style={{ color: "#94A3B8", fontSize: "20px", fontWeight: 600 }}>
            EN / ES BILINGUAL
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 900, lineHeight: 1.08 }}>
            EXO ADVANCE LLC
          </div>
          <div style={{ fontSize: "30px", color: "#CBD5E1", maxWidth: "960px" }}>
            Smart Tools &amp; Launch Services for Growing Businesses in Florida
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            fontSize: "20px",
            fontWeight: 700,
          }}
        >
          {[
            "OrderPoint Kiosk",
            "Digital TV Menus",
            "ExoKronos",
            "Landing Pages",
            "Florida LLC",
          ].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 18px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#E2E8F0",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}

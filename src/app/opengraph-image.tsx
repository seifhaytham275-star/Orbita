import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Orbita — مساحة عمل عربية لإدارة الأعمال";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", padding: "88px", background: "linear-gradient(135deg, #0b111b 0%, #142b36 100%)", color: "#f1f5f9", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#39c8b4", fontSize: 30, fontWeight: 800, letterSpacing: 8 }}>◉ ORBITA</div>
      <div style={{ marginTop: 44, fontSize: 66, fontWeight: 800, textAlign: "right" }}>إدارة شركتك، من مكان واحد.</div>
      <div style={{ marginTop: 24, fontSize: 28, color: "#a4b1c1", textAlign: "right" }}>مساحة عمل عربية مع Astro والوكلاء المتخصصين</div>
      <div style={{ marginTop: 58, width: 160, height: 8, borderRadius: 8, background: "#39c8b4" }} />
    </div>,
    { ...size }
  );
}

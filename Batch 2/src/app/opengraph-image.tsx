import { ImageResponse } from "next/og";
import { site } from "@/config/site";
export const alt = "Sell your Tesla in Southern California";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", background: "#cbe7f3", padding: 56 }}><div style={{ flex: 1, display: "flex", background: "#00573f", borderRadius: 36, padding: 14 }}><div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", border: "8px solid #fff", borderRadius: 26, padding: 56, color: "#fff" }}><div style={{ fontSize: 96, lineHeight: 1.02, fontWeight: 800, display: "flex" }}>Sell your Tesla in Southern California</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 40 }}><span>{site.name}</span><span style={{ background: "#ffc52e", color: "#14201c", padding: "12px 28px", borderRadius: 12, fontWeight: 700 }}>Teslas only</span></div></div></div></div>, size);
}

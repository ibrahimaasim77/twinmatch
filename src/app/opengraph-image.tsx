import { ImageResponse } from "next/og";

export const alt = "TwinMatch: your audio twin is real. Go find them.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Unbounded (the site's headline font) as TTF for the image renderer; falls back to the default font.
async function headlineFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Unbounded:wght@800&text=" +
      encodeURIComponent("Your audio twin is real. Go find them.TwinMatch"))).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const font = await headlineFont();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
        alignItems: "center", background: "#121212", position: "relative", fontFamily: font ? "Unbounded" : undefined }}>
        <div style={{ position: "absolute", top: -260, left: -240, width: 760, height: 520, borderRadius: 9999, display: "flex",
          background: "radial-gradient(circle, #c9f3ff 0%, #5fe3d0 12%, #8f84ff 24%, #ff6f5e 35%, #3f8a2c 45%, rgba(18,18,18,0) 55%)" }} />
        <div style={{ position: "absolute", bottom: -280, right: -220, width: 800, height: 540, borderRadius: 9999, display: "flex",
          background: "radial-gradient(circle, #c9f3ff 0%, #5fe3d0 12%, #8f84ff 24%, #ff6f5e 35%, #3f8a2c 45%, rgba(18,18,18,0) 55%)" }} />
        <div style={{ display: "flex", fontSize: 30, color: "#4cc6c9", letterSpacing: -1 }}>TwinMatch</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 24, fontSize: 84,
          lineHeight: 1, color: "#d4f56a", letterSpacing: -3, textAlign: "center" }}>
          <span>Your audio twin</span><span>is real.</span>
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 32, color: "#d4f56a", opacity: 0.8 }}>Go find them.</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Unbounded", data: font, weight: 800, style: "normal" }] : undefined },
  );
}

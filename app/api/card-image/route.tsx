import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import QRCode from "qrcode";
import { profile, fullName } from "@/lib/profile";

/**
 * The business card as a PNG (2002 × 1210, i.e. 91 × 55 mm at 22 px/mm) so
 * visitors can keep it in their photos. Mirrors components/business-card.tsx.
 */

const MM = 22;
const W = 91 * MM;
const H = 55 * MM;
const m = (n: number) => n * MM;

const font = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));
const fontsP = Promise.all([
  font("inter", "inter-latin-500-normal.woff"),
  font("inter", "inter-latin-700-normal.woff"),
  font("fraunces", "fraunces-latin-500-normal.woff"),
]);

async function asDataUrl(src: string, origin: string): Promise<string> {
  if (src.startsWith("http")) {
    const r = await fetch(src);
    const type = r.headers.get("content-type") ?? "image/jpeg";
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  }
  const type = src.endsWith(".png") ? "image/png" : "image/jpeg";
  try {
    const buf = await readFile(join(process.cwd(), "public", src));
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return asDataUrl(new URL(src, origin).toString(), origin);
  }
}

const ICON: Record<string, React.ReactNode> = {
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </>
  ),
};

// Hex equivalents of the OKLCH theme (Satori has no OKLCH support).
const INK = "#262b38";
const FOREST = "#123d29";
const FOREST_DEEP = "#0b2a1c";
const EMERALD = "#2a8a57";
const IVORY = "#f9f5ec";

export async function GET(req: Request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const [[inter500, inter700, fraunces500], photo, logo, qr] = await Promise.all([
    fontsP,
    asDataUrl(profile.photo, origin),
    asDataUrl(profile.logo, origin),
    QRCode.toString(`${origin}/contact`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: FOREST, light: "#ffffff" } }),
  ]);
  const qrUrl = `data:image/svg+xml;base64,${Buffer.from(qr).toString("base64")}`;
  const host = profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const line = (icon: string, text: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: m(1.6), color: INK, fontSize: m(2.35), fontWeight: 500 }}>
      <svg width={m(2.4)} height={m(2.4)} viewBox="0 0 24 24" fill="none" stroke={EMERALD} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {ICON[icon]}
      </svg>
      <span>{text}</span>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", background: IVORY, fontFamily: "Inter", position: "relative" }}>
        {/* Portrait */}
        <div style={{ width: m(32), height: H, display: "flex", overflow: "hidden", background: FOREST }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={m(32)} height={H} style={{ width: m(32), height: H, objectFit: "cover", objectPosition: "50% 18%" }} />
        </div>
        {/* Details */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: `${m(5)}px ${m(5)}px ${m(4.5)}px ${m(5.5)}px` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", paddingTop: m(0.8) }}>
              <div style={{ fontFamily: "Fraunces", fontWeight: 500, fontSize: m(6), color: FOREST_DEEP, letterSpacing: -1, lineHeight: 0.95 }}>{fullName}</div>
              <div style={{ marginTop: m(2), fontSize: m(2), fontWeight: 700, color: EMERALD, letterSpacing: m(0.28), textTransform: "uppercase" }}>
                {profile.title}
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" height={m(9.5)} style={{ height: m(9.5) }} />
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: m(1.7) }}>
              {line("phone", profile.phone)}
              {line("mail", profile.email)}
              {line("globe", host)}
            </div>
            <div style={{ display: "flex", background: "#ffffff", padding: m(0.9), borderRadius: m(1) }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrUrl} alt="" width={m(11.2)} height={m(11.2)} />
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: m(1.1), background: FOREST, display: "flex" }} />
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Inter", data: inter500, weight: 500, style: "normal" },
        { name: "Inter", data: inter700, weight: 700, style: "normal" },
        { name: "Fraunces", data: fraunces500, weight: 500, style: "normal" },
      ],
      headers: {
        "Content-Disposition": `inline; filename="${fullName.replace(/\s+/g, "-")}-${profile.company}-card.png"`,
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}

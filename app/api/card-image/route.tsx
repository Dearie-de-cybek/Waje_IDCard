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
  font("archivo", "archivo-latin-800-normal.woff"),
]);

async function asDataUrl(src: string, origin: string) {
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
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
};

const INK = "#1b2236";
const SOFT = "#6b7385";
const GREEN = "#0f6b3c";
const ACCENT = "#1f8a4c";
const PAPER = "#fbf9f4";

export async function GET(req: Request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const contactUrl = `${origin}/contact`;
  const [[inter500, inter700, archivo800], photo, logo, qr] = await Promise.all([
    fontsP,
    asDataUrl(profile.photo, origin),
    asDataUrl(profile.logo, origin),
    QRCode.toString(contactUrl, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0f2a1c", light: "#ffffff" } }),
  ]);
  const qrUrl = `data:image/svg+xml;base64,${Buffer.from(qr).toString("base64")}`;
  const host = profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const line = (icon: string, text: string, color = INK) => (
    <div style={{ display: "flex", alignItems: "center", gap: m(1.5), color, fontSize: m(2.5), fontWeight: 500 }}>
      <svg width={m(2.6)} height={m(2.6)} viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {ICON[icon]}
      </svg>
      <span>{text}</span>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", background: PAPER, fontFamily: "Inter" }}>
        {/* Photo panel */}
        <div style={{ width: m(33), height: H, display: "flex", position: "relative", overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={m(33)} height={H} style={{ width: m(33), height: H, objectFit: "cover", objectPosition: "50% 10%" }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: H / 3,
              display: "flex",
              backgroundImage: "linear-gradient(to top, rgba(20,80,45,0.7), rgba(20,80,45,0))",
            }}
          />
        </div>
        {/* Details */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: `${m(4.5)}px ${m(5)}px ${m(4)}px`, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: m(1.2),
              display: "flex",
              backgroundImage: `linear-gradient(90deg, ${GREEN}, #3fae6a, ${GREEN})`,
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Archivo", fontWeight: 800, fontSize: m(5.6), color: INK, letterSpacing: -1, lineHeight: 1 }}>{fullName}</div>
              <div style={{ marginTop: m(1.4), fontSize: m(2.3), fontWeight: 700, color: GREEN, letterSpacing: 3, textTransform: "uppercase" }}>
                {profile.title}
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" height={m(10)} style={{ height: m(10), borderRadius: m(1.2) }} />
          </div>
          <div style={{ height: 2, background: "rgba(27,34,54,0.1)", margin: `${m(3)}px 0`, display: "flex" }} />
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: m(1.6) }}>
              {line("phone", profile.phone)}
              {line("mail", profile.email)}
              {line("globe", host)}
              {line("pin", profile.location, SOFT)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: m(0.8) }}>
              <div style={{ display: "flex", background: "#ffffff", padding: m(1), borderRadius: m(1.2) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt="" width={m(12)} height={m(12)} />
              </div>
              <div style={{ fontSize: m(1.5), color: SOFT, letterSpacing: 2, textTransform: "uppercase" }}>Scan to connect</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Inter", data: inter500, weight: 500, style: "normal" },
        { name: "Inter", data: inter700, weight: 700, style: "normal" },
        { name: "Archivo", data: archivo800, weight: 800, style: "normal" },
      ],
      headers: {
        "Content-Disposition": `inline; filename="${fullName.replace(/\s+/g, "-")}-${profile.company}-card.png"`,
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}

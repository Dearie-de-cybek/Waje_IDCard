"use client";

/**
 * Landscape business card for the profile page. Same layout as the PNG made by
 * /api/card-image, so what visitors download matches what they see.
 * Tilts toward the pointer/finger and catches a holographic sheen.
 */

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState, type CSSProperties, type PointerEvent } from "react";

type Props = {
  name: string;
  title: string;
  company: string;
  photo: string;
  logo: string;
  phone: string;
  email: string;
  website: string;
  location: string;
  qrValue: string;
};

const MAX_TILT = 12;
const mm = (n: number) => `calc(${n} * var(--mm))`;

export function BusinessCard(p: Props) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);
  const holo = useSpring(0.15, { stiffness: 120, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-MAX_TILT, MAX_TILT]);
  const rotateX = useTransform(sy, [0, 1], [MAX_TILT, -MAX_TILT]);
  const mx = useTransform(sx, (v) => `${v * 100}%`);
  const my = useTransform(sy, (v) => `${v * 100}%`);
  // A relative qrValue ("/contact") is resolved against the live origin.
  const [qr, setQr] = useState(p.qrValue);
  useEffect(() => {
    if (p.qrValue.startsWith("/")) setQr(window.location.origin + p.qrValue);
  }, [p.qrValue]);
  const host = p.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
    holo.set(1);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    holo.set(0.15);
  };

  const row = "flex items-center text-ink";
  const icon = { width: mm(2.6), height: mm(2.6), flexShrink: 0 } as CSSProperties;

  return (
    <div
      className="w-full max-w-[460px] [container-type:inline-size]"
      style={{ perspective: 1200 }}
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <motion.div
        className="relative aspect-[91/55] w-full overflow-hidden rounded-[calc(3.2*var(--mm))] bg-paper shadow-[0_30px_60px_-20px_oklch(0.08_0.03_160/0.8),0_6px_18px_oklch(0.08_0.03_160/0.35)] will-change-transform"
        style={
          {
            "--mm": "calc(100cqw / 91)",
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
            transformStyle: "preserve-3d",
            "--mx": mx,
            "--my": my,
            "--holo": holo,
          } as never
        }
      >
        <div className="absolute inset-0 flex">
          {/* Photo panel */}
          <div className="relative h-full shrink-0 overflow-hidden" style={{ width: mm(33) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.photo} alt={`Photo of ${p.name}`} className="h-full w-full object-cover object-[50%_10%]" draggable={false} />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[oklch(0.3_0.08_155/0.7)] to-transparent" />
          </div>
          {/* Details */}
          <div className="relative flex min-w-0 flex-1 flex-col" style={{ padding: `${mm(4.5)} ${mm(5)} ${mm(4)}` }}>
            <div className="absolute inset-x-0 top-0 bg-gradient-to-r from-[oklch(0.42_0.11_154)] via-[oklch(0.62_0.14_150)] to-[oklch(0.42_0.11_154)]" style={{ height: mm(1.2) }} />
            <div className="flex items-start justify-between" style={{ gap: mm(2) }}>
              <div className="min-w-0">
                <p className="truncate font-[family-name:var(--font-display)] font-extrabold leading-none tracking-tight text-ink" style={{ fontSize: mm(5.6) }}>
                  {p.name}
                </p>
                <p className="font-semibold uppercase text-accent-deep" style={{ fontSize: mm(2.3), marginTop: mm(1.4), letterSpacing: "0.08em" }}>
                  {p.title}
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt={p.company} className="shrink-0 rounded-[12%]" style={{ height: mm(10) }} draggable={false} />
            </div>
            <div className="bg-ink/10" style={{ height: 1, margin: `${mm(3)} 0` }} />
            <div className="flex flex-1 items-end justify-between" style={{ gap: mm(2) }}>
              <div className="grid min-w-0 font-medium" style={{ gap: mm(1.6), fontSize: mm(2.5) }}>
                <span className={row} style={{ gap: mm(1.5) }}>
                  <Phone className="text-accent" style={icon} aria-hidden /> <span className="truncate">{p.phone}</span>
                </span>
                <span className={row} style={{ gap: mm(1.5) }}>
                  <Mail className="text-accent" style={icon} aria-hidden /> <span className="truncate">{p.email}</span>
                </span>
                <span className={row} style={{ gap: mm(1.5) }}>
                  <Globe className="text-accent" style={icon} aria-hidden /> <span className="truncate">{host}</span>
                </span>
                <span className={`${row} text-soft`} style={{ gap: mm(1.5) }}>
                  <MapPin className="text-accent" style={icon} aria-hidden /> <span className="truncate">{p.location}</span>
                </span>
              </div>
              <div className="shrink-0 rounded-[8%] bg-white" style={{ width: mm(14), padding: mm(1) }}>
                <QRCodeSVG value={qr} level="M" marginSize={0} className="block h-auto w-full" fgColor="#0f2a1c" />
              </div>
            </div>
          </div>
        </div>
        {/* Holographic sheen + glare (fade to near-nothing at rest) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "calc(var(--holo) * 0.35)",
            backgroundImage:
              "repeating-linear-gradient(110deg, hsl(0 100% 72%) 0%, hsl(45 100% 68%) 6%, hsl(110 90% 70%) 12%, hsl(185 100% 70%) 18%, hsl(250 100% 76%) 24%, hsl(310 100% 74%) 30%, hsl(360 100% 72%) 36%)",
            backgroundSize: "300% 300%",
            backgroundPosition: "var(--mx) var(--my)",
            WebkitMaskImage: "radial-gradient(farthest-corner circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,.35) 55%, transparent 100%)",
            maskImage: "radial-gradient(farthest-corner circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,.35) 55%, transparent 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "calc(var(--holo) * 0.6)",
            backgroundImage: "radial-gradient(farthest-corner circle at var(--mx) var(--my), oklch(1 0 0 / .35) 0%, oklch(1 0 0 / .06) 30%, transparent 60%)",
          }}
        />
      </motion.div>
    </div>
  );
}

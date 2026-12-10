"use client";

/**
 * Landscape identity card for the profile page. Same layout as the PNG made by
 * /api/card-image, so what visitors download matches what they see.
 * Tilts gently toward the pointer; a soft glare follows it.
 */

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Globe, Mail, Phone } from "lucide-react";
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
  qrValue: string;
};

const MAX_TILT = 6;
const mm = (n: number) => `calc(${n} * var(--mm))`;

export function BusinessCard(p: Props) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 20, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);
  const glare = useSpring(0, { stiffness: 120, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-MAX_TILT, MAX_TILT]);
  const rotateX = useTransform(sy, [0, 1], [MAX_TILT, -MAX_TILT]);
  const mx = useTransform(sx, (v) => `${v * 100}%`);
  const my = useTransform(sy, (v) => `${v * 100}%`);
  const host = p.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  // A relative qrValue ("/contact") is resolved against the live origin.
  const [qr, setQr] = useState(p.qrValue);
  useEffect(() => {
    if (p.qrValue.startsWith("/")) setQr(window.location.origin + p.qrValue);
  }, [p.qrValue]);

  const track = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return; // don't fight scrolling on touch
    const r = e.currentTarget.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
    glare.set(1);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    glare.set(0);
  };

  const icon: CSSProperties = { width: mm(2.4), height: mm(2.4), flexShrink: 0 };
  const rows = [
    { Icon: Phone, text: p.phone },
    { Icon: Mail, text: p.email },
    { Icon: Globe, text: host },
  ];

  return (
    <div className="w-full [container-type:inline-size]" style={{ perspective: 1400 }} onPointerMove={track} onPointerLeave={reset}>
      <motion.figure
        aria-label={`Business card of ${p.name}, ${p.title}, ${p.company}`}
        className="relative m-0 aspect-[91/55] w-full overflow-hidden rounded-[calc(2.8*var(--mm))] bg-ivory shadow-[0_40px_70px_-30px_oklch(0.12_0.04_160/0.75),0_10px_24px_-8px_oklch(0.12_0.04_160/0.35)] ring-1 ring-forest/10 will-change-transform"
        style={
          {
            "--mm": "calc(100cqw / 91)",
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
            "--mx": mx,
            "--my": my,
            "--glare": glare,
          } as never
        }
      >
        <div className="absolute inset-0 flex">
          {/* Portrait */}
          <div className="relative h-full shrink-0 overflow-hidden bg-forest" style={{ width: mm(32) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.photo} alt="" className="h-full w-full object-cover object-[50%_18%]" draggable={false} />
          </div>

          {/* Details */}
          <div className="relative flex min-w-0 flex-1 flex-col" style={{ padding: `${mm(5)} ${mm(5)} ${mm(4.5)} ${mm(5.5)}` }}>
            <div className="flex items-start justify-between" style={{ gap: mm(3) }}>
              <div className="min-w-0 pt-[0.2em]">
                <p className="font-[family-name:var(--font-serif)] font-medium leading-[0.95] tracking-[-0.01em] text-forest-deep" style={{ fontSize: mm(6) }}>
                  {p.name}
                </p>
                <p className="font-semibold uppercase text-emerald" style={{ fontSize: mm(2), marginTop: mm(2), letterSpacing: "0.14em" }}>
                  {p.title}
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt={p.company} className="shrink-0" style={{ height: mm(9.5) }} draggable={false} />
            </div>

            <div className="mt-auto flex items-end justify-between" style={{ gap: mm(3) }}>
              <ul className="grid min-w-0 font-medium text-ink/85" style={{ gap: mm(1.7), fontSize: mm(2.35) }}>
                {rows.map(({ Icon, text }) => (
                  <li key={text} className="flex items-center" style={{ gap: mm(1.6) }}>
                    <Icon className="text-emerald" style={icon} strokeWidth={2.2} aria-hidden />
                    <span className="truncate">{text}</span>
                  </li>
                ))}
              </ul>
              <div className="shrink-0 bg-white" style={{ width: mm(13), padding: mm(0.9), borderRadius: mm(1) }}>
                <QRCodeSVG value={qr} level="M" marginSize={0} className="block h-auto w-full" fgColor="#123d29" />
              </div>
            </div>
          </div>
        </div>
        {/* thin forest rule along the bottom edge */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 bg-forest" style={{ height: mm(1.1) }} />
        {/* glare */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "calc(var(--glare) * 0.55)",
            backgroundImage: "radial-gradient(farthest-corner circle at var(--mx) var(--my), oklch(1 0 0 / .4) 0%, oklch(1 0 0 / .06) 32%, transparent 60%)",
          }}
        />
      </motion.figure>
    </div>
  );
}

"use client";

/**
 * HoloIDLanyard — portrait ID card on a physics lanyard (drag to swing, tap to
 * flip) with a holographic foil that lights up under the pointer.
 * Merges the "id-card-lanyard" rope/flip physics with the
 * "holographic-business-card" foil layers.
 *
 * The QR code lives BEHIND the photo: tap "Scan" and the photo slides up to
 * reveal it. While revealed, foil and tilt switch off so cameras read it cleanly.
 */

import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { BadgeCheck, Globe, Mail, MapPin, Phone, QrCode, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ---------- Foil effects (pure CSS, read --mx/--my/--px/--py/--holo) ---------- */
export type CardEffect = "rainbow" | "silver" | "gold" | "aurora" | "stars";

const RAINBOW =
  "repeating-linear-gradient(110deg, hsl(0 100% 72%) 0%, hsl(45 100% 68%) 6%, hsl(110 90% 70%) 12%, hsl(185 100% 70%) 18%, hsl(250 100% 76%) 24%, hsl(310 100% 74%) 30%, hsl(360 100% 72%) 36%)";
const STAR = "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z";
const STARS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${[
    [4, 6, 1.3, -8],
    [56, 40, 0.9, 14],
    [26, 66, 0.65, 4],
    [80, 8, 0.55, -18],
  ]
    .map(([x, y, k, r]) => `<path transform='translate(${x} ${y}) rotate(${r} 12 12) scale(${k})' d='${STAR}'/>`)
    .join("")}</svg>`,
)}")`;

const SPOT: CSSProperties = {
  WebkitMaskImage:
    "radial-gradient(farthest-corner circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,.4) 55%, transparent 100%)",
  maskImage:
    "radial-gradient(farthest-corner circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,.4) 55%, transparent 100%)",
};

const FOIL: Record<CardEffect, { k: number; spot: boolean; layer: CSSProperties }> = {
  rainbow: {
    k: 0.42,
    spot: true,
    layer: {
      backgroundImage: `${RAINBOW}, repeating-linear-gradient(-45deg, rgba(255,255,255,.07) 0 1px, transparent 1px 4px)`,
      backgroundSize: "300% 300%, auto",
      backgroundPosition: "var(--mx) var(--my), 0 0",
    },
  },
  stars: {
    k: 0.8,
    spot: true,
    layer: {
      backgroundImage: RAINBOW,
      backgroundSize: "220% 220%",
      backgroundPosition: "var(--mx) var(--my)",
      WebkitMaskImage: STARS,
      maskImage: STARS,
      WebkitMaskSize: "90px 90px",
      maskSize: "90px 90px",
      WebkitMaskPosition: "calc(var(--px) * -14px) calc(var(--py) * -14px)",
      maskPosition: "calc(var(--px) * -14px) calc(var(--py) * -14px)",
    },
  },
  gold: {
    k: 0.6,
    spot: false,
    layer: {
      backgroundImage:
        "linear-gradient(115deg, transparent 30%, rgba(255,214,120,.45) 41%, rgba(255,248,225,.95) 48%, rgba(255,232,160,.85) 51%, rgba(196,140,40,.5) 58%, transparent 70%), linear-gradient(rgba(214,168,72,.14), rgba(214,168,72,.14))",
      backgroundSize: "250% 250%, auto",
      backgroundPosition: "var(--mx) var(--my), 0 0",
    },
  },
  silver: {
    k: 0.65,
    spot: false,
    layer: {
      backgroundImage:
        "linear-gradient(115deg, transparent 30%, rgba(214,222,236,.5) 41%, rgba(255,255,255,.98) 48%, rgba(236,242,250,.9) 51%, rgba(140,152,170,.45) 58%, transparent 70%)," +
        "repeating-linear-gradient(0deg, rgba(255,255,255,.18) 0 1px, rgba(120,130,150,.08) 1px 2px, transparent 2px 3px)," +
        "linear-gradient(rgba(186,198,216,.22), rgba(186,198,216,.22))",
      backgroundSize: "250% 250%, auto, auto",
      backgroundPosition: "var(--mx) var(--my), 0 0, 0 0",
    },
  },
  aurora: {
    k: 0.6,
    spot: false,
    layer: {
      backgroundImage:
        "linear-gradient(165deg, transparent 18%, rgba(70,255,180,.75) 32%, transparent 44%, rgba(80,200,255,.6) 56%, transparent 68%, rgba(170,110,255,.75) 80%, transparent 92%)," +
        "linear-gradient(195deg, transparent 25%, rgba(140,90,255,.5) 40%, transparent 52%, rgba(60,240,200,.55) 66%, transparent 80%)",
      backgroundSize: "100% 260%, 100% 220%",
      backgroundPosition: "0 calc(var(--py) * 100%), 0 calc(100% - var(--px) * 100%)",
    },
  },
};

/* ---------- Social icons (lucide v1 dropped brand marks) ---------- */
const SOCIAL_PATHS: Record<string, ReactNode> = {
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4L4 20" />,
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {SOCIAL_PATHS[name]}
    </svg>
  );
}

/* ---------- Styles ---------- */
const CSS = `
.hid-root{
  --ink: oklch(0.2 0.03 260);
  --soft: oklch(0.52 0.03 260);
  --line: oklch(0.9 0.012 85);
  --card: oklch(0.985 0.006 85);
  --card-2: oklch(0.945 0.012 85);
  --accent: oklch(0.52 0.13 152);
  --accent-2: oklch(0.42 0.11 154);
  --paper: oklch(0.995 0.002 85);
  --f-display: var(--font-display), 'Archivo', 'Arial Narrow', sans-serif;
  --f-mono: var(--font-mono), 'JetBrains Mono', Consolas, monospace;
  --f-script: var(--font-script), 'Caveat', cursive;
  font-family: var(--font-sans), 'Inter', system-ui, sans-serif;
}
.hid-root *{ box-sizing:border-box; }
.hid-stage{ position:fixed; inset:0; z-index:var(--hid-z,60); pointer-events:none; }
.hid-rope{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.hid-rail{ position:absolute; top:0; width:72px; height:6px; transform:translateX(-50%);
  background:linear-gradient(180deg, oklch(0.36 0.02 260), oklch(0.24 0.02 260));
  border-radius:0 0 4px 4px; box-shadow:0 2px 6px oklch(0.1 0 0 / .5); }

.hid-card{ position:absolute; width:clamp(232px, 70vw, 288px); aspect-ratio:54/86; perspective:1400px;
  cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; transform-origin:top center;
  pointer-events:auto; will-change:transform; outline:none; }
.hid-card:active{ cursor:grabbing; }
.hid-card:focus-visible .hid-face{ box-shadow:0 0 0 3px var(--accent), 0 32px 60px -16px oklch(0.1 0 0 / .6); }
.hid-flipper{ position:relative; width:100%; height:100%; transform-style:preserve-3d; will-change:transform; }

.hid-face{ position:absolute; inset:0; border-radius:18px; overflow:hidden; padding:14px 16px 12px;
  display:flex; flex-direction:column; backface-visibility:hidden; -webkit-backface-visibility:hidden;
  box-shadow:0 32px 60px -16px oklch(0.1 0.02 260 / .55), 0 10px 20px -8px oklch(0.1 0.02 260 / .35),
    inset 0 1px 0 oklch(1 0 0 / .65), inset 0 0 0 1px oklch(0.2 0 0 / .05); }
.hid-front{ background:linear-gradient(165deg, var(--card), var(--card-2)); }
.hid-back{ background:linear-gradient(165deg, var(--card-2), var(--card)); transform:rotateY(180deg); }
.hid-grain{ position:absolute; inset:0; pointer-events:none; border-radius:inherit; opacity:.5; mix-blend-mode:multiply;
  background:linear-gradient(180deg, oklch(1 0 0 / .5) 0%, transparent 24%),
    radial-gradient(oklch(0.2 0 0 / .07) 1px, transparent 1.3px) 0 0/3px 3px; }
.hid-foil{ position:absolute; inset:0; pointer-events:none; z-index:5; }
.hid-foil > span{ position:absolute; inset:0; }
.hid-glare{ position:absolute; inset:0; pointer-events:none; z-index:6;
  background-image:radial-gradient(farthest-corner circle at var(--mx) var(--my), oklch(1 0 0 / .3) 0%, oklch(1 0 0 / .06) 30%, transparent 60%);
  opacity:calc(var(--holo) * var(--fx)); }

.hid-hole{ width:34px; height:9px; background:var(--ink); border-radius:5px; margin:0 auto 10px; flex-shrink:0; opacity:.85; }
.hid-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
.hid-brand{ display:flex; align-items:center; gap:7px; }
.hid-logo{ width:26px; height:26px; border-radius:7px; display:grid; place-items:center; overflow:hidden; color:var(--paper);
  font-family:var(--f-display); font-weight:800; font-size:13px; background:var(--accent-2); }
.hid-logo img{ width:100%; height:100%; object-fit:cover; display:block; }
.hid-brand b{ display:block; font-family:var(--f-display); font-weight:800; font-size:12px; color:var(--ink); line-height:1.1; letter-spacing:.01em; text-transform:uppercase; }
.hid-brand small{ display:block; font-family:var(--f-mono); font-size:6.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--soft); }
.hid-tag{ font-family:var(--f-mono); font-size:7.5px; letter-spacing:.14em; font-weight:600; color:var(--accent-2);
  border:1px solid color-mix(in oklch, var(--accent) 35%, transparent); padding:3px 6px; border-radius:999px; }

.hid-photo{ position:relative; z-index:2; flex:1 1 auto; min-height:0; border-radius:12px; overflow:hidden; margin-bottom:11px;
  background:var(--paper); box-shadow:inset 0 0 0 1px oklch(0.2 0 0 / .08); }
.hid-qr{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; padding:10px; background:var(--paper); }
.hid-qr svg{ height:78%; width:auto; aspect-ratio:1; display:block; }
.hid-qr span{ font-family:var(--f-mono); font-size:7.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--soft); }
.hid-cover{ position:absolute; inset:0; will-change:transform; }
.hid-cover img{ width:100%; height:100%; object-fit:cover; object-position:50% 12%; display:block; pointer-events:none; }
.hid-cover::after{ content:""; position:absolute; inset:auto 0 0 0; height:40%; background:linear-gradient(to top, oklch(0.15 0.03 260 / .45), transparent); }
.hid-chip{ position:absolute; right:8px; bottom:8px; z-index:7; display:flex; align-items:center; gap:5px;
  font:600 10px/1 var(--f-mono); letter-spacing:.06em; text-transform:uppercase; cursor:pointer;
  color:var(--paper); background:oklch(0.2 0.03 260 / .72); border:1px solid oklch(1 0 0 / .25);
  padding:6px 9px; border-radius:999px; backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); }
.hid-chip.is-open{ color:var(--ink); background:oklch(0.97 0.005 85 / .92); border-color:var(--line); top:8px; bottom:auto; right:8px; padding:6px; }
.hid-chip svg{ width:12px; height:12px; }
.hid-verified{ position:absolute; left:8px; bottom:8px; color:var(--paper); display:flex; align-items:center; gap:4px;
  font:600 8px/1 var(--f-mono); letter-spacing:.1em; text-transform:uppercase; z-index:2; }
.hid-verified svg{ width:13px; height:13px; }

.hid-name{ margin:0; font-family:var(--f-display); font-weight:800; font-size:20px; letter-spacing:-.015em; color:var(--ink); line-height:1.05; }
.hid-role{ margin:3px 0 9px; font-size:9.5px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:var(--accent-2); }
.hid-divider{ height:1px; background:var(--line); margin-bottom:8px; flex-shrink:0; }
.hid-rows{ display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:10px; font-family:var(--f-mono); }
.hid-rows span{ display:block; font-size:6.8px; letter-spacing:.1em; text-transform:uppercase; color:var(--soft); margin-bottom:2px; }
.hid-rows b{ display:block; font-size:9px; font-weight:600; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hid-footer{ margin-top:10px; padding-top:8px; border-top:1px solid var(--line); display:flex; justify-content:space-between; align-items:center;
  font-family:var(--f-mono); font-size:7.5px; letter-spacing:.1em; text-transform:uppercase; color:var(--soft); }
.hid-footer svg{ width:10px; height:10px; display:inline; vertical-align:-1px; margin-right:3px; }

.hid-stripe{ height:28px; margin:0 -16px 14px; background:repeating-linear-gradient(45deg, var(--ink), var(--ink) 6px, oklch(0.28 0.03 260) 6px, oklch(0.28 0.03 260) 12px); }
.hid-back h3{ margin:0 0 2px; font-family:var(--f-display); font-weight:800; font-size:15px; color:var(--ink); }
.hid-back p.hid-bio{ margin:0 0 12px; font-size:10px; line-height:1.45; color:var(--soft); }
.hid-links{ display:grid; gap:7px; margin-bottom:12px; }
.hid-links a{ display:flex; align-items:center; gap:8px; font-size:10.5px; font-weight:500; color:var(--ink); text-decoration:none;
  padding:7px 9px; border-radius:10px; background:oklch(1 0 0 / .55); border:1px solid var(--line); transition:border-color .15s, transform .15s; }
.hid-links a:hover{ border-color:var(--accent); transform:translateY(-1px); }
.hid-links svg{ width:13px; height:13px; color:var(--accent); flex-shrink:0; }
.hid-socials{ display:flex; gap:7px; }
.hid-socials a{ width:28px; height:28px; border-radius:50%; display:grid; place-items:center; border:1px solid var(--line); color:var(--soft); transition:color .15s, border-color .15s; }
.hid-socials a:hover{ color:var(--accent); border-color:var(--accent); }
.hid-socials svg{ width:13px; height:13px; }
.hid-sig{ margin-top:auto; }
.hid-sig div{ font-family:var(--f-script); font-weight:700; font-size:28px; color:var(--ink); line-height:1; }
.hid-sig small{ display:block; font-family:var(--f-mono); font-size:7.5px; letter-spacing:.08em; text-transform:uppercase; color:var(--soft);
  border-top:1px solid var(--line); margin-top:4px; padding-top:4px; }

.hid-hint{ position:fixed; top:16px; left:50%; transform:translateX(-50%); display:flex; align-items:center; gap:6px;
  background:oklch(0.17 0.02 260 / .75); color:oklch(0.96 0.01 85); padding:7px 14px; border-radius:999px;
  font:11px var(--f-mono); letter-spacing:.03em; pointer-events:none; white-space:nowrap; }
.hid-hint svg{ width:13px; height:13px; opacity:.75; }
`;

/* ---------- Component ---------- */
export interface HoloIDLanyardProps {
  name: string;
  firstName?: string;
  role: string;
  company: string;
  companyTagline?: string;
  department?: string;
  idNumber: string;
  validThru: string;
  location?: string;
  photo: string;
  /** Square logo image; falls back to the company initial. */
  logo?: string;
  /** What the QR encodes — normally the URL of the contact page. */
  qrValue: string;
  bio?: string;
  phone?: string;
  email?: string;
  website?: string;
  socials?: Partial<Record<string, string>>;
  effect?: CardEffect;
  /** Foil strength while hovered/dragged, 0..1. */
  intensity?: number;
  anchorX?: string;
  anchorY?: number;
  zIndex?: number;
  showHint?: boolean;
}

const HOLO_REST = 0.12;

export function HoloIDLanyard({
  name,
  firstName,
  role,
  company,
  companyTagline,
  department,
  idNumber,
  validThru,
  location,
  photo,
  logo,
  qrValue,
  bio,
  phone,
  email,
  website,
  socials = {},
  effect = "rainbow",
  intensity = 0.35,
  anchorX = "50%",
  anchorY = 6,
  zIndex = 60,
  showHint = true,
}: HoloIDLanyardProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const flipperRef = useRef<HTMLDivElement>(null);
  const revealedRef = useRef(false);
  const flippedRef = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const rail = railRef.current;
    const card = cardRef.current;
    const flipper = flipperRef.current;
    if (!scene || !canvas || !rail || !card || !flipper) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const resolveAnchorX = () => {
      const v = anchorX.trim();
      const calc = v.match(/^calc\(\s*100%\s*-\s*([\d.]+)px\s*\)$/);
      if (calc) return W - parseFloat(calc[1]);
      if (v.endsWith("%")) return W * (parseFloat(v) / 100);
      return parseFloat(v);
    };
    const anchor = { x: 0, y: anchorY };
    const resize = () => {
      const r = scene.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      anchor.x = resolveAnchorX();
      rail.style.left = anchor.x + "px";
      rail.style.top = anchor.y - 3 + "px";
    };
    resize();

    const NUM = 13;
    const REST = Math.min(140, Math.max(70, H * 0.16));
    const SEG = REST / (NUM - 1);
    const GRAVITY = 0.55;
    const FRICTION = 0.98;
    const ITER = 6;
    const TAP = 6;
    const MAX_TILT = 12;

    type Pt = { x: number; y: number; ox: number; oy: number };
    const pts: Pt[] = Array.from({ length: NUM }, (_, i) => {
      const y = anchor.y + i * SEG;
      return { x: anchor.x, y, ox: anchor.x, oy: y };
    });

    let dragging = false;
    let down = { x: 0, y: 0 };
    let pointer = { x: anchor.x, y: anchor.y + REST };
    let last = { ...pointer };
    const vel = { x: 0, y: 0 };
    let flipTarget = flippedRef.current ? 180 : 0;
    let flipCur = flipTarget;
    const tilt = { x: 0, y: 0 };
    let holo = HOLO_REST;
    let mouse = { x: -9999, y: -9999 };

    const pos = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const clamp = (p: { x: number; y: number }) => {
      p.x = Math.max(18, Math.min(W - 18, p.x));
      p.y = Math.max(anchor.y + 20, Math.min(H - 30, p.y));
      return p;
    };

    const step = () => {
      for (let i = 1; i < NUM; i++) {
        if (dragging && i === NUM - 1) continue;
        const p = pts[i];
        const vx = (p.x - p.ox) * FRICTION;
        const vy = (p.y - p.oy) * FRICTION;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }
      pts[0].x = anchor.x;
      pts[0].y = anchor.y;
      if (dragging) {
        pts[NUM - 1].x = pointer.x;
        pts[NUM - 1].y = pointer.y;
      }
      for (let k = 0; k < ITER; k++) {
        for (let i = 0; i < NUM - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (SEG - d) / d;
          const offX = dx * diff * 0.5;
          const offY = dy * diff * 0.5;
          if (i !== 0) {
            a.x -= offX;
            a.y -= offY;
          }
          if (!(dragging && i + 1 === NUM - 1)) {
            b.x += offX;
            b.y += offY;
          }
        }
      }
      for (let i = 1; i < NUM; i++) clamp(pts[i]);
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const stroke = (style: string, width: number) => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < NUM - 1; i++) {
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        ctx.lineTo(pts[NUM - 1].x, pts[NUM - 1].y);
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      };
      ctx.save();
      ctx.translate(2, 4);
      ctx.globalAlpha = 0.25;
      stroke("rgb(10,12,20)", 16);
      ctx.restore();
      stroke("rgb(0,74,38)", 16);
      stroke("rgba(0,0,0,0.3)", 16.5);
      stroke("rgb(0,102,52)", 13);
      stroke("rgba(255,255,255,0.12)", 2.5);
      // clip
      ctx.save();
      ctx.translate(anchor.x, anchor.y - 2);
      const g = ctx.createLinearGradient(-11, -9, 11, 9);
      g.addColorStop(0, "#e7e9ec");
      g.addColorStop(0.4, "#aeb2b8");
      g.addColorStop(1, "#4d5157");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-11, -9, 22, 16, 4);
      ctx.fill();
      ctx.fillStyle = "#3a3d42";
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const place = () => {
      const a = pts[NUM - 1];
      const b = pts[NUM - 2];
      const angle = Math.atan2(a.y - b.y, a.x - b.x) - Math.PI / 2;
      card.style.left = a.x - card.offsetWidth / 2 + "px";
      card.style.top = a.y + "px";
      card.style.transform = `rotate(${angle}rad)`;
    };

    const surface = () => {
      flipCur += (flipTarget - flipCur) * (reduceMotion ? 1 : 0.16);
      const qrOpen = revealedRef.current && !flippedRef.current;
      const hovering = !dragging && mouse.x > -1000 && !qrOpen;
      let mx = 50;
      let my = 50;
      let tx = 0;
      let ty = 0;
      if (hovering || dragging) {
        const cx = card.offsetLeft + card.offsetWidth / 2;
        const cy = card.offsetTop + card.offsetHeight / 2;
        const src = dragging ? pointer : mouse;
        const dx = Math.max(-1, Math.min(1, (src.x - cx) / (card.offsetWidth / 2)));
        const dy = Math.max(-1, Math.min(1, (src.y - cy) / (card.offsetHeight / 2)));
        const inside = Math.abs(dx) < 1 && Math.abs(dy) < 1;
        mx = (dx + 1) * 50;
        my = (dy + 1) * 50;
        if (hovering && !reduceMotion) {
          ty = dx * MAX_TILT;
          tx = -dy * MAX_TILT;
        }
        holo += ((inside || dragging ? 1 : HOLO_REST) - holo) * 0.12;
      } else {
        holo += ((qrOpen ? 0 : HOLO_REST) - holo) * 0.2;
      }
      tilt.x += (tx - tilt.x) * 0.12;
      tilt.y += (ty - tilt.y) * 0.12;
      card.style.setProperty("--mx", mx + "%");
      card.style.setProperty("--my", my + "%");
      card.style.setProperty("--px", String(mx / 100));
      card.style.setProperty("--py", String(my / 100));
      card.style.setProperty("--holo", holo.toFixed(3));
      flipper.style.transform = `rotateY(${flipCur + tilt.y}deg) rotateX(${tilt.x}deg)`;
    };

    let raf = 0;
    const loop = () => {
      step();
      draw();
      place();
      surface();
      raf = requestAnimationFrame(loop);
    };

    const flip = () => {
      flippedRef.current = !flippedRef.current;
      flipTarget = flippedRef.current ? 180 : 0;
      setFlipped(flippedRef.current);
    };

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,[data-nodrag]")) return;
      e.preventDefault();
      dragging = true;
      setInteracted(true);
      card.setPointerCapture(e.pointerId);
      const p = clamp(pos(e));
      pointer = p;
      last = p;
      down = p;
    };
    const onMove = (e: PointerEvent) => {
      mouse = pos(e);
      if (!dragging) return;
      const p = clamp({ ...mouse });
      vel.x = p.x - last.x;
      vel.y = p.y - last.y;
      last = p;
      pointer = p;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      const p = pos(e);
      const end = pts[NUM - 1];
      if (Math.hypot(p.x - down.x, p.y - down.y) < TAP) {
        flip();
        end.ox = end.x;
        end.oy = end.y;
        return;
      }
      end.ox = end.x - vel.x;
      end.oy = end.y - vel.y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    };
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) mouse = { x: -9999, y: -9999 };
    };

    card.addEventListener("pointerdown", onDown);
    card.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", resize);
    document.addEventListener("pointerout", onOut);
    loop();

    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener("pointerdown", onDown);
      card.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointerout", onOut);
    };
  }, [anchorX, anchorY, reduceMotion]);

  const foil = FOIL[effect];
  const fx = Math.sqrt(Math.min(1, Math.max(0, intensity)));
  const host = website?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const surface = (
    <>
      <span aria-hidden className="hid-grain" />
      <span aria-hidden className="hid-foil" style={{ opacity: `calc(var(--holo) * var(--fx) * ${foil.k})`, ...(foil.spot ? SPOT : {}) }}>
        <span style={foil.layer} />
      </span>
      <span aria-hidden className="hid-glare" />
    </>
  );

  return (
    <div className="hid-root" style={{ "--hid-z": zIndex } as CSSProperties}>
      <style>{CSS}</style>
      <div className="hid-stage" ref={sceneRef}>
        <canvas className="hid-rope" ref={canvasRef} />
        <div className="hid-rail" ref={railRef} />

        <div
          className="hid-card"
          ref={cardRef}
          tabIndex={0}
          role="group"
          aria-label={`${name}, ${role} at ${company}. ID card, ${flipped ? "back" : "front"} side. Press Enter to flip.`}
          style={{ "--fx": fx, "--mx": "50%", "--my": "50%", "--px": 0.5, "--py": 0.5, "--holo": HOLO_REST } as CSSProperties}
        >
          <div className="hid-flipper" ref={flipperRef}>
            {/* FRONT */}
            <div className="hid-face hid-front" aria-hidden={flipped}>
              <div className="hid-hole" />
              <div className="hid-header">
                <div className="hid-brand">
                  <span className="hid-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {logo ? <img src={logo} alt="" draggable={false} /> : company.charAt(0)}
                  </span>
                  <span>
                    <b>{company}</b>
                    {companyTagline && <small>{companyTagline}</small>}
                  </span>
                </div>
                <span className="hid-tag">STAFF ID</span>
              </div>

              <div className="hid-photo">
                {/* The QR sits behind the photo */}
                <div className="hid-qr" aria-hidden={!revealed}>
                  <QRCodeSVG value={qrValue} level="M" marginSize={0} bgColor="#fdfcfa" fgColor="#141a2e" title={`QR code: ${qrValue}`} />
                  <span>Scan to save contact</span>
                </div>
                <motion.div
                  className="hid-cover"
                  initial={false}
                  animate={{ y: revealed ? "-101%" : "0%" }}
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 26 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={`Photo of ${name}`} draggable={false} />
                  <span className="hid-verified">
                    <BadgeCheck aria-hidden /> Verified
                  </span>
                </motion.div>
                <button
                  type="button"
                  className={`hid-chip${revealed ? " is-open" : ""}`}
                  onClick={() => setRevealed((v) => !v)}
                  aria-pressed={revealed}
                  aria-label={revealed ? "Hide QR code" : "Show QR code"}
                >
                  {revealed ? <X aria-hidden /> : <QrCode aria-hidden />}
                  {!revealed && "Scan"}
                </button>
              </div>

              <h2 className="hid-name">{name}</h2>
              <p className="hid-role">{role}</p>
              <div className="hid-divider" />
              <div className="hid-rows">
                <div>
                  <span>ID No.</span>
                  <b>{idNumber}</b>
                </div>
                <div>
                  <span>Dept.</span>
                  <b>{department ?? "—"}</b>
                </div>
                <div>
                  <span>Valid thru</span>
                  <b>{validThru}</b>
                </div>
              </div>
              <div className="hid-footer">
                <span>
                  <MapPin aria-hidden />
                  {location}
                </span>
                <span>{host}</span>
              </div>
              {surface}
            </div>

            {/* BACK */}
            <div className="hid-face hid-back" aria-hidden={!flipped}>
              <div className="hid-hole" />
              <div className="hid-stripe" />
              <h3>Get in touch</h3>
              {bio && <p className="hid-bio">{bio}</p>}
              <div className="hid-links">
                {phone && (
                  <a href={`tel:${phone}`} tabIndex={flipped ? 0 : -1}>
                    <Phone aria-hidden /> {phone}
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} tabIndex={flipped ? 0 : -1}>
                    <Mail aria-hidden /> {email}
                  </a>
                )}
                {website && (
                  <a href={website} target="_blank" rel="noopener noreferrer" tabIndex={flipped ? 0 : -1}>
                    <Globe aria-hidden /> {host}
                  </a>
                )}
              </div>
              <div className="hid-socials">
                {Object.entries(socials).map(([k, url]) =>
                  url ? (
                    <a key={k} href={url} target="_blank" rel="noopener noreferrer" aria-label={k} tabIndex={flipped ? 0 : -1}>
                      <SocialIcon name={k} />
                    </a>
                  ) : null,
                )}
              </div>
              <div className="hid-sig">
                <div>{firstName ?? name.split(" ")[0]}</div>
                <small>Authorized signature · {company}</small>
              </div>
              {surface}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showHint && !interacted && (
            <motion.div className="hid-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path d="M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4" />
              </svg>
              Drag to swing · Tap to flip · “Scan” for QR
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default HoloIDLanyard;

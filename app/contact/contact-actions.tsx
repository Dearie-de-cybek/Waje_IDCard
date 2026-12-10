"use client";

/**
 * Everything interactive on the profile page:
 *  - sticky action bar: Share · Exchange · Save to Contacts (primary)
 *  - Save to Contacts opens the phone's pre-filled "new contact" screen (vCard)
 *  - Exchange = WhatsApp message to the owner, pre-filled (no form)
 *  - Share Digital ID sheet: big QR, copy link, native share, WhatsApp, card image, NFC
 *  - Save card image: shares the PNG to Photos on phones, downloads elsewhere
 */

import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Download, Loader2, MessageCircle, Radio, Share2, UserPlus, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  ownerFirstName: string;
  ownerFullName: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  whatsapp: string;
  siteUrl: string;
};

const OPEN_SHARE = "waje:open-share";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2";

/* ---------- card image ---------- */

let cardBlob: Blob | null = null;
let cardP: Promise<Blob> | null = null;
const loadCard = () =>
  (cardP ??= fetch("/api/card-image")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.blob();
    })
    .then((b) => (cardBlob = b))
    .catch((e) => {
      cardP = null;
      throw e;
    }));

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function SaveCardButton({ fileName, className = "", label = "Download card image" }: { fileName: string; className?: string; label?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "saved" | "downloaded" | "error">("idle");
  useEffect(() => void loadCard().catch(() => {}), []);

  const save = async () => {
    try {
      // Use the preloaded image so the share sheet still counts as a direct tap.
      let blob = cardBlob;
      if (!blob) {
        setState("busy");
        blob = await loadCard();
      }
      const file = new File([blob], fileName, { type: "image/png" });
      // Only iPhone needs the share sheet ("Save Image" puts it in Photos);
      // Android and computers get a straight download.
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      if (ios && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setState("saved");
          setTimeout(() => setState("idle"), 2400);
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return setState("idle");
          // blocked or unsupported → fall back to a normal download
        }
      }
      download(blob, fileName);
      setState("downloaded");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2400);
  };

  const text = { idle: label, busy: "Preparing…", saved: "Card saved", downloaded: "Card downloaded", error: "Try again" }[state];
  return (
    <button onClick={save} disabled={state === "busy"} className={`${className} ${ring}`} aria-live="polite">
      {state === "busy" ? <Loader2 className="size-[18px] animate-spin" /> : state === "saved" || state === "downloaded" ? <Check className="size-[18px]" /> : <Download className="size-[18px]" />}
      {text}
    </button>
  );
}

export function OpenShareButton({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <button onClick={() => window.dispatchEvent(new Event(OPEN_SHARE))} className={`${className} ${ring}`}>
      {children}
    </button>
  );
}

/* ---------- sheet ---------- */

function Sheet({ open, onClose, labelId, children }: { open: boolean; onClose: () => void; labelId: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[oklch(0.14_0.035_160/0.55)] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-ivory px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-ink shadow-2xl sm:rounded-[28px] sm:pt-6"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-ink/15 sm:hidden" />
            <button ref={closeRef} onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 rounded-full p-2 text-soft transition hover:bg-ink/5 hover:text-ink ${ring}`}>
              <X className="size-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- main ---------- */

export function ContactActions({ ownerFirstName, ownerFullName, title, company, phone, email, website, whatsapp, siteUrl }: Props) {
  const [saved, setSaved] = useState(false);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [hint, setHint] = useState("");
  const [url, setUrl] = useState(`${siteUrl}/contact`);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [nfc, setNfc] = useState<"none" | "ready" | "writing" | "done" | "error">("none");
  const pending = useRef(false);
  const offered = useRef(false);
  const fileName = `${ownerFullName.replace(/\s+/g, "-")}-${company}-card.png`;

  const message = `Hi ${ownerFirstName}, here is my contact. My name is `;
  const waExchange = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
  const shareText = `${ownerFullName}, ${title}, ${company}`;
  const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;

  const offer = () => {
    if (pending.current && !offered.current) {
      pending.current = false;
      offered.current = true;
      setTimeout(() => setExchangeOpen(true), 400);
    }
  };

  useEffect(() => {
    if (!siteUrl) setUrl(`${window.location.origin}/contact`);
    setCanShare(typeof navigator.share === "function");
    if ("NDEFReader" in window) setNfc("ready");
    const back = () => document.visibilityState === "visible" && offer();
    const openShare = () => setShareOpen(true);
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    window.addEventListener(OPEN_SHARE, openShare);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
      window.removeEventListener(OPEN_SHARE, openShare);
    };
  }, [siteUrl]);

  const saveContact = () => {
    const ua = navigator.userAgent;
    const vcard = `${window.location.origin}/api/vcard`;
    if (/Android/.test(ua)) {
      // Android Chrome only downloads .vcf files, so open the phone's own
      // "Create contact" screen with the details filled in instead. If no
      // contacts app answers, Chrome falls back to the vCard download.
      const x = (k: string, v: string) => `S.${k}=${encodeURIComponent(v)};`;
      window.location.href =
        "intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;" +
        x("name", ownerFullName) +
        x("phone", phone) +
        x("email", email) +
        x("company", company) +
        x("job_title", title) +
        x("notes", website) +
        x("browser_fallback_url", vcard) +
        "end";
    } else {
      const a = document.createElement("a");
      a.href = "/api/vcard";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setSaved(true);
    setHint(
      /iPhone|iPad|iPod/.test(ua)
        ? "Tap “Create New Contact”. His details are already filled in."
        : /Android/.test(ua)
          ? "Tap “Save”. His details are already filled in."
          : "Open the downloaded file to add him to your contacts.",
    );
    setTimeout(() => setHint(""), 7000);
    pending.current = true;
    setTimeout(offer, 2500); // iOS shows the contact as a sheet over the page
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement("textarea");
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = () => navigator.share({ title: ownerFullName, text: shareText, url }).catch(() => {});

  const writeNfc = async () => {
    try {
      setNfc("writing");
      // @ts-expect-error Web NFC (Android Chrome) is not in the TS DOM lib
      await new window.NDEFReader().write({ records: [{ recordType: "url", data: url }] });
      setNfc("done");
    } catch {
      setNfc("error");
    }
    setTimeout(() => setNfc("ready"), 3000);
  };

  const tile = `flex flex-col items-center justify-center gap-2 rounded-2xl border border-forest/12 bg-white/60 px-2 py-4 text-[13px] font-semibold text-forest-deep transition hover:border-forest/30 hover:bg-white active:scale-[.97] ${ring}`;

  return (
    <>
      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-6 [background:linear-gradient(to_top,var(--color-ivory)_55%,transparent)]">
        <div className="mx-auto max-w-md">
          <AnimatePresence>
            {hint && (
              <motion.p
                role="status"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mb-2 rounded-xl bg-forest-deep px-3.5 py-2.5 text-center text-[13px] text-ivory"
              >
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                offered.current = true;
                setExchangeOpen(true);
              }}
              className={`flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full border border-forest/15 bg-ivory text-[15px] font-semibold text-forest-deep transition hover:border-forest/35 active:scale-[.97] ${ring}`}
            >
              <MessageCircle className="size-[18px]" /> Exchange
            </button>
            <button
              onClick={saveContact}
              className={`flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-forest text-[15px] font-semibold text-ivory shadow-[0_10px_24px_-10px_oklch(0.21_0.045_160/0.8)] transition hover:bg-forest-deep active:scale-[.97] ${ring}`}
            >
              {saved ? <Check className="size-[18px]" /> : <UserPlus className="size-[18px]" />}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Exchange */}
      <Sheet open={exchangeOpen} onClose={() => setExchangeOpen(false)} labelId="xchg-title">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald">Exchange</p>
        <h2 id="xchg-title" className="mt-1 pr-10 font-[family-name:var(--font-display)] text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-forest-deep">
          Send {ownerFirstName} your contact
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-soft">
          {saved ? `${ownerFirstName} is in your contacts. ` : ""}Your number arrives with the WhatsApp message. Just add your name.
        </p>
        <div className="mt-5 rounded-2xl rounded-bl-md bg-[oklch(0.93_0.045_150)] px-4 py-3 text-[15px] text-ink">
          {message}
          <span className="text-soft">…</span>
        </div>
        <a
          href={waExchange}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-forest text-base font-semibold text-ivory transition hover:bg-forest-deep active:scale-[.98] ${ring}`}
        >
          <MessageCircle className="size-5" /> Send on WhatsApp
        </a>
        <button onClick={() => setExchangeOpen(false)} className={`mt-2 w-full rounded-full py-3 text-sm font-medium text-soft hover:text-ink ${ring}`}>
          Not now
        </button>
      </Sheet>

      {/* Share Digital ID */}
      <Sheet open={shareOpen} onClose={() => setShareOpen(false)} labelId="share-title">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald">Share</p>
        <h2 id="share-title" className="mt-1 pr-10 font-[family-name:var(--font-display)] text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-forest-deep">
          {ownerFirstName}&rsquo;s Digital ID
        </h2>
        <p className="mt-1.5 text-sm text-soft">Scan to open the profile. No app needed.</p>

        <div className="mx-auto mt-5 w-fit rounded-3xl border border-forest/10 bg-white p-5 shadow-[0_18px_40px_-24px_oklch(0.21_0.045_160/0.6)]">
          <QRCodeSVG value={url} size={208} level="M" marginSize={0} fgColor="#123d29" title={`QR code linking to ${url}`} />
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-full border border-forest/12 bg-white/70 py-1.5 pl-4 pr-1.5">
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink/80">{url.replace(/^https?:\/\//, "")}</span>
          <button
            onClick={copy}
            className={`flex shrink-0 items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-[13px] font-semibold text-ivory transition hover:bg-forest-deep active:scale-95 ${ring}`}
            aria-live="polite"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>

        <div className={`mt-3 grid gap-2 ${canShare ? "grid-cols-3" : "grid-cols-2"}`}>
          {canShare && (
            <button onClick={nativeShare} className={tile}>
              <Share2 className="size-5 text-emerald" /> Share via…
            </button>
          )}
          <a href={waShare} target="_blank" rel="noopener noreferrer" className={tile}>
            <MessageCircle className="size-5 text-emerald" /> WhatsApp
          </a>
          <SaveCardButton fileName={fileName} label="Card image" className={`${tile} [&>svg]:text-emerald`} />
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-forest/[0.06] p-4">
          <Radio className="mt-0.5 size-5 shrink-0 text-emerald" aria-hidden />
          <div className="min-w-0 flex-1 text-[13px] leading-relaxed text-ink/75">
            <p className="font-semibold text-forest-deep">Tap to share with NFC</p>
            Write this link to an NFC card or sticker and a tap with any modern phone opens the profile.
            {nfc !== "none" && (
              <button
                onClick={writeNfc}
                disabled={nfc === "writing"}
                className={`mt-2.5 flex items-center gap-1.5 rounded-full border border-forest/20 px-3 py-1.5 text-[13px] font-semibold text-forest-deep ${ring}`}
              >
                {nfc === "writing" ? "Hold a tag to your phone…" : nfc === "done" ? "Written ✓" : nfc === "error" ? "Couldn’t write, try again" : "Write to NFC tag"}
              </button>
            )}
          </div>
        </div>
      </Sheet>
    </>
  );
}

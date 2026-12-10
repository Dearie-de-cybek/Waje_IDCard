"use client";

/**
 * Bottom action bar (Exchange · Save) and the exchange sheet.
 *  - Save opens the phone's own pre-filled "new contact" screen via the vCard,
 *    without leaving this page; when the visitor comes back we offer Exchange.
 *  - Exchange = a WhatsApp message to Ifeanyi, pre-filled; their number travels
 *    with the message, so no form is needed.
 *  - "Save card" stores the business card as an image in their photos.
 */

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Check, Download, Loader2, MessageCircle, UserPlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = { ownerFirstName: string; ownerFullName: string; company: string; whatsapp: string };

/** Fetch the PNG and hand it to the share sheet ("Save Image") or download it. */
export function useSaveCardImage(fileName: string) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const save = async () => {
    setState("busy");
    try {
      const blob = await (await fetch("/api/card-image")).blob();
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: fileName });
        } catch {
          setState("idle");
          return;
        }
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      setState("done");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("idle");
    }
  };
  return { save, state };
}

export function SaveCardButton({ fileName, className = "" }: { fileName: string; className?: string }) {
  const { save, state } = useSaveCardImage(fileName);
  return (
    <button onClick={save} disabled={state === "busy"} className={className}>
      {state === "busy" ? <Loader2 className="size-4 animate-spin" /> : state === "done" ? <Check className="size-4" /> : <Download className="size-4" />}
      {state === "done" ? "Card saved" : "Save card to photos"}
    </button>
  );
}

export function ContactActions({ ownerFirstName, ownerFullName, company, whatsapp }: Props) {
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState("");
  const pending = useRef(false);
  const offered = useRef(false);
  const fileName = `${ownerFullName.replace(/\s+/g, "-")}-${company}-card.png`;

  const message = `Hi ${ownerFirstName}, here is my contact. My name is `;
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

  const offer = () => {
    if (pending.current && !offered.current) {
      pending.current = false;
      offered.current = true;
      setTimeout(() => setOpen(true), 400);
    }
  };

  useEffect(() => {
    const back = () => document.visibilityState === "visible" && offer();
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, []);

  const save = () => {
    const a = document.createElement("a");
    a.href = "/api/vcard";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSaved(true);
    const ua = navigator.userAgent;
    setHint(
      /iPhone|iPad|iPod/.test(ua)
        ? "Tap “Create New Contact” — his details are already filled in."
        : /Android/.test(ua)
          ? "Tap “Open”, then “Save” — his details are already filled in."
          : "Open the downloaded file to add his details to your contacts.",
    );
    setTimeout(() => setHint(""), 7000);
    pending.current = true;
    // iOS shows the contact as a sheet over the page (no visibility change).
    setTimeout(offer, 2500);
  };

  return (
    <>
      {/* Fixed bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md">
          <AnimatePresence>
            {hint && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mb-2 rounded-xl bg-[oklch(0.2_0.04_158/0.85)] px-3 py-2 text-center text-[13px] text-paper/90 backdrop-blur"
              >
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
          <div className="flex gap-2 rounded-full border border-white/10 bg-[oklch(0.2_0.04_158/0.75)] p-1.5 shadow-2xl backdrop-blur-xl">
            <button
              onClick={() => {
                offered.current = true;
                setOpen(true);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-[15px] font-semibold text-paper transition hover:bg-white/10 active:scale-95"
            >
              <ArrowLeftRight className="size-[18px]" /> Exchange
            </button>
            <button
              onClick={save}
              className="flex flex-[1.25] items-center justify-center gap-2 rounded-full bg-paper py-3 text-[15px] font-semibold text-ink transition active:scale-95"
            >
              {saved ? <Check className="size-[18px] text-accent-deep" /> : <UserPlus className="size-[18px] text-accent-deep" />}
              {saved ? "Save again" : "Save contact"}
            </button>
          </div>
        </div>
      </div>

      {/* Exchange sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[oklch(0.12_0.03_160/0.6)] backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="xchg-title"
              className="w-full max-w-md rounded-t-3xl bg-paper p-5 text-ink pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" />
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 id="xchg-title" className="font-[family-name:var(--font-display)] text-xl font-extrabold">
                    Exchange contact
                  </h2>
                  <p className="mt-1 text-sm text-soft">
                    {saved ? `${ownerFirstName}'s contact is on your phone. ` : ""}Send him yours on WhatsApp — your number comes with the message.
                  </p>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-ink/5">
                  <X className="size-5" />
                </button>
              </div>

              <div className="rounded-2xl rounded-bl-md bg-[oklch(0.93_0.05_150)] px-4 py-3 text-[15px] text-ink">
                {message}
                <span className="text-soft">…</span>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[oklch(0.62_0.17_150)] py-3.5 text-base font-semibold text-paper shadow-lg transition active:scale-[.98]"
              >
                <MessageCircle className="size-5" /> Send on WhatsApp
              </a>
              <SaveCardButton
                fileName={fileName}
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border border-ink/15 py-3.5 text-[15px] font-semibold text-ink transition active:scale-[.98] disabled:opacity-70"
              />
              <button onClick={() => setOpen(false)} className="mt-1 w-full py-2.5 text-sm font-medium text-soft">
                Not now
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

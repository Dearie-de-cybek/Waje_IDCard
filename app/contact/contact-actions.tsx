"use client";

/**
 * Save + Exchange, modelled on V1CE ("Save Contact" / "Exchange Contact") and
 * Blinq's share-back form:
 *  - Save downloads the vCard WITHOUT navigating away, so after the phone's
 *    "Add contact" sheet closes the visitor is still on this page.
 *  - When they come back (or after a short delay) we offer the exchange sheet.
 */

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Check, Loader2, MessageCircle, UserPlus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Props = { ownerFirstName: string; ownerFullName: string; whatsapp: string };
type Status = "idle" | "sending" | "sent" | "fallback";

const field =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-soft/70 focus:border-accent focus:ring-2 focus:ring-accent/20";

export function ContactActions({ ownerFirstName, ownerFullName, whatsapp }: Props) {
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState("");
  const pendingPrompt = useRef(false);
  const offered = useRef(false);

  // Offer the exchange once the visitor is back from the Contacts sheet/app.
  useEffect(() => {
    const back = () => {
      if (document.visibilityState === "visible" && pendingPrompt.current && !offered.current) {
        pendingPrompt.current = false;
        offered.current = true;
        setTimeout(() => setOpen(true), 400);
      }
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, []);

  const save = () => {
    // A hidden iframe-free trick: a temporary <a> to an attachment response
    // downloads/opens the vCard while this page stays put.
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
        ? "Your phone shows his details, already filled in — tap “Create New Contact”."
        : /Android/.test(ua)
          ? "Tap “Open” on the download, then “Save” — his details are already filled in."
          : "Open the downloaded file to add his details to your contacts.",
    );
    pendingPrompt.current = true;
    // iOS shows the contact as an overlay sheet without hiding the page, so
    // no visibility change fires: fall back to a timer.
    setTimeout(() => {
      if (pendingPrompt.current && !offered.current) {
        pendingPrompt.current = false;
        offered.current = true;
        setOpen(true);
      }
    }, 2500);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!data.name?.trim()) return setError("Please add your name.");
    if (!data.email?.trim() && !data.phone?.trim()) return setError("Add a phone number or email so he can reach you.");
    if (!data.consent) return setError("Please tick the box to agree to share your details.");

    const text = [
      `Hi ${ownerFirstName}, we just met — here are my details:`,
      data.name,
      data.title && data.company ? `${data.title}, ${data.company}` : data.title || data.company,
      data.phone,
      data.email,
      data.note && `Note: ${data.note}`,
    ]
      .filter(Boolean)
      .join("\n");
    setDraft(text);

    setStatus("sending");
    try {
      const res = await fetch("/api/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) return setStatus("sent");
      if (res.status === 400) {
        setStatus("idle");
        return setError((await res.json()).error ?? "Please check your details.");
      }
      setStatus("fallback");
    } catch {
      setStatus("fallback");
    }
  };

  return (
    <>
      <button
        onClick={save}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent-deep py-4 text-base font-semibold text-paper shadow-lg shadow-accent/30 transition active:scale-[.98]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={saved ? "saved" : "save"}
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            {saved ? <Check className="size-5" /> : <UserPlus className="size-5" />}
            {saved ? "Contact downloaded — save again" : "Save contact"}
          </motion.span>
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {hint && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 text-center text-[13px] text-soft"
          >
            {hint}
          </motion.p>
        )}
      </AnimatePresence>
      <button
        onClick={() => {
          offered.current = true;
          setOpen(true);
        }}
        className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-accent-deep/80 py-3.5 text-base font-semibold text-accent-deep transition active:scale-[.98]"
      >
        <ArrowLeftRight className="size-5" /> Exchange contact
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[oklch(0.15_0.03_160/0.55)] backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="xchg-title"
              className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl"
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
                    {status === "sent" ? "Details sent" : `Share your details with ${ownerFirstName}`}
                  </h2>
                  {status !== "sent" && (
                    <p className="mt-1 text-sm text-soft">
                      {saved ? `${ownerFirstName}'s contact is on your phone. ` : ""}Send yours back so he can follow up.
                    </p>
                  )}
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-ink/5">
                  <X className="size-5" />
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {status === "sent" ? (
                  <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-6 text-center">
                    <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent/15 text-accent-deep">
                      <Check className="size-7" />
                    </div>
                    <p className="mt-4 text-[15px]">
                      {ownerFullName} has your details and will be in touch.
                    </p>
                    <button onClick={() => setOpen(false)} className="mt-6 w-full rounded-2xl bg-accent-deep py-3.5 font-semibold text-paper">
                      Back to profile
                    </button>
                  </motion.div>
                ) : status === "fallback" ? (
                  <motion.div key="fb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-2">
                    <p className="text-[15px]">We couldn&apos;t send that automatically. Send it to him directly instead:</p>
                    <a
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(draft)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent-deep py-3.5 font-semibold text-paper"
                    >
                      <MessageCircle className="size-5" /> Send on WhatsApp
                    </a>
                    <button onClick={() => setStatus("idle")} className="mt-2 w-full py-3 text-sm font-medium text-soft">
                      Edit details
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-2.5">
                    <input name="name" autoComplete="name" placeholder="Full name *" className={field} required />
                    <input name="phone" type="tel" autoComplete="tel" placeholder="Phone" className={field} />
                    <input name="email" type="email" autoComplete="email" placeholder="Email" className={field} />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input name="company" autoComplete="organization" placeholder="Company" className={field} />
                      <input name="title" autoComplete="organization-title" placeholder="Job title" className={field} />
                    </div>
                    <textarea name="note" rows={2} placeholder="Where did we meet? (optional)" className={`${field} resize-none`} />
                    {/* honeypot: bots fill it, people never see it */}
                    <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <label className="mt-1 flex items-start gap-2.5 text-[13px] leading-snug text-soft">
                      <input name="consent" type="checkbox" value="yes" className="mt-0.5 size-4 accent-[oklch(0.42_0.11_154)]" />
                      I agree to share these details with {ownerFullName} so he can contact me.
                    </label>
                    {error && <p role="alert" className="text-sm font-medium text-[oklch(0.55_0.2_25)]">{error}</p>}
                    <button
                      disabled={status === "sending"}
                      className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent-deep py-3.5 font-semibold text-paper transition active:scale-[.98] disabled:opacity-70"
                    >
                      {status === "sending" && <Loader2 className="size-4 animate-spin" />}
                      Send my details
                    </button>
                    <button type="button" onClick={() => setOpen(false)} className="py-2 text-sm font-medium text-soft">
                      Not now
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { Check, ExternalLink, QrCode, Share2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { HoloIDLanyard } from "@/components/ui/holo-id-lanyard";
import { profile, fullName } from "@/lib/profile";

export function CardStage() {
  // QR must point at the live site; resolved in the browser so it works on any domain.
  const [contactUrl, setContactUrl] = useState(
    `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/contact`,
  );
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setContactUrl(`${process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin}/contact`);
  }, []);

  const share = async () => {
    const data = { title: fullName, text: `${fullName} · ${profile.title}, ${profile.company}`, url: contactUrl };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard.writeText(contactUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,oklch(0.34_0.08_155),oklch(0.14_0.03_160))]">
      <HoloIDLanyard
        name={fullName}
        firstName={profile.firstName}
        role={profile.title}
        company={profile.company}
        companyTagline={profile.companyTagline}
        department={profile.department}
        idNumber={profile.idNumber}
        validThru={profile.validThru}
        location={profile.location}
        photo={profile.photo}
        logo={profile.logo}
        qrValue={contactUrl}
        bio={profile.bio}
        phone={profile.phone}
        email={profile.email}
        website={profile.website}
        socials={profile.socials}
        effect="rainbow"
        zIndex={10}
      />

      {/* Action bar */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2 rounded-full border border-white/10 bg-[oklch(0.2_0.04_158/0.7)] p-1.5 shadow-2xl backdrop-blur-xl">
          <button
            onClick={() => setQrOpen(true)}
            className="flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition active:scale-95"
          >
            <QrCode className="size-4" /> Show QR
          </button>
          <button
            onClick={share}
            className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-paper/90 transition hover:bg-white/10 active:scale-95"
          >
            {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
            {copied ? "Link copied" : "Share"}
          </button>
          <a
            href="/contact"
            className="flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-paper/90 transition hover:bg-white/10 active:scale-95"
          >
            <ExternalLink className="size-4" /> <span className="hidden sm:inline">Profile</span>
          </a>
        </div>
      </nav>

      {/* Full-screen QR for scanning across a table */}
      <AnimatePresence>
        {qrOpen && (
          <motion.div
            className="fixed inset-0 z-30 grid place-items-center bg-[oklch(0.12_0.03_160/0.85)] p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrOpen(false)}
          >
            <motion.div
              className="w-full max-w-sm rounded-3xl bg-paper p-6 text-center shadow-2xl"
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="text-left">
                  <p className="font-[family-name:var(--font-display)] text-lg font-extrabold">{fullName}</p>
                  <p className="text-xs text-soft">{profile.title} · {profile.company}</p>
                </div>
                <button onClick={() => setQrOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-black/5">
                  <X className="size-5" />
                </button>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <QRCodeSVG value={contactUrl} level="M" marginSize={0} className="h-auto w-full" fgColor="#141a2e" />
              </div>
              <p className="mt-4 text-sm text-soft">Point your phone camera here to save my contact.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

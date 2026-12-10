"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      onClick={share}
      className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-3 text-sm font-semibold text-paper/90 backdrop-blur-md transition active:scale-95"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "c" : "s"}
          className="flex items-center gap-2"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
        >
          {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
          {copied ? "Link copied" : "Share"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

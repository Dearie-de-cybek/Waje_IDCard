import type { Metadata } from "next";
import { Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BusinessCard } from "@/components/business-card";
import { SocialIcon } from "@/components/ui/holo-id-lanyard";
import { profile, fullName } from "@/lib/profile";
import { ContactActions, SaveCardButton } from "./contact-actions";
import { ShareButton } from "./share-button";

export const metadata: Metadata = {
  title: `${fullName} · ${profile.company}`,
  description: `Save ${fullName}'s contact — ${profile.title}, ${profile.company}.`,
  openGraph: { title: fullName, description: `${profile.title} · ${profile.company}`, images: ["/api/card-image"] },
};

const SOCIAL_LABEL: Record<string, string> = { linkedin: "LinkedIn", instagram: "Instagram", x: "X", facebook: "Facebook" };

const glass = "rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-md";

export default function ContactPage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const actions = [
    { label: "Call", href: `tel:${profile.phone}`, icon: Phone },
    { label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}`, icon: MessageCircle },
    { label: "Email", href: `mailto:${profile.email}`, icon: Mail },
    { label: "Website", href: profile.website, icon: Globe },
  ];
  const socials = Object.entries(profile.socials).filter(([, u]) => u) as [string, string][];
  const fileName = `${fullName.replace(/\s+/g, "-")}-${profile.company}-card.png`;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[radial-gradient(120%_70%_at_50%_0%,oklch(0.36_0.09_155),oklch(0.16_0.035_160)_70%)] text-paper">
      {/* soft light behind the card */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[oklch(0.62_0.15_150/0.35)] blur-3xl" />

      <div className="relative mx-auto flex max-w-md flex-col items-center px-4 pb-36 pt-8">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-paper/60">Digital business card</p>

        <BusinessCard
          name={fullName}
          title={profile.title}
          company={profile.company}
          photo={profile.photo}
          logo={profile.logo}
          phone={profile.phone}
          email={profile.email}
          website={profile.website}
          location={profile.location}
          qrValue={`${site}/contact`}
        />

        {/* Quick actions */}
        <div className="mt-7 grid w-full grid-cols-4 gap-2.5">
          {actions.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2 text-xs font-medium text-paper/85"
            >
              <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.08] backdrop-blur-md transition group-active:scale-95">
                <Icon className="size-[22px] text-[oklch(0.82_0.12_150)]" />
              </span>
              {label}
            </a>
          ))}
        </div>

        {/* About */}
        <section className={`${glass} mt-6 w-full p-5`}>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight">{fullName}</h1>
          <p className="mt-0.5 text-sm font-semibold text-[oklch(0.82_0.12_150)]">
            {profile.title} · {profile.company}
          </p>
          {profile.bio && <p className="mt-3 text-[15px] leading-relaxed text-paper/80">{profile.bio}</p>}
          <p className="mt-3 flex items-center gap-1.5 text-sm text-paper/60">
            <MapPin className="size-4" /> {profile.location}
          </p>
        </section>

        {socials.length > 0 && (
          <section className="mt-4 flex w-full flex-wrap gap-2">
            {socials.map(([k, url]) => (
              <a
                key={k}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-paper/90 backdrop-blur-md transition active:scale-95"
              >
                <SocialIcon name={k} className="size-4" />
                {SOCIAL_LABEL[k] ?? k}
              </a>
            ))}
          </section>
        )}

        <div className="mt-4 grid w-full grid-cols-2 gap-2">
          <SaveCardButton
            fileName={fileName}
            className="flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-3 text-sm font-semibold text-paper/90 backdrop-blur-md transition active:scale-95 disabled:opacity-70"
          />
          <ShareButton title={fullName} text={`${fullName} · ${profile.title}, ${profile.company}`} />
        </div>
      </div>

      <ContactActions ownerFirstName={profile.firstName} ownerFullName={fullName} company={profile.company} whatsapp={profile.whatsapp} />
    </main>
  );
}

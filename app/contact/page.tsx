import type { Metadata } from "next";
import { Globe, Mail, MapPin, MessageCircle, Phone, UserPlus } from "lucide-react";
import { SocialIcon } from "@/components/ui/holo-id-lanyard";
import { profile, fullName } from "@/lib/profile";
import { ShareButton } from "./share-button";

export const metadata: Metadata = {
  title: `${fullName} · Contact`,
  description: `Save ${fullName}'s contact — ${profile.title}, ${profile.company}.`,
  openGraph: { title: fullName, description: `${profile.title} · ${profile.company}`, images: [profile.photo] },
};

const SOCIAL_LABEL: Record<string, string> = { linkedin: "LinkedIn", instagram: "Instagram", x: "X", facebook: "Facebook" };

export default function ContactPage() {
  const host = profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const actions = [
    { label: "Call", href: `tel:${profile.phone}`, icon: Phone },
    { label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}`, icon: MessageCircle },
    { label: "Email", href: `mailto:${profile.email}`, icon: Mail },
    { label: "Website", href: profile.website, icon: Globe },
  ];

  return (
    <main className="min-h-dvh bg-paper">
      {/* Cover */}
      <div className="relative h-44 bg-[radial-gradient(120%_120%_at_20%_0%,oklch(0.52_0.13_152),oklch(0.28_0.07_158))]">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(110deg,oklch(1_0_0/.06)_0_2px,transparent_2px_14px)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.logo} alt={profile.company} className="absolute left-5 top-5 size-11 rounded-xl shadow-lg" />
      </div>

      <div className="relative mx-auto -mt-16 max-w-md px-5 pb-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photo}
          alt={`Photo of ${fullName}`}
          className="size-32 rounded-3xl border-4 border-paper object-cover object-[50%_12%] shadow-xl"
        />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight">{fullName}</h1>
        <p className="mt-1 font-semibold text-accent-deep">
          {profile.title} · {profile.company}
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm text-soft">
          <MapPin className="size-3.5" /> {profile.location}
        </p>
        {profile.bio && <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{profile.bio}</p>}

        {/* Primary action: opens the phone's native "Add contact" sheet */}
        <a
          href="/api/vcard"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent-deep py-4 text-base font-semibold text-paper shadow-lg shadow-accent/30 transition active:scale-[.98]"
        >
          <UserPlus className="size-5" /> Save contact
        </a>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {actions.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-ink/10 bg-white/70 py-3 text-xs font-medium transition active:scale-95"
            >
              <Icon className="size-5 text-accent" />
              {label}
            </a>
          ))}
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
          <a href={`tel:${profile.phone}`} className="flex items-center gap-3 border-b border-ink/5 px-4 py-3.5">
            <Phone className="size-4 text-soft" />
            <span className="text-sm">{profile.phone}</span>
          </a>
          <a href={`mailto:${profile.email}`} className="flex items-center gap-3 border-b border-ink/5 px-4 py-3.5">
            <Mail className="size-4 text-soft" />
            <span className="text-sm">{profile.email}</span>
          </a>
          <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3.5">
            <Globe className="size-4 text-soft" />
            <span className="text-sm">{host}</span>
          </a>
        </section>

        {Object.values(profile.socials).some(Boolean) && (
          <section className="mt-6">
            <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-soft">Socials</h2>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(profile.socials).map(([k, url]) =>
                url ? (
                  <a
                    key={k}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm font-medium transition active:scale-[.98]"
                  >
                    <SocialIcon name={k} className="size-4 text-accent" />
                    {SOCIAL_LABEL[k] ?? k}
                  </a>
                ) : null,
              )}
            </div>
          </section>
        )}

        <div className="mt-6">
          <ShareButton title={fullName} text={`${fullName} · ${profile.title}, ${profile.company}`} />
        </div>
      </div>
    </main>
  );
}

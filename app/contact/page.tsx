import type { Metadata } from "next";
import { ArrowUpRight, Building2, Globe, Mail, MapPin, MessageCircle, Phone, QrCode, Briefcase } from "lucide-react";
import { BusinessCard } from "@/components/business-card";
import { SocialIcon } from "@/components/ui/holo-id-lanyard";
import { profile, fullName } from "@/lib/profile";
import { ContactActions, OpenShareButton, SaveCardButton } from "./contact-actions";

export const metadata: Metadata = {
  title: `${fullName} · ${profile.company}`,
  description: `Save ${fullName}'s contact. ${profile.title}, ${profile.company}.`,
  openGraph: { title: fullName, description: `${profile.title} · ${profile.company}`, images: ["/api/card-image"] },
};

const SOCIAL_LABEL: Record<string, string> = { linkedin: "LinkedIn", instagram: "Instagram", x: "X", facebook: "Facebook" };
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

function WhatsAppLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-forest/10 py-7">
      <h2 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-emerald">{label}</h2>
      {children}
    </section>
  );
}

export default function ContactPage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const host = profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
  // Brand colours, like the phone's own app icons.
  const actions = [
    { label: "Call", href: `tel:${profile.phone}`, bg: "#34C759", icon: <Phone className="size-6" fill="currentColor" strokeWidth={0} /> },
    { label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}`, bg: "#25D366", icon: <WhatsAppLogo /> },
    { label: "Email", href: `mailto:${profile.email}`, bg: "#0A84FF", icon: <Mail className="size-6" strokeWidth={2} /> },
    { label: "Website", href: profile.website, bg: "#5E5CE6", icon: <Globe className="size-6" strokeWidth={2} /> },
  ];
  const org = [
    { icon: Building2, label: "Organization", value: profile.company },
    { icon: Briefcase, label: "Office", value: profile.department },
    { icon: MapPin, label: "Location", value: profile.location },
  ];
  const socials = Object.entries(profile.socials).filter(([, u]) => u) as [string, string][];
  const fileName = `${fullName.replace(/\s+/g, "-")}-${profile.company}-card.png`;
  const outline = `flex h-12 items-center justify-center gap-2 rounded-full border border-forest/15 px-5 text-sm font-semibold text-forest-deep transition hover:border-forest/35 hover:bg-white/60 active:scale-[.97] disabled:opacity-60 ${ring}`;

  return (
    <main className="relative min-h-dvh bg-ivory text-ink">
      {/* Forest band behind the card */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[232px] bg-forest-deep sm:h-[300px] lg:h-[300px]">
        <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(115deg,var(--color-ivory)_0_1px,transparent_1px_11px)]" />
      </div>

      <div className="relative mx-auto max-w-md px-5 pb-40 pt-6 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-10 lg:pt-10">
        {/* Card column */}
        <div className="lg:sticky lg:top-10 lg:self-start">
          <header className="mb-6 flex items-center justify-between text-ivory">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-ivory/70">Digital ID</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-ivory/70">{profile.idNumber}</span>
          </header>
          <BusinessCard
            name={fullName}
            title={profile.title}
            company={profile.company}
            photo={profile.photo}
            logo={profile.logo}
            phone={profile.phone}
            email={profile.email}
            website={profile.website}
            qrValue={`${site}/contact`}
          />
          <div className="mt-5 hidden gap-2 lg:flex">
            <OpenShareButton className={outline}>
              <QrCode className="size-[18px]" /> Share Digital ID
            </OpenShareButton>
            <SaveCardButton fileName={fileName} className={outline} />
          </div>
        </div>

        {/* Profile column */}
        <div className="lg:pt-[290px]">
          {/* Identity */}
          <div className="pb-7 pt-9 lg:pt-0">
            <h1 className="font-[family-name:var(--font-display)] text-[38px] font-extrabold leading-[1.05] tracking-[-0.02em] text-forest-deep sm:text-5xl">{fullName}</h1>
            <p className="mt-3 text-[15px] font-semibold text-emerald">{profile.title}</p>
            <p className="mt-0.5 text-[15px] text-soft">
              {profile.company} · {profile.location}
            </p>

            <nav aria-label="Contact" className="mt-7 grid grid-cols-4 gap-2.5">
              {actions.map(({ label, href, bg, icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={`group flex flex-col items-center gap-2 rounded-2xl py-1 text-xs font-medium text-ink/75 ${ring}`}
                >
                  <span
                    className="grid size-14 place-items-center rounded-[18px] text-white shadow-[0_8px_18px_-10px_rgba(0,0,0,0.45)] transition group-hover:-translate-y-0.5 group-hover:brightness-105 group-active:scale-95"
                    style={{ background: bg }}
                  >
                    {icon}
                  </span>
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {profile.bio && (
            <Section label="About">
              <p className="text-[19px] font-medium leading-[1.5] text-forest-deep">{profile.bio}</p>
            </Section>
          )}

          <Section label="Organization">
            <dl className="divide-y divide-forest/8">
              {org.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3.5 py-3 first:pt-0">
                  <Icon className="size-[18px] shrink-0 text-emerald" strokeWidth={1.8} aria-hidden />
                  <dt className="w-28 shrink-0 text-sm text-soft">{label}</dt>
                  <dd className="min-w-0 truncate text-[15px] font-medium">{value}</dd>
                </div>
              ))}
              <div className="flex items-center gap-3.5 py-3 last:pb-0">
                <Globe className="size-[18px] shrink-0 text-emerald" strokeWidth={1.8} aria-hidden />
                <dt className="w-28 shrink-0 text-sm text-soft">Website</dt>
                <dd className="min-w-0 truncate text-[15px] font-medium">
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className={`rounded underline decoration-forest/25 underline-offset-4 hover:decoration-forest ${ring}`}>
                    {host}
                  </a>
                </dd>
              </div>
            </dl>
          </Section>

          {socials.length > 0 && (
            <Section label="Elsewhere">
              <ul className="divide-y divide-forest/8 rounded-2xl border border-forest/12 bg-white/60">
                {socials.map(([k, url]) => (
                  <li key={k}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3.5 transition hover:bg-white ${ring}`}>
                      <SocialIcon name={k} className="size-[18px] text-forest" />
                      <span className="flex-1 text-[15px] font-medium">{SOCIAL_LABEL[k] ?? k}</span>
                      <ArrowUpRight className="size-4 text-soft transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section label="Keep this card">
            <div className="grid grid-cols-2 gap-2 lg:hidden">
              <OpenShareButton className={outline}>
                <QrCode className="size-[18px]" /> Share ID
              </OpenShareButton>
              <SaveCardButton fileName={fileName} label="Card image" className={outline} />
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-soft lg:mt-0">
              <strong className="font-semibold text-ink/80">Save to Contacts</strong> adds {profile.firstName} to your phone&rsquo;s address book.{" "}
              <strong className="font-semibold text-ink/80">Card image</strong> saves this card as a picture in your photos.
            </p>
          </Section>
        </div>
      </div>

      <ContactActions
        ownerFirstName={profile.firstName}
        ownerFullName={fullName}
        title={profile.title}
        company={profile.company}
        phone={profile.phone}
        email={profile.email}
        website={profile.website}
        whatsapp={profile.whatsapp}
        siteUrl={site}
      />
    </main>
  );
}

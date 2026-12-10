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
  const actions = [
    { label: "Call", href: `tel:${profile.phone}`, icon: Phone },
    { label: "WhatsApp", href: `https://wa.me/${profile.whatsapp}`, icon: MessageCircle },
    { label: "Email", href: `mailto:${profile.email}`, icon: Mail },
    { label: "Website", href: profile.website, icon: Globe },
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
            <h1 className="font-[family-name:var(--font-serif)] text-[40px] font-medium leading-[1.02] tracking-[-0.015em] text-forest-deep sm:text-5xl">{fullName}</h1>
            <p className="mt-3 text-[15px] font-semibold text-emerald">{profile.title}</p>
            <p className="mt-0.5 text-[15px] text-soft">
              {profile.company} · {profile.location}
            </p>

            <nav aria-label="Contact" className="mt-7 grid grid-cols-4 gap-2.5">
              {actions.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={`group flex flex-col items-center gap-2 rounded-2xl py-1 text-xs font-medium text-ink/75 ${ring}`}
                >
                  <span className="grid size-14 place-items-center rounded-2xl border border-forest/12 bg-white/70 text-forest transition group-hover:border-forest/30 group-hover:bg-white group-active:scale-95">
                    <Icon className="size-[22px]" strokeWidth={1.8} />
                  </span>
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {profile.bio && (
            <Section label="About">
              <p className="font-[family-name:var(--font-serif)] text-[21px] leading-[1.45] text-forest-deep">{profile.bio}</p>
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

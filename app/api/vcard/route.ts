import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile, fullName } from "@/lib/profile";

// vCard 3.0 — the format iOS and Android both open as "Add to Contacts".
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");

async function photoLine(): Promise<string | null> {
  try {
    let bytes: Buffer;
    if (profile.photo.startsWith("http")) {
      const res = await fetch(profile.photo);
      if (!res.ok) return null;
      bytes = Buffer.from(await res.arrayBuffer());
    } else {
      bytes = await readFile(join(process.cwd(), "public", profile.photo));
    }
    const b64 = bytes.toString("base64");
    // fold to 75-char lines (RFC 2426) so strict parsers accept it
    return `PHOTO;ENCODING=b;TYPE=JPEG:${b64}`.match(/.{1,74}/g)!.join("\r\n ");
  } catch {
    return null;
  }
}

export async function GET() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(profile.lastName)};${esc(profile.firstName)};;;`,
    `FN:${esc(fullName)}`,
    `ORG:${esc(profile.company)}`,
    `TITLE:${esc(profile.title)}`,
    `TEL;TYPE=CELL,VOICE:${profile.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${profile.email}`,
    `URL:${profile.website}`,
    ...Object.values(profile.socials).filter(Boolean).map((u) => `URL:${u}`),
    `ADR;TYPE=WORK:;;;${esc(profile.location)};;;`,
    `NOTE:${esc(profile.bio)}`,
  ];
  const photo = await photoLine();
  if (photo) lines.push(photo);
  lines.push("END:VCARD");

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fullName.replace(/\s+/g, "-")}.vcf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

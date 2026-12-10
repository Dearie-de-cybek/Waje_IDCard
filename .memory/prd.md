# Waje Digital ID Card — PRD
What: digital ID card for the CEO (Blinq/HiHello style). Portrait lanyard card w/ holographic foil; QR hidden behind photo ("Scan" chip reveals it).
Flow: QR -> /contact (mobile profile) -> Save contact (.vcf via /api/vcard), Call, WhatsApp, Email, Website, socials, Share.
Stack: Next.js 16 App Router, Tailwind v4, shadcn layout (components/ui, lib/utils), motion, qrcode.react, lucide-react.
Edit data: lib/profile.ts (placeholders!). Photo: public/photo.jpg.
Out of scope: analytics, lead capture (exchange contact back), Apple/Google Wallet pass, NFC.

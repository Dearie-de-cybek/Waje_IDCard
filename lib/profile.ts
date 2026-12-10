/**
 * The ONE file to edit. Every value here feeds the ID card, the contact page
 * the QR code opens, and the downloadable vCard (.vcf).
 * TODO: replace the placeholder values with the real details.
 */
export const profile = {
  firstName: "Ifeanyi",
  lastName: "Amah",
  title: "Chief Executive Officer",
  company: "Waje",
  companyTagline: "", // optional line under the company name,
  department: "Executive Office",
  idNumber: "WJ-0001",
  validThru: "12/2028",
  location: "Lagos, Nigeria",
  photo: "/photo.jpg", // JPEG in /public (also embedded in the saved contact)
  logo: "/logo.jpg",
  phone: "+2348000000000", // international format, no spaces
  whatsapp: "2348000000000", // digits only, for wa.me links
  email: "ceo@wajesmart.com",
  website: "https://wajesmart.com",
  bio: "Building smart, reliable technology for African businesses.",
  socials: {
    linkedin: "https://linkedin.com/in/",
    instagram: "https://instagram.com/",
    x: "https://x.com/",
  } as Partial<Record<"linkedin" | "instagram" | "x" | "facebook", string>>,
};

export const fullName = `${profile.firstName} ${profile.lastName}`;

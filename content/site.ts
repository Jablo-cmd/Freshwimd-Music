/** Confirmed business details. Keep these exactly as supplied. */
export const site = {
  name: "Fresh Wind Music",
  tagline: "Where Music Finds Its Voice.",
  /**
   * Canonical production origin. Defaults to the current production domain so that ANY build (local, CI, preview) is
   * consistent; set NEXT_PUBLIC_SITE_URL only when the site actually moves to another domain (see docs/DOMAIN_SWITCH.md).
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://freshwindmusic.aurisnexus.co.za").replace(/\/$/, ""),
  description:
    "Fresh Wind Music is a recording and music production studio in Johannesburg, South Africa, recording albums, EPs, choirs and single songs for artists, churches, schools and universities, and teaching music.",
  phone: { display: "063 122 6552", href: "tel:+27631226552", e164: "+27631226552" },
  whatsappNumber: "27631226552",
  email: "freshwindmusic@aurisnexus.co.za",
  address: {
    street: "60 Goud St",
    suburb: "City and Suburban",
    city: "Johannesburg",
    postalCode: "2094",
    country: "South Africa",
    countryCode: "ZA",
  },
  /** Only add profiles that genuinely exist: { label: "Instagram", href: "https://…" } */
  /** Piano Nuggets website. Leave empty until supplied; the link is hidden while empty. */
  pianoNuggetsUrl: "https://piano-nuggets.aurisnexus.co.za",
  /** Starting prices in South African rand. */
  pricing: { singlesFrom: "R7,500", singlesFromAmount: 7500, currency: "ZAR" },
  /** Google Business Profile link (https://g.page/... or the Maps "Share" link). Leave empty until supplied. */
  googleBusinessUrl: "https://share.google/0lofwT14VYInuciSj",
  /**
   * Enquiry-form endpoint (e.g. https://api.web3forms.com/submit or a Formspree URL). Set NEXT_PUBLIC_FORM_ENDPOINT,
   * plus NEXT_PUBLIC_FORM_ACCESS_KEY for Web3Forms. When empty the form falls back to WhatsApp / email.
   */
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "",
  formAccessKey: process.env.NEXT_PUBLIC_FORM_ACCESS_KEY || "",
  socials: [] as { label: string; href: string }[],
} as const;

export const fullAddress = `${site.address.street}, ${site.address.suburb}, ${site.address.city}, ${site.address.postalCode}`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`;

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Artists & Music", href: "/artists" },
  { label: "Music Lessons", href: "/music-lessons" },
  { label: "Contact", href: "/contact" },
] as const;

import { site } from "@/content/site";

/** Homepage FAQs (also emitted as FAQPage structured data). */
export const homeFaqs = [
  { q: "How much does it cost to record a song?", a: `Single songs start from ${site.pricing.singlesFrom}. EPs, albums and choir projects are quoted once we know the number of songs, the size of the group and the work involved.` },
  { q: "How long does an EP or album take?", a: "It depends on the number of songs, the line-up and how prepared you are. We agree a realistic schedule with you when we plan the project." },
  { q: "Can I record if I live outside Johannesburg?", a: "Yes. Recording takes place at our Johannesburg studio, and artists, choirs, churches and schools from across South Africa are welcome." },
  { q: "What should I bring to a session?", a: "Know your song well and bring your lyrics, any reference tracks and a note of the style you are aiming for. We take care of the rest." },
  { q: "Do you mix and master recordings made elsewhere?", a: "Yes. We mix and master singles, EPs and albums, including projects recorded at other studios or at home." },
  { q: "How do I get started?", a: "Message us on WhatsApp or use the enquiry form. Tell us about your project and we will reply with a plan and a quotation." },
] as const;

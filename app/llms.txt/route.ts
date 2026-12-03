import { site, fullAddress } from "@/content/site";
import { services, serviceGroups, servicesInGroup } from "@/content/services";
import { articles } from "@/content/resources";
import { artists } from "@/content";
import { lessonTypes } from "@/content/lessons";
import { absUrl } from "@/lib/url";

export const dynamic = "force-static";

/**
 * /llms.txt — a plain-markdown summary for AI assistants and agents (https://llmstxt.org).
 * Generated from the same content files as the website, so it cannot drift from the pages. Only confirmed facts:
 * no prices, turnaround times, equipment claims, awards or reviews.
 */
export function GET() {
  const link = (title: string, path: string, note?: string) => `- [${title}](${absUrl(path)})${note ? `: ${note}` : ""}`;

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Key facts",
    `- Location: ${fullAddress}, ${site.address.country}. Recording takes place at this Johannesburg studio; clients from across South Africa are welcome to enquire.`,
    `- Contact: WhatsApp / phone ${site.phone.display} (${site.phone.e164}), email ${site.email}`,
    "- Language: English (en-ZA)",
    "- Pricing: quotations are provided after a short conversation about the project; no public price list.",
    "- Best first step: message the studio on WhatsApp with a short description of the project.",
    "",
    "## Main pages",
    link("Home", "/"),
    link("Services", "/services", "all recording and production services"),
    link("Artists & Music", "/artists", "artists and featured songs"),
    link("Music Lessons", "/music-lessons"),
    link("Contact", "/contact", "address, map, WhatsApp and enquiry form"),
    "",
    "## Services",
  ];

  for (const g of serviceGroups) {
    for (const s of servicesInGroup(g.id)) lines.push(link(s.title, s.href, s.short));
  }
  // Services outside /services/ (e.g. education) that are not in a group page list
  const listed = new Set(serviceGroups.flatMap((g) => servicesInGroup(g.id).map((s) => s.slug)));
  for (const s of services) if (!listed.has(s.slug)) lines.push(link(s.title, s.href, s.short));

  lines.push("", "## Music lessons", `Lesson areas: ${lessonTypes.map((l) => l.title).join(", ")}. Details: ${absUrl("/music-lessons")}`);

  if (artists.length > 0) {
    lines.push("", "## Artists", `Artists and groups featured on ${absUrl("/artists")}: ${artists.map((a) => a.name).join(", ")}.`);
  }

  lines.push("", "## Guides", ...articles.map((a) => link(a.title, `/resources/${a.slug}`, a.description)));

  lines.push(
    "",
    "## Optional",
    link("Sitemap", "/sitemap.xml"),
    link("Guides index", "/resources"),
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}

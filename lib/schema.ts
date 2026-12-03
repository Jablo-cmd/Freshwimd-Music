import { site } from "@/content/site";
import { absUrl } from "@/lib/url";
import { services, type Service } from "@/content/services";
import { mapsLink } from "@/content/site";
import type { Article } from "@/content/resources";
import type { Artist, Track } from "@/content/types";

/**
 * Site-wide structured data: the studio (LocalBusiness, which is also an Organization) and the WebSite.
 * Only confirmed facts: no coordinates, opening hours, ratings, reviews, prices or social profiles.
 */
export function localBusinessSchema() {
  const business = {
    "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
    slogan: site.tagline,
    "@id": `${site.url}/#business`,
    name: site.name,
    url: absUrl("/"),
    description: site.description,
    image: `${site.url}/og-image.jpg`,
    logo: `${site.url}/images/site/logo-full.jpg`,
    telephone: site.phone.e164,
    email: site.email,
    hasMap: mapsLink,
    isAccessibleForFree: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.street}, ${site.address.suburb}`,
      addressLocality: site.address.city,
      postalCode: site.address.postalCode,
      addressCountry: site.address.countryCode,
    },
    areaServed: [{ "@type": "City", name: "Johannesburg" }, { "@type": "AdministrativeArea", name: "Gauteng" }, { "@type": "Country", name: "South Africa" }],
    knowsAbout: ["Album recording", "EP recording", "Choir recording", "School choir recording", "University choir recording", "Church choir recording", "Praise and worship team recording", "Gospel recording", "Jazz recording", "Music production", "Audio mixing and mastering", "Songwriting", "Vocal coaching", "Piano lessons", "Keyboard lessons"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Fresh Wind Music services",
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, url: absUrl(s.href) } })),
    },
    ...(site.socials.length > 0 && { sameAs: site.socials.map((s) => s.href) }),
    contactPoint: [{ "@type": "ContactPoint", telephone: site.phone.e164, email: site.email, contactType: "customer service", areaServed: "ZA", availableLanguage: ["English"] }],
  };
  const website = {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: absUrl("/"),
    name: site.name,
    description: site.description,
    inLanguage: "en-ZA",
    publisher: { "@id": `${site.url}/#business` },
  };
  return { "@context": "https://schema.org", "@graph": [business, website] };
}

/**
 * Music structured data for the Artists & Music page. Only facts that are visible on the page are used:
 * the artist's name, their photograph, and the featured song with its YouTube address. No genres, albums, dates,
 * credits or biographies are asserted because none are shown.
 */
export function artistsSchema(artists: Artist[], tracks: Track[]) {
  const items = artists.map((a, i) => {
    const t = tracks.find((x) => x.id === a.featuredTrackId) ?? tracks.find((x) => x.artistId === a.id);
    const id = `${absUrl("/artists")}#${a.slug}`;
    return {
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "MusicGroup",
        "@id": id,
        name: a.name,
        url: id,
        ...(a.profileImage && { image: `${site.url}${a.profileImage}` }),
        ...(t && {
          track: {
            "@type": "MusicRecording",
            name: t.title,
            byArtist: { "@id": id },
            ...(t.listenUrl && { url: t.listenUrl }),
          },
        }),
      },
    };
  });
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Artists & Music",
    url: absUrl("/artists"),
    isPartOf: { "@id": `${site.url}/#website` },
    mainEntity: { "@type": "ItemList", itemListElement: items },
  };
}

const areaServed = [{ "@type": "City", name: "Johannesburg" }, { "@type": "AdministrativeArea", name: "Gauteng" }, { "@type": "Country", name: "South Africa" }];

/**
 * One service page: a WebPage that is about a Service offered by the studio. The Service carries a stable @id, a service type,
 * its page and image, and the audience areas. No prices, ratings or turnaround times are asserted.
 */
export function serviceSchema(service: Service, imageUrl?: string) {
  const pageUrl = absUrl(service.href);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: service.metaTitle,
        description: service.metaDescription,
        inLanguage: "en-ZA",
        isPartOf: { "@id": `${site.url}/#website` },
        about: { "@id": `${pageUrl}#service` },
        ...(imageUrl && { primaryImageOfPage: { "@type": "ImageObject", url: imageUrl } }),
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: service.title,
        serviceType: service.title,
        description: service.metaDescription,
        url: pageUrl,
        mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
        provider: { "@id": `${site.url}/#business` },
        areaServed,
        ...(imageUrl && { image: imageUrl }),
        ...(service.audience && service.audience.length > 0 && { audience: service.audience.map((a) => ({ "@type": "Audience", audienceType: a })) }),
      },
    ],
  };
}

/** The /services hub as a CollectionPage listing every service page. */
export function servicesHubSchema() {
  const list = services.filter((s) => s.href.startsWith("/services/"));
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absUrl("/services")}#webpage`,
    name: "Recording Studio Services",
    url: absUrl("/services"),
    inLanguage: "en-ZA",
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#business` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: list.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(s.href), name: s.title })),
    },
  };
}

/** Guide articles: linked to the studio as author and publisher, and to the service the guide supports. */
export function articleSchema(article: Article, service?: Service) {
  const url = absUrl(`/resources/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    dateModified: article.updated,
    inLanguage: "en-ZA",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@id": `${site.url}/#website` },
    author: { "@id": `${site.url}/#business` },
    publisher: { "@id": `${site.url}/#business` },
    image: `${site.url}/og-image.jpg`,
    ...(service && { about: { "@type": "Service", name: service.title, url: absUrl(service.href) } }),
  };
}

/** Resource hub as a CollectionPage of guides. */
export function resourcesHubSchema(items: Article[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absUrl("/resources")}#webpage`,
    name: "Guides & Resources",
    url: absUrl("/resources"),
    inLanguage: "en-ZA",
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#business` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/resources/${a.slug}`), name: a.title })),
    },
  };
}

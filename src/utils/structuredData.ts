import { about, baseURL, home, person, social } from "@/resources";

// JSON-LD structured data (https://schema.org). Everything here is derived
// from src/resources/content.tsx so there is one source of truth, and no
// email address is ever included (the site uses a contact form instead).

export const PERSON_ID = `${baseURL}/#person`;
export const WEBSITE_ID = `${baseURL}/#website`;

/** Absolute URL for a site path, with the trailing slash the static export uses. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (clean === "/") return `${baseURL}/`;
  return `${baseURL}${clean.endsWith("/") || /\.[a-z0-9]+$/i.test(clean) ? clean : `${clean}/`}`;
}

/** Public profile URLs from the social list (LinkedIn, GitHub). Email entries have no link. */
export const profileUrls: string[] = social
  .filter((s) => !s.contact && /^https?:\/\//.test(s.link))
  .map((s) => s.link);

/** Skill tags shown under Technical skills on /career, de-duplicated. */
export const knowsAbout: string[] = Array.from(
  new Set(about.technical.skills.flatMap((skill) => (skill.tags ?? []).map((tag) => tag.name))),
);

const currentJob = about.work.experiences.find((e) => e.current);

export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: person.name,
  givenName: person.firstName,
  familyName: person.lastName,
  url: `${baseURL}/`,
  jobTitle: person.role,
  description: home.description,
  image: absoluteUrl(person.avatar),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Mesa",
    addressRegion: "AZ",
    addressCountry: "US",
  },
  ...(currentJob
    ? { worksFor: { "@type": "Organization", name: currentJob.company } }
    : {}),
  sameAs: profileUrls,
  knowsAbout,
};

export const webSiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${baseURL}/`,
  name: person.name,
  description: home.description,
  inLanguage: person.locale ?? "en",
  publisher: { "@id": PERSON_ID },
  author: { "@id": PERSON_ID },
};

const personRef = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: person.name,
  url: absoluteUrl(about.path),
};

type PageInput = {
  path: string;
  title: string;
  description: string;
  image?: string;
};

function pageNode(type: string, { path, title, description, image }: PageInput) {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: person.locale ?? "en",
    isPartOf: { "@id": WEBSITE_ID },
    ...(image ? { primaryImageOfPage: absoluteUrl(image) } : {}),
  };
}

/** Home page: Person + WebSite graph, plus the WebPage itself. */
export function homeGraph(page: PageInput) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema,
      webSiteSchema,
      {
        ...pageNode("WebPage", page),
        about: { "@id": PERSON_ID },
      },
    ],
  };
}

/** Career page: a ProfilePage whose main entity is the Person. */
export function profileGraph(page: PageInput) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema,
      webSiteSchema,
      {
        ...pageNode("ProfilePage", page),
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}

/** Listing pages (/blog, /work). */
export function collectionGraph(page: PageInput, type: "Blog" | "CollectionPage" = "CollectionPage") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webSiteSchema,
      {
        ...pageNode(type, page),
        ...(type === "Blog" ? { author: personRef, publisher: { "@id": PERSON_ID } } : {}),
      },
    ],
  };
}

type ArticleInput = PageInput & {
  slugPath: string;
  publishedAt?: string;
  keywords?: string[];
};

/** Blog posts: BlogPosting with headline, dates, author and mainEntityOfPage. */
export function blogPostingGraph({ slugPath, title, description, image, publishedAt, keywords }: ArticleInput) {
  const url = absoluteUrl(slugPath);
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema,
      {
        "@type": "BlogPosting",
        "@id": `${url}#blogposting`,
        url,
        headline: title,
        description,
        ...(image ? { image: [absoluteUrl(image)] } : {}),
        ...(publishedAt ? { datePublished: publishedAt, dateModified: publishedAt } : {}),
        ...(keywords && keywords.length > 0 ? { keywords } : {}),
        inLanguage: person.locale ?? "en",
        author: personRef,
        publisher: { "@id": PERSON_ID },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };
}

/** Project pages: a CreativeWork authored by Joshua (these are projects, not blog posts). */
export function projectGraph({ slugPath, title, description, image, publishedAt, keywords }: ArticleInput) {
  const url = absoluteUrl(slugPath);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        url,
        name: title,
        headline: title,
        description,
        ...(image ? { image: [absoluteUrl(image)] } : {}),
        ...(publishedAt ? { datePublished: publishedAt, dateModified: publishedAt } : {}),
        ...(keywords && keywords.length > 0 ? { keywords } : {}),
        inLanguage: person.locale ?? "en",
        author: personRef,
        creator: { "@id": PERSON_ID },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };
}

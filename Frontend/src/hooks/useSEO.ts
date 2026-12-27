import { useEffect } from "react";

interface SEOOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  noindex?: boolean;
  ogImage?: string;
}

const SITE_ORIGIN = "https://www.silverpixelsoft.com";

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * Dynamically updates document title, meta description, robots,
 * canonical URL, Open Graph, and Twitter Card tags per route.
 */
export function useSEO({
  title,
  description,
  canonicalPath = "/",
  noindex = false,
  ogImage = `${SITE_ORIGIN}/codestorm-logo.png`,
}: SEOOptions) {
  useEffect(() => {
    const cleanPath = canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;

    document.title = title;
    upsertMeta("name", "title", title);
    upsertMeta("name", "description", description);
    upsertMeta(
      "name",
      "robots",
      noindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );

    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", ogImage);

    // Twitter Card
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:url", canonicalUrl);
    upsertMeta("name", "twitter:image", ogImage);
  }, [title, description, canonicalPath, noindex, ogImage]);
}

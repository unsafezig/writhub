// The public marketing pages: the only pages meant for search engines.
export const PUBLIC_PAGES = [
  { to: "/", label: "Home" },
  { to: "/for-authors", label: "For Authors" },
  { to: "/for-publishers", label: "For Publishers" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/writerdeck", label: "WriterDeck" },
  { to: "/writ", label: "Writ" },
  { to: "/about", label: "About" },
] as const;

type Meta = { title: string; description: string; noindex?: boolean };

/** Head tags every page sets for itself: title, description and their share-card twins. */
export function pageMeta({ title, description, noindex }: Meta) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
  ];
}

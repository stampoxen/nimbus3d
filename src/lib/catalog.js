import site from "../data/site.json";
import categoriesData from "../data/categories.json";

const productModules = import.meta.glob("../data/products/*.json", { eager: true });

const allProducts = Object.values(productModules)
  .map((mod) => mod.default ?? mod)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

function extractInstagramUsername(rawUsername = "", rawUrl = "") {
  const cleanUser = String(rawUsername || "").trim().replace(/^@+/, "");
  if (cleanUser) return cleanUser;
  const cleanUrl = String(rawUrl || "").trim();
  if (!cleanUrl) return "";
  const match = cleanUrl.match(/(?:instagram\.com|ig\.me\/m)\/([A-Za-z0-9._]+)/i);
  if (match && match[1] && !["p", "reel", "stories", "explore", "m"].includes(match[1].toLowerCase())) {
    return match[1];
  }
  return "";
}

export function getSiteConfig() {
  const isAnnual = site.season === "anual";
  const instagramUsername = extractInstagramUsername(site.instagramUsername, site.instagramUrl);
  const rawUrl = String(site.instagramUrl || "").trim();
  const hasExplicitUrl = Boolean(rawUrl && rawUrl.startsWith("http"));
  const instagramUrl = hasExplicitUrl
    ? rawUrl
    : instagramUsername
      ? `https://www.instagram.com/${instagramUsername}/`
      : "";
  const instagramDirectUrl = instagramUsername
    ? `https://ig.me/m/${instagramUsername}`
    : instagramUrl;

  return {
    ...site,
    instagramUsername,
    instagramUrl,
    instagramDirectUrl,
    hasInstagram: Boolean(instagramDirectUrl),
    logo: isAnnual
      ? { src: "/assets/logo-nimbus.webp", width: 428, height: 225 }
      : { src: "/assets/logo-nimbus-natal.webp", width: 460, height: 224 }
  };
}

export function getPublishedProducts() {
  return allProducts.filter((p) => p.published === true && p.coverImage);
}

export function getAllPreparedFamilies() {
  return [...categoriesData].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export function getPublishedCategories() {
  const publishedProducts = getPublishedProducts();
  return getAllPreparedFamilies()
    .filter((cat) => cat.published === true)
    .map((cat) => ({
      ...cat,
      productCount: publishedProducts.filter((p) => p.category === cat.id).length
    }))
    .filter((cat) => cat.productCount > 0);
}

export function getCategoryById(categoryId) {
  return categoriesData.find((c) => c.id === categoryId) ?? null;
}

export function getRelatedProducts(product) {
  const published = getPublishedProducts();
  const bySlug = new Map(published.map((p) => [p.slug, p]));
  const explicit = (product.relatedSlugs ?? [])
    .map((slug) => bySlug.get(slug))
    .filter((p) => p && p.slug !== product.slug);
  if (explicit.length >= 3) return explicit.slice(0, 3);

  for (const candidate of published) {
    if (candidate.slug !== product.slug && !explicit.some((e) => e.slug === candidate.slug)) {
      explicit.push(candidate);
    }
    if (explicit.length >= 3) break;
  }
  return explicit;
}

export function getLegacyHashMap() {
  const map = {};
  for (const product of getPublishedProducts()) {
    for (const h of product.legacyHashes ?? []) {
      map[h] = `/produtos/${product.slug}/`;
    }
    map[`peca-${product.slug}`] = `/produtos/${product.slug}/`;
  }
  return map;
}

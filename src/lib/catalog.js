import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import site from "../data/site.json";
import categoriesRaw from "../data/categories.json";

const categoriesData = Array.isArray(categoriesRaw)
  ? categoriesRaw
  : Array.isArray(categoriesRaw?.items)
    ? categoriesRaw.items
    : [];

const productModules = import.meta.glob("../data/products/*.json", { eager: true });

function slugifyId(text = "", fallback = "item") {
  const clean = String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || fallback;
}

const dimCache = new Map();

function readImageDimensions(publicSrc) {
  if (!publicSrc || typeof publicSrc !== "string" || !publicSrc.startsWith("/")) {
    return { width: 1080, height: 1350 };
  }
  if (dimCache.has(publicSrc)) return dimCache.get(publicSrc);

  let dims = { width: 1080, height: 1350 };
  try {
    const diskPath = join(process.cwd(), "public", publicSrc.replace(/^\//, ""));
    if (existsSync(diskPath)) {
      const buf = readFileSync(diskPath);
      // WebP
      if (buf.length >= 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
        const chunk = buf.toString("ascii", 12, 16);
        if (chunk === "VP8 ") {
          dims = { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
        } else if (chunk === "VP8L") {
          const bits = buf.readUInt32LE(21);
          dims = { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
        } else if (chunk === "VP8X") {
          dims = {
            width: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
            height: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
          };
        }
      } else if (buf.length >= 24 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
        dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
        let offset = 2;
        while (offset + 9 < buf.length) {
          if (buf[offset] !== 0xff) break;
          const marker = buf[offset + 1];
          const len = buf.readUInt16BE(offset + 2);
          if (
            (marker >= 0xc0 && marker <= 0xc3) ||
            (marker >= 0xc5 && marker <= 0xc7) ||
            (marker >= 0xc9 && marker <= 0xcb) ||
            (marker >= 0xcd && marker <= 0xcf)
          ) {
            dims = { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
            break;
          }
          offset += 2 + len;
        }
      }
    }
  } catch {}

  if (!dims.width || !dims.height) dims = { width: 1080, height: 1350 };
  dimCache.set(publicSrc, dims);
  return dims;
}

function normalizeImageObject(raw, fallbackAlt = "") {
  if (!raw) return null;
  const obj = typeof raw === "string" ? { src: raw } : raw;
  if (!obj.src || typeof obj.src !== "string") return null;
  const measured = !obj.width || !obj.height ? readImageDimensions(obj.src) : obj;
  return {
    src: obj.src,
    preview: obj.preview || obj.src,
    mini: obj.mini || obj.preview || obj.src,
    width: Number(obj.width) || measured.width,
    height: Number(obj.height) || measured.height,
    kind: obj.kind || "ambiente",
    alt: obj.alt ?? fallbackAlt
  };
}

function normalizeSections(rawSections = {}) {
  const s = rawSections && typeof rawSections === "object" ? rawSections : {};
  return {
    models: {
      enabled: s.models?.enabled !== false,
      title: s.models?.title || "Modelos disponíveis"
    },
    sizes: {
      enabled: s.sizes?.enabled !== false,
      title: s.sizes?.title || "Tamanhos disponíveis"
    },
    colors: {
      enabled: s.colors?.enabled !== false,
      title: s.colors?.title || "Cores disponíveis"
    },
    finishes: {
      enabled: s.finishes?.enabled !== false,
      title: s.finishes?.title || "Acabamentos"
    },
    material: {
      enabled: s.material?.enabled !== false,
      title: s.material?.title || "Material"
    },
    customization: {
      enabled: s.customization?.enabled !== false,
      title: s.customization?.title || "Personalização"
    },
    quote: {
      enabled: s.quote?.enabled !== false
    },
    reviews: {
      enabled: Boolean(s.reviews?.enabled),
      title: s.reviews?.title || "Avaliações"
    },
    related: {
      enabled: s.related?.enabled !== false,
      title: s.related?.title || "Produtos relacionados"
    }
  };
}

function normalizeProduct(raw) {
  const gallery = (raw.gallery || [])
    .map((item) => normalizeImageObject(item, raw.title))
    .filter(Boolean);

  const coverImage = normalizeImageObject(raw.coverImage, raw.title) || gallery[0] || null;

  const models = (raw.models || [])
    .filter((m) => m && m.active !== false && m.image)
    .map((m, idx) => {
      const dims = !m.width || !m.height ? readImageDimensions(m.image) : m;
      return {
        ...m,
        id: m.id || slugifyId(m.name, `modelo-${idx + 1}`),
        width: Number(m.width) || dims.width,
        height: Number(m.height) || dims.height,
        transparentBg: m.transparentBg !== false
      };
    });

  const sizes = (raw.sizes || [])
    .filter((sz) => sz && sz.active !== false && sz.name && sz.dimension)
    .map((sz, idx) => ({
      ...sz,
      id: sz.id || slugifyId(sz.name, `tamanho-${idx + 1}`)
    }));

  const colors = (raw.colors || [])
    .filter((c) => c && c.active !== false && c.name && c.hex)
    .map((c, idx) => ({
      ...c,
      id: c.id || slugifyId(c.name, `cor-${idx + 1}`)
    }));

  const cleanPrice = typeof raw.price === "string" && raw.price.trim() !== "" ? raw.price.trim() : null;

  return {
    ...raw,
    price: cleanPrice,
    coverImage,
    gallery: gallery.length > 0 ? gallery : coverImage ? [coverImage] : [],
    models,
    sizes,
    colors,
    reviews: Array.isArray(raw.reviews) ? raw.reviews.filter((r) => r && r.text) : [],
    sections: normalizeSections(raw.sections)
  };
}

const allProducts = Object.values(productModules)
  .map((mod) => normalizeProduct(mod.default ?? mod))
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

export function getAllProducts() {
  return allProducts;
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

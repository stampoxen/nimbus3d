import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const DATA_DIR = join(ROOT, "src", "data");
const PUBLIC_DIR = join(ROOT, "public");

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SAFE_IMG_RE = /^\/assets\/[A-Za-z0-9/_.-]+\.(?:webp|jpg|jpeg|png)$/i;

const errors = [];

function fail(scope, msg) {
  errors.push(`[${scope}] ${msg}`);
}

function readJson(filePath, scope) {
  try {
    return JSON.parse(readFileSync(filePath, "utf-8"));
  } catch (err) {
    fail(scope, `JSON inválido (${err.message})`);
    return null;
  }
}

function checkImagePath(src, scope, fieldName, required = false) {
  if (!src) {
    if (required) fail(scope, `Campo de imagem obrigatório em falta: ${fieldName}`);
    return;
  }
  if (typeof src !== "string" || !SAFE_IMG_RE.test(src)) {
    fail(scope, `Caminho de imagem inválido ou formato não permitido em ${fieldName}: "${src}" (permitidos: .webp, .jpg, .jpeg, .png dentro de /assets/)`);
    return;
  }
  if (src.includes("..")) {
    fail(scope, `Caminho de imagem inseguro em ${fieldName}: "${src}"`);
    return;
  }
  const diskPath = join(PUBLIC_DIR, src.replace(/^\//, ""));
  if (!existsSync(diskPath)) {
    fail(scope, `Ficheiro de imagem não encontrado em public/: "${src}" (${fieldName})`);
  }
}

// 1. Validate site.json
const site = readJson(join(DATA_DIR, "site.json"), "site.json");
if (site) {
  if (typeof site.brandName !== "string" || !site.brandName.trim()) {
    fail("site.json", "brandName é obrigatório.");
  }
  if (site.season && !["natal", "anual"].includes(site.season)) {
    fail("site.json", `season inválido: "${site.season}" (esperado "natal" ou "anual").`);
  }
  if (site.instagramUrl && typeof site.instagramUrl === "string" && site.instagramUrl.trim() !== "") {
    if (!/^https:\/\/(?:www\.)?(?:instagram\.com|ig\.me)\//i.test(site.instagramUrl.trim())) {
      fail("site.json", `instagramUrl deve começar por https://instagram.com/ ou https://ig.me/: "${site.instagramUrl}"`);
    }
  }
}

// 2. Validate categories.json
const categoriesRaw = readJson(join(DATA_DIR, "categories.json"), "categories.json");
const categories = Array.isArray(categoriesRaw)
  ? categoriesRaw
  : Array.isArray(categoriesRaw?.items)
    ? categoriesRaw.items
    : null;

const categoryIds = new Set();
const categorySlugs = new Set();

if (!categories) {
  fail("categories.json", "Deve conter uma lista de categorias.");
} else {
  categories.forEach((cat, idx) => {
    const scope = `categories.json[${idx}]`;
    if (!cat?.id || typeof cat.id !== "string" || !SLUG_RE.test(cat.id)) {
      fail(scope, `id inválido: "${cat?.id}"`);
    } else if (categoryIds.has(cat.id)) {
      fail(scope, `id de categoria duplicado: "${cat.id}"`);
    } else {
      categoryIds.add(cat.id);
    }

    if (!cat?.slug || typeof cat.slug !== "string" || !SLUG_RE.test(cat.slug)) {
      fail(scope, `slug inválido: "${cat?.slug}"`);
    } else if (categorySlugs.has(cat.slug)) {
      fail(scope, `slug de categoria duplicado: "${cat.slug}"`);
    } else {
      categorySlugs.add(cat.slug);
    }

    if (typeof cat?.title !== "string" || !cat.title.trim()) {
      fail(scope, "title é obrigatório.");
    }
    if (typeof cat?.shortTitle !== "string" || !cat.shortTitle.trim()) {
      fail(scope, "shortTitle é obrigatório.");
    }
    if (typeof cat?.published !== "boolean") {
      fail(scope, "published deve ser booleano (true/false).");
    }
  });
}

// 3. Validate products/*.json
const productsDir = join(DATA_DIR, "products");
const productFiles = existsSync(productsDir)
  ? readdirSync(productsDir).filter((f) => f.endsWith(".json"))
  : [];

if (productFiles.length === 0) {
  fail("products", "Nenhum ficheiro de produto encontrado em src/data/products/.");
}

const productSlugs = new Set();

for (const file of productFiles) {
  const scope = `products/${file}`;
  const p = readJson(join(productsDir, file), scope);
  if (!p) continue;

  if (!p.slug || typeof p.slug !== "string" || !SLUG_RE.test(p.slug)) {
    fail(scope, `slug inválido: "${p.slug}" (usar apenas letras minúsculas, números e hífenes).`);
  } else if (productSlugs.has(p.slug)) {
    fail(scope, `slug de produto duplicado: "${p.slug}"`);
  } else {
    productSlugs.add(p.slug);
  }

  if (typeof p.published !== "boolean") {
    fail(scope, "published deve ser booleano (true/false).");
  }
  if (typeof p.title !== "string" || !p.title.trim()) {
    fail(scope, "title é obrigatório.");
  }
  if (!p.category || !categoryIds.has(p.category)) {
    fail(scope, `category "${p.category}" não existe em categories.json.`);
  }
  if (p.price !== null && p.price !== undefined && typeof p.price !== "string") {
    fail(scope, "price deve ser texto (ex.: '12,50 €') ou vazio/null.");
  }

  // Cover image
  const coverSrc = typeof p.coverImage === "string" ? p.coverImage : p.coverImage?.src;
  checkImagePath(coverSrc, scope, "coverImage.src", p.published === true);
  if (p.coverImage && typeof p.coverImage === "object") {
    if (p.coverImage.preview) checkImagePath(p.coverImage.preview, scope, "coverImage.preview", false);
    if (p.coverImage.mini) checkImagePath(p.coverImage.mini, scope, "coverImage.mini", false);
  }

  // Gallery
  if (!Array.isArray(p.gallery)) {
    fail(scope, "gallery deve ser uma lista.");
  } else {
    if (p.published === true && p.gallery.length === 0) {
      fail(scope, "Um produto publicado (published: true) tem de ter pelo menos 1 fotografia na galeria.");
    }
    p.gallery.forEach((g, gi) => {
      const gSrc = typeof g === "string" ? g : g?.src;
      checkImagePath(gSrc, scope, `gallery[${gi}].src`, true);
      if (g && typeof g === "object") {
        if (g.preview) checkImagePath(g.preview, scope, `gallery[${gi}].preview`, false);
        if (g.mini) checkImagePath(g.mini, scope, `gallery[${gi}].mini`, false);
      }
    });
  }

  // Models
  if (p.models !== undefined && !Array.isArray(p.models)) {
    fail(scope, "models deve ser uma lista.");
  } else if (Array.isArray(p.models)) {
    p.models.forEach((m, mi) => {
      if (!m?.name || typeof m.name !== "string") {
        fail(scope, `models[${mi}].name é obrigatório.`);
      }
      if (m?.active !== false || m?.image) {
        checkImagePath(m?.image, scope, `models[${mi}].image`, m?.active !== false);
      }
    });
  }

  // Sizes
  if (p.sizes !== undefined && !Array.isArray(p.sizes)) {
    fail(scope, "sizes deve ser uma lista.");
  } else if (Array.isArray(p.sizes)) {
    p.sizes.forEach((s, si) => {
      if (!s?.name || !s?.dimension) {
        fail(scope, `sizes[${si}] requer name e dimension.`);
      }
    });
  }

  // Colors
  if (p.colors !== undefined && !Array.isArray(p.colors)) {
    fail(scope, "colors deve ser uma lista.");
  } else if (Array.isArray(p.colors)) {
    p.colors.forEach((c, ci) => {
      if (!c?.name || typeof c.name !== "string") {
        fail(scope, `colors[${ci}].name é obrigatório.`);
      }
      if (!c?.hex || !HEX_RE.test(c.hex)) {
        fail(scope, `colors[${ci}].hex inválido: "${c?.hex}"`);
      }
      if (c?.secondaryHex && !HEX_RE.test(c.secondaryHex)) {
        fail(scope, `colors[${ci}].secondaryHex inválido: "${c.secondaryHex}"`);
      }
    });
  }

  // Quote Assistant
  if (p.quoteAssistant && typeof p.quoteAssistant === "object") {
    const cm = p.quoteAssistant.colorMode;
    if (cm !== undefined && !["single", "dual", "none"].includes(cm)) {
      fail(scope, `quoteAssistant.colorMode inválido: "${cm}" (permitidos: single, dual, none).`);
    }
    if (p.quoteAssistant.enabled === true && cm === "dual") {
      const activeColors = (p.colors || []).filter((c) => c.active !== false);
      if (activeColors.length < 2) {
        fail(scope, "quoteAssistant com colorMode 'dual' requer pelo menos 2 cores ativas no produto.");
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Validação de dados falhou com ${errors.length} erro(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Dados validados com sucesso: ${categories?.length ?? 0} categorias e ${productSlugs.size} produtos verificados.`
);

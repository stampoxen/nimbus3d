import { readdirSync, rmSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = join(process.cwd(), "dist");

const EXPECTED_ORIGINALS = [
  ...Array.from({ length: 9 }, (_, i) => `arvore-${String(i + 1).padStart(2, "0")}.webp`),
  ...Array.from({ length: 18 }, (_, i) => `foto-${String(i + 1).padStart(2, "0")}.webp`)
];

function walk(dir, list = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, list);
    } else if (entry.name === ".gitkeep") {
      rmSync(full, { force: true });
    } else {
      list.push(full);
    }
  }
  return list;
}

const files = walk(DIST);
const relPaths = files.map((f) => relative(DIST, f).replace(/\\/g, "/"));

for (const orig of EXPECTED_ORIGINALS) {
  const rel = `assets/${orig}`;
  if (!relPaths.includes(rel)) {
    throw new Error(`Fotografia original em falta na build pública: ${rel}`);
  }
}

const forbidden = relPaths.filter((p) =>
  /(RELATORIO|AGENTS|\.md$|\.zip$|\.env|^documentacao\/|^scripts\/|netlify\.toml$|LEIA-ME)/i.test(p)
);
if (forbidden.length > 0) {
  throw new Error(`Ficheiros internos detetados em dist/: ${forbidden.join(", ")}`);
}

const htmlFiles = relPaths.filter((p) => p.endsWith(".html"));
const totalBytes = files.reduce((acc, f) => acc + statSync(f).size, 0);
console.log(
  `postbuild validado: ${files.length} ficheiros públicos, ${htmlFiles.length} páginas HTML (${(totalBytes / 1024 / 1024).toFixed(2)} MB), 27 originais presentes e 0 ficheiros privados.`
);

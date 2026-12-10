"""Preparar a pasta pública da Nimbus3Dprint. Executar com Python 3."""

import os
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"

# Só estas séries fotográficas e os respetivos derivados estão aprovados.
PHOTOS = (
    *(f"arvore-{number:02}.webp" for number in range(1, 10)),
    *(f"foto-{number:02}.webp" for number in range(1, 19)),
)
PUBLIC_FILES = (
    "index.html",
    "style.css",
    "products.js",
    "app.js",
    "assets/sinete.svg",
    "assets/favicon.svg",
    "assets/logo-nimbus.webp",
    "assets/logo-nimbus-natal.webp",
    "assets/og-nimbus.jpg",
    *(f"assets/{name}" for name in PHOTOS),
    *(f"assets/mini-{name}" for name in PHOTOS),
    *(f"assets/capa-{name}" for name in PHOTOS if name != "arvore-05.webp"),
)


def build():
    if DIST.is_symlink() or (DIST.exists() and not DIST.is_dir()):
        raise SystemExit("O destino dist não é uma pasta de compilação.")

    with TemporaryDirectory(dir=ROOT, prefix=".nimbus-build-") as work:
        staged = Path(work) / "publico"
        (staged / "assets").mkdir(parents=True)
        for name in PUBLIC_FILES:
            source = ROOT / name
            if source.resolve() != source or not source.is_file():
                raise SystemExit(f"Origem pública em falta ou indireta: {name}")
            copyfile(source, staged / name)

        # Validar a nova saída antes de tocar numa compilação anterior.
        previous = Path(work) / "anterior"
        if DIST.exists():
            allowed = {"assets", *PUBLIC_FILES}
            for entry in DIST.rglob("*"):
                name = entry.relative_to(DIST).as_posix()
                # Netlify pode colocar uma cópia da configuração na saída.
                # Aceitar apenas este ficheiro regular no ambiente Netlify;
                # a nova saída continua a ser construída pela lista pública.
                if (name == "netlify.toml" and os.environ.get("NETLIFY") == "true"
                        and not entry.is_symlink() and entry.is_file()):
                    continue
                if (name not in allowed or entry.is_symlink()
                        or entry.is_dir() != (name == "assets")):
                    raise SystemExit(f"Conteúdo inesperado em dist; pasta preservada: {name}")
            DIST.rename(previous)

        try:
            staged.rename(DIST)
        except OSError:
            if previous.exists() and not DIST.exists():
                previous.rename(DIST)
            raise

    print(f"dist: {len(PUBLIC_FILES)} ficheiros públicos.")


if __name__ == "__main__":
    build()

"""Preparar a pasta pública da Nimbus3Dprint. Executar com Python 3."""

from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"

# Só estas séries fotográficas estão aprovadas para publicação.
PUBLIC_FILES = (
    "index.html",
    "style.css",
    "products.js",
    "app.js",
    *(f"assets/arvore-{number:02}.webp" for number in range(1, 10)),
    *(f"assets/foto-{number:02}.webp" for number in range(1, 19)),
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

"""Create the portable copy served by the portfolio's download link."""
from pathlib import Path
from shutil import copytree
import sys
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / ("web" if (ROOT / "web").is_dir() else "dist")
TARGET = PUBLIC / "assets" / "Rohit-Portfolio.zip"


def build():
    public = PUBLIC
    files = [ROOT / "README.md", ROOT / "render.yaml", Path(__file__).resolve()]
    for path in sorted(public.rglob("*")):
        if not path.is_file() or path.is_symlink() or path == TARGET:
            continue
        if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
            continue
        files.append(path)

    TARGET.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=TARGET.parent, prefix=".portfolio-", delete=False) as temporary:
        tmp = Path(temporary.name)
    try:
        with ZipFile(tmp, "w", compression=ZIP_DEFLATED) as archive:
            for path in files:
                name = Path("dist") / path.relative_to(PUBLIC) if path.is_relative_to(PUBLIC) else path.relative_to(ROOT)
                archive.write(path, name)
        tmp.replace(TARGET)
    finally:
        tmp.unlink(missing_ok=True)
    print(f"Packaged {len(files)} portfolio files")


if __name__ == "__main__":
    build()
    if "--render" in sys.argv:
        copytree(PUBLIC, ROOT / "render-static", dirs_exist_ok=True)

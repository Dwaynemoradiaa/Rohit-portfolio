"""Package the portable source and prepare the public Render site."""
import json
from pathlib import Path
from shutil import copytree, which
from subprocess import PIPE, run
import sys
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / ("web" if (ROOT / "web").is_dir() else "dist")
TARGET = PUBLIC / "assets" / "Rohit-Portfolio.zip"


def prerender_profile(index):
    # The portable site also renders these sections when opened directly from disk.
    node = which("node")
    if not node:
        return
    scripts = [(index.parent / name).read_text(encoding="utf-8")
               for name in ("content.js", "profile-sections.js")]
    scripts.append("process.stdout.write(JSON.stringify(profileSections(profile)));")
    output = run([node, "-"], input="\n".join(scripts), text=True, encoding="utf-8",
                 stdout=PIPE, check=True).stdout
    page = index.read_text(encoding="utf-8")
    for key, html in json.loads(output).items():
        page = page.replace(f"<!-- {key} -->", html)
    index.write_text(page, encoding="utf-8")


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
        prerender_profile(ROOT / "render-static" / "index.html")

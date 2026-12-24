"""Bundle the web app and eight recordings for use without a server."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "Afterbloom.html"


def embed(match):
    name = match.group(1)
    data = (ROOT / "audio" / (name + ".mp3")).read_bytes()
    if not data:
        raise ValueError(f"Empty recording {name}")
    payload = base64.b64encode(data).decode("ascii")
    return f'<script id="reel-{name}" type="audio/mpeg">{payload}</script>'


def main():
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    pattern = r'<script id="reel-([A-Za-z]+2?)" type="audio/mpeg" data-src="audio/\1\.mp3"></script>'
    html, count = re.subn(pattern, embed, source)
    if count != 8 or 'data-src="audio/' in html:
        raise ValueError("Expected eight recording references in index.html")
    if OUTPUT.exists():
        raise SystemExit(f"{OUTPUT.name} already exists. Move or rename it before packing again.")
    with OUTPUT.open("x", encoding="utf-8", newline="\n") as file:
        file.write(html)
    print(f"Saved {OUTPUT}")


if __name__ == "__main__":
    main()

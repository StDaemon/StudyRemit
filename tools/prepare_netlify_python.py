"""Bundle the pinned Linux CPython runtime used by Netlify Functions."""

import hashlib
from pathlib import Path
import shutil
import tarfile
import tempfile
from urllib.request import urlopen


RELEASE = "20261211"
VERSION = "3.12.16"
SHA256 = "cd332a11067f6b347839bc5f88a350b0bc00437a1e1db7629d66e03a7d4fba56"
URL = (
    "https://github.com/astral-sh/python-build-standalone/releases/download/"
    f"{RELEASE}/cpython-{VERSION}%2B{RELEASE}-x86_64-unknown-linux-gnu-install_only_stripped.tar.gz"
)
OUTPUT = Path(__file__).resolve().parent.parent / "netlify" / "runtime"


def extract_member(member, destination):
    # The API runs without a terminal. These entries can collide on macOS.
    if member.name.startswith("python/share/terminfo/"):
        return None
    return tarfile.data_filter(member, destination)


def main():
    marker = OUTPUT / "sha256"
    if marker.is_file() and marker.read_text().strip() == SHA256:
        if (OUTPUT / "python" / "bin" / "python3.12").is_file():
            return

    with tempfile.TemporaryDirectory(dir=OUTPUT.parent) as scratch:
        scratch = Path(scratch)
        archive = scratch / "python.tar.gz"
        with urlopen(URL, timeout=60) as response, archive.open("wb") as destination:
            shutil.copyfileobj(response, destination)
        with archive.open("rb") as source:
            digest = hashlib.file_digest(source, "sha256").hexdigest()
        if digest != SHA256:
            raise RuntimeError("Bundled CPython checksum did not match")
        with tarfile.open(archive, "r:gz") as source:
            source.extractall(scratch, filter=extract_member)
        OUTPUT.mkdir(exist_ok=True)
        python = OUTPUT / "python"
        if python.exists():
            shutil.rmtree(python)
        (scratch / "python").rename(python)
        marker.write_text(SHA256 + "\n")


if __name__ == "__main__":
    main()

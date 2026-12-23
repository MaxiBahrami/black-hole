"""Make the dark panels of the GitHub page:  python tools/github-page/build.py   (needs Pillow and Google Chrome)"""
import json, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / "assets" / "github"
CHROME = sys.argv[1] if len(sys.argv) > 1 else "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SCALE = 1.5


def chrome(url, width, *more):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as own:       # never touches your own Chrome profile
        return subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", f"--user-data-dir={own}",
                               "--no-first-run", f"--window-size={width},5600", f"--force-device-scale-factor={SCALE}", "--virtual-time-budget=4000", *more, url],
                              capture_output=True, text=True, timeout=55).stdout


def make(kind):
    url, width = (HERE / "panels.html").as_uri() + ("?phone" if kind else ""), 752 if kind else 1280
    cuts = json.loads(re.search(r'id="cuts">(.*?)</script>', chrome(url, width, "--dump-dom"))[1])
    with tempfile.TemporaryDirectory() as box:
        picture = Path(box) / "all.png"
        chrome(url, width, f"--screenshot={picture}")
        page = Image.open(picture).convert("RGB")
    for name, x, y, w, h in cuts:
        part = page.crop([round(v * SCALE) for v in (x, y, x + w, y + h)])
        part.save(OUT / f"{name}{kind}.jpg", quality=90, subsampling=0, optimize=True)
    return page.size, cuts[-1]


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(2) as pool:
        print(*pool.map(make, ["", "-phone"]), sep="\n")

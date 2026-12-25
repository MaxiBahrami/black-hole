"""Fetches the recording of one crash of tools/twenty.txt from gwosc.org and cuts out what the lab needs. Needs nothing but Python. GitHub's computers run it (.github/workflows/recordings.yml), because the files are large.
   python3 tools/many.py GW241011_233834 folder
It writes two things. gw241011.js: the 32 seconds with the crash. quiet/: other pieces of 32 seconds from the same recording, more than a minute away from every known crash. They hold real noise, for tests/honest-check.js.
The quiet pieces are spread evenly over the recording and are not chosen by hand. Moments when a detector was off are left out, but disturbances stay in, because real noise has them."""
import os, re, struct, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recording as R
MANY = 20
def fetch(link, f):
    """the connection to gwosc.org sometimes fails, so try up to five times"""
    for i in range(5):
        try: return urllib.request.urlretrieve(link, f)
        except OSError as e:
            if i == 4: raise
            print("try again:", e); time.sleep(20 * (i + 1))
here = os.path.dirname(os.path.abspath(__file__)); name, to = sys.argv[1], sys.argv[2]
line = next(l.split() for l in open(os.path.join(here, "twenty.txt")) if l.startswith(name + " ")); gps, links = line[1], line[2:]
os.makedirs(os.path.join(to, "quiet"), exist_ok=True); full = {}
for link in links:
    assert link.startswith("https://gwosc.org/archive/data/"), "only from gwosc.org"
    f = os.path.join(to, link.split("/")[-1]); fetch(link, f); full[re.match(r"[HLV]-([HLV]1)_", link.split("/")[-1])[1]] = R.whole(f); os.remove(f)
begin = int(float(gps)) - 15; found = {k: R.cut(a, begin) for k, a in full.items()}; assert all(found.values()), "a detector was off during the crash"
open(os.path.join(to, name.split("_")[0].lower() + ".js"), "w").write(R.text(name, gps, begin, found))
crashes = [float(x) for x in re.findall(r'"(?:[HLVGK]1)+",(\d+(?:\.\d+)?),', open(os.path.join(here, "../data/atlas.js")).read())]; assert len(crashes) > 400 and any(abs(c - float(gps)) < 1 for c in crashes)
start = max(a[0] for a in full.values()); end = min(a[0] + a[1] for a in full.values()); good = []
for t in range(start, end - 31, 32):
    if any(t - 64 < c < t + 96 for c in crashes): continue
    x = {k: R.cut(a, t) for k, a in full.items()}
    if all(x.values()): good.append((t, x))
pick = good if len(good) <= MANY else [good[(2 * i + 1) * len(good) // (2 * MANY)] for i in range(MANY)]
for t, x in pick:
    for k, v in x.items(): open(os.path.join(to, "quiet", "%s-%d-%s.f32" % (name, t, k)), "wb").write(struct.pack("<%df" % R.N, *v))
print(name, "".join(full), "| usable quiet pieces", len(good), "| saved", len(pick))

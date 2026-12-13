"""Turns Flow originals into site assets: cut-outs, sprite sheets, WebP at two sizes, and art/manifest.json."""
import json, re, subprocess, sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
from chef_rig import key, biggest
ROOT = Path(__file__).parent; SITE = ROOT.parent/"public/art"; FLOW = Path.home()/"flow-mcp-out"
for d in ("chef", "kitchen", "sprites", "cook", "dishes"): (SITE/d).mkdir(parents=True, exist_ok=True)
manifest = {}
def prompts(job): return json.load(open(ROOT/f"jobs/{job}.json"))["args"]["scenes"]
def shots(job):
    """[(index, path)] of the files Flow delivered for a batch."""
    return [(int(re.search(r"scene-(\d+)", p.name)[1]) - 1, p) for p in sorted((FLOW/job).glob("scene-*.png"))]
# Nano Banana 3 ran out of its daily images on 2026-12-13; these batches used the next newest model in Flow.
FALLBACK = re.compile(r"hk-(keys2|deps-\d|fix\d*|dishes|studio\d?|oven\d?|cook-base|cook-poses|paris)$")
def note(out, job, i, src): manifest[str(out.relative_to(SITE))] = dict(model="Nano Banana 2.1" if FALLBACK.match(job) else "Nano Banana 3", job=job, scene=i + 1, source=src.name, prompt=prompts(job)[i])
def save(im, out, w, q=82):
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width > w else im
    im.save(out, quality=q, method=6)
def trim(a):
    ys, xs = np.where(a[..., 3] > 12); return Image.fromarray(a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

POSES = "wave cook excited surprised celebrate sleep down kiss".split()
def poses():
    # Full frames, untrimmed: they share the rig's framing, so switching pose never moves him.
    for i, p in shots("hk-cook-poses"):
        out = SITE/f"chef/{POSES[i]}.webp"
        if POSES[i] in ("cook", "down"): continue  # he only appears in the opening scene
        Image.fromarray(biggest(key(Image.open(p)))).save(out, quality=88, method=6); note(out, "hk-cook-poses", i, p)
def kitchen():
    for i, p in shots("hk-paris"):
        n = ["room", "night"][i]; im = Image.open(p).convert("RGB"); out = SITE/f"kitchen/{n}.webp"
        save(im, out, 2400); save(im, SITE/f"kitchen/{n}-sm.webp", 1100); note(out, "hk-paris", i, p)
    i, p = shots("hk-plates")[0]; out = SITE/"kitchen/counter.webp"; save(Image.open(p).convert("RGB"), out, 1400); note(out, "hk-plates", i, p)

SHEETS = ["penne butter flour milk garlic parmesan salt pepper oregano", "tomato mozzarella basil oil yeast sugar eggs bakingpowder maple",
 "rice carrot capsicum beans springonion soy ginger onion sesame", "mince breadcrumbs buns lettuce cheddar sauce noodles chilli coriander",
 "chillipowder cumin chocolate cocoa bread cucumber potato chutney paneer", "cashews cream vanilla strawberries lemon tomatosauce garammasala fenugreek icingsugar",
 "b-penne b-butter b-garlic b-cheese b-basil b-choc b-veg b-paneer b-coriander", "t-knife t-whisk t-spoon t-spatula t-jug t-ladle"]
def sprites():
    for i, p in shots("hk-sprites"):
        names = SHEETS[i].split(); cols = 3; rows = len(names) // 3
        a = key(Image.open(p), ch=2); H, W = a.shape[:2]
        # every blob belongs to the grid cell its centre is in, so things that stray over a line stay whole
        lab, n = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=3)); area = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
        cm = nd.center_of_mass(lab > 0, lab, range(1, n + 1)); cell = np.zeros(n + 1, int) - 1
        for k, (y, x) in enumerate(cm):
            if area[k] > 160: cell[k + 1] = min(rows - 1, int(y / H * rows)) * cols + min(2, int(x / W * cols))
        owner = cell[lab]
        for c, name in enumerate(names):
            b = a.copy(); b[..., 3] = np.where((owner == c) & (lab > 0), a[..., 3], 0)
            if not b[..., 3].any(): print("EMPTY", name); continue
            im = trim(b); s = 620 if name[:2] == "t-" else 380; im.thumbnail((s * 1.4, s), Image.LANCZOS)
            out = SITE/f"sprites/{name}.webp"; im.save(out, quality=86, method=6); note(out, "hk-sprites", i, p)
COOK = ["hk-keys", "hk-keys2"] + [f"hk-deps-{n}" for n in range(4)] + ["hk-fix", "hk-studio", "hk-studio2", "hk-studio3", "hk-studio4", "hk-studio5", "hk-oven", "hk-oven2", "hk-oven3"]
def frames():
    """Newest original for every cooking stage -> frames.json (stage: path)."""
    got = {}
    for job in COOK:
        mp = ROOT/f"jobs/{job}.map"
        if mp.exists():
            ids = json.load(open(mp))
            for i, p in shots(job): got[ids[i]] = (job, i, p)
    json.dump({k: str(v[2]) for k, v in got.items()}, open(ROOT/"frames.json", "w"), indent=1)
    return got
def cook():
    """Lifts every vessel off its background. Stages that share a vessel share one crop, so the food changes and the pan stays put.
    src/lift.json: per vessel its shape, the middle of the pan and how wide the pan is, all as shares of the crop."""
    from mkjobs2 import F
    got = frames(); tmp = ROOT/"masks"; tmp.mkdir(exist_ok=True); ovens = {f"{r}-{i+1:02d}" for r, n in (("pizza", (6, 7)), ("lavacake", (5, 6)), ("brownies", (4, 5))) for i in n}
    todo = [k for k, v in got.items() if k not in ovens and not ((tmp/f"{k}.png").exists() and (tmp/f"{k}.png").stat().st_mtime > v[2].stat().st_mtime)]
    if todo:
        src = tmp/"src"; src.mkdir(exist_ok=True)
        for k in todo: (src/f"{k}.png").unlink(missing_ok=True); (src/f"{k}.png").symlink_to(got[k][2])
        subprocess.run(["swift", str(ROOT/"lift.swift"), str(tmp)] + [str(src/f"{k}.png") for k in todo], check=True, stdout=subprocess.DEVNULL)
    meta, groups = {}, {}
    for r, fs in F.items():
        for i, (b, _) in enumerate(fs): groups.setdefault(f"{r}-{(b if isinstance(b, int) else i + 1):02d}", []).append(f"{r}-{i+1:02d}")
    for g, ks in groups.items():
        for k in ks: note(SITE/f"cook/{k}.webp", got[k][0], got[k][1], got[k][2])
        if g in ovens:
            for k in ks: im = Image.open(got[k][2]).convert("RGB"); save(im, SITE/f"cook/{k}.webp", 1920, 80); save(im, SITE/f"cook/{k}-sm.webp", 900, 76); meta[k] = dict(g=g, oven=1)
            continue
        N = 1024; ms = {}  # sandwich-07 borrows its pan outline: the lift tore its own
        for k in ks:
            m = np.asarray(Image.open(tmp/f"{'sandwich-06' if k == 'sandwich-07' else k}.png").convert("L").resize((N, N), Image.LANCZOS)).astype(float) / 255
            if k in ("sandwich-06", "sandwich-07"):  # a scrap of burner beside the handle
                below = np.arange(N) > np.where((m[:, :] > .5).sum(1) > N * .3)[0].max() + 8; right = np.where(m[np.where(m.max(1) > .5)[0].max() - 60] > .5)[0].max()
                m[np.ix_(below, np.arange(N) > right + 6)] = 0
            lab, n = nd.label(m > .5); sz = nd.sum(m > .5, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.where(sz > sz.max() * .12)[0])
            ms[k] = m * nd.binary_dilation(keep, iterations=3)
        allm = np.max(list(ms.values()), 0) > .5; ys, xs = np.where(allm); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
        dt = nd.distance_transform_edt(np.pad(allm, 1))[1:-1, 1:-1]; core = nd.binary_dilation(dt > dt.max() * .45, iterations=int(dt.max() * .45)) & allm; cy, cx = np.argwhere(core).mean(0)  # handles don't count
        cols = np.where(core.any(0))[0]; vw = cols.max() - cols.min()
        if g == "paneer-09": cx, vw = (x0 + x1) / 2, (x1 - x0) / 1.1  # bowl and bread: frame the pair, not the bowl
        for k in ks:
            im = Image.open(got[k][2]).convert("RGB"); s = im.width / N
            a = nd.gaussian_filter(nd.grey_erosion(ms[k], size=3), .7)
            im.putalpha(Image.fromarray((a * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS))
            im = im.crop([round(v * s) for v in (x0, y0, x1, y1)])
            save(im, SITE/f"cook/{k}.webp", 1300, 84); save(im, SITE/f"cook/{k}-sm.webp", 640, 80)
            meta[k] = dict(g=g, ar=round((x1-x0)/(y1-y0), 4), cx=round((cx-x0)/(x1-x0), 4), cy=round((cy-y0)/(y1-y0), 4), k=round((x1-x0)/vw, 4))
    json.dump(meta, open(ROOT.parent/"src/lift.json", "w"), indent=0); print(len(meta), "stages")

if __name__ == "__main__":
    mf = ROOT/"manifest.json"
    if mf.exists(): manifest.update(json.load(open(mf)))
    for f in sys.argv[1:]: globals()[f]()
    json.dump(dict(sorted((k, v) for k, v in manifest.items() if (SITE/k).exists())), open(mf, "w"), indent=1)

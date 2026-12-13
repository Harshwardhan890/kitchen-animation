"""Splits the approved front-facing chef into layers for cursor tracking: body, head, eye whites, iris."""
import numpy as np, json
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from pathlib import Path
SRC = Path.home()/"flow-mcp-out/hk-cook-base/scene-01.png"
OUT = Path(__file__).parent.parent/"public/art/chef"; OUT.mkdir(parents=True, exist_ok=True)

def key(im, ch=1):
    """Chroma key: ch = background channel (1 green, 2 blue). Returns RGBA, despilled."""
    a = np.asarray(im.convert("RGB")).astype(float)
    others = np.delete(a, ch, 2).max(2)
    d = a[..., ch] - others
    alpha = 1 - np.clip((d - 60) / 90, 0, 1) if ch == 1 else 1 - np.clip((d - 14) / 40, 0, 1)  # no food is blue, so cut blue harder
    # edge pixels borrow the colour of the nearest solid pixel, so no background tint survives
    solid = nd.binary_erosion(alpha > .999, iterations=2) & (d < 45)
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = np.where(solid[..., None], a, a[idx[0], idx[1]])
    # spill inside dark hair near the edge (upper half only: the apron really is green)
    o = np.delete(rgb, ch, 2).max(2)
    spill = nd.binary_dilation(alpha < .5, iterations=40) & (np.arange(len(a))[:, None] < len(a) * .36)
    rgb[..., ch] = np.where(spill, np.minimum(rgb[..., ch], o * .78), rgb[..., ch])
    if ch == 1:  # green bounce on the ivory cuffs
        edge = nd.binary_dilation(alpha < .5, iterations=60)
        rgb[..., 1] = np.where(edge | (o > 140), np.minimum(rgb[..., 1], (rgb[..., 0] + rgb[..., 2]) / 2 * 1.02), rgb[..., 1])
    return np.dstack([rgb, alpha * 255]).astype(np.uint8)

def biggest(rgba):
    lab, n = nd.label(rgba[..., 3] > 40)
    k = np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1))) + 1
    keep = nd.binary_dilation(lab == k, iterations=3)
    rgba[..., 3] = np.where(keep, rgba[..., 3], 0)
    return rgba

if __name__ == "__main__":
    # The whole frame is kept, so the rig and every pose (same framing) line up exactly.
    im = Image.open(SRC); W, H = im.size; s = W / 896
    px = biggest(key(im))
    at = lambda pts: [((340 + x / 6) * s, (220 + y / 6) * s) for x, y in pts]  # points read off a 6x zoom of the face
    jaw = at([(0, 950), (150, 950), (190, 1012), (250, 1092), (370, 1198), (490, 1313), (560, 1352), (660, 1358), (740, 1352), (830, 1307), (930, 1212), (1050, 1092), (1120, 960), (1320, 960)])
    m = Image.new("L", im.size); ImageDraw.Draw(m).polygon([(0, 0), (W, 0), (W, jaw[-1][1])] + jaw[::-1] + [(0, jaw[0][1])], fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(.8 * s))) / 255
    head = px.copy(); head[..., 3] = (px[..., 3] * m).astype(np.uint8)
    body = px.copy(); body[..., 3] = (px[..., 3] * (1 - m)).astype(np.uint8); body = biggest(body)
    # neck behind the chin, so a tilted head never opens a gap
    sx, sy = at([(650, 1420)])[0]; skin = tuple(int(v) for v in px[int(sy)-3:int(sy)+3, int(sx)-3:int(sx)+3, :3].mean((0, 1))) + (255,)
    neck = Image.new("RGBA", im.size); ImageDraw.Draw(neck).polygon(at([(285, 1030), (1015, 1030), (1015, 1300), (760, 1420), (540, 1420), (285, 1300)]), fill=skin)
    neck = neck.filter(ImageFilter.GaussianBlur(2 * s)); neck.alpha_composite(Image.fromarray(body)); body = np.asarray(neck)
    rgb = np.asarray(im.convert("RGB")).astype(float); eyes = []; yy, xx = np.mgrid[0:H, 0:W]
    from scipy.spatial import ConvexHull
    for c, i in [((360, 245), (378, 245)), ((931, 245), (912, 245))]:
        (cx, cy), (ix, iy) = at([c, i]); r = 11.4 * s
        near = ((xx-cx)/(23.5*s))**2 + ((yy-cy)/(15*s))**2 < 1
        white = near & (rgb.min(2) > 96) & (rgb.max(2) - rgb.min(2) < 44)
        pts = np.argwhere(white | (((xx-ix)**2 + (yy-iy)**2 < r*r) & near)); hull = pts[ConvexHull(pts).vertices]
        em = Image.new("L", im.size); ImageDraw.Draw(em).polygon([(x, y) for y, x in hull], fill=255)
        ea = np.asarray(em.filter(ImageFilter.GaussianBlur(.6 * s))) / 255
        shade = 232 - 70 * np.clip((cy - 4*s - yy) / (9*s), 0, 1)   # lid shadow at the top
        clean = np.dstack([shade, shade * .98, shade * .945])
        head[..., :3] = (head[..., :3] * (1 - ea[..., None]) + clean * ea[..., None]).astype(np.uint8)
        e = np.argwhere(ea > .02); y0, x0 = e.min(0); y1, x1 = e.max(0) + 1
        eyes.append(dict(box=[int(x0), int(y0), int(x1), int(y1)], iris=[ix, iy, r]))
        mk = np.zeros((y1-y0, x1-x0, 4), np.uint8); mk[..., 3] = (ea[y0:y1, x0:x1] * 255)
        Image.fromarray(mk).resize(((x1-x0)*4, (y1-y0)*4), Image.LANCZOS).save(OUT/f"eye-mask-{len(eyes)}.png")
    ix, iy, r = eyes[0]["iris"]
    c = im.convert("RGB").crop((round(ix-r), round(iy-r), round(ix+r), round(iy+r))).resize((200, 200), Image.LANCZOS)
    g = np.hypot(*(np.mgrid[0:200, 0:200] - 99.5)); ia = np.clip((95 - g) / 8, 0, 1) * 255
    Image.fromarray(np.dstack([np.asarray(c), ia.astype(np.uint8)])).save(OUT/"iris.png")
    for n, a in (("head", head), ("body", body)): Image.fromarray(a).save(OUT/f"{n}.webp", quality=90)
    pct = lambda b: dict(left=b[0]/W*100, top=b[1]/H*100, width=(b[2]-b[0])/W*100, height=(b[3]-b[1])/H*100)
    rig = dict(ratio=W/H, eyes=[dict(**pct(e["box"]), iris=dict(x=(e["iris"][0]-e["box"][0])/(e["box"][2]-e["box"][0])*100, y=(e["iris"][1]-e["box"][1])/(e["box"][3]-e["box"][1])*100, w=2*e["iris"][2]/(e["box"][2]-e["box"][0])*100)) for e in eyes])
    json.dump(rig, open(Path(__file__).parent.parent/"src/rig.json", "w"), indent=1); print(json.dumps(rig))

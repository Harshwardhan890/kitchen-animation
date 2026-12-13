"""Studio redraws, so every vessel is whole and can be lifted off its background.
python3 mkstudio.py bases   then, once those are delivered and exported:   python3 mkstudio.py deps"""
import json, sys
from mkjobs2 import F, H, TITLE, out
STUDIO = "on a perfectly plain, seamless, evenly lit light grey studio background with nothing else in the picture: no stove, no table, no counter, no floor line. Same high three-quarter camera angle and warm light from the left as the reference. The WHOLE object, including the complete handle, is inside the frame with clear empty margin on every side. Photorealistic, razor sharp. No hands, no people, no text."
V = {"pasta-01": "stainless steel saucepan", "pasta-08": "black non-stick frying pan", "friedrice-03": "black carbon steel wok", "pancakes-04": "black non-stick frying pan", "burger-03": "black cast iron skillet",
     "sandwich-03": "wooden chopping board with two slices of white bread", "lavacake-01": "steel saucepan with the cream bowl resting on top", "paneer-02": "wooden chopping board with paneer cubes"}
OVENS = {"pizza-07": "the raw pizza", "lavacake-06": "the two white ramekins", "brownies-05": "the paper-lined brownie tin"}
DEPS = {k: "pasta-01" for k in ("pasta-02", "pasta-03", "pasta-04")} | {f"pasta-{n:02d}": "pasta-08" for n in range(9, 15)} | {f"friedrice-{n:02d}": "friedrice-03" for n in (4, 5, 6)} | {
    "pancakes-05": "pancakes-04", "pancakes-06": "pancakes-04", "burger-04": "burger-03", "burger-05": "burger-03", "sandwich-04": "sandwich-03", "sandwich-05": "sandwich-03", "lavacake-02": "lavacake-01", "paneer-01": "paneer-02", "paneer-07": "paneer-05"}
SAY = {  # where the first wording went wrong
    "burger-04": "the CHICKEN patty has been flipped, showing an even light golden brown crust, not dark, not beef",
    "burger-05": "the CHICKEN patty is cooked light golden brown with one slice of yellow cheddar melting and draping over it, not dark, not beef",
    "friedrice-04": "the wok now holds only bright, crisp diced vegetables being stir-fried: orange carrot cubes, green beans, green capsicum squares and spring onion. Absolutely NO rice, no grains, no corn, no red pieces",
    "brownies-06": "the batter is now fully baked into a brownie slab: risen a little higher, matte and dry, lighter brown, with a thin papery crust broken by many clearly visible cracks. No wet or glossy batter anywhere",
    "pancakes-05": "the one round pancake keeps exactly its size and position; its surface is now matte and covered in small open bubbles, edges set",
    "pancakes-06": "the one round pancake keeps exactly its size and position but is flipped, showing an even golden brown top, slightly puffed",
    "paneer-01": "instead of cubes there is one whole uncut white block of paneer in the centre of the same board",
    "paneer-07": "the smooth orange gravy is now lighter and creamy with a white swirl of fresh cream on the surface. Only smooth sauce and cream: absolutely NO cubes, NO chunks, NO paneer"}
sp = lambda k: (k.rsplit("-", 1)[0], int(k.rsplit("-", 1)[1]))
def job(name, ids, scenes, refs, sr, aspect="1:1"):
    json.dump(dict(tool="flow_agent_images", args=dict(project=name, aspect_ratio=aspect, scenes=scenes, references=refs, scene_references=sr)), open(f"jobs/{name}.json", "w"), indent=1)
    json.dump(ids, open(f"jobs/{name}.map", "w"))
src = lambda k: dict(image=out(*sp(k)), name=k)
if sys.argv[1] == "bases":
    job("hk-studio", list(V), [f"{TITLE[sp(k)[0]]}: take the {v} exactly as it is in the '{k}' reference image, with the same food in it, and photograph it alone {STUDIO}" for k, v in V.items()], [src(k) for k in V], [[k] for k in V])
    job("hk-oven", list(OVENS), [f"{TITLE[sp(k)[0]]}: wide cinematic close view INTO a dark hot oven at night, camera level with the rack, the oven interior fills the entire frame edge to edge with no door and no oven front visible. {v[0].upper() + v[1:]} exactly as in the '{k}' reference image sits on the rack in the centre, large, about 45 percent of the frame width. Glowing amber light from behind, deep near-black shadows at left and right, shining rails. Photorealistic, sharp. No hands, no text." for k, v in OVENS.items()], [src(k) for k in OVENS], [[k] for k in OVENS], "16:9")
elif sys.argv[1] == "one":   # python3 mkstudio.py one <job> <stage>: redraw a single stage
    name, k = sys.argv[2:]; b = (DEPS | {"brownies-06": "brownies-05"})[k]
    job(name, [k], [f"{TITLE[sp(k)[0]]}: edit of the '{b}' reference image. Keep the identical camera, framing, vessel, vessel position and size, background and light. The only change: {SAY[k]}. No hands, no utensils, no text."], [src(b)], [[b]], "16:9" if b in OVENS else "1:1")
else:
    FIX = {"pasta-01": "empty the saucepan of all pasta and fill it two thirds with clear, still, plain water. No pasta, no food", "friedrice-03": "pull the camera back a little so the complete wooden handle, to its very end, is inside the frame with empty grey margin around it",
        "sandwich-03": "replace both sandwiches with two plain, completely bare slices of white sandwich bread side by side: no lettuce, no vegetables, no spread. Pull the camera back a little so the whole board is inside the frame with empty grey margin around it"}
    if sys.argv[1] == "deps":
        job("hk-studio3", list(FIX), [f"{TITLE[sp(k)[0]]}: edit of the '{k}' reference image: {d}. Everything else stays identical: same vessel, light, plain grey studio background. No hands, no utensils, no text." for k, d in FIX.items()], [src(k) for k in FIX], [[k] for k in FIX])
        pick = {k: b for k, b in DEPS.items() if b not in FIX}; name = "hk-studio2"
    else: pick = {k: b for k, b in DEPS.items() if b in FIX}; name = "hk-studio4"   # python3 mkstudio.py late
    bases = sorted(set(pick.values()))
    job(name, list(pick), [f"{TITLE[sp(k)[0]]}: edit of the '{b}' reference image. Keep the identical camera, framing, vessel, vessel position and size, background and light. The only change: {SAY.get(k) or F[sp(k)[0]][sp(k)[1] - 1][1]}. The whole vessel and handle stay inside the frame. No hands, no utensils, no text." for k, b in pick.items()], [src(b) for b in bases], [[b] for b in pick.values()])
    job("hk-oven2", ["pizza-08", "lavacake-07", "brownies-06"], [f"{TITLE[sp(b)[0]]}: edit of the '{b}' reference image. Keep the identical camera, framing, oven and light. The only change: {F[sp(k)[0]][sp(k)[1] - 1][1]}. No hands, no text." for k, b in zip(["pizza-08", "lavacake-07", "brownies-06"], OVENS)], [src(b) for b in OVENS], [[b] for b in OVENS], "16:9")

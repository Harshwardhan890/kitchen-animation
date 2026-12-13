"""The second chef (an original adult cook) and the Paris kitchen. python3 mkchef.py base|poses"""
import json, sys
H = "/Users/harshwardhan/flow-mcp-out/"
WHO = ("an ORIGINAL character, not resembling any existing film character: a tall, lanky young man of 24, narrow shoulders, long neck, long thin hands, "
 "a kind, slightly anxious face with an aquiline nose, soft stubble, thick dark eyebrows, large warm hazel eyes, tousled wavy black-brown hair with one lock falling on the forehead, olive skin. "
 "He wears a perfectly tailored double-breasted ivory chef's jacket with dark navy piping and small brass buttons, sleeves rolled to the forearm, a deep bordeaux silk neckerchief and a long midnight navy apron. No hat.")
LOOK = "Premium feature-film 3D character render, adult proportions, real fabric weave, skin with subtle pores, fine hair strands, cinematic warm key light from the left and soft rim light from the right. "
BG = "Plain flat pure chroma green #00FF00 background, evenly lit, no shadow on it, no props, no text. "
def job(name, scenes, ar, refs=(), sr=None):
    a = dict(project=name, scenes=scenes, aspect_ratio=ar)
    if refs: a |= dict(references=list(refs), scene_references=sr)
    json.dump(dict(tool="flow_agent_images", args=a), open(f"jobs/{name}.json", "w"), indent=1)
if sys.argv[1] == "base":
    job("hk-cook-base", [LOOK + f"Character portrait of {WHO} Framed from the top of the hair to the hips, facing the camera perfectly straight on, head level, eyes wide open looking straight into the lens, a small hopeful closed-mouth smile, arms relaxed at his sides. " + BG + x for x in
      ("Variation one.", "Variation two: rounder eyes, longer face.", "Variation three: softer jaw, curlier hair.")], "3:4")
    job("hk-paris", ["Cinematic wide photograph-like film still of the kitchen of a small, legendary Paris restaurant at night, seen from the customer side of a long dark polished marble pass that fills the lower quarter of the frame. " + x +
      " Deep bottle green tiles, aged brass rails, rows of gleaming copper pans, a black and brass French range with a low blue flame and faint steam, tall arched windows with warm city roofs and a deep blue night sky. Low key lighting, pools of amber light, rich deep shadows, shallow depth of field. Luxurious, calm, expensive. The centre is open and uncluttered. No people, no text, no signs." for x in
      ("Straight-on symmetrical view.", "Three-quarter view, the windows on the left, the range on the right.")], "16:9")
else:
    P = dict(wave="raising one hand beside his shoulder in a small, shy wave, slightly embarrassed warm smile, looking into the lens",
     cook="holding a copper mixing bowl against his chest with one arm and whisking with the other hand, looking down into the bowl, concentrating",
     excited="both hands clasped together at his chest, eyebrows raised, delighted open smile",
     surprised="startled, eyes wide, eyebrows high, mouth slightly open, both hands half raised, palms out",
     celebrate="both fists raised joyfully beside his head, eyes closed, laughing with relief",
     sleep="nodding off on his feet: eyes fully closed, head tilted gently onto one shoulder, arms folded, peaceful",
     down="looking down and slightly to his right with focused, gentle curiosity, chin lowered, one hand on his chin",
     kiss="chef's kiss: fingertips of one hand gathered at his lips, eyes closed, savouring")
    job("hk-cook-poses", [f"Edit of the LUC reference image: the same original character, same face, hair, stubble, ivory jacket with navy piping, bordeaux neckerchief, navy apron, same render style and light. Keep the identical camera, scale, crop and torso position, hips at the bottom edge, head the same size. Only pose and expression change: {d}. Both arms fully inside the frame. " + BG for d in P.values()],
        "3:4", [dict(image=H + "hk-cook-base/scene-01.png", name="LUC")], [["LUC"]] * len(P))

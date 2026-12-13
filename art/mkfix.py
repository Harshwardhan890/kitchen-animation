"""Redraws of single stages: python3 mkfix.py <job> ; every entry = stage, base stage (or set letter), what it must show."""
import json, sys
from mkjobs2 import H, SETS, TITLE, out
J = {
"hk-fix": [
 ("burger-03", "burger-03", "swap the patty for a raw MINCED CHICKEN patty: very pale beige-pink, smooth and light like the raw chicken mince of poultry, definitely not red, not beef. Same size, same oil around it"),
 ("burger-07", "burger-06", "the same bottom bun with lettuce and tomato now also has a golden brown CHICKEN patty (light golden crust, not dark, not beef) with one melted slice of yellow cheddar, red onion rings and pale orange sauce on top, still open without a lid"),
 ("burger-08", "burger-06", "the complete tall burger: glossy sesame bun lid, pale orange sauce, red onion rings, melted yellow cheddar, golden brown CHICKEN patty (light golden crust, not dark, not beef), tomato, lettuce, bottom bun"),
 ("noodles-05", "noodles-03", "the pan is now full of thin bubbling orange-red spiced tomato broth with small bits of tomato and green capsicum. Only liquid: absolutely NO noodles, NO pasta, NO strands anywhere"),
 ("pancakes-05", "pancakes-04", "the one round pancake keeps exactly the same small size and position as in the reference; only its surface changes: now matte and covered in small open bubbles, edges set"),
 ("paneer-06", "paneer-03", "the pan now holds a perfectly smooth, deep red-orange glossy tomato gravy with no lumps, spices cooked in and little pools of melted butter at the edges"),
 ("pizza-04", "pizza-05", "remove all the red sauce: the same flat round raw pizza base, exactly the same size, position and raised edge, now bare plain pale dough with a little flour")],
"hk-fix2": [
 ("paneer-07", "paneer-05", "the smooth orange gravy is now lighter and creamy with a white swirl of fresh cream on the surface. Only smooth sauce and cream: absolutely NO cubes, NO chunks, NO paneer"),
 ("burger-04", "burger-03", "the chicken patty has been flipped, showing an even golden brown crust, light and golden, not dark"),
 ("burger-05", "burger-03", "the chicken patty is now cooked golden brown with one slice of yellow cheddar cheese melting and draping over it")]}
name = sys.argv[1]; fs = J[name]; bases = sorted({b for _, b, _ in fs})
sp = lambda k: (k.rsplit("-", 1)[0], int(k.rsplit("-", 1)[1]))
label = {b: f"{TITLE[sp(b)[0]]} base {sp(b)[1]}" for b in bases}
json.dump(dict(tool="flow_agent_images", args=dict(project=name, aspect_ratio="1:1",
  scenes=[f"{TITLE[sp(k)[0]]} stage {sp(k)[1]}: edit of the '{label[b]}' reference image. Keep the identical camera, framing, container, container position and size, background and light. The only change: {d}. No hands, no utensils, no text." for k, b, d in fs],
  references=[dict(image=out(*sp(b)), name=label[b]) for b in bases], scene_references=[[label[b]] for _, b, _ in fs])), open(f"jobs/{name}.json", "w"), indent=1)
json.dump([k for k, *_ in fs], open(f"jobs/{name}.map", "w"))

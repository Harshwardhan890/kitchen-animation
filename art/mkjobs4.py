"""Ten finished-dish photos, each drawn from that recipe's last cooking stage so the card matches what you cook."""
import json
from mkjobs2 import F, TITLE, out
D = dict(
 pasta="creamy white sauce penne with parmesan snow, basil leaves and cracked pepper, a fork resting beside it",
 pizza="margherita pizza with charred blistered crust, melted mozzarella and basil, one slice being slightly pulled apart with cheese strings",
 pancakes="tall fluffy pancake stack, butter melting, maple syrup running down, strawberries around",
 friedrice="sage green bowl of golden vegetable fried rice with spring onion and sesame, chopsticks beside it",
 burger="tall burger with glossy sesame bun, melted cheddar, browned patty, tomato, lettuce and red onion on a small wooden board",
 noodles="deep tomato red bowl of glossy masala noodles with coriander and a lemon wedge",
 lavacake="small chocolate cake cut open with molten chocolate flowing over a cream plate, icing sugar and a raspberry",
 sandwich="grilled vegetable sandwich triangles stacked to show cucumber, tomato, potato and green chutney, ketchup beside",
 paneer="hammered copper bowl of creamy orange paneer butter masala with a cream swirl and coriander, butter naan beside it",
 brownies="stack of three fudgy brownies with crackled tops and melting chocolate chunks on a cream plate")
S = "Fine dining food photograph, vertical, moody and luxurious. {d}. The exact same dish, garnish and plate as the '{n}' reference image, but served on a dark polished black marble restaurant table with faint white veins. Low three-quarter angle, close, one warm directional key light from the left, deep soft shadows, glistening highlights, a wisp of steam where the food is hot, background falling into near black with a few out of focus amber and brass lights and a hint of bottle green tile. The whole dish is inside the frame, placed slightly below the centre, dark calm space above it. Photorealistic, 85mm lens. No hands, no people, no text."
job = dict(tool="flow_agent_images", args=dict(project="hk-dishes", aspect_ratio="4:5",
  scenes=[S.format(d=f"{TITLE[r]}: {d}", n=f"{TITLE[r]} final") for r, d in D.items()],
  references=[dict(image=out(r, len(F[r])), name=f"{TITLE[r]} final") for r in D],
  scene_references=[[f"{TITLE[r]} final"] for r in D]))
json.dump(job, open("jobs/hk-dishes.json", "w"), indent=1); json.dump(list(D), open("jobs/hk-dishes.map", "w"))

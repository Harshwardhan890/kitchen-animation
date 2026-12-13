"""Cooking stages. K frames are drawn on an empty set (C counter, S stove, O oven); the rest edit their K frame."""
import json,sys
H="/Users/harshwardhan/flow-mcp-out/"
SETS=dict(C=("COUNTER","hk-plates/scene-01.png"),S=("STOVE","hk-plates/scene-02.png"),O=("OVEN","hk-plates/scene-03.png"))
F={
"pasta":[("S","a stainless steel saucepan two thirds full of clear still water"),
 (1,"the water is now at a rolling boil, many big bubbles breaking the surface"),
 (1,"the water is boiling and full of dry raw penne, pale yellow, hard and matte, partly sunk"),
 (1,"the penne is now cooked: swollen, soft, glossy and lighter in colour, in cloudy starchy simmering water"),
 ("C","a round-cornered wooden chopping board in the centre with exactly three whole peeled garlic cloves on it"),
 (5,"the three garlic cloves are now cut into thin slices lying in the same place"),
 (5,"the garlic is now very finely minced into a small neat heap in the centre of the board"),
 ("S","a wide dark non-stick frying pan with a large solid pat of yellow butter just starting to soften in the centre"),
 (8,"the butter has completely melted into a foaming golden pool with small bits of minced garlic sizzling in it"),
 (8,"the pan now holds a pale golden bubbling paste of flour cooked in butter with garlic bits"),
 (8,"the pan is now filled with thin runny white milk sauce, with a few swirls of paste not yet dissolved"),
 (8,"the pan now holds a thick glossy creamy white cheese sauce with soft folds and melted cheese"),
 (8,"a heap of plain cooked penne sits in the middle on top of the thick creamy white sauce, not yet mixed"),
 (8,"the penne is completely coated in creamy white sauce, speckled with oregano and black pepper"),
 ("C","a handmade cream ceramic plate holding a generous mound of creamy white sauce penne, no garnish"),
 (15,"the same plate of creamy penne now finished with a snowfall of grated parmesan, fresh basil leaves and cracked black pepper")],
"pizza":[("C","a large cream ceramic mixing bowl with a mound of white flour and a well of foamy yeast water in the middle"),
 (1,"the bowl now holds a big smooth puffy risen pizza dough, domed up to the rim"),
 ("C","a lightly floured wooden surface with one smooth round ball of pizza dough in the centre"),
 (3,"the dough is now stretched into a thin wide flat round pizza base with a raised edge, filling most of the frame"),
 (3,"a wide flat round raw pizza base covered with bright red crushed tomato sauce in a spiral, leaving the edge bare"),
 (3,"a wide flat round raw pizza base with red tomato sauce and torn pieces of fresh white mozzarella on top"),
 ("O","a raw unbaked pizza with pale soft dough, red sauce and white mozzarella pieces only, absolutely no basil and no green, on the rack"),
 (7,"the same pizza is now baked: puffed golden crust with charred blisters, mozzarella melted and bubbling"),
 ("C","a baked margherita pizza on a round wooden board, leopard-spotted crust, melted mozzarella, fresh green basil leaves and a shine of olive oil")],
"pancakes":[("C","a large cream ceramic mixing bowl of dry white flour with a hollow in the middle"),
 (1,"the bowl of flour now has milk poured in and two raw egg yolks and melted butter sitting on top, unmixed"),
 (1,"the bowl now holds thick pale yellow pancake batter, slightly lumpy, with a ribbon trail on the surface"),
 ("S","a wide dark non-stick frying pan with one round pool of raw pale wet pancake batter in the centre"),
 (4,"the pancake surface is now matte and covered in small open bubbles, edges set"),
 (4,"the pancake is flipped, showing an even deep golden brown top, puffed and thick"),
 ("C","a cream ceramic plate with a tall stack of five plain fluffy golden pancakes"),
 (7,"the same pancake stack now has a melting pat of butter on top, maple syrup running down the sides and halved strawberries around")],
"friedrice":[("C","a wooden chopping board with one whole carrot, one whole green capsicum, a few green beans and two spring onions"),
 (1,"the vegetables are now chopped into neat little piles on the board: orange carrot dice, green capsicum dice, cut beans, sliced spring onion"),
 ("S","a round black carbon steel wok with a little hot shimmering oil and bits of garlic and ginger sizzling in the centre"),
 (3,"the wok now holds bright colourful diced carrot, beans, capsicum and spring onion being stir-fried"),
 (3,"a big mound of plain white cooked rice has been added on top of the colourful vegetables in the wok"),
 (3,"everything is tossed together: golden soy-tinted fried rice evenly mixed with colourful diced vegetables"),
 ("C","a handmade sage green ceramic bowl heaped with a neat dome of golden fried rice with only diced carrot, green beans and green capsicum, no egg, no corn, no peas, no garnish"),
 (7,"the same bowl of fried rice now topped with fresh sliced spring onion greens and toasted sesame seeds, chopsticks resting beside it")],
"burger":[("C","a large cream ceramic mixing bowl with minced chicken, breadcrumbs, finely chopped onion and herbs, unmixed"),
 ("C","a wooden chopping board lined with baking paper holding four neat round raw chicken burger patties"),
 ("S","a wide black cast iron skillet with one thick raw pale burger patty in the centre, oil sizzling around it"),
 (3,"the patty has been flipped, showing a deep brown caramelised crust"),
 (3,"the browned patty now has a slice of yellow cheddar cheese melting and draping over it"),
 ("C","a small wooden board with the toasted bottom half of a burger bun topped with a green lettuce leaf and two tomato slices"),
 (6,"the same bottom bun with lettuce and tomato now also has the browned patty with melted cheddar and red onion rings and sauce on top, still open without a lid"),
 (6,"the complete tall burger: glossy sesame bun lid on top, sauce, onion, melted cheese, patty, tomato, lettuce, bottom bun")],
"noodles":[("C","a wooden chopping board with one whole red onion, two whole tomatoes, one green capsicum and two green chillies"),
 (1,"the vegetables are now finely chopped into separate piles on the board: red onion, tomato, green capsicum, chilli"),
 ("S","a round hammered copper kadai pan with chopped onion turning golden in oil with cumin seeds"),
 (3,"the pan now holds a thick glossy red-orange tomato and onion masala with capsicum pieces and oil at the edges"),
 (3,"the pan is now full of bubbling orange-red spiced broth with bits of vegetable"),
 (3,"two square blocks of dry curly instant noodles sit half sunk in the bubbling orange-red broth"),
 (3,"the noodles are now cooked: loose, curly, glossy and coated in thick orange masala with vegetables"),
 ("C","a deep tomato red ceramic bowl filled with glossy saucy masala noodles topped with fresh coriander and a lemon wedge")],
"lavacake":[("S","a steel saucepan with a heatproof cream bowl sitting on top, holding chopped dark chocolate chunks and butter cubes"),
 (1,"the chocolate and butter in the bowl are now completely melted into a smooth shining dark pool"),
 ("C","a large cream ceramic mixing bowl holding thick pale yellow whisked egg and sugar foam with ribbon trails"),
 (3,"the bowl now holds dark glossy chocolate batter with a last pale streak of egg foam being folded in"),
 ("C","two small white ramekins side by side filled three quarters with dark glossy raw chocolate batter"),
 ("O","two small white ramekins side by side on the rack filled with flat wet dark chocolate batter"),
 (6,"the cakes in the ramekins are now risen and domed above the rim, matte tops with a soft shiny centre"),
 ("C","a cream ceramic plate with one small round chocolate cake turned out in the centre, dusted with icing sugar, a raspberry beside it"),
 (8,"the same cake is now cut open at the front, with molten shining dark chocolate flowing out onto the plate")],
"sandwich":[("C","a wooden chopping board with one whole cucumber, one whole tomato, one red onion and one peeled boiled potato"),
 (1,"the vegetables are now cut into thin round slices fanned out in neat rows on the board: cucumber, tomato, onion, potato"),
 ("C","a wooden chopping board with two plain slices of white sandwich bread side by side"),
 (3,"both bread slices are now spread edge to edge with bright green coriander chutney"),
 (3,"the left bread slice with green chutney now has layers of potato, cucumber, tomato and onion slices on it, the right slice has only chutney"),
 ("S","a square black ridged grill pan with one closed pale untoasted vegetable sandwich in the centre"),
 (6,"the sandwich in the grill pan is now toasted deep golden with dark grill marks"),
 ("C","a cream ceramic plate with the grilled vegetable sandwich cut into two triangles stacked to show colourful layers of cucumber, tomato, potato and green chutney, small bowl of ketchup beside")],
"paneer":[("C","a wooden chopping board with one whole white block of paneer cheese"),
 (1,"the paneer is now cut into neat even white cubes on the board"),
 ("S","a round hammered copper kadai pan with melted butter, raw sliced onion, chopped fresh red tomatoes and whole cashews"),
 (3,"the onions and tomatoes are now cooked down soft, jammy and deep orange with cashews"),
 (3,"the pan now holds a perfectly smooth thick orange tomato gravy with small bubbles"),
 (3,"the gravy is now deeper red-orange and glossy with spices, with little pools of butter at the edges"),
 (3,"the gravy is now lighter and creamy with a swirl of white cream on the surface"),
 (3,"white paneer cubes are now nestled in the creamy orange gravy, sprinkled with crushed fenugreek leaves"),
 ("C","a small hammered copper serving bowl of creamy orange paneer butter masala with paneer cubes, cream swirl and coriander, with folded butter naan beside it on a plate")],
"brownies":[("C","a large cream ceramic mixing bowl with smooth shining melted dark chocolate and butter"),
 (1,"the bowl of melted chocolate now has sugar and two raw egg yolks on top, unmixed"),
 (1,"the bowl now holds very thick dark fudgy brownie batter with chocolate chunks"),
 ("C","a square metal baking tin lined with baking paper filled with smooth raw dark brownie batter"),
 ("O","a square metal baking tin lined with paper on the rack filled with wet shiny raw brownie batter"),
 (5,"the brownies in the tin are now baked, set and slightly risen with a thin shiny crackled top"),
 (4,"the tin now holds the baked brownie slab with a thin shiny crackled top, cut into nine squares"),
 ("C","a stack of three thick fudgy chocolate brownies on a cream ceramic plate, crackled tops, gooey centres with melting chocolate chunks")],
}
def out(r,i): return json.load(open("frames.json"))[f"{r}-{i:02d}"]
def job(name,scenes,refs,sr):
    json.dump(dict(tool="flow_agent_images",args=dict(project=name,scenes=scenes,aspect_ratio="1:1",references=refs,scene_references=sr)),open(f"jobs/{name}.json","w"),indent=1)
def keys(): return [(r,i+1,s,d) for r,fs in F.items() for i,(s,d) in enumerate(fs) if isinstance(s,str)]
def deps(rs): return [(r,i+1,s,d) for r in rs for i,(s,d) in enumerate(F[r]) if isinstance(s,int)]
TITLE=dict(pasta="White sauce pasta",pizza="Margherita pizza",pancakes="Pancakes",friedrice="Fried rice",burger="Burger",noodles="Masala noodles",lavacake="Chocolate lava cake",sandwich="Vegetable sandwich",paneer="Paneer butter masala",brownies="Brownies")
GROUPS=[["pasta"],["pizza","pancakes","friedrice"],["burger","noodles","lavacake"],["sandwich","paneer","brownies"]]
if __name__=="__main__":
  if sys.argv[1]=="keys":
    ks=keys(); name="hk-keys"
    if len(sys.argv)>2: ks=[k for k in ks if f"{k[0]}-{k[1]:02d}" in sys.argv[3:]]; name=sys.argv[2]

    job(name,[f"{TITLE[r]} stage {i}: {d}. Placed in the centre of the {SETS[s][0]} reference set, keeping that exact camera angle, background and light. The food fills about 70 percent of the frame. No hands, no people, no loose utensils, no text." for r,i,s,d in ks],
      [dict(image=H+p,name=n) for n,p in SETS.values()],[[SETS[s][0]] for r,i,s,d in ks])
    json.dump([f"{r}-{i:02d}" for r,i,*_ in ks],open(f"jobs/{name}.map","w")); print(len(ks))
  else:
    for n,rs in enumerate(GROUPS):
      ds=deps(rs); refs={}
      for r,i,s,d in ds: refs.setdefault((r,s),f"{r} base {s}")
      assert len(refs)<=10,len(refs)
      job(f"hk-deps-{n}",[f"{TITLE[r]} stage {i}: edit of the '{refs[(r,s)]}' reference image. Keep the identical camera, framing, container, container position and size, background and light. The only change: {d}. No hands, no utensils, no text." for r,i,s,d in ds],
        [dict(image=out(*k),name=v) for k,v in refs.items()],[[refs[(r,s)]] for r,i,s,d in ds])
      json.dump([f"{r}-{i:02d}" for r,i,*_ in ds],open(f"jobs/hk-deps-{n}.map","w")); print(n,len(ds),len(refs))

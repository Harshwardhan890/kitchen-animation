import json
H="/Users/harshwardhan/flow-mcp-out/"
CH=H+"hk-chef-base/scene-01-v2.png"
g=" Same character, outfit, proportions and 3D render style as the Pinch reference. Full body in frame with margin. Flat pure chroma green #00FF00 background, no floor, no shadow, no text."
poses=["Pinch waves hello: right arm raised high, open palm, big open happy smile, left hand on hip, front view.",
"Pinch is cooking: holds a small copper saucepan in one hand and stirs it with a wooden spoon in the other, looking down into the pan with a focused happy smile.",
"Pinch is excited: both fists clenched under the chin, sparkling wide eyes, huge open mouth grin, up on tiptoes.",
"Pinch is surprised: eyes extra wide, eyebrows high, small round open mouth, both hands raised beside the cheeks, leaning back slightly.",
"Pinch celebrates: jumping in the air, both arms thrown up, legs bent, eyes closed in joy, wide laughing mouth, chef hat bouncing.",
"Pinch is asleep: sitting on the ground with legs out, head tilted to one side, eyes closed, tiny peaceful smile, hands folded on the belly, hat drooping.",
"Pinch looks to the left side of the image: body front, head turned three quarters toward the left edge of the image, eyes looking left, curious smile.",
"Pinch looks to the right side of the image: body front, head turned three quarters toward the right edge of the image, eyes looking right, curious smile.",
"Pinch looks up: head tilted back, eyes looking up above, delighted slightly open mouth, hands clasped behind the back.",
"Pinch looks down: head tilted down, eyes looking at something near the feet, hands on knees, bending slightly, interested.",
"Pinch approves: right hand makes the chef's kiss gesture with fingertips at the lips, eyes closed, blissful smile.",
"Pinch in pure side profile facing right, walking with a cheerful step, arms swinging."]
def ag(name,scenes,ar,refs=None,sr=None):
    a=dict(project=name,scenes=scenes,aspect_ratio=ar)
    if refs: a["references"]=refs; a["scene_references"]=sr or [[r["name"] for r in refs]]*len(scenes)
    json.dump(dict(tool="flow_agent_images",args=a),open(f"jobs/{name}.json","w"),indent=1)
ag("hk-chef-poses",[p+g for p in poses],"3:4",[dict(image=CH,name="Pinch")])
ag("hk-kitchen",[
"Wide cinematic interior of a magical cosy storybook kitchen, animated feature film quality 3D render. Eye level very low, as if a tiny character stood on the counter: a broad empty honey-coloured wooden countertop fills the whole lower third, completely clear in the centre. Behind, softly out of focus: tall arched window on the left pouring golden morning sunbeams with floating dust, hanging copper pans on a rail, shelves with ceramic plates and ingredient jars, cream plaster walls, herbs in pots, a small stove with a copper pot on the far right. Open calm wall area in the upper centre. Warm cream, butter yellow, tomato red and sage palette. No people, no text.",
"The same storybook kitchen at dusk, animated film 3D render: window now deep blue outside, warm lamps and candles glowing, copper pans glinting, empty wooden counter across the lower third, cosy and quiet, no people, no text.",
"Straight-on view of a long rustic wooden shelf on a cream plaster kitchen wall, animated film 3D render, with ceramic plates, spice jars, a copper kettle, trailing herbs and hanging ladles underneath, soft morning sun from the left, large calm empty plaster wall below, no people, no text."],"16:9")
ag("hk-plates",[
"Empty set COUNTER: square image, high three-quarter camera looking down about 50 degrees onto a completely empty honey-coloured rustic wooden kitchen countertop filling most of the frame, a thin strip of softly blurred warm cream kitchen with copper pans at the very top edge, golden morning window light from the upper left, nothing on the counter, stylised photorealistic food-film look, no people, no text.",
"Empty set STOVE: square image, high three-quarter camera looking down about 50 degrees onto a vintage cream enamel stove top with one large black cast iron burner grate in the exact centre and a small blue gas flame, honey-coloured wood counter on either side, a thin strip of softly blurred warm kitchen at the very top edge, golden morning light from the upper left, no cookware on it, stylised photorealistic food-film look, no people, no text.",
"Empty set OVEN: square image, looking straight into a glowing open vintage oven, warm amber interior light, dark metal walls and one empty wire rack in the centre, cream enamel frame around it, stylised photorealistic food-film look, no people, no text."],"1:1")

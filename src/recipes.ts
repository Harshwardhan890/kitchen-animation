export type Tool = 'knife' | 'whisk' | 'spoon' | 'spatula' | 'ladle'
export type Sound = 'chop' | 'sizzle' | 'boil' | 'whisk' | 'pour' | 'plate' | 'oven'

/** [sprite id in /art/sprites, quantity, name] */
export type Ingredient = [sprite: string, qty: string, name: string]

export interface Step {
  title: string
  text: string
  uses?: string
  tip?: string
  /** Pictures shown during this step, in order. Empty = the opening, where the ingredients float in. */
  frames: number[]
  /** How one frame turns into the next: spread = from the centre out, wipe = left to right behind the knife. */
  via?: 'spread' | 'wipe' | 'fade'
  tool?: Tool
  /** Sprites that fall into the pan or bowl. */
  drop?: string[]
  /** Colour of the poured stream. */
  pour?: string
  /** Colour of a sprinkled seasoning. */
  sprinkle?: string
  steam?: number
  bubbles?: number
  sizzle?: number
  glow?: boolean
  sound?: Sound
  /** How far the food sits above the middle of the vessel, as a share of its width: deep pots and bowls. */
  up?: number
}

export interface Recipe {
  id: string
  /** Its world: backdrop and ink. */
  tone: [bg: string, ink: string]
  name: string
  blurb: string
  prep: number
  cook: number
  level: 'Easy' | 'Medium'
  serves: string
  diet: 'Vegetarian' | 'Vegetarian, with egg' | 'Chicken'
  course: 'main' | 'dessert' | 'snack'
  ingredients: Ingredient[]
  steps: Step[]
}

const gather = (text: string, tip?: string): Step => ({
  title: 'Gather everything', text, tip, frames: [],
})

export const recipes: Recipe[] = [
  {
    id: 'pasta', tone: ['#eadfca', '#3a2417'], name: 'White Sauce Pasta',
    blurb: 'Penne folded through a silky garlic and cheese sauce, built from scratch in one pan.',
    prep: 10, cook: 20, level: 'Easy', serves: '2', diet: 'Vegetarian', course: 'main',
    ingredients: [
      ['penne', '200 g', 'penne pasta'], ['butter', '2 tbsp', 'butter'], ['flour', '2 tbsp', 'plain flour'],
      ['milk', '250 ml', 'whole milk'], ['garlic', '3 cloves', 'garlic'], ['parmesan', '50 g', 'parmesan, grated'],
      ['salt', '1 tsp', 'salt, plus more for the water'], ['pepper', '½ tsp', 'black pepper'], ['oregano', '1 tsp', 'dried oregano'],
      ['basil', 'a few leaves', 'fresh basil'],
    ],
    steps: [
      gather('Set everything out before you light the stove. White sauce moves quickly once the flour goes in, so measure the milk and grate the cheese now.', 'Take the milk out of the fridge early. Room-temperature milk makes a smoother sauce.'),
      { title: 'Boil the pasta', up: 0.2, text: 'Bring 2 litres of water to a rolling boil and salt it well. Add the penne and cook for 1 minute less than the packet says, until tender with a little bite. Save half a cup of the cooking water, then drain.', uses: '200 g penne, 1 tbsp salt', tip: 'Stir in the first minute. That is when pasta sticks.', frames: [1, 2, 3, 4], via: 'spread', drop: ['b-penne', 'penne', 'b-penne'], tool: 'spoon', steam: 0.9, bubbles: 1, sound: 'boil' },
      { title: 'Chop the garlic', text: 'Slice the cloves thinly, then rock the knife back and forth over them until you have a fine, even mince.', uses: '3 cloves garlic', tip: 'A pinch of salt on the board stops the pieces sliding.', frames: [5, 6, 7], via: 'wipe', tool: 'knife', sound: 'chop' },
      { title: 'Melt the butter', text: 'Melt the butter in a wide pan over medium-low heat. When it foams, add the garlic and stir for 1 minute, until it smells sweet but has not browned.', uses: '2 tbsp butter, minced garlic', tip: 'Brown garlic turns bitter. If it colours, take the pan off the heat.', frames: [8, 9], via: 'spread', drop: ['b-garlic', 'b-garlic'], tool: 'spoon', sizzle: 0.8, steam: 0.3, sound: 'sizzle' },
      { title: 'Make the white sauce', text: 'Stir in the flour and cook for 1 minute. Pour in the milk a little at a time, whisking constantly. Simmer for 3 to 4 minutes until it coats the back of a spoon, then whisk in the cheese until it melts.', uses: '2 tbsp flour, 250 ml milk, 40 g parmesan', tip: 'Lumps? Take it off the heat and whisk hard. They will give up.', frames: [10, 11], via: 'spread', pour: '#fffaf0', drop: ['b-cheese', 'b-cheese'], tool: 'whisk', steam: 0.4, sound: 'whisk' },
      { title: 'Combine the pasta', text: 'Tip the drained penne into the sauce and toss until every piece is coated. Loosen with a splash of the pasta water, then season with the salt, pepper and oregano.', uses: 'Cooked penne, 1 tsp salt, ½ tsp pepper, 1 tsp oregano', frames: [13, 14], via: 'spread', drop: ['penne', 'b-penne'], tool: 'spoon', sprinkle: '#5d6b3c', steam: 0.5, sound: 'sizzle' },
      { title: 'Plate it up', text: 'Spoon the pasta onto a warm plate. Finish with the rest of the parmesan, a few basil leaves and one more turn of the pepper mill.', uses: '10 g parmesan, basil', tip: 'Serve at once. White sauce thickens as it cools.', frames: [15, 16], via: 'spread', drop: ['b-cheese', 'b-basil'], sprinkle: '#fff3d2', steam: 0.6, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'pizza', tone: ['#d24a2a', '#fff2de'], name: 'Margherita Pizza',
    blurb: 'A blistered crust, crushed tomatoes and torn mozzarella. Three things, done properly.',
    prep: 80, cook: 12, level: 'Medium', serves: '2', diet: 'Vegetarian', course: 'main',
    ingredients: [
      ['flour', '250 g', 'strong white flour'], ['yeast', '1 tsp', 'instant yeast'], ['sugar', '1 tsp', 'sugar'], ['salt', '1 tsp', 'salt'],
      ['oil', '2 tbsp', 'olive oil'], ['tomatosauce', '120 g', 'crushed tomatoes'], ['mozzarella', '150 g', 'fresh mozzarella'], ['basil', '8 leaves', 'fresh basil'],
    ],
    steps: [
      gather('You will also need 160 ml of warm water for the dough. Tear the mozzarella and leave it on kitchen paper to drain.', 'Wet mozzarella makes a soggy middle. Draining it matters.'),
      { title: 'Mix and rise', up: 0.1, text: 'Stir the yeast and sugar into the warm water and wait 5 minutes for it to foam. Mix into the flour with the salt and 1 tbsp oil, knead for 8 minutes, then cover and leave for 1 hour until doubled.', uses: '250 g flour, yeast, sugar, 160 ml water, salt, 1 tbsp oil', tip: 'The water should feel like a warm bath. Hotter than that kills the yeast.', frames: [1, 2], via: 'spread', pour: '#e9ddc4', tool: 'spoon', sound: 'pour' },
      { title: 'Stretch the dough', text: 'Heat the oven to 250°C with a heavy tray inside. Flour the counter, then press the dough from the centre outwards and stretch it to a 30 cm round, leaving the rim thicker.', uses: 'Risen dough, flour for dusting', tip: 'If it springs back, let it rest for 5 minutes and try again.', frames: [3, 4], via: 'spread', sprinkle: '#fffdf5', sound: 'plate' },
      { title: 'Spread the sauce', text: 'Season the crushed tomatoes with a pinch of salt. Spoon into the centre and spiral outwards, stopping 2 cm from the edge.', uses: '120 g crushed tomatoes', tip: 'Less sauce than you think. Too much steams the crust.', frames: [5], via: 'spread', tool: 'ladle', sound: 'pour' },
      { title: 'Add the mozzarella', text: 'Scatter the torn mozzarella over the sauce, leaving gaps so it has room to melt. Drizzle with the rest of the oil.', uses: '150 g mozzarella, 1 tbsp oil', frames: [6], via: 'spread', drop: ['mozzarella', 'b-cheese', 'b-cheese'], sound: 'plate' },
      { title: 'Bake it hot', text: 'Slide the pizza onto the hot tray. Bake for 10 to 12 minutes, until the rim is puffed and blistered and the cheese bubbles.', tip: 'Turn it halfway. Every oven has a hot corner.', frames: [7, 8], via: 'spread', glow: true, steam: 0.4, sound: 'oven' },
      { title: 'Finish with basil', text: 'Rest the pizza for 2 minutes. Scatter over the basil, add a last thread of olive oil, slice and serve.', uses: '8 basil leaves', frames: [9], via: 'spread', drop: ['b-basil', 'b-basil', 'basil'], steam: 0.6, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'pancakes', tone: ['#f2c65c', '#48230b'], name: 'Fluffy Pancakes',
    blurb: 'Tall, tender and golden, with butter sliding down the sides.',
    prep: 5, cook: 12, level: 'Easy', serves: '2', diet: 'Vegetarian, with egg', course: 'dessert',
    ingredients: [
      ['flour', '200 g', 'plain flour'], ['bakingpowder', '1 tbsp', 'baking powder'], ['sugar', '2 tbsp', 'sugar'], ['salt', '¼ tsp', 'salt'],
      ['milk', '240 ml', 'milk'], ['eggs', '2', 'eggs'], ['butter', '40 g', 'butter'], ['maple', 'to serve', 'maple syrup'], ['strawberries', 'a handful', 'strawberries'],
    ],
    steps: [
      gather('Melt 30 g of the butter and let it cool slightly. Keep the rest for the pan and the top of the stack.'),
      { title: 'Mix the batter', up: 0.1, text: 'Whisk the flour, baking powder, sugar and salt. Make a well, then add the milk, eggs and melted butter. Stir until it just comes together and leave for 5 minutes.', uses: 'Flour, baking powder, sugar, salt, milk, eggs, 30 g butter', tip: 'Small lumps are good. Overmixing makes pancakes tough.', frames: [1, 2, 3], via: 'spread', drop: ['eggs'], pour: '#fffaf0', tool: 'whisk', sound: 'whisk' },
      { title: 'Pour the first one', text: 'Heat a non-stick pan over medium-low with a little butter. Pour in a quarter cup of batter and let it settle into a round.', uses: 'A little butter, ¼ cup batter each', tip: 'The first pancake is the cook’s. It tells you if the pan is right.', frames: [4], via: 'spread', pour: '#f3dfae', sizzle: 0.4, sound: 'pour' },
      { title: 'Watch for bubbles', text: 'Leave it alone for 2 minutes. When bubbles open on top and the edges look dry, it is ready to turn.', frames: [5], via: 'spread', sizzle: 0.5, steam: 0.2, sound: 'sizzle' },
      { title: 'Flip', text: 'Slide a spatula right underneath and turn it in one quick move. Cook for 1 more minute, then repeat with the rest of the batter.', tip: 'Never press down. You would squash out all the air.', frames: [6], via: 'spread', tool: 'spatula', sizzle: 0.7, steam: 0.3, sound: 'sizzle' },
      { title: 'Stack and drizzle', text: 'Pile the pancakes high. Top with the last of the butter, plenty of maple syrup and the strawberries.', uses: 'Butter, maple syrup, strawberries', frames: [7, 8], via: 'spread', drop: ['b-butter', 'strawberries'], pour: '#b4651c', steam: 0.4, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'friedrice', tone: ['#1f4b3b', '#f8efd6'], name: 'Vegetable Fried Rice',
    blurb: 'Hot wok, cold rice and whatever is crunchy in the fridge.',
    prep: 10, cook: 8, level: 'Easy', serves: '2', diet: 'Vegetarian', course: 'main',
    ingredients: [
      ['rice', '3 cups', 'cooked rice, cold'], ['carrot', '1', 'carrot'], ['capsicum', '1', 'green capsicum'], ['beans', '10', 'green beans'],
      ['springonion', '3', 'spring onions'], ['garlic', '3 cloves', 'garlic'], ['ginger', '1 inch', 'ginger'], ['oil', '2 tbsp', 'oil'],
      ['soy', '2 tbsp', 'soy sauce'], ['pepper', '½ tsp', 'black pepper'], ['sesame', '1 tsp', 'sesame seeds'],
    ],
    steps: [
      gather('Break up the cold rice with your fingers so there are no clumps. Once the wok is hot there is no time to stop.', 'Rice from the day before is drier, so it fries instead of steaming.'),
      { title: 'Dice the vegetables', text: 'Cut the carrot, capsicum and beans into small, even cubes. Slice the spring onions and keep the green tops aside. Mince the garlic and ginger.', uses: 'Carrot, capsicum, beans, spring onions, garlic, ginger', tip: 'Same size means same cooking time.', frames: [1, 2], via: 'wipe', tool: 'knife', sound: 'chop' },
      { title: 'Heat the wok', text: 'Get the wok smoking hot. Add the oil, then the garlic and ginger, and stir for 20 seconds.', uses: '2 tbsp oil, garlic, ginger', frames: [3], via: 'spread', drop: ['b-garlic'], sizzle: 1, steam: 0.5, sound: 'sizzle' },
      { title: 'Stir-fry', text: 'Add the diced vegetables and toss over high heat for 2 to 3 minutes. They should be bright and still crisp.', uses: 'Diced vegetables', frames: [4], via: 'spread', drop: ['b-veg', 'b-veg', 'b-veg'], tool: 'spatula', sizzle: 1, steam: 0.5, sound: 'sizzle' },
      { title: 'Rice goes in', text: 'Add the rice and spread it against the hot sides. Pour the soy sauce around the edge, add the pepper, and toss for 3 minutes until every grain is golden.', uses: '3 cups rice, 2 tbsp soy sauce, ½ tsp pepper', tip: 'Soy sauce on the hot metal, not on the rice. It caramelises.', frames: [5, 6], via: 'spread', pour: '#3a1c0c', tool: 'spatula', sizzle: 0.8, steam: 0.7, sound: 'sizzle' },
      { title: 'Serve in a bowl', text: 'Press the rice into a small bowl and turn it out for a neat dome, or just heap it high. Scatter with spring onion greens and sesame seeds.', uses: 'Spring onion greens, sesame seeds', frames: [7, 8], via: 'spread', sprinkle: '#f2dfb0', drop: ['b-coriander'], steam: 0.7, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'burger', tone: ['#7c1f1b', '#ffeeda'], name: 'Classic Burger',
    blurb: 'A juicy chicken patty, melting cheddar and a properly toasted bun.',
    prep: 15, cook: 12, level: 'Medium', serves: '4', diet: 'Chicken', course: 'main',
    ingredients: [
      ['mince', '500 g', 'minced chicken'], ['breadcrumbs', '4 tbsp', 'breadcrumbs'], ['onion', '1', 'red onion'], ['salt', '1 tsp', 'salt'], ['pepper', '½ tsp', 'black pepper'],
      ['buns', '4', 'sesame buns'], ['cheddar', '4 slices', 'cheddar'], ['lettuce', '4 leaves', 'lettuce'], ['tomato', '1', 'tomato, sliced'], ['sauce', '4 tbsp', 'burger sauce'], ['oil', '1 tbsp', 'oil'],
    ],
    steps: [
      gather('Keep the chicken in the fridge until the moment you need it. Finely chop half the onion and slice the other half into rings.', 'Wash your hands and the board after handling raw chicken.'),
      { title: 'Mix and shape', up: 0.1, text: 'Combine the chicken, breadcrumbs, chopped onion, salt and pepper until it just holds. Shape into 4 patties, press a dimple in the middle of each and chill for 10 minutes.', uses: 'Chicken, breadcrumbs, ½ onion, salt, pepper', tip: 'The dimple stops the patty doming as it cooks.', frames: [1, 2], via: 'spread', drop: ['breadcrumbs'], tool: 'spoon', sound: 'whisk' },
      { title: 'Sear', text: 'Heat the oil in a heavy pan over medium-high. Lay the patties in and leave them for 5 minutes to build a crust.', uses: '1 tbsp oil, patties', frames: [3], via: 'spread', sizzle: 1, steam: 0.5, sound: 'sizzle' },
      { title: 'Flip and melt', text: 'Turn the patties and cook for 5 more minutes, until they reach 74°C or the juices run clear. Add the cheese for the last minute and cover the pan.', uses: '4 slices cheddar', tip: 'A lid and a teaspoon of water will melt the cheese in seconds.', frames: [4, 5], via: 'spread', tool: 'spatula', drop: ['cheddar'], sizzle: 0.9, steam: 0.6, sound: 'sizzle' },
      { title: 'Build it', text: 'Toast the buns cut side down for 1 minute. Layer lettuce and tomato on the base, then the patty, onion rings and sauce.', uses: 'Buns, lettuce, tomato, onion rings, sauce', frames: [6, 7], via: 'spread', drop: ['lettuce', 'tomato', 'onion'], sound: 'plate' },
      { title: 'Crown it', text: 'Press the top bun on gently and let the burger sit for a minute so it all settles together.', frames: [8], via: 'spread', drop: ['buns'], steam: 0.4, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'noodles', tone: ['#ef8b2c', '#3b1206'], name: 'Masala Noodles',
    blurb: 'The after-school classic, grown up with real tomatoes and toasted cumin.',
    prep: 5, cook: 10, level: 'Easy', serves: '2', diet: 'Vegetarian', course: 'main',
    ingredients: [
      ['noodles', '2 cakes', 'instant noodles'], ['onion', '1', 'red onion'], ['tomato', '2', 'tomatoes'], ['capsicum', '½', 'green capsicum'], ['chilli', '1 to 2', 'green chillies'],
      ['cumin', '½ tsp', 'cumin seeds'], ['chillipowder', '½ tsp', 'chilli powder'], ['garammasala', '1 tsp', 'garam masala'], ['salt', '1 tsp', 'salt'], ['oil', '1 tbsp', 'oil'], ['coriander', 'a handful', 'coriander'], ['lemon', '½', 'lemon'],
    ],
    steps: [
      gather('Two bowls, ten minutes, one pan. You will need 450 ml of water as well.'),
      { title: 'Chop', text: 'Finely chop the onion, tomatoes, capsicum and chillies. Keep the tomatoes separate, as they go in later.', uses: 'Onion, tomatoes, capsicum, chillies', frames: [1, 2], via: 'wipe', tool: 'knife', sound: 'chop' },
      { title: 'Cook the masala', text: 'Heat the oil and crackle the cumin for 10 seconds. Fry the onion until golden, then add the capsicum, tomatoes, spices and salt. Cook until the oil shows at the edges.', uses: 'Oil, cumin, chopped vegetables, chilli powder, garam masala, salt', tip: 'Add a spoon of water if the spices start to catch.', frames: [3, 4], via: 'spread', drop: ['tomato', 'b-veg'], sprinkle: '#c4481d', tool: 'spoon', sizzle: 0.9, steam: 0.3, sound: 'sizzle' },
      { title: 'Add water', text: 'Pour in 450 ml of water, scrape up everything stuck to the pan and bring it to a lively boil.', uses: '450 ml water', frames: [5], via: 'spread', pour: '#dbe7e6', bubbles: 1, steam: 0.7, sound: 'boil' },
      { title: 'Noodles in', text: 'Lower in the noodle cakes. After 1 minute, loosen them with a spoon. Cook for 2 more minutes, until the sauce is glossy and clings.', uses: '2 noodle cakes', tip: 'Stop while it is still a little soupy. It thickens in the bowl.', frames: [6, 7], via: 'spread', drop: ['noodles', 'noodles'], tool: 'spoon', steam: 0.8, sound: 'boil' },
      { title: 'Into the bowl', text: 'Twirl into bowls, scatter with coriander and squeeze over the lemon. Eat immediately.', uses: 'Coriander, lemon', frames: [8], via: 'spread', drop: ['b-coriander', 'lemon'], steam: 0.9, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'lavacake', tone: ['#e8b9ac', '#42150f'], name: 'Chocolate Lava Cake',
    blurb: 'Crisp at the edge, molten in the middle, ready in under half an hour.',
    prep: 15, cook: 12, level: 'Medium', serves: '2', diet: 'Vegetarian, with egg', course: 'dessert',
    ingredients: [
      ['chocolate', '100 g', 'dark chocolate, 60 to 70%'], ['butter', '60 g', 'butter, plus extra for greasing'], ['eggs', '2', 'eggs'], ['sugar', '50 g', 'sugar'],
      ['flour', '2 tbsp', 'plain flour'], ['cocoa', '1 tbsp', 'cocoa, for dusting'], ['vanilla', '½ tsp', 'vanilla extract'], ['salt', 'a pinch', 'salt'], ['icingsugar', 'to dust', 'icing sugar'],
    ],
    steps: [
      gather('Heat the oven to 200°C. Butter two small ramekins generously and dust them with cocoa so the cakes slip out.', 'Grease right up to the rim, or the cake will tear.'),
      { title: 'Melt the chocolate', up: 0.2, text: 'Set a heatproof bowl over barely simmering water. Add the chocolate and butter and stir until smooth, then lift it off and cool for 5 minutes.', uses: '100 g chocolate, 60 g butter', tip: 'Do not let the bowl touch the water.', frames: [1, 2], via: 'spread', drop: ['b-choc', 'b-butter'], tool: 'spatula', steam: 0.4, sound: 'boil' },
      { title: 'Whisk the eggs', up: 0.1, text: 'Whisk the eggs, sugar and vanilla hard for 3 minutes, until pale, thick and almost doubled.', uses: '2 eggs, 50 g sugar, vanilla', frames: [3], via: 'spread', drop: ['eggs'], tool: 'whisk', sound: 'whisk' },
      { title: 'Fold together', up: 0.1, text: 'Pour the chocolate into the eggs. Sift in the flour and salt, then fold gently from the bottom until no streaks remain.', uses: 'Melted chocolate, 2 tbsp flour, salt', tip: 'Fold, do not stir. You are keeping the air in.', frames: [4], via: 'spread', pour: '#3a1a0d', tool: 'spatula', sound: 'whisk' },
      { title: 'Fill the ramekins', text: 'Divide the batter between the ramekins, filling each about three quarters full. You can chill them now and bake later.', frames: [5], via: 'spread', pour: '#3a1a0d', sound: 'pour' },
      { title: 'Bake', text: 'Bake for 10 to 12 minutes. The edges should be firm and the centre should still wobble when you nudge the tray.', tip: 'Chilled batter needs 2 extra minutes.', frames: [6, 7], via: 'spread', glow: true, steam: 0.3, sound: 'oven' },
      { title: 'Release the lava', text: 'Rest for 1 minute, run a knife around the edge and turn out onto a plate. Dust with icing sugar, then break it open.', uses: 'Icing sugar', frames: [8, 9], via: 'spread', sprinkle: '#ffffff', steam: 0.6, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'sandwich', tone: ['#b5cb86', '#1e3417'], name: 'Vegetable Sandwich',
    blurb: 'Green chutney, cool cucumber and buttery grilled bread, the way street stalls make it.',
    prep: 10, cook: 6, level: 'Easy', serves: '2', diet: 'Vegetarian', course: 'snack',
    ingredients: [
      ['bread', '4 slices', 'white bread'], ['butter', '2 tbsp', 'soft butter'], ['chutney', '4 tbsp', 'green coriander chutney'], ['cucumber', '½', 'cucumber'],
      ['tomato', '1', 'tomato'], ['onion', '½', 'red onion'], ['potato', '1', 'boiled potato'], ['salt', 'a pinch', 'salt'], ['pepper', 'a pinch', 'black pepper'],
    ],
    steps: [
      gather('Boil the potato ahead and let it cool completely, so it slices cleanly instead of crumbling.'),
      { title: 'Slice thinly', text: 'Cut the cucumber, tomato, onion and potato into thin, even rounds. Pat the tomato and cucumber dry.', uses: 'Cucumber, tomato, onion, potato', tip: 'Thin slices stack flat. Thick ones slide out at the first bite.', frames: [1, 2], via: 'wipe', tool: 'knife', sound: 'chop' },
      { title: 'Butter and chutney', text: 'Spread each slice of bread edge to edge with butter, then with a tablespoon of chutney.', uses: 'Bread, half the butter, chutney', tip: 'The butter is a raincoat. It keeps the bread from going soggy.', frames: [3, 4], via: 'wipe', tool: 'spatula', sound: 'plate' },
      { title: 'Layer it', text: 'Arrange potato, cucumber, tomato and onion over half the slices. Season with salt and pepper, then close with the rest.', uses: 'Sliced vegetables, salt, pepper', frames: [5], via: 'spread', drop: ['potato', 'cucumber', 'tomato'], sprinkle: '#4b3a2c', sound: 'plate' },
      { title: 'Grill', text: 'Butter the outsides. Cook in a hot grill pan for 2 to 3 minutes on each side, pressing lightly, until crisp with dark stripes.', uses: 'Remaining butter', frames: [6, 7], via: 'spread', tool: 'spatula', sizzle: 0.8, steam: 0.4, sound: 'sizzle' },
      { title: 'Cut and serve', text: 'Rest for a minute, cut corner to corner and serve with ketchup or extra chutney.', frames: [8], via: 'spread', steam: 0.4, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'paneer', tone: ['#174f63', '#fff0dc'], name: 'Paneer Butter Masala',
    blurb: 'Soft paneer in a velvety tomato and cashew gravy. Bring bread.',
    prep: 15, cook: 25, level: 'Medium', serves: '3', diet: 'Vegetarian', course: 'main',
    ingredients: [
      ['paneer', '250 g', 'paneer'], ['butter', '3 tbsp', 'butter'], ['onion', '1', 'onion, sliced'], ['tomato', '4', 'tomatoes, chopped'], ['cashews', '12', 'cashews'],
      ['garlic', '4 cloves', 'garlic'], ['ginger', '1 inch', 'ginger'], ['chillipowder', '1 tsp', 'Kashmiri chilli powder'], ['garammasala', '1 tsp', 'garam masala'],
      ['cream', '4 tbsp', 'cream'], ['fenugreek', '1 tsp', 'dried fenugreek'], ['sugar', '1 tsp', 'sugar'], ['salt', '1 tsp', 'salt'],
    ],
    steps: [
      gather('Roughly chop the onion, tomatoes, garlic and ginger. They will be blended, so there is no need to be neat.', 'Kashmiri chilli gives the colour without much heat.'),
      { title: 'Cube the paneer', text: 'Cut the paneer into 2 cm cubes and soak them in warm, lightly salted water while you make the gravy.', uses: '250 g paneer', tip: 'The soak is what keeps paneer soft.', frames: [1, 2], via: 'wipe', tool: 'knife', sound: 'chop' },
      { title: 'Soften the base', text: 'Melt 2 tbsp butter and add the onion, garlic, ginger, cashews and tomatoes with the salt. Cook for 10 minutes, until everything collapses.', uses: '2 tbsp butter, onion, garlic, ginger, cashews, tomatoes, salt', frames: [3, 4], via: 'spread', drop: ['b-butter', 'cashews'], tool: 'spoon', sizzle: 0.7, steam: 0.4, sound: 'sizzle' },
      { title: 'Blend until silky', text: 'Cool for a few minutes, then blend with 100 ml water until completely smooth. Strain it back into the pan.', uses: '100 ml water', tip: 'Leave the blender lid vented. Hot food builds pressure.', frames: [5], via: 'spread', tool: 'whisk', steam: 0.3, sound: 'whisk' },
      { title: 'Simmer with spices', text: 'Stir in the last of the butter, the chilli powder, garam masala and sugar. Simmer for 6 minutes, until glossy with butter at the edges.', uses: '1 tbsp butter, chilli powder, garam masala, sugar', frames: [6], via: 'spread', sprinkle: '#b8391a', tool: 'spoon', steam: 0.5, sound: 'boil' },
      { title: 'Cream and paneer', text: 'Lower the heat and swirl in the cream. Add the drained paneer and the fenugreek, crushed between your palms. Warm through for 2 minutes.', uses: 'Cream, paneer, fenugreek', tip: 'Do not boil it once the cream is in.', frames: [7, 8], via: 'spread', pour: '#fff8ea', drop: ['b-paneer', 'b-paneer', 'b-paneer'], steam: 0.5, sound: 'pour' },
      { title: 'Serve with naan', text: 'Ladle into a warm bowl, finish with a ribbon of cream, and serve with hot naan or rice.', frames: [9], via: 'spread', drop: ['b-coriander'], steam: 0.8, glow: true, sound: 'plate' },
    ],
  },
  {
    id: 'brownies', tone: ['#cdbfe0', '#35192a'], name: 'Chocolate Brownies',
    blurb: 'Crackled on top, fudgy underneath, gone by evening.',
    prep: 15, cook: 25, level: 'Easy', serves: '9 squares', diet: 'Vegetarian, with egg', course: 'dessert',
    ingredients: [
      ['chocolate', '200 g', 'dark chocolate'], ['butter', '120 g', 'butter'], ['sugar', '200 g', 'sugar'], ['eggs', '2', 'eggs'], ['vanilla', '1 tsp', 'vanilla extract'],
      ['flour', '80 g', 'plain flour'], ['cocoa', '30 g', 'cocoa powder'], ['salt', '½ tsp', 'salt'],
    ],
    steps: [
      gather('Heat the oven to 180°C and line a 20 cm square tin with paper, leaving an overhang to lift it out. Chop the chocolate and keep a quarter back for chunks.'),
      { title: 'Melt', up: 0.1, text: 'Melt 150 g of the chocolate with the butter, in short bursts in the microwave or over simmering water. Stir until it shines.', uses: '150 g chocolate, 120 g butter', frames: [1], via: 'spread', drop: ['b-choc', 'b-butter', 'b-choc'], tool: 'spatula', steam: 0.2, sound: 'pour' },
      { title: 'Sugar and eggs', up: 0.1, text: 'Beat in the sugar, then the eggs and vanilla. Whisk for a full 2 minutes, until thick and glossy.', uses: 'Sugar, eggs, vanilla', tip: 'This whisking is what makes the crackly top.', frames: [2], via: 'spread', drop: ['eggs'], sprinkle: '#ffffff', tool: 'whisk', sound: 'whisk' },
      { title: 'Fold in the dry', up: 0.1, text: 'Sift in the flour, cocoa and salt. Fold until the last streak disappears, then add the chocolate chunks.', uses: 'Flour, cocoa, salt, 50 g chocolate', tip: 'Stop as soon as it is mixed. More stirring means cake, not fudge.', frames: [3], via: 'spread', drop: ['b-choc', 'b-choc'], sprinkle: '#5a3524', tool: 'spatula', sound: 'whisk' },
      { title: 'Fill the tin', text: 'Scrape the batter into the lined tin and smooth it into the corners.', frames: [4], via: 'spread', tool: 'spatula', sound: 'pour' },
      { title: 'Bake', text: 'Bake for 22 to 25 minutes. A skewer should come out with moist crumbs, not wet batter and not clean.', tip: 'Underdone by a minute beats overdone by one.', frames: [5, 6], via: 'spread', glow: true, steam: 0.3, sound: 'oven' },
      { title: 'Cool, cut, stack', text: 'Cool completely in the tin, at least 1 hour, then lift out and cut into 9 squares. Wipe the knife between cuts.', frames: [7, 8], via: 'spread', glow: true, sound: 'plate' },
    ],
  },
]

export const total = (r: Recipe) => r.prep + r.cook

export const filters: [label: string, test: (r: Recipe) => boolean][] = [
  ['All recipes', () => true],
  ['Vegetarian', (r) => r.diet !== 'Chicken'],
  ['Easy', (r) => r.level === 'Easy'],
  ['Under 20 minutes', (r) => total(r) < 20],
  ['Main course', (r) => r.course === 'main'],
  ['Desserts', (r) => r.course === 'dessert'],
]

/** The finished dish is always the last picture. */
export const plated = (r: Recipe) => Math.max(...r.steps.flatMap((s) => s.frames))

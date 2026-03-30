export const SERIES = {
  LAB: 'Industrial Lab',
  BAKE: 'À La Mode',
  WINTER: 'Winter Break',
}

export const toyData = [
  // ── Industrial Lab ──────────────────────────────────────────────────────────
  {
    id: 'lab-gigi',
    character: 'Gigi',
    name: 'Snap-String Gigi',
    series: SERIES.LAB,
    rarity: 'Common',
    description: 'Gigi wears a distressed flannel shirt with cybernetic armor. Her guitar has a snapped high-E string glowing with orange electricity.',
    flavourText: 'She broke a string mid-solo and kept going. The crowd lost it. The guitar did too.',
    imagePath: '/assets/lab_gigi.png',
    accessories: ['Electric Guitar', 'Hydraulic Platform Boots'],
  },
  {
    id: 'lab-frankie',
    character: 'Frankie',
    name: 'Pizza-Stick Frankie',
    series: SERIES.LAB,
    rarity: 'Common',
    description: 'Frankie sits on rusted server crates, holding drumsticks repurposed from glowing pepperoni pizza slices.',
    flavourText: 'Two things Frankie refuses to waste: a good beat and a good slice. Why not both?',
    imagePath: '/assets/lab_frankie.png',
    accessories: ['Pizza Drumsticks', 'Helper Bot'],
  },
  {
    id: 'lab-poppy',
    character: 'Poppy',
    name: 'Neon Synth Poppy',
    series: SERIES.LAB,
    rarity: 'Rare',
    description: 'Poppy is surrounded by floating neon-green keys. Her hair is tied with industrial zip-ties and fiber-optic ribbons.',
    flavourText: 'She doesn\'t play the synth. The synth plays itself — Poppy just tells it what to feel.',
    imagePath: '/assets/lab_poppy.png',
    accessories: ['Floating Neon Keys', 'Fiber-optic Ribbons'],
  },

  // ── À La Mode ───────────────────────────────────────────────────────────────
  {
    id: 'bakery-gigi',
    character: 'Gigi',
    name: 'Macaron Sweetheart Gigi',
    series: SERIES.BAKE,
    rarity: 'Common',
    description: 'Gigi brings the sweetness with a pastel pink and mint frilled apron over a gingham dress.',
    flavourText: 'Her macarons are perfectly even. Her playlist is perfectly chaotic. She sees no contradiction.',
    imagePath: '/assets/bakery_gigi.png',
    accessories: ['Giant strawberry macaron', 'Pastel whisk'],
  },
  {
    id: 'bakery-frankie',
    character: 'Frankie',
    name: 'Croissant Punk Frankie',
    series: SERIES.BAKE,
    rarity: 'Rare',
    description: 'Frankie mixes baking with an edgy attitude, wearing an asymmetrical apron with silver chains.',
    flavourText: 'Classically trained. Classically unbothered. The baguette is a guitar now — deal with it.',
    imagePath: '/assets/bakery_frankie.png',
    accessories: ['Baguette guitar', 'Golden croissant'],
  },
  {
    id: 'bakery-poppy',
    character: 'Poppy',
    name: 'Choux Pastry Princess Poppy',
    series: SERIES.BAKE,
    rarity: 'Common',
    description: 'The secret prize with a pearlescent finish and a lace veil held by a sugar-flower crown.',
    flavourText: 'Every tier of that cake is a different flavor. She won\'t tell you which is her favorite. That\'s the whole point.',
    imagePath: '/assets/bakery_poppy.png',
    accessories: ['Tiered cake stand', 'Golden piping nozzle'],
  },

  // ── Winter Break ────────────────────────────────────────────────────────────
  {
    id: 'winter-gigi',
    character: 'Gigi',
    name: 'Cocoa Cutie Gigi',
    series: SERIES.WINTER,
    rarity: 'Rare',
    description: 'Ready to chill by the fire in a holographic baby-blue puffer jacket and chunky snow boots.',
    flavourText: 'Hot cocoa, no marshmallows, because she\'s built different. The mittens are just for the aesthetic.',
    imagePath: '/assets/winter_gigi.png',
    accessories: ['Hot cocoa mug', 'Knitted mittens'],
  },
  {
    id: 'winter-frankie',
    character: 'Frankie',
    name: 'Black Diamond Frankie',
    series: SERIES.WINTER,
    rarity: 'Common',
    description: 'Frankie hits the slopes in an iridescent black ski suit with metallic zippers and spiked boots.',
    flavourText: 'First one on the lift. Last one off the mountain. No après-ski — she\'s already planning tomorrow\'s run.',
    imagePath: '/assets/winter_frankie.png',
    accessories: ['Reflective goggles', 'Sleek snowboard'],
  },
  {
    id: 'winter-poppy',
    character: 'Poppy',
    name: 'Aurora Borealis Poppy',
    series: SERIES.WINTER,
    rarity: 'Common',
    description: 'A stunning chase figure with a gradient color-shift coat that mimics the Northern Lights.',
    flavourText: 'She stood outside for three hours just to see the Northern Lights. Worth it. Obviously.',
    imagePath: '/assets/winter_poppy.png',
    accessories: ['Crystalline skis', 'Snowflake wand'],
  },
]

export const seriesMeta = {
  [SERIES.LAB]: {
    accent: '#b3ff00',       // neon lime
    accent2: '#00ffe7',      // neon cyan
    bg: 'from-zinc-950 via-zinc-900 to-zinc-950',
    badge: 'bg-lime-400/10 text-lime-300 border border-lime-400/30',
    glow: 'glow-box-lime',
    label: '⚗️ Industrial Lab',
  },
  [SERIES.BAKE]: {
    accent: '#f9a8d4',       // pastel pink
    accent2: '#c4b5fd',      // pastel violet
    bg: 'from-rose-950 via-zinc-900 to-violet-950',
    badge: 'bg-pink-400/10 text-pink-200 border border-pink-400/30',
    glow: 'glow-box-pastel',
    label: '🥐 À La Mode',
  },
  [SERIES.WINTER]: {
    accent: '#bae6fd',       // ice blue
    accent2: '#a5f3fc',      // cyan
    bg: 'from-slate-950 via-blue-950 to-slate-950',
    badge: 'bg-sky-400/10 text-sky-200 border border-sky-400/30',
    glow: 'glow-box-pastel',
    label: '❄️ Winter Break',
  },
}

export const rarityStyle = {
  Common:  'text-zinc-300',
  Rare:    'text-violet-300',
  Secret:  'text-yellow-300 drop-shadow-[0_0_6px_rgba(253,224,71,0.8)]',
}

// Derives 3 thematic skill scores (0–10) deterministically from toy id
const SKILL_SETS = {
  'Industrial Lab': ['Style', 'Chaos', 'Bass'],
  'À La Mode':      ['Style', 'Sweetness', 'Vibe'],
  'Winter Break':   ['Style', 'Chill', 'Speed'],
}

export function deriveSkills(toy) {
  const hash = toy.id.split('').reduce((acc, c, i) => acc + c.charCodeAt(0) * (i + 3), 0)
  const labels = SKILL_SETS[toy.series] ?? ['Style', 'Chaos', 'Bass']
  return labels.map((label, i) => ({
    label,
    value: 4 + ((hash * (i + 7)) % 7), // 4–10
  }))
}

export type Prize = {
  id: string
  /** Lines drawn on the segment, outermost first. `big` lines are the headline. */
  lines: { text: string; big?: boolean }[]
  glyph?: string
  /** How the result reads in the panel and the WhatsApp claim message. */
  name: string
  /** Relative odds. They sum to 100 so each one reads as a percentage. */
  weight: number
  kind: 'win' | 'retry' | 'lose'
}

/** Clockwise from the pointer at 12 o'clock. */
export const PRIZES: Prize[] = [
  {
    id: '15-off',
    lines: [{ text: '15% OFF', big: true }, { text: 'for your' }, { text: 'first tattoo' }],
    glyph: '✦',
    name: '15% off your first tattoo',
    weight: 10,
    kind: 'win',
  },
  {
    id: 'spin-again',
    glyph: '🔄',
    lines: [{ text: 'Spin', big: true }, { text: 'Again', big: true }],
    name: 'another spin',
    weight: 20,
    kind: 'retry',
  },
  {
    id: 'lighter-holder',
    glyph: '✦',
    lines: [{ text: 'Lighter', big: true }, { text: 'Holder', big: true }],
    name: 'a free lighter holder',
    weight: 10,
    kind: 'win',
  },
  {
    id: '5-off',
    lines: [{ text: '5% OFF', big: true }, { text: 'for your' }, { text: 'first tattoo' }],
    glyph: '✦',
    name: '5% off your first tattoo',
    weight: 20,
    kind: 'win',
  },
  {
    id: 'bogo',
    lines: [{ text: 'Buy 1 Get 1' }, { text: 'FREE', big: true }, { text: 'Tattoo' }],
    glyph: '✦',
    name: 'Buy 1 Get 1 free tattoo',
    weight: 2,
    kind: 'win',
  },
  {
    id: 'oops',
    lines: [{ text: 'Oops', big: true }, { text: 'Sorry', big: true }],
    glyph: '🥺',
    name: 'nothing this time',
    weight: 38,
    kind: 'lose',
  },
]

/** Weighted pick. `rand` is a value in [0, 1), injectable for tests. */
export function pickPrizeIndex(prizes: Prize[], rand: number = Math.random()): number {
  const total = prizes.reduce((sum, p) => sum + p.weight, 0)
  let roll = rand * total
  for (let i = 0; i < prizes.length; i++) {
    roll -= prizes[i].weight
    if (roll < 0) return i
  }
  return prizes.length - 1
}

const mod = (n: number, m: number) => ((n % m) + m) % m

/**
 * The wheel's next absolute rotation, in degrees, that puts segment `index`
 * under the top pointer after at least `turns` full clockwise turns.
 * `jitter` offsets the landing inside the segment so it doesn't always stop
 * dead centre.
 */
export function landingRotation(
  previous: number,
  index: number,
  count: number,
  jitter = 0,
  turns = 6,
): number {
  const target = mod(-index * (360 / count) + jitter, 360)
  return previous + turns * 360 + mod(target - mod(previous, 360), 360)
}

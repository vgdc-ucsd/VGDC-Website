import type { ShowcaseGamesDetails } from "@/lib/showcase_games"

/** A game that can land in a slot (any game with the VGDC seal). */
export type SlotGame = ShowcaseGamesDetails

export type SlotMascot = {
  kind: "mascot"
  id: string
  title: string
  image: string
}

export type SlotSymbol = SlotGame | SlotMascot

export const MASCOT_CHANCE = 0.15
export const MASCOTS: SlotMascot[] = [
  {
    kind: "mascot",
    id: "mascot-vivi",
    title: "Vivi",
    image: "/mascots/vivi.png",
  },
  {
    kind: "mascot",
    id: "mascot-cici",
    title: "Cici",
    image: "/mascots/cici.png",
  },
  {
    kind: "mascot",
    id: "mascot-doug",
    title: "Doug",
    image: "/mascots/doug.png",
  },
  {
    kind: "mascot",
    id: "mascot-gigi",
    title: "Gigi",
    image: "/mascots/gigi.png",
  },
]

export function isMascot(symbol: SlotSymbol): symbol is SlotMascot {
  return "kind" in symbol && symbol.kind === "mascot"
}

export function slotTitle(symbol: SlotSymbol): string {
  return isMascot(symbol) ? `Our Mascot -- ${symbol.title}` : symbol.title
}

//no link for mascots (not playable)
export function slotHref(symbol: SlotSymbol): string | undefined {
  return isMascot(symbol) ? undefined : symbol.link || "/games"
}

export const REEL_COUNT = 5

export function initialSlots(pool: SlotGame[]): SlotGame[] {
  return Array.from({ length: REEL_COUNT }, (_, i) => pool[i % pool.length])
}

/** Random integer in [0, max). */
function randomIndex(max: number, random = Math.random): number {
  return Math.floor(random() * max)
}

/**
 * Shuffles the pool and returns `count` games for the intro spin.
 * No duplicates when the pool is big enough; otherwise cycles through it.
 */
export function pickRandomSlots(pool: SlotGame[], count: number): SlotGame[] {
  const copy = [...pool]
  // Fisher–Yates shuffle
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return Array.from({ length: count }, (_, i) => copy[i % copy.length])
}

/** Picks the lever's winning game, avoiding the previous winner when possible. */
export function pickWinner(
  pool: SlotGame[],
  previous: SlotGame | null,
  random = Math.random
): SlotGame {
  const candidates = pool.length > 1 ? pool.filter((g) => g !== previous) : pool
  return candidates[randomIndex(candidates.length, random)]
}

/** One 15% mascot draw per pull, then an equal choice among the four mascots. */
export function pickOutcome(
  pool: SlotGame[],
  previous: SlotSymbol | null,
  random = Math.random
): SlotSymbol {
  if (random() < MASCOT_CHANCE)
    return MASCOTS[randomIndex(MASCOTS.length, random)]
  return pickWinner(
    pool,
    previous && !isMascot(previous) ? previous : null,
    random
  )
}

/**
 * Builds the strip of games a reel scrolls through during a spin:
 * starts on `from` (the current face), ends on `target`, with random
 * games in between that never repeat back to back.
 */
export function buildStrip(
  pool: SlotSymbol[],
  from: SlotSymbol,
  target: SlotSymbol,
  length: number
): SlotSymbol[] {
  const strip = [from]
  for (let i = 0; i < length; i++) {
    const prev = strip[strip.length - 1]
    const options = pool.length > 1 ? pool.filter((g) => g !== prev) : pool
    strip.push(options[randomIndex(options.length)])
  }
  // Avoid a back-to-back repeat right before the target, too
  if (pool.length > 1 && strip[strip.length - 1] === target) {
    strip[strip.length - 1] =
      pool.find((g) => g !== target && g !== strip[strip.length - 2]) ??
      strip[strip.length - 1]
  }
  strip.push(target)
  return strip
}

/**
 * How far the strip moves up so its last item fills the reel window.
 * A percentage `y` is relative to the strip's own height (n items tall),
 * so moving up n - 1 items is -(n - 1) / n of it.
 */
export function stripEndY(n: number): string {
  return `${(-(n - 1) / n) * 100}%`
}

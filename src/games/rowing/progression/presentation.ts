export const LEVEL_UP_SECONDS = 4.4

/** The note shares the simulation clock with dialogue and saved games. */
export function noteFrame(age: number, reduced = false) {
  const time = Math.max(0, Math.min(LEVEL_UP_SECONDS, age))
  const opacity = Math.min(1, time / .35, (LEVEL_UP_SECONDS - time) / .6)
  return { opacity, rise: reduced ? 0 : 6 * (1 - Math.min(1, time / .5)) ** 2,
    ink: reduced ? 1 : Math.min(1, Math.max(0, (time - .25) / .85)) }
}

/** Fractal zoom scale between nested Seljuk star levels (~{8/3} nesting). */
export const STAR_INNER_RATIO = 0.5412
export const DEG_PER_LEVEL = 22.5
export const ROT_PER_LEVEL = Math.PI / 8

export const FRACTAL_HOME_LEVEL_COUNT = 5

export const FRACTAL_LEVEL_IDS = [
  'home',
  'about',
  'blog',
  'experience',
  'contact',
] as const

export type FractalLevelId = (typeof FRACTAL_LEVEL_IDS)[number]
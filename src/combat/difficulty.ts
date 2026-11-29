export const levels = {
  easy: {
    name: 'Casual',
    detail: 'Echo leaves longer openings and hits lighter.',
    basePoints: 100,
    offset: 0,
    pace: 1.35,
    power: 0.8,
  },
  normal: {
    name: 'Contender',
    detail: 'Balanced reactions and full-strength hits.',
    basePoints: 150,
    offset: 0,
    pace: 1,
    power: 1,
  },
  hard: {
    name: 'Expert',
    detail: 'A tougher Echo with faster reactions and heavier hits.',
    basePoints: 225,
    offset: 2,
    pace: 0.75,
    power: 1.12,
  },
} as const;

export type Difficulty = keyof typeof levels;
export const difficulties = Object.keys(levels) as Difficulty[];
export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && Object.hasOwn(levels, value);
}

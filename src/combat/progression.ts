import type { DifficultyModifiers, GameState, ProgressionMeta } from './model.ts';

import { levels, type Difficulty } from './difficulty.ts';

export const STORAGE_KEY = 'adaptive-ai-npc:progression';

// Win this many fights in a row (in a single run) to permanently unlock Counter Stance.
export const UNLOCK_COUNTER_STREAK = 3;

export const DEFAULT_META: ProgressionMeta = {
  points: 0,
  bestStreak: 0,
  unlockedCounter: false,
  wins: 0,
  losses: 0,
};

export function loadMeta(): ProgressionMeta {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_META };
    const parsed = JSON.parse(raw);
    const counter = (n: unknown) => (typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : 0);
    return {
      points: parsed.points === undefined ? counter(parsed.wins) * 100 : counter(parsed.points),
      wins: counter(parsed.wins),
      losses: counter(parsed.losses),
      bestStreak: counter(parsed.bestStreak),
      unlockedCounter: parsed.unlockedCounter === true,
    };
  } catch {
    return { ...DEFAULT_META };
  }
}

function saveMeta(meta: ProgressionMeta) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Storage unavailable (private browsing, etc) — fail silently, progression just won't persist.
  }
}

type Result = { won: boolean; points: number; streak: number };
export function addResult(meta: ProgressionMeta, result: Result): ProgressionMeta {
  return {
    wins: meta.wins + (result.won ? 1 : 0),
    losses: meta.losses + (result.won ? 0 : 1),
    points: meta.points + result.points,
    bestStreak: Math.max(meta.bestStreak, result.streak),
    unlockedCounter: meta.unlockedCounter || result.streak >= UNLOCK_COUNTER_STREAK,
  };
}

// Another tab may have finished a fight since this run began.
export async function persistResult(prior: ProgressionMeta, result: Result) {
  const write = () => {
    const stored = loadMeta();
    const next = addResult(
      {
        wins: Math.max(prior.wins, stored.wins),
        losses: Math.max(prior.losses, stored.losses),
        points: Math.max(prior.points, stored.points),
        bestStreak: Math.max(prior.bestStreak, stored.bestStreak),
        unlockedCounter: prior.unlockedCounter || stored.unlockedCounter,
      },
      result,
    );
    saveMeta(next);
    return next;
  };
  try {
    if (globalThis.navigator?.locks) return await navigator.locks.request(STORAGE_KEY, write);
  } catch {
    /* Storage locks may be disabled in a private context. */
  }
  return write();
}

// Every 2 wins in a streak bumps the difficulty tier, up to a cap.
const MAX_TIER = 5;
const WINS_PER_TIER = 2;

export function getDifficultyForStreak(
  streak: number,
  level: Difficulty = 'normal',
): DifficultyModifiers {
  const setting = levels[level];
  const tier = Math.min(setting.offset + Math.floor(streak / WINS_PER_TIER), MAX_TIER);
  return {
    tier,
    thinkMultiplier: setting.pace * Math.max(0.55, 1 - tier * 0.09), // AI reacts and re-decides faster each tier
    damageMultiplier: setting.power * (1 + tier * 0.06), // AI attacks hit a bit harder each tier
    hpBonus: tier * 8, // AI gets tougher each tier
  };
}

export function pointsForRound(game: Pick<GameState, 'practice' | 'status' | 'level' | 'player'>) {
  if (game.practice || game.status !== 'GAME_OVER_WIN') return 0;
  return levels[game.level].basePoints + Math.floor(Math.max(0, game.player.hp));
}

export function tierLabel(tier: number): string {
  const labels = ['ROOKIE', 'TRAINED', 'VETERAN', 'ELITE', 'APEX', 'S-CLASS'];
  return labels[Math.min(tier, labels.length - 1)];
}

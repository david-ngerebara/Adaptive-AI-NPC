import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE } from '../src/combat/balance.ts';
import {
  getDifficultyForStreak,
  loadMeta,
  persistResult,
  pointsForRound,
  STORAGE_KEY,
} from '../src/combat/progression.ts';
import { difficulties, levels } from '../src/combat/difficulty.ts';
import { snapshot } from '../src/combat/opponent.ts';
import { looks, outfitName, readOutfit, setIndex, setOutfit, slots } from '../src/wardrobe/catalog.ts';
import { loadPreferences, savePreferences } from '../src/app/preferences.ts';

async function withStorage(fn) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) },
  });
  try {
    await fn(data);
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old);
    else delete globalThis.localStorage;
  }
}

test('twenty full outfits have independently selectable pieces and survive a reload', async () => {
  assert.equal(looks.length, 20);
  for (const slot of slots) assert.equal(new Set(looks.map((look) => look[slot].name)).size, 20);
  for (const [i, look] of looks.entries()) assert.equal(outfitName(setOutfit(i)), look.name);
  const outfit = { hair: 19, top: 8, pants: 3, shoes: 16 };
  await withStorage(() => {
    savePreferences({ difficulty: 'hard', outfit });
    assert.deepEqual(loadPreferences(), { difficulty: 'hard', outfit });
    assert.equal(setIndex(outfit), -1);
  });
  assert.deepEqual(readOutfit({ hair: 100, top: -2, pants: 6, shoes: 'bad' }), {
    hair: 0,
    top: 0,
    pants: 6,
    shoes: 0,
  });
});

test('difficulty affects combat, the model snapshot, and the award for winning', () => {
  const game = structuredClone(INITIAL_STATE);
  const profiles = difficulties.map((level) => getDifficultyForStreak(0, level));
  assert.ok(
    profiles[0].thinkMultiplier > profiles[1].thinkMultiplier &&
      profiles[1].thinkMultiplier > profiles[2].thinkMultiplier,
  );
  assert.ok(
    profiles[0].damageMultiplier < profiles[1].damageMultiplier &&
      profiles[1].damageMultiplier < profiles[2].damageMultiplier,
  );
  for (const level of difficulties) {
    game.level = level;
    game.ai.difficulty = getDifficultyForStreak(100, level);
    assert.equal(game.ai.difficulty.tier, 5);
    assert.equal(snapshot(game).difficulty, level);
    game.player.hp = 31;
    game.status = 'GAME_OVER_WIN';
    game.practice = false;
    assert.equal(pointsForRound(game), levels[level].basePoints + 31);
    game.practice = true;
    assert.equal(pointsForRound(game), 0);
    game.practice = false;
    game.status = 'GAME_OVER_LOSE';
    assert.equal(pointsForRound(game), 0);
  }
});

test('legacy wins receive credit once and separate sessions preserve each other’s results', async () => {
  await withStorage(async (data) => {
    data.set(STORAGE_KEY, JSON.stringify({ wins: 4, losses: 2, bestStreak: 2, unlockedCounter: false }));
    const start = loadMeta();
    assert.equal(start.points, 400);
    await persistResult(start, { won: true, streak: 3, points: 180 });
    await persistResult(start, { won: false, streak: 0, points: 0 });
    assert.deepEqual(loadMeta(), {
      wins: 5,
      losses: 3,
      bestStreak: 3,
      unlockedCounter: true,
      points: 580,
    });
    assert.equal(loadMeta().points, 580);
  });
});

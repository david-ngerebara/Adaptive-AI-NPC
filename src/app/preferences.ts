import { isDifficulty, type Difficulty } from '../combat/difficulty.ts';
import { readOutfit, type Outfit } from '../wardrobe/catalog.ts';
export interface Preferences {
  difficulty: Difficulty;
  outfit: Outfit;
}
const key = 'adaptive-ai-npc:locker:v1';
export function loadPreferences(): Preferences {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(key) ?? '{}');
  } catch {
    /* Use defaults if storage is unavailable. */
  }
  return {
    difficulty: isDifficulty(data?.difficulty) ? data.difficulty : 'normal',
    outfit: readOutfit(data?.outfit),
  };
}
export function savePreferences(prefs: Preferences) {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {
    /* The current session still holds the selection. */
  }
}

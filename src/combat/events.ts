import type { CombatLog, GameState } from './model.ts';

export function addLog(state: GameState, text: string, side: CombatLog['side']) {
  const id = (state.logs.at(-1)?.id ?? 0) + 1;
  state.logs.push({ id, time: state.elapsedMs, text, side });
  if (state.logs.length > 32) state.logs.shift();
}

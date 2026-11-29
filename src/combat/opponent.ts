import type { ActionType, EntityState, GameState } from './model.ts';
import { cooldown } from './player.ts';

export type OpponentMove =
  Extract<ActionType, 'LIGHT' | 'HEAVY' | 'DODGE' | 'PARRY' | 'FEINT' | 'DELAYED'> | 'WAIT';
const drill: OpponentMove[] = ['LIGHT', 'WAIT', 'HEAVY', 'PARRY', 'WAIT', 'DODGE'];

export function processAILogic(state: GameState, delta: number) {
  const ai = state.ai;
  if (ai.status !== 'IDLE') return;
  ai.thinkTimer -= delta;
  if (ai.thinkTimer > 0) return;
  const move = state.practice ? drill[ai.inputs % drill.length] : ai.queue.shift();
  if (!move) return;
  ai.inputs++;
  ai.thinkTimer = 550 * ai.difficulty.thinkMultiplier;
  if (move === 'WAIT') return;
  ai.currentAction = move;
  ai.status = 'WINDUP';
  ai.timer = 0;
  ai.hitProcessed = false;
}

export function snapshot(state: GameState) {
  const fighter = (e: EntityState) => ({
    hp: Math.max(0, Math.ceil(e.hp)),
    phase: e.status,
    action: e.status === 'IDLE' ? null : e.currentAction,
  });
  return {
    player: fighter(state.player),
    echo: fighter(state.ai),
    tier: state.ai.difficulty.tier,
    difficulty: state.level,
    stamina: Math.floor(state.player.stamina),
    healsLeft: state.player.healsLeft,
    heavyReadyInMs: Math.ceil(cooldown(state, 'HEAVY')),
    recent: [...state.history],
    queued: [...state.ai.queue],
  };
}

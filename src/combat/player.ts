import {
  COUNTER_COOLDOWN_MS,
  HEAVY_COOLDOWN_MS,
  PARRY_COOLDOWN_MS,
  STAMINA_COSTS,
  STAMINA_REGEN_DELAY_MS,
} from './balance.ts';
import type { GameState, ActionType } from './model.ts';
import { getPerkModifiers } from './perks.ts';

export type PlayerMove = Extract<ActionType, 'LIGHT' | 'HEAVY' | 'DODGE' | 'PARRY' | 'HEAL' | 'COUNTER'>;

export function moveCost(state: GameState, move: PlayerMove) {
  return Math.round((STAMINA_COSTS[move] ?? 0) * getPerkModifiers(state.perks).staminaCostMult);
}

export function cooldown(state: GameState, move: PlayerMove) {
  if (move === 'HEAVY' && state.player.riposteMs <= 0) return state.player.heavyCooldown;
  if (move === 'PARRY') return state.player.parryCooldown;
  if (move === 'COUNTER') return state.player.counterCooldown;
  return 0;
}

export function canUse(state: GameState, move: PlayerMove, unlocked: boolean) {
  return (
    state.status === 'PLAYING' &&
    state.player.status === 'IDLE' &&
    (move !== 'COUNTER' || unlocked) &&
    (move !== 'HEAL' || (state.player.healsLeft > 0 && state.player.hp < state.player.maxHp)) &&
    state.player.stamina >= moveCost(state, move) &&
    cooldown(state, move) === 0
  );
}

export function playMove(state: GameState, move: PlayerMove, unlocked: boolean) {
  if (!canUse(state, move, unlocked)) return false;
  const p = state.player;
  const cost = moveCost(state, move);
  const mods = getPerkModifiers(state.perks);
  p.status = 'WINDUP';
  p.currentAction = move;
  p.timer = 0;
  p.hitProcessed = false;
  p.stamina -= cost;
  if (cost) p.staminaRegenDelay = STAMINA_REGEN_DELAY_MS;
  if (move === 'HEAL') p.healsLeft--;
  if (move === 'HEAVY') p.heavyCooldown = HEAVY_COOLDOWN_MS;
  if (move === 'PARRY') p.parryCooldown = Math.round(PARRY_COOLDOWN_MS * mods.cooldownMult);
  if (move === 'COUNTER') p.counterCooldown = Math.round(COUNTER_COOLDOWN_MS * mods.cooldownMult);
  p.riposteQueued = (move === 'LIGHT' || move === 'HEAVY') && p.riposteMs > 0;
  if (p.riposteQueued) p.riposteMs = 0;
  state.history.push(move);
  if (state.history.length > 20) state.history.shift();
  return true;
}

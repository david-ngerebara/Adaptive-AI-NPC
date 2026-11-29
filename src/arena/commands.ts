import { Sword, Swords, Wind, Shield, HeartPulse, ShieldPlus } from 'lucide-react';
import type { PlayerMove } from '../combat/player';
import { HEAVY_COOLDOWN_MS, HEALS_PER_ROUND } from '../combat/balance';

export const commands = [
  {
    move: 'LIGHT',
    key: 'J',
    title: 'Light strike',
    icon: Sword,
    color: 'cyan',
    help: 'A quick 10-damage jab. Catch Echo winding up a heavy to interrupt it.',
  },
  {
    move: 'HEAVY',
    key: 'K',
    title: 'Heavy strike',
    icon: Swords,
    color: 'pink',
    help: `A 30-damage punch. A jab can interrupt the windup. Heavy recharges in ${HEAVY_COOLDOWN_MS / 1000}s. An earned riposte lets you use it early.`,
  },
  {
    move: 'DODGE',
    key: 'L',
    title: 'Dodge',
    icon: Wind,
    color: 'blue',
    help: 'Evade for 400 ms. A delayed strike can catch your recovery.',
  },
  {
    move: 'PARRY',
    key: 'U',
    title: 'Parry',
    icon: Shield,
    color: 'violet',
    help: 'Catch a hit in the first 120 ms for a perfect parry. Follow with a strike to riposte.',
  },
  {
    move: 'HEAL',
    key: 'I',
    title: 'Heal',
    icon: HeartPulse,
    color: 'ice',
    help: `You have ${HEALS_PER_ROUND} attempts per round. Heal restores up to 30 HP after an 800 ms windup. Getting hit during the windup spends the charge and cancels the heal.`,
  },
  {
    move: 'COUNTER',
    key: 'O',
    title: 'Counter',
    icon: ShieldPlus,
    color: 'orchid',
    help: 'Reflect 25 damage and stun the attacker. Unlock with three consecutive model duel wins.',
  },
] as const satisfies readonly {
  move: PlayerMove;
  key: string;
  title: string;
  icon: typeof Sword;
  color: string;
  help: string;
}[];

export function clock(ms: number) {
  const secs = Math.floor(ms / 1000);
  return [Math.floor(secs / 60), secs % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

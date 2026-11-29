import { Sword, Swords, Wind, Shield, HeartPulse, ShieldPlus } from 'lucide-react';
import type { PlayerMove } from '../combat/player';

export const commands = [
  {
    move: 'LIGHT',
    key: 'J',
    title: 'Light strike',
    icon: Sword,
    color: 'lime',
    help: 'A quick 10-damage jab. Use it to punish a long windup.',
  },
  {
    move: 'HEAVY',
    key: 'K',
    title: 'Heavy strike',
    icon: Swords,
    color: 'orange',
    help: 'A slower 30-damage punch. Commit when your opponent is recovering.',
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
    color: 'teal',
    help: 'Recover up to 30 HP after an 800 ms windup. Healing costs no stamina.',
  },
  {
    move: 'COUNTER',
    key: 'O',
    title: 'Counter',
    icon: ShieldPlus,
    color: 'amber',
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

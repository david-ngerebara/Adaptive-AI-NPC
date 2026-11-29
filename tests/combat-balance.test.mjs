import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE, HEALS_PER_ROUND, HEAVY_COOLDOWN_MS } from '../src/combat/balance.ts';
import { playMove, cooldown } from '../src/combat/player.ts';
import { advanceFrame } from '../src/combat/simulate.ts';
import { snapshot } from '../src/combat/opponent.ts';

function duel() {
  const game = structuredClone(INITIAL_STATE);
  game.status = 'PLAYING';
  return game;
}
function runUntil(game, predicate, limit = 6000) {
  for (let elapsed = 0; !predicate() && elapsed < limit; elapsed += 16) advanceFrame(game, 16);
  assert.ok(predicate(), 'Expected combat state before timeout');
}
const idle = game => runUntil(game, () => game.player.status === 'IDLE');

test('two committed heal attempts per round, including with Second Wind', () => {
  const game = duel();
  game.perks = ['FAST_HEAL'];
  assert.equal(playMove(game, 'HEAL', false), false);
  assert.equal(game.player.healsLeft, HEALS_PER_ROUND);
  game.player.hp = 22;
  for (const hpAfter of [52, 82]) {
    assert.ok(playMove(game, 'HEAL', false));
    assert.equal(playMove(game, 'HEAL', false), false);
    idle(game);
    assert.equal(game.player.hp, hpAfter);
  }
  assert.equal(playMove(game, 'HEAL', false), false);
  assert.equal(snapshot(game).healsLeft, 0);
  assert.deepEqual(game.history, ['HEAL', 'HEAL']);
  assert.equal(duel().player.healsLeft, 2);
});

test('pressure interrupts healing and the charge stays spent across a pause', () => {
  const game = duel();
  game.player.hp = 50;
  game.ai.thinkTimer = 0;
  game.ai.queue.push('LIGHT');
  assert.ok(playMove(game, 'HEAL', false));
  idle(game);
  assert.equal(game.player.hp, 40);
  assert.equal(game.player.healsLeft, 1);
  assert.ok(game.logs.some(log => log.text.includes('interrupts')));
  game.status = 'PAUSED';
  advanceFrame(game, 5000);
  assert.equal(game.player.healsLeft, 1);
  assert.equal(playMove(game, 'HEAL', false), false);
  game.status = 'PLAYING';
  assert.ok(playMove(game, 'HEAL', false));
  idle(game);
  assert.equal(game.player.hp, 70);
});

test('a jab interrupts heavy from either fighter while an uncontested heavy still deals 30', () => {
  for (const [player, echo] of [['HEAVY', 'LIGHT'], ['LIGHT', 'HEAVY']]) {
    const game = duel();
    game.ai.thinkTimer = 0;
    game.ai.queue.push(echo);
    playMove(game, player, false);
    runUntil(game, () => game.ai.inputs === 1 && game.player.status === 'IDLE' && game.ai.status === 'IDLE');
    assert.deepEqual([game.player.hp, game.ai.hp], player === 'HEAVY' ? [90, 100] : [100, 90]);
  }
  const game = duel();
  playMove(game, 'HEAVY', false);
  idle(game);
  assert.equal(game.ai.hp, 70);
  assert.ok(cooldown(game, 'HEAVY') > 0);
  assert.equal(playMove(game, 'HEAVY', false), false);
  assert.equal(playMove(game, 'LIGHT', false), true);
  runUntil(game, () => cooldown(game, 'HEAVY') === 0);
  assert.ok(playMove(game, 'HEAVY', false));
  assert.equal(snapshot(game).heavyReadyInMs, HEAVY_COOLDOWN_MS);
});

test('a perfect parry opens a heavy riposte even while heavy is recharging', () => {
  const game = duel();
  playMove(game, 'HEAVY', false);
  idle(game);
  game.ai.currentAction = 'LIGHT';
  game.ai.status = 'WINDUP';
  game.ai.timer = 140;
  assert.ok(playMove(game, 'PARRY', false));
  idle(game);
  assert.ok(game.player.riposteMs > 0 && game.player.heavyCooldown > 0);
  assert.equal(snapshot(game).heavyReadyInMs, 0);
  assert.ok(playMove(game, 'HEAVY', false));
  assert.ok(game.player.riposteQueued);
  idle(game);
  assert.equal(game.ai.hp, 17);
  assert.equal(game.player.riposteQueued, false);
});

test('blind heavy loses under jab pressure, and heal alone cannot stall a duel', () => {
  for (const move of ['HEAVY', 'HEAL']) {
    const game = duel();
    const pressure = ['LIGHT', 'HEAVY', 'LIGHT', 'DODGE', 'HEAVY'];
    for (let frames = 0; frames < 3750 && game.status === 'PLAYING'; frames++) {
      if (!game.ai.queue.length) game.ai.queue.push(...pressure);
      playMove(game, move, false);
      advanceFrame(game, 16);
    }
    assert.equal(game.status, 'GAME_OVER_LOSE', move);
  }
});

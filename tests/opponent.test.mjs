import test from 'node:test';
import assert from 'node:assert/strict';
import { handleOpponent } from '../server/opponent.js';
import { INITIAL_STATE } from '../src/combat/balance.ts';
import { snapshot, processAILogic } from '../src/combat/opponent.ts';
import { advanceFrame } from '../src/combat/simulate.ts';
import { canUse, playMove } from '../src/combat/player.ts';
import { loadMeta } from '../src/combat/progression.ts';

const env = { OPENAI_API_KEY: 'test-only' };
const plan = {
  moves: ['HEAVY', 'WAIT', 'DODGE', 'PARRY', 'LIGHT'],
  intent: 'I will open with a heavy strike.',
  stance: 'AGGRESSIVE',
};
const cleanGame = () => structuredClone(INITIAL_STATE);
function request(body = snapshot(cleanGame())) {
  return {
    method: 'POST',
    headers: { host: 'test.local', origin: 'http://test.local', 'content-type': 'application/json' },
    body,
  };
}
async function send(
  req,
  config,
  upstream = () => {
    throw Error('Unexpected upstream request');
  },
) {
  const res = {
    setHeader() {},
    end(raw) {
      this.data = JSON.parse(raw);
    },
  };
  await handleOpponent(req, res, config, upstream);
  return res;
}
const response = (data) =>
  Response.json({
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(data) }] }],
  });

test('model plan travels from the Responses endpoint into the combat simulation', async () => {
  const game = cleanGame();
  game.status = 'PLAYING';
  game.history.push('PARRY', 'LIGHT');
  game.player.healsLeft = 1;
  game.player.heavyCooldown = 1800;
  const result = await send(request(snapshot(game)), env, async (url, opts) => {
    const body = JSON.parse(opts.body);
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(opts.headers.Authorization, 'Bearer test-only');
    assert.equal(body.text.format.strict, true);
    assert.equal(body.store, false);
    assert.deepEqual(JSON.parse(body.input).recent, ['PARRY', 'LIGHT']);
    assert.equal(JSON.parse(body.input).healsLeft, 1);
    assert.equal(JSON.parse(body.input).heavyReadyInMs, 1800);
    return response(plan);
  });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.data.moves, plan.moves);
  game.ai.queue.push(...result.data.moves);
  for (let i = 0; i < 80; i++) advanceFrame(game, 16);
  assert.equal(game.player.hp, 70);
  assert.equal(game.ai.inputs, 1);
  assert.deepEqual(game.ai.queue, plan.moves.slice(1));
});

test('an empty model queue never selects a pattern-based move', () => {
  const game = cleanGame();
  game.history.push('HEAVY', 'HEAVY');
  processAILogic(game, 1000);
  assert.equal(game.ai.currentAction, null);
  assert.equal(game.ai.inputs, 0);
  game.practice = true;
  processAILogic(game, 1);
  assert.equal(game.ai.currentAction, 'LIGHT');
});

test('missing key is disclosed without calling upstream or returning a secret', async () => {
  assert.deepEqual((await send({ method: 'GET' }, env)).data, {
    model: 'gpt-4.1-mini',
    configured: true,
  });
  assert.equal((await send({ method: 'GET' }, {})).data.configured, false);
  assert.equal((await send(request(), {})).statusCode, 503);
});

test('only valid game observations enter the model input', async () => {
  for (const change of [
    { recent: ['arbitrary text'] },
    { stamina: -2 },
    { healsLeft: 3 },
    { heavyReadyInMs: 3401 },
    { difficulty: 'not-a-level' },
    { queued: Array(6).fill('WAIT') },
  ]) {
    assert.equal((await send(request({ ...snapshot(cleanGame()), ...change }), env)).statusCode, 400);
  }
  const req = request();
  req.headers.origin = 'https://elsewhere.test';
  assert.equal((await send(req, env)).statusCode, 403);
});

test('an already-open older client can still request a plan', async () => {
  const old = snapshot(cleanGame());
  delete old.healsLeft;
  delete old.heavyReadyInMs;
  const result = await send(request(old), env, () => response(plan));
  assert.equal(result.statusCode, 200);
});

test('refusals, unusable plans and provider failures return recoverable game errors', async () => {
  const replies = [
    Response.json({ status: 'incomplete', output: [] }),
    response({ ...plan, moves: ['HEAL'] }),
    response({ ...plan, stance: 'unknown' }),
    Response.json({ error: 'secret server diagnostics' }, { status: 401 }),
    Response.json({}, { status: 429 }),
  ];
  for (const reply of replies) {
    const result = await send(request(), env, async () => reply);
    assert.equal(result.statusCode, 503);
    assert.equal(typeof result.data.error, 'string');
    assert.ok(!JSON.stringify(result.data).includes('secret'));
  }
});

test('pause freezes combat and perk-adjusted costs agree with the input gate', () => {
  const game = cleanGame();
  game.perks = ['ADRENALINE'];
  game.player.stamina = 28;
  game.status = 'PLAYING';
  assert.equal(canUse(game, 'HEAVY', false), true);
  assert.equal(canUse(game, 'COUNTER', false), false);
  playMove(game, 'HEAVY', false);
  assert.equal(game.player.stamina, 0);
  game.status = 'PAUSED';
  const before = structuredClone(game);
  advanceFrame(game, 500);
  playMove(game, 'LIGHT', false);
  assert.deepEqual(game, before);
});

test('existing saves retain best streak and the permanent counter unlock', () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => '{"bestStreak":4,"unlockedCounter":true}' },
  });
  try {
    assert.deepEqual(loadMeta(), { bestStreak: 4, unlockedCounter: true, wins: 0, losses: 0, points: 0 });
  } finally {
    if (prior) Object.defineProperty(globalThis, 'localStorage', prior);
    else delete globalThis.localStorage;
  }
});

const defaultModel = 'gpt-4.1-mini';
const moves = ['LIGHT', 'HEAVY', 'DODGE', 'PARRY', 'FEINT', 'DELAYED', 'WAIT'];
const stances = ['BALANCED', 'PATIENT', 'TRICKY', 'CAUTIOUS', 'AGGRESSIVE'];
const playerMoves = ['LIGHT', 'HEAVY', 'DODGE', 'PARRY', 'HEAL', 'COUNTER'];
const phases = ['IDLE', 'WINDUP', 'ACTIVE', 'RECOVERY', 'STUNNED'];
const buckets = new Map();

const planSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stance: { type: 'string', enum: stances },
    intent: { type: 'string' },
    moves: { type: 'array', items: { type: 'string', enum: moves }, minItems: 5, maxItems: 5 },
  },
  required: ['stance', 'intent', 'moves'],
};

const instructions = `You play Echo-01 in a fictional arcade duel. Choose your own next five inputs to win.
The client supplies a snapshot, the last player inputs in chronological order, and any of your moves still queued.
Your commands execute in order when your fighter recovers. LIGHT deals 10 after 200ms; HEAVY deals 30 after 600ms;
DELAYED deals 35 after 900ms. PARRY guards for 250ms and can stun, DODGE evades for 400ms,
FEINT fakes a windup, WAIT skips a beat. A heal restores up to 30 after an 800ms windup.
When the snapshot includes healsLeft and heavyReadyInMs, apply these rules: A LIGHT jab interrupts either
fighter's ordinary HEAVY windup. The player has two heal attempts per round, spent on starting the heal.
Any landed hit during heal windup cancels it. Player HEAVY recharges in 3400ms, and an earned riposte
bypasses that cooldown and resists interruption. Against repeated heavy strikes,
use quick pressure or bait the swing and punish its recovery. Against repeated heals, keep up pressure with strikes.
Match the selected difficulty. On easy, telegraph your attacks and frequently WAIT so a beginner can respond.
On normal, adapt with a mix of strikes and defenses. On hard, punish repeated moves and short recovery windows.
Vary timing, adapt to what happened and respect the observed stage of the duel. Use the stance that fits your plan.
Write one brief public tactical callout (under 90 characters) in the first person, like an arcade rival.
Return only the requested game commands and callout.`;

function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function admit(ip) {
  const minute = Math.floor(Date.now() / 60000);
  for (const [key, bucket] of buckets) if (bucket.minute !== minute) buckets.delete(key);
  const player = buckets.get(ip)?.count ?? 0;
  const total = buckets.get('*')?.count ?? 0;
  if (player >= 30 || total >= 240) return false;
  buckets.set(ip, { minute, count: player + 1 });
  buckets.set('*', { minute, count: total + 1 });
  return true;
}

async function readSnapshot(req) {
  if (Number(req.headers['content-length']) > 4096) throw new Error('size');
  let body = req.body;
  if (body === undefined) {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += Buffer.byteLength(chunk);
      if (bytes > 4096) throw new Error('size');
      chunks.push(Buffer.from(chunk));
    }
    body = Buffer.concat(chunks).toString();
  }
  if (typeof body === 'string') {
    if (Buffer.byteLength(body) > 4096) throw new Error('size');
    body = JSON.parse(body);
  }
  if (!body || typeof body !== 'object' || Buffer.byteLength(JSON.stringify(body)) > 4096)
    throw new Error('snapshot');
  const number = (n, max) => {
    if (!Number.isSafeInteger(n) || n < 0 || n > max) throw new Error('range');
    return n;
  };
  const list = (value, allowed, max) => {
    if (!Array.isArray(value) || value.length > max || !value.every((x) => allowed.includes(x)))
      throw new Error('moves');
    return value;
  };
  const fighter = (unit, allowed) => {
    if (
      !unit ||
      !phases.includes(unit.phase) ||
      (unit.action !== null && !allowed.includes(unit.action))
    )
      throw new Error('fighter');
    return { hp: number(unit.hp, 140), phase: unit.phase, action: unit.action };
  };
  const difficulty = body.difficulty === undefined ? 'normal' : body.difficulty;
  if (!['easy', 'normal', 'hard'].includes(difficulty)) throw new Error('difficulty');
  return {
    difficulty,
    player: fighter(body.player, playerMoves),
    echo: fighter(body.echo, moves),
    stamina: number(body.stamina, 100),
    ...(body.healsLeft === undefined ? {} : { healsLeft: number(body.healsLeft, 2) }),
    ...(body.heavyReadyInMs === undefined ? {} : { heavyReadyInMs: number(body.heavyReadyInMs, 3400) }),
    tier: number(body.tier, 5),
    recent: list(body.recent, playerMoves, 20),
    queued: list(body.queued, moves, 5),
  };
}

export async function handleOpponent(req, res, env, request = fetch) {
  const model = env.OPENAI_MODEL || defaultModel;
  if (req.method === 'GET') return reply(res, 200, { configured: Boolean(env.OPENAI_API_KEY), model });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return reply(res, 405, { error: 'Unsupported method.' });
  }
  if (!env.OPENAI_API_KEY) return reply(res, 503, { error: 'The server needs an OpenAI API key.' });
  if (!req.headers['content-type']?.startsWith('application/json'))
    return reply(res, 415, { error: 'Expected JSON.' });
  if (req.headers.origin) {
    let host;
    try {
      host = new URL(req.headers.origin).host;
    } catch {
      /* Rejected below. */
    }
    if (host !== req.headers.host) return reply(res, 403, { error: 'Cross-origin request rejected.' });
  }
  let snapshot;
  try {
    snapshot = await readSnapshot(req);
  } catch {
    return reply(res, 400, { error: 'Invalid combat snapshot.' });
  }
  const ip =
    (env.VERCEL && req.headers['x-vercel-forwarded-for']?.split(',')[0]) ||
    req.socket?.remoteAddress ||
    'local';
  if (!admit(ip)) return reply(res, 429, { error: 'Duel traffic limit reached. Retry in a minute.' });

  try {
    const upstream = await request('https://api.openai.com/v1/responses', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 320,
        instructions,
        input: JSON.stringify(snapshot),
        text: { format: { type: 'json_schema', name: 'duel_plan', strict: true, schema: planSchema } },
      }),
    });
    if (!upstream.ok) {
      const message =
        upstream.status === 429
          ? 'Model quota or rate limit reached. Try again later.'
          : [401, 403].includes(upstream.status)
            ? 'The server key cannot access this model.'
            : 'The model is unavailable. Retry the connection.';
      return reply(res, 503, { error: message });
    }
    const payload = await upstream.json();
    if (payload.status !== 'completed') throw new Error('incomplete');
    const content = payload.output
      .flatMap((item) => item.content ?? [])
      .find((item) => item.type === 'output_text');
    const plan = JSON.parse(content.text);
    if (
      !stances.includes(plan.stance) ||
      typeof plan.intent !== 'string' ||
      !Array.isArray(plan.moves) ||
      plan.moves.length !== 5 ||
      !plan.moves.every((move) => moves.includes(move))
    )
      throw new Error('plan');
    return reply(res, 200, {
      model,
      stance: plan.stance,
      intent: plan.intent.slice(0, 160),
      moves: plan.moves,
    });
  } catch {
    return reply(res, 503, { error: 'No playable response from the model. Retry the connection.' });
  }
}

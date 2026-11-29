import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { INITIAL_STATE } from './balance.ts';
import { advanceFrame } from './simulate.ts';
import type { Difficulty } from './difficulty.ts';
import {
  addResult,
  persistResult,
  pointsForRound,
  getDifficultyForStreak,
  loadMeta,
  STORAGE_KEY,
} from './progression.ts';
import { rollPerkChoices } from './perks.ts';
import { snapshot } from './opponent.ts';
import { playMove, type PlayerMove } from './player.ts';
import { addLog } from './events.ts';
import type { GameState, PerkDef, PerkId } from './model.ts';

const fresh = (): GameState => structuredClone(INITIAL_STATE);

export function useDuel(difficulty: Difficulty) {
  const [initial] = useState(() => ({
    game: fresh(),
    meta: loadMeta(),
    streak: 0,
    choices: [] as PerkDef[],
    unlockedNow: false,
  }));
  const session = useRef(initial).current;
  const request = useRef<AbortController | null>(null);
  const [, paint] = useReducer((n: number) => n + 1, 0);
  const [link, setLink] = useState<{ configured: boolean; model: string } | null>(null);
  const [error, setError] = useState('');
  const status = session.game.status;

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/opponent', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (typeof data.configured !== 'boolean' || typeof data.model !== 'string') throw new Error();
        if (!controller.signal.aborted) setLink(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLink({ configured: false, model: '' });
          setError('The opponent server could not be reached.');
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        session.meta = loadMeta();
        paint();
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [session]);

  const cancel = useCallback(() => {
    request.current?.abort();
    request.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);

  const getPlan = useCallback(
    async (game: GameState) => {
      if (request.current) return;
      const controller = new AbortController();
      request.current = controller;
      try {
        const res = await fetch('/api/opponent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify(snapshot(game)),
        });
        const plan = await res.json();
        if (!res.ok) throw new Error(plan.error || 'The model is unavailable.');
        if (controller.signal.aborted || session.game !== game) return;
        game.ai.queue.push(...plan.moves);
        game.ai.mode = plan.stance;
        game.ai.intent = plan.intent;
        game.ai.plans++;
        if (game.status === 'CONNECTING') game.status = 'PLAYING';
        setError('');
      } catch (failure) {
        if (controller.signal.aborted || session.game !== game) return;
        game.status = 'LINK_LOST';
        setError(failure instanceof Error ? failure.message : 'The connection was interrupted.');
      } finally {
        if (request.current === controller) {
          request.current = null;
          paint();
        }
      }
    },
    [session],
  );

  useEffect(() => {
    if (status === 'CONNECTING') void getPlan(session.game);
    if (status !== 'PLAYING') return;
    let frame = 0;
    let last = performance.now();
    let lastPaint = last;
    function tick(now: number) {
      const game = session.game;
      if (game.status !== 'PLAYING') return;
      const delta = Math.min(64, Math.max(0, now - last));
      last = now;
      if (!game.practice && game.ai.queue.length <= 2) {
        void getPlan(game);
        if (!game.ai.queue.length && game.ai.status === 'IDLE' && game.ai.thinkTimer <= 0) {
          game.status = 'CONNECTING';
          paint();
          return;
        }
      }
      advanceFrame(game, delta);
      const result: GameState['status'] = session.game.status;
      if (result === 'GAME_OVER_WIN' || result === 'GAME_OVER_LOSE') {
        cancel();
        if (!game.practice) {
          const won = result === 'GAME_OVER_WIN';
          session.streak = won ? session.streak + 1 : 0;
          if (won) session.choices = rollPerkChoices(game.perks);
          const outcome = { won, streak: session.streak, points: pointsForRound(game) };
          const prior = session.meta;
          session.meta = addResult(prior, outcome);
          session.unlockedNow = !prior.unlockedCounter && session.meta.unlockedCounter;
          void persistResult(prior, outcome).then((meta) => {
            session.meta = meta;
            paint();
          });
        }
        paint();
        return;
      }
      if (now - lastPaint >= 1000 / 30) {
        paint();
        lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, getPlan, session, cancel]);

  const start = useCallback(
    (practice: boolean, perk?: PerkId, continuing = false) => {
      cancel();
      const old = session.game;
      if (!continuing) session.streak = 0;
      const game = fresh();
      game.practice = practice;
      game.level = continuing ? old.level : difficulty;
      game.round = session.streak + 1;
      game.perks = continuing ? [...old.perks, ...(perk ? [perk] : [])] : [];
      game.ai.difficulty = getDifficultyForStreak(session.streak, game.level);
      game.ai.maxHp += game.ai.difficulty.hpBonus;
      game.ai.hp = game.ai.maxHp;
      game.status = practice ? 'PLAYING' : 'CONNECTING';
      addLog(game, practice ? 'Practice drill started.' : 'Duel started.', 'SYSTEM');
      session.game = game;
      session.choices = [];
      session.unlockedNow = false;
      setError('');
      paint();
      // A restart can replace a round while the connection screen is already visible.
      if (!practice) void getPlan(game);
    },
    [cancel, getPlan, session, difficulty],
  );

  const pause = useCallback(() => {
    if (!['PLAYING', 'CONNECTING'].includes(session.game.status)) return;
    cancel();
    session.game.status = 'PAUSED';
    paint();
  }, [session, cancel]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', pause);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', pause);
    };
  }, [pause]);

  const resume = useCallback(() => {
    const game = session.game;
    if (game.status !== 'PAUSED' && game.status !== 'LINK_LOST') return;
    const reconnect = game.status === 'LINK_LOST' || (!game.practice && !game.ai.queue.length);
    game.status = reconnect ? 'CONNECTING' : 'PLAYING';
    setError('');
    paint();
  }, [session]);

  const leave = useCallback(() => {
    cancel();
    session.game = fresh();
    session.streak = 0;
    session.choices = [];
    session.unlockedNow = false;
    setError('');
    paint();
  }, [cancel, session]);

  const act = useCallback(
    (move: PlayerMove) => {
      const accepted = playMove(session.game, move, session.meta.unlockedCounter);
      if (accepted) paint();
      return accepted;
    },
    [session],
  );

  return { ...session, error, link, start, pause, resume, leave, act };
}

export type Duel = ReturnType<typeof useDuel>;

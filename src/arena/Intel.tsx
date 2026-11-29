import { Activity, ArrowUpRight, BrainCircuit, ListTree, Radio, Terminal } from 'lucide-react';
import type { Duel } from '../combat/useDuel';
import { tierLabel } from '../combat/progression';
import { commands, clock } from './commands';

export function Intel({ duel, setup }: { duel: Duel; setup: () => void }) {
  const { game, link } = duel;
  const moves = game.history.slice(-6);
  return (
    <aside className="panel intel">
      <div className="panel-heading">
        <div>
          <BrainCircuit />
          <h2>Opponent intel</h2>
        </div>
        <span className="signal" aria-hidden="true" data-receiving={game.status === 'CONNECTING'}>
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="intel-body">
        <div className="identity">
          <div className="portrait">
            <img src="/art/fighters/echo-portrait.webp" alt="" />
          </div>
          <div>
            <small>OPPONENT / CPU</small>
            <h3>ECHO-01</h3>
            <span>Adaptive combat unit</span>
          </div>
        </div>
        <div className="intel-rows">
          <div>
            <span>Controller</span>
            <strong>
              {game.practice
                ? 'Practice script'
                : link === null
                  ? 'Checking…'
                  : link.configured
                    ? link.model
                    : 'Model offline'}
            </strong>
          </div>
          <div>
            <span>Threat tier</span>
            <strong>{tierLabel(game.ai.difficulty.tier).toLowerCase()}</strong>
          </div>
          <div>
            <span>Stance</span>
            <strong>
              {game.practice ? 'Drill' : game.ai.plans ? game.ai.mode.toLowerCase() : 'Standby'}
            </strong>
          </div>
        </div>
        <div className="decision">
          <small>
            <Radio size={13} /> Decision feed
          </small>
          <p>
            {game.practice
              ? 'Drill sequence active. Time your parry against the heavy strike.'
              : game.ai.intent ||
                (link?.configured ? 'Awaiting the first duel snapshot.' : 'Awaiting model connection.')}
          </p>
          {link && !link.configured && !game.practice && (
            <button onClick={setup}>
              Model setup <ArrowUpRight size={12} />
            </button>
          )}
        </div>
        <div className="input-history">
          <small>
            <Activity size={13} /> Recent inputs
          </small>
          <div>
            {Array.from({ length: 6 }, (_, i) => {
              const item = commands.find((c) => c.move === moves[i]);
              return (
                <span key={i} title={item?.title} className={item?.color}>
                  {item ? <item.icon size={15} /> : '·'}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}

export function CombatLog({ duel }: { duel: Duel }) {
  const logs = duel.game.logs.slice(-4).reverse();
  return (
    <section className="panel logs">
      <div className="panel-heading">
        <div>
          <ListTree />
          <h2>Combat log</h2>
        </div>
        <Terminal size={15} />
      </div>
      {!logs.length ? (
        <p className="log-empty">
          <span>00:00</span> Arena initialized.
        </p>
      ) : (
        <ol>
          {logs.map((log) => (
            <li key={log.id} data-side={log.side}>
              <time>{clock(log.time)}</time>
              <span>{log.text.replaceAll('PLAYER', 'Challenger').replaceAll('AI', 'Echo')}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

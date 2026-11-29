import { ChevronRight, Crosshair, LoaderCircle, MapPin, Pause, Play, RotateCcw, X } from 'lucide-react';
import { FighterArt } from '../wardrobe/FighterArt';
import type { Outfit } from '../wardrobe/catalog';
import { pointsForRound } from '../combat/progression';
import { levels } from '../combat/difficulty';
import { ACTIONS } from '../combat/balance';
import type { EntityState, GameState } from '../combat/model';
import type { Duel } from '../combat/useDuel';
import { clock } from './commands';

function Vitals({ unit }: { unit: EntityState }) {
  const cpu = unit.id === 'AI';
  return (
    <div className={'vitals ' + (cpu ? 'cpu' : 'human')}>
      <div className="vital-name">
        <span>{cpu ? 'CPU' : 'P1'}</span>
        {cpu ? 'Echo-01' : 'Challenger'}
      </div>
      <div
        className="hp-track"
        role="meter"
        aria-label={cpu ? 'Echo health' : 'Player health'}
        aria-valuenow={Math.ceil(unit.hp)}
        aria-valuemin={0}
        aria-valuemax={unit.maxHp}
      >
        <i style={{ width: (100 * unit.hp) / unit.maxHp + '%' }} />
      </div>
      <small>
        {Math.ceil(unit.hp)} / {unit.maxHp} HP
      </small>
    </div>
  );
}

function Fighter({ unit, state, outfit }: { unit: EntityState; state: GameState; outfit?: Outfit }) {
  const cpu = unit.id === 'AI';
  const active = unit.status === 'ACTIVE' || unit.status === 'WINDUP';
  const attack = active && ['LIGHT', 'HEAVY', 'DELAYED', 'FEINT'].includes(unit.currentAction ?? '');
  const key = cpu ? 'echo' : 'challenger';
  const phase = active && !attack ? unit.currentAction : unit.status;
  const interrupted = unit.status === 'RECOVERY' && !unit.hitProcessed &&
    (unit.currentAction === 'HEAL' || unit.currentAction === 'HEAVY');
  return (
    <div className={'fighter ' + key} data-phase={phase} data-attack={attack}>
      <div className="body-sprite">
        <span className="fighter-tag">{cpu ? 'CPU' : 'P1'}</span>
        {outfit ? (
          <FighterArt
            outfit={outfit}
            pose={phase === 'DODGE' ? 'dodge' : phase === 'ACTIVE' && attack ? 'strike' : 'guard'}
          />
        ) : (
          <span
            className="fighter-art"
            role="img"
            aria-label="Echo, a stick fighter with a violet ponytail and pink bomber jacket"
          />
        )}
        {state.damageNumbers
          .filter((d) => d.side === unit.id)
          .map((d) => (
            <b key={d.id} className={'damage' + (d.isHeal ? ' restored' : '')}>
              {d.isHeal ? '+' : '−'}
              {d.amount}
            </b>
          ))}
      </div>
      {state.status === 'PLAYING' && unit.status !== 'IDLE' && (
        <span className="move-call">
          {unit.status === 'STUNNED'
            ? 'Stunned'
            : interrupted ? 'Interrupted' : unit.currentAction && ACTIONS[unit.currentAction].name}
        </span>
      )}
    </div>
  );
}

function roundView(duel: Duel, onPerks: () => void) {
  const { game, start } = duel;
  switch (game.status) {
    case 'MENU': {
      const connected = duel.link?.configured;
      return {
        label: 'Standby',
        title: 'Ready to fight?',
        description: connected
          ? 'Step into the ring against an OpenAI opponent.'
          : 'Warm up against the offline training drill.',
        button: duel.link ? (connected ? 'Start duel' : 'Start practice') : 'Checking link',
        action: () => start(!connected),
        icon: Play,
      };
    }
    case 'PLAYING':
      return {
        label: game.practice ? 'Practice' : 'Live duel',
        title: game.practice ? 'Practice' : levels[game.level].name + ' duel',
        description:
          game.player.riposteMs > 0
            ? 'Riposte ready! Follow with a strike.'
            : game.practice
              ? 'Scripted sparring · Unranked'
              : 'Round ' + game.round + ' · ' + duel.streak + ' win streak',
        button: 'Pause',
        action: duel.pause,
        icon: Pause,
      };
    case 'PAUSED':
      return {
        label: 'Paused',
        title: 'Duel paused',
        description: 'Resume when you’re ready.',

        button: 'Resume',
        action: duel.resume,
        icon: Play,
      };
    case 'CONNECTING':
      return {
        label: 'Linking',
        title: 'Waiting for Echo…',
        description: 'Combat resumes when the next plan arrives.',
        overlay: 'Model uplink',
      };
    case 'LINK_LOST':
      return {
        label: 'Link offline',
        title: 'Model disconnected',
        description: duel.error,

        button: 'Retry link',
        action: duel.resume,
        icon: RotateCcw,
      };
    case 'GAME_OVER_WIN':
      if (!game.practice)
        return {
          label: 'Finished',
          title: '+' + pointsForRound(game) + ' arena points',
          overlay: 'You win',
          description: duel.unlockedNow
            ? 'Counter stance unlocked permanently.'
            : 'Carry your streak into the next duel.',
          button: 'Continue run',
          icon: ChevronRight,
          action: duel.choices.length ? onPerks : () => start(false, undefined, true),
        };
      return {
        label: 'Finished',
        title: 'Practice complete',
        overlay: 'You win',
        description: 'Practice complete. Ready for another round?',
        button: 'Rematch',
        action: () => start(true),
        icon: Play,
      };
    case 'GAME_OVER_LOSE':
      return {
        label: 'Finished',
        title: game.practice ? 'Practice complete' : 'Run complete',
        overlay: 'Echo wins',
        description: game.practice
          ? 'Practice complete. Ready for another round?'
          : 'Start a fresh run to challenge Echo again.',
        button: 'Rematch',
        action: () => start(game.practice),
        icon: Play,
      };
  }
}

export function BattleStage({
  duel,
  onPerks,
  outfit,
  exit,
}: {
  duel: Duel;
  onPerks: () => void;
  outfit: Outfit;
  exit: () => void;
}) {
  const { game, link, start } = duel;
  const menu = game.status === 'MENU';
  const live = game.status === 'PLAYING';
  const view = roundView(duel, onPerks);
  const Icon = view.icon;
  return (
    <section className="panel battle" data-live={live} aria-label="Combat arena">
      <div className="stage-cap">
        <div>
          <span className="stage-code">
            <MapPin size={13} /> STAGE 01
          </span>
          <strong>Nightfall Rooftop</strong>
        </div>
        <div className="stage-tools">
          <span className={'status-dot ' + (live ? 'live' : '')}>
            {live && !game.practice ? levels[game.level].name : view.label}
          </span>
          {live && (
            <button className="stage-pause icon-button" aria-label="Pause fight" onClick={duel.pause}>
              <Pause size={16} />
            </button>
          )}
        </div>
      </div>
      <div
        className={'scene' + (game.status === 'PAUSED' ? ' frozen' : '')}
        data-impact={live && game.shake.timer > 0}
      >
        <div className="skyline" />
        <div className="battle-hud">
          <Vitals unit={game.player} />
          <div className="round-clock">
            <b>{clock(game.elapsedMs)}</b>
            <small>ROUND {String(game.round).padStart(2, '0')}</small>
          </div>
          <Vitals unit={game.ai} />
        </div>
        {menu && (
          <div className="versus" aria-hidden="true">
            VS
          </div>
        )}
        <Fighter unit={game.player} state={game} outfit={outfit} />
        <Fighter unit={game.ai} state={game} />
        {view.overlay && (
          <div className="scene-message">
            {game.status === 'CONNECTING' ? <LoaderCircle className="spin" /> : <Crosshair />}
            <b>{view.overlay}</b>
          </div>
        )}
        {live && game.player.riposteMs > 0 && <span className="riposte-call">Riposte ready</span>}
        {live && game.combo.count >= 2 && (
          <div className="combo">
            {game.combo.side === 'PLAYER' ? 'P1' : 'CPU'} · {game.combo.count} hit combo
          </div>
        )}
      </div>
      <div className="battle-bar">
        <div className="battle-caption" role="status">
          <i />
          <div>
            <h2>{view.title}</h2>
            <p>{view.description}</p>
          </div>
        </div>
        <div className="battle-actions">
          {!live && !menu && (
            <button
              className="icon-button"
              onClick={exit}
              title="End run and return to game menu"
              aria-label="End run"
            >
              <X size={17} />
            </button>
          )}
          {menu && link?.configured && (
            <button className="practice-button" onClick={() => start(true)}>
              Practice
            </button>
          )}
          {Icon && (
            <button className="primary" disabled={menu && !link} onClick={view.action}>
              <Icon fill={Icon === Play ? 'currentColor' : 'none'} />
              {view.button}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

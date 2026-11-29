import { Gamepad2, Keyboard, LockKeyhole, Volume2, VolumeX, Zap } from 'lucide-react';
import { canUse, cooldown, moveCost } from '../combat/player';
import type { Duel } from '../combat/useDuel';
import { commands } from './commands';

export function CommandDeck({
  duel,
  soundEnabled,
  toggleSound,
}: {
  duel: Duel;
  soundEnabled: boolean;
  toggleSound: () => void;
}) {
  const { game, meta, act } = duel;
  return (
    <section className="panel deck">
      <div className="panel-heading">
        <div>
          <Gamepad2 />
          <h2>Moves</h2>
        </div>
        <div className="deck-tools">
          <span className="deck-hint">
            <Keyboard size={14} /> Keyboard / Touch
          </span>
          <button
            type="button"
            className="sound-toggle"
            data-sound-toggle
            aria-label="Button sounds"
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute button sounds' : 'Enable button sounds'}
            onClick={toggleSound}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>
      <div className="commands">
        {commands.map(({ move, title, key, icon: Icon, color }) => {
          const locked = move === 'COUNTER' && !meta.unlockedCounter;
          const delay = cooldown(game, move);
          let detail = moveCost(game, move) + ' STA';
          if (locked) detail = '3-win unlock';
          else if (delay > 0) detail = (Math.ceil(delay / 100) / 10).toFixed(1) + 's';
          else if (move === 'HEAL') detail = game.player.healsLeft + ' left';
          return (
            <button
              key={move}
              className={'command ' + color + (locked ? ' locked' : '')}
              data-engaged={
                game.status === 'PLAYING' &&
                game.player.currentAction === move &&
                (game.player.status === 'WINDUP' || game.player.status === 'ACTIVE')
              }
              disabled={!canUse(game, move, meta.unlockedCounter)}
              onClick={() => act(move)}
              title={locked ? 'Unlock after three consecutive model wins' : title + ' (' + key + ')'}
              aria-label={title + ' (' + key + ')'}
              aria-describedby={'move-detail-' + move}
            >
              <div>
                {locked ? <LockKeyhole /> : <Icon />}
                <kbd>{key}</kbd>
              </div>
              <strong>
                {title.replace(' strike', '')}
                <span className="strike-suffix">{title.endsWith(' strike') ? ' strike' : ''}</span>
              </strong>
              <small id={'move-detail-' + move}>
                {delay > 0 && <span className="sr-only">Cooldown </span>}
                {detail}
                {move === 'HEAL' && game.player.hp === game.player.maxHp && <span className="sr-only">. Health full.</span>}
              </small>
            </button>
          );
        })}
      </div>
      <div className="stamina">
        <span>
          <Zap size={12} /> Stamina
        </span>
        <div
          role="meter"
          aria-label="Stamina"
          aria-valuenow={Math.floor(game.player.stamina)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <i style={{ width: game.player.stamina + '%' }} />
        </div>
        <b>{Math.floor(game.player.stamina)} / 100</b>
      </div>
    </section>
  );
}

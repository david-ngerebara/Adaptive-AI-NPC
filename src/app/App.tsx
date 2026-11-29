import { useEffect, useState } from 'react';
import { BookOpen, Crosshair, Flame, Gamepad2, Trophy } from 'lucide-react';
import { BattleStage } from '../arena/BattleStage';
import { CommandDeck } from '../arena/CommandDeck';
import { CombatLog, Intel } from '../arena/Intel';
import { commands } from '../arena/commands';
import { getPerkDef } from '../combat/perks';
import { useDuel } from '../combat/useDuel';
import { Dialogs, type Sheet } from './Dialogs';
import { useArcadeAudio } from './useArcadeAudio';

export default function App() {
  const duel = useDuel();
  const { enabled: soundEnabled, click, toggle: toggleSound } = useArcadeAudio();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const { game, pause, resume, act } = duel;
  const state = game.status;

  function openSheet(next: Sheet) {
    pause();
    setSheet(next);
  }

  useEffect(() => {
    if (sheet) return;
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (e.key === 'Escape') {
        if (state === 'PAUSED') resume();
        else pause();
        return;
      }
      if (state !== 'PLAYING') return;
      const command = commands.find((c) => c.key === e.key.toUpperCase());
      if (command) {
        e.preventDefault();
        if (act(command.move)) click();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, pause, resume, act, sheet, click]);

  const fighting = ['PLAYING', 'CONNECTING', 'PAUSED', 'LINK_LOST'].includes(state);
  return (
    <div
      className={'app' + (fighting ? ' fighting' : '')}
      onClickCapture={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('button:enabled:not([data-sound-toggle])')
        )
          click();
      }}
    >
      <header className="site-header">
        <div className="shell header-inner">
          <div className="brand">
            <img src="/icons/arena-96.png" alt="" width="48" height="48" />
            <span>
              ADAPTIVE <span>AI NPC</span>
            </span>
          </div>
          <nav aria-label="Main navigation">
            <button
              className={!sheet ? 'selected' : ''}
              aria-current={!sheet ? 'page' : undefined}
              onClick={() => setSheet(null)}
            >
              <Gamepad2 />
              Arena
            </button>
            <button className={sheet === 'guide' ? 'selected' : ''} onClick={() => openSheet('guide')}>
              <BookOpen />
              Field guide
            </button>
            <button
              className={sheet === 'records' ? 'selected' : ''}
              onClick={() => openSheet('records')}
            >
              <Trophy />
              Records
            </button>
          </nav>
          <span className="system">
            <i /> System online
          </span>
        </div>
      </header>
      <main className="shell main-shell">
        <div className="mast">
          <div>
            <div className="eyebrow">
              <i /> ADAPTIVE AI NPC
            </div>
            <h1>
              Combat <em>Arena</em>
              <span>.</span>
            </h1>
            <p>Challenge an OpenAI fighter in a real-time rooftop duel.</p>
          </div>
          <div className="scoreboard">
            <div>
              <Flame />
              <strong>{String(duel.streak).padStart(2, '0')}</strong>
              <small>Win streak</small>
            </div>
            <div>
              <Trophy />
              <strong>{String(duel.meta.bestStreak).padStart(2, '0')}</strong>
              <small>Personal best</small>
            </div>
          </div>
        </div>
        <div className="layout">
          <BattleStage duel={duel} onPerks={() => openSheet('perks')} />
          <Intel duel={duel} setup={() => openSheet('setup')} />
          <CommandDeck duel={duel} soundEnabled={soundEnabled} toggleSound={toggleSound} />
          <CombatLog duel={duel} />
        </div>
        {game.perks.length > 0 && (
          <p className="active-perks">
            Run perks <b>{game.perks.map((p) => getPerkDef(p).name).join(' · ')}</b>
          </p>
        )}
        <footer>
          <span>
            <Crosshair size={13} /> Adaptive AI NPC
          </span>
          <span>Made by IceColdPlayz</span>
        </footer>
      </main>
      {sheet && <Dialogs sheet={sheet} duel={duel} close={() => setSheet(null)} />}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowLeft, BookOpen, LayoutGrid } from 'lucide-react';
import { BattleStage } from '../arena/BattleStage';
import { CommandDeck } from '../arena/CommandDeck';
import { commands } from '../arena/commands';
import { useDuel } from '../combat/useDuel';
import { Dialogs, type Sheet } from './Dialogs';
import { FightRecord } from './FightRecord';
import { Home } from './Home';
import { Menu, DifficultyPage } from './Menu';
import { Wardrobe } from './Wardrobe';
import { loadPreferences, savePreferences, type Preferences } from './preferences';
import { useArcadeAudio } from './useArcadeAudio';

const pages = {
  home: 'Home',
  guide: 'How to play',
  menu: 'Game menu',
  arena: 'Arena',
  wardrobe: 'Dress up',
  difficulty: 'AI difficulty',
  record: 'Fight record',
};
type Page = keyof typeof pages;
function currentPage(): Page {
  const slug = location.hash.slice(1).replace(/^\/?/, '');
  return Object.hasOwn(pages, slug) ? (slug as Page) : 'home';
}

export default function App() {
  const [prefs, setPrefs] = useState(loadPreferences);
  const update = (next: Preferences) => {
    setPrefs(next);
    savePreferences(next);
  };
  const duel = useDuel(prefs.difficulty);
  const { enabled: soundEnabled, click, toggle: toggleSound } = useArcadeAudio();
  const [page, setPage] = useState(currentPage);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const main = useRef<HTMLElement>(null);
  const { game, pause, resume, act } = duel;
  const state = game.status;

  function openSheet(next: Sheet) {
    pause();
    setSheet(next);
  }
  useEffect(() => {
    function navigate() {
      const next = currentPage();
      if (next !== 'arena') pause();
      setSheet(null);
      setPage(next);
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [pause]);
  useEffect(() => {
    if (page === 'guide') document.getElementById('how-title')?.scrollIntoView({ block: 'start' });
  }, [page]);
  useEffect(() => {
    document.title = page === 'home' ? 'Adaptive AI NPC' : pages[page] + ' · Adaptive AI NPC';
  }, [page]);
  useEffect(() => {
    if (sheet || page !== 'arena') return;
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
  }, [page, state, pause, resume, act, sheet, click]);
  const active = state === 'PLAYING' || state === 'CONNECTING';
  const returnToMenu = () => {
    duel.leave();
    location.hash = '/menu';
  };
  return (
    <div
      className={'app page-' + page + (page === 'arena' && active ? ' fighting' : '')}
      onClickCapture={(e) => {
        if (
          e.target instanceof Element &&
          e.target.closest(
            'button:enabled:not([data-sound-toggle]), a[href], label:has(input[type="radio"])',
          )
        )
          click();
      }}
    >
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#/" aria-label="Adaptive AI NPC home">
            <img src="/icons/arena-96.png" alt="" width="40" height="40" />
            <span>
              ADAPTIVE <span>AI NPC</span>
            </span>
          </a>
          <nav aria-label="Main navigation">
            {page === 'home' || page === 'guide' ? (
              <a href="#/menu">
                <LayoutGrid /> Menu
              </a>
            ) : page === 'menu' ? (
              <a href="#/guide">
                <BookOpen /> How to play
              </a>
            ) : (
              <a href="#/menu">
                <ArrowLeft /> Game menu
              </a>
            )}
          </nav>
        </div>
      </header>
      <main className="shell main-shell" ref={main} tabIndex={-1}>
        {(page === 'home' || page === 'guide') && <Home guide={() => openSheet('guide')} />}
        {page === 'menu' && (
          <Menu
            duel={duel}
            prefs={prefs}
            play={(practice) => {
              location.hash = '/arena';
              duel.start(practice);
            }}
            setup={() => openSheet('setup')}
          />
        )}
        {page === 'wardrobe' && (
          <Wardrobe outfit={prefs.outfit} equip={(outfit) => update({ ...prefs, outfit })} />
        )}
        {page === 'difficulty' && (
          <DifficultyPage
            value={prefs.difficulty}
            change={(difficulty) => update({ ...prefs, difficulty })}
            inRun={state !== 'MENU'}
          />
        )}
        {page === 'record' && <FightRecord meta={duel.meta} outfit={prefs.outfit} />}
        {page === 'arena' && (
          <div className="arena-room">
            <h1 className="sr-only">Combat arena</h1>
            <BattleStage
              duel={duel}
              outfit={prefs.outfit}
              onPerks={() => openSheet('perks')}
              exit={returnToMenu}
            />
            {active && <CommandDeck duel={duel} soundEnabled={soundEnabled} toggleSound={toggleSound} />}
            <div className="arena-extras">
              <button className="text-link" onClick={() => openSheet('intel')}>
                <Activity /> Fight details
              </button>
              {state.startsWith('GAME_OVER') && !game.practice && (
                <a className="text-link" href="#/record">
                  Fight record
                </a>
              )}
            </div>
          </div>
        )}
        {(page === 'home' || page === 'guide') && (
          <footer>
            <span>Adaptive AI NPC</span>
            <span>Made by IceColdPlayz</span>
          </footer>
        )}
      </main>
      {sheet && (
        <Dialogs
          sheet={sheet}
          duel={duel}
          close={() => setSheet(null)}
          setup={() => setSheet('setup')}
        />
      )}
    </div>
  );
}

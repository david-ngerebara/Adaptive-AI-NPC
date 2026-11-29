import { ArrowRight, ChevronRight, Cpu, Play, SlidersHorizontal, Sparkles, Trophy } from 'lucide-react';
import { difficulties, levels, type Difficulty } from '../combat/difficulty';
import type { Duel } from '../combat/useDuel';
import { FighterArt } from '../wardrobe/FighterArt';
import { outfitName } from '../wardrobe/catalog';
import type { Preferences } from './preferences';

export function Menu({
  duel,
  prefs,
  play,
  setup,
}: {
  duel: Duel;
  prefs: Preferences;
  play: (practice: boolean) => void;
  setup: () => void;
}) {
  const ongoing = duel.game.status !== 'MENU';
  return (
    <div className="menu-page">
      <h1 className="page-title">Game menu</h1>
      <div className="menu-layout">
        <section className="fight-ticket">
          <div className="menu-fighter" aria-hidden="true">
            <FighterArt outfit={prefs.outfit} />
          </div>
          <div className="ticket-copy">
            <p className="kicker">
              <span /> {ongoing ? 'Current run' : 'Nightfall Rooftop'}
            </p>
            <h2>{ongoing ? 'Back to the arena' : 'Fight Echo-01'}</h2>
            <p>
              {ongoing
                ? (duel.game.practice ? 'Practice' : levels[duel.game.level].name) +
                  ' · Round ' +
                  duel.game.round
                : levels[prefs.difficulty].name + ' difficulty'}
            </p>
            {ongoing ? (
              <a href="#/arena" className="primary">
                <ArrowRight /> Return to fight
              </a>
            ) : (
              <button className="primary" disabled={!duel.link?.configured} onClick={() => play(false)}>
                <Play />
                {duel.link === null
                  ? 'Checking link…'
                  : duel.link.configured
                    ? 'Start duel'
                    : 'Model offline'}
              </button>
            )}
            {ongoing ? (
              <button className="ticket-link" onClick={duel.leave}>
                End this run
              </button>
            ) : (
              <button className="ticket-link" onClick={() => play(true)}>
                Practice offline <ChevronRight />
              </button>
            )}
            {!ongoing && duel.link && !duel.link.configured && (
              <button className="model-help" onClick={setup}>
                Model setup
              </button>
            )}
          </div>
        </section>
        <div className="menu-rows">
          <a href="#/wardrobe">
            <span className="row-icon pink">
              <Sparkles />
            </span>
            <div>
              <h2>Dress up</h2>
              <p>{outfitName(prefs.outfit)} equipped</p>
            </div>
            <ChevronRight />
          </a>
          <a href="#/difficulty">
            <span className="row-icon violet">
              <SlidersHorizontal />
            </span>
            <div>
              <h2>AI difficulty</h2>
              <p>{levels[prefs.difficulty].name}</p>
            </div>
            <ChevronRight />
          </a>
          <a href="#/record">
            <span className="row-icon cyan">
              <Trophy />
            </span>
            <div>
              <h2>Fight record</h2>
              <p>
                {duel.meta.points.toLocaleString()} points · {duel.meta.wins.toLocaleString()}{' '}
                {duel.meta.wins === 1 ? 'win' : 'wins'}
              </p>
            </div>
            <ChevronRight />
          </a>
        </div>
      </div>
    </div>
  );
}
export function DifficultyPage({
  value,
  change,
  inRun,
}: {
  value: Difficulty;
  change: (level: Difficulty) => void;
  inRun: boolean;
}) {
  return (
    <div className="compact-page">
      <p className="kicker">
        <Cpu /> Echo-01
      </p>
      <h1 className="page-title">AI difficulty</h1>
      <p className="page-intro">
        {inRun
          ? 'Your current run keeps its difficulty. This choice applies to the next new run.'
          : 'Choose how hard Echo fights in your next run.'}
      </p>
      <fieldset className="difficulty-list">
        <legend className="sr-only">AI difficulty</legend>
        {difficulties.map((key) => (
          <label key={key}>
            <input
              type="radio"
              name="level"
              value={key}
              checked={value === key}
              onChange={() => change(key)}
            />
            <span>
              <strong>{levels[key].name}</strong>
              <small>{levels[key].detail}</small>
            </span>
            <b>{levels[key].basePoints} pts / win</b>
          </label>
        ))}
      </fieldset>
      <p className="fine-print">
        Each point of health left after a model duel win adds one bonus point.
      </p>
      <a className="primary" href="#/menu">
        Done <ArrowRight />
      </a>
    </div>
  );
}

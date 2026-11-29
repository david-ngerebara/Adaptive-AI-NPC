import { ArrowRight, BookOpen, HeartPulse, Shield, Trophy } from 'lucide-react';

export function Home({ guide }: { guide: () => void }) {
  return (
    <>
      <section className="title-screen">
        <div className="cover-art" aria-hidden="true">
          <i className="cover-player" />
          <i className="cover-rival" />
        </div>
        <div className="title-copy">
          <p className="kicker">
            <span /> Rooftop fighting game
          </p>
          <h1>
            Adaptive <br />
            <em>AI NPC</em>
          </h1>
          <p className="intro">
            Face Echo-01 on Nightfall Rooftop. An OpenAI model reads your moves and chooses how to fight
            back.
          </p>
          <a className="primary" href="#/menu">
            Enter game menu <ArrowRight />
          </a>
        </div>
      </section>
      <section className="how-to" aria-labelledby="how-title">
        <div className="section-title">
          <h2 id="how-title">How to play</h2>
          <button className="text-link" onClick={guide}>
            <BookOpen /> Move guide
          </button>
        </div>
        <div className="how-grid">
          <article>
            <HeartPulse />
            <h3>Win the duel</h3>
            <p>
              Bring Echo to zero health. Tap a move or use its keyboard shortcut. Light strikes land
              quickly, heavy strikes hit harder.
            </p>
          </article>
          <article>
            <Shield />
            <h3>Time your defense</h3>
            <p>
              Watch for Echo’s windup. Dodge the hit or parry just before impact. Let stamina refill
              between moves.
            </p>
          </article>
          <article>
            <Trophy />
            <h3>Build a streak</h3>
            <p>
              Earn points for model duel wins. Pick a perk to keep your run going. Three wins in a row
              unlock Counter.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}

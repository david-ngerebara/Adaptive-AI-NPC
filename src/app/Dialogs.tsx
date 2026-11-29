import { useEffect, useRef } from 'react';
import { Activity, ArrowRight, BookOpen, Cpu, Sparkles, X } from 'lucide-react';
import { Intel, CombatLog } from '../arena/Intel';
import { getPerkDef } from '../combat/perks';
import { commands } from '../arena/commands';
import type { Duel } from '../combat/useDuel';

export type Sheet = 'guide' | 'intel' | 'setup' | 'perks';

export function Dialogs({
  sheet,
  close,
  duel,
  setup,
}: {
  sheet: Sheet;
  close: () => void;
  duel: Duel;
  setup: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const title = {
    guide: 'Field guide',
    intel: 'Fight details',
    setup: 'Model setup',
    perks: 'Choose a perk',
  }[sheet];
  const Icon = { guide: BookOpen, intel: Activity, setup: Cpu, perks: Sparkles }[sheet];

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sheet-inner">
        <header>
          <div>
            <Icon size={22} />
            <h2 id="sheet-title">{title}</h2>
          </div>
          <button aria-label="Close dialog" className="icon-button" onClick={close}>
            <X size={18} />
          </button>
        </header>
        {sheet === 'guide' && (
          <>
            <p>
              Take Echo’s health to zero. Watch its windup, commit one move at a time, and give your
              stamina time to recover.
            </p>
            <div className="guide-moves">
              {commands.map((c) => (
                <div key={c.key}>
                  <c.icon className={c.color} />
                  <div>
                    <strong>{c.title}</strong>
                    <p>{c.help}</p>
                  </div>
                  <kbd>{c.key}</kbd>
                </div>
              ))}
            </div>
            <p className="sheet-note">
              Tap a command on mobile. On a keyboard, use the letters above and press Esc to pause. Each
              model duel win offers a run perk. Practice uses a fixed offline drill.
            </p>
          </>
        )}
        {sheet === 'intel' && (
          <div className="fight-details">
            <Intel duel={duel} setup={setup} />
            <CombatLog duel={duel} />
            {duel.game.perks.length > 0 && (
              <p>Run perks · {duel.game.perks.map((p) => getPerkDef(p).name).join(' · ')}</p>
            )}
          </div>
        )}
        {sheet === 'setup' && (
          <>
            <p>Echo gets its moves from the OpenAI Responses API. The game server holds the key.</p>
            <h3>Local development</h3>
            <p>
              Add <code>OPENAI_API_KEY</code> to <code>.env.local</code> in the project root, then
              restart the development server.
            </p>
            <h3>Vercel</h3>
            <p>
              Add the same variable under Project Settings → Environment Variables and redeploy. Reload
              the arena when the server is ready.
            </p>
            <p className="sheet-note">Practice is available while the model is offline.</p>
          </>
        )}
        {sheet === 'perks' && (
          <>
            <p>
              Pick one upgrade for the rest of this run. Your next duel starts as soon as you choose.
            </p>
            <div className="perk-list">
              {duel.choices.map((perk) => (
                <button
                  key={perk.id}
                  onClick={() => {
                    close();
                    duel.start(false, perk.id, true);
                  }}
                >
                  <div>
                    <strong>{perk.name}</strong>
                    <p>{perk.description}</p>
                  </div>
                  <ArrowRight />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

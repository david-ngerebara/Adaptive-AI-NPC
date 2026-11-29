import { useEffect, useRef } from 'react';
import { ArrowRight, BookOpen, Cpu, LockKeyhole, Sparkles, Trophy, X } from 'lucide-react';
import { commands } from '../arena/commands';
import type { Duel } from '../combat/useDuel';

export type Sheet = 'guide' | 'records' | 'setup' | 'perks';

export function Dialogs({ sheet, close, duel }: { sheet: Sheet; close: () => void; duel: Duel }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const title = {
    guide: 'Field guide',
    records: 'Fight record',
    setup: 'Model setup',
    perks: 'Choose a perk',
  }[sheet];
  const Icon = { guide: BookOpen, records: Trophy, setup: Cpu, perks: Sparkles }[sheet];
  const { meta } = duel;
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
        {sheet === 'records' && (
          <>
            <p>Model duels recorded on this device.</p>
            <div className="record-grid">
              {[
                ['Best streak', meta.bestStreak],
                ['Wins', meta.wins],
                ['Losses', meta.losses],
              ].map(([label, val]) => (
                <div key={label}>
                  <b>{val}</b>
                  <small>{label}</small>
                </div>
              ))}
            </div>
            <div className="unlock">
              <LockKeyhole />
              <div>
                <strong>Counter stance</strong>
                <p>
                  {meta.unlockedCounter
                    ? 'Permanently unlocked.'
                    : 'Win three model duels in a row to unlock.'}
                </p>
              </div>
            </div>
          </>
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

import { useState } from 'react';
import { Check, LockKeyhole, Share2, Trophy } from 'lucide-react';
import type { ProgressionMeta } from '../combat/model';
import type { Outfit } from '../wardrobe/catalog';
import { FighterArt } from '../wardrobe/FighterArt';
export function FightRecord({ meta, outfit }: { meta: ProgressionMeta; outfit: Outfit }) {
  const [feedback, setFeedback] = useState<'copied' | 'manual' | null>(null);
  const rounds = meta.wins + meta.losses,
    rate = rounds ? Math.round((100 * meta.wins) / rounds) + '%' : '—';
  const text =
    'My Adaptive AI NPC fight record: ' +
    meta.points.toLocaleString() +
    ' points, ' +
    meta.wins +
    (meta.wins === 1 ? ' win, ' : ' wins, ') +
    meta.bestStreak +
    ' best streak' +
    (rounds ? ', ' + rate + ' win rate' : '') +
    '. Can you beat it?';
  async function share() {
    setFeedback(null);
    const url = new URL('/', window.location.href).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Adaptive AI NPC', text, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text + ' ' + url);
      setFeedback('copied');
    } catch {
      setFeedback('manual');
    }
  }
  const Icon = meta.unlockedCounter ? Check : LockKeyhole;
  return (
    <section className="compact-page record-page">
      <h1 className="page-title">Fight record</h1>
      <div className="player-card">
        <div className="card-art" aria-hidden="true">
          <FighterArt outfit={outfit} />
        </div>
        <div className="card-score">
          <p className="kicker">
            <Trophy /> Arena points
          </p>
          <strong>{meta.points.toLocaleString()}</strong>
          <span>Adaptive AI NPC</span>
        </div>
        <div className="card-stats">
          {[
            ['Wins', meta.wins],
            ['Losses', meta.losses],
            ['Win rate', rate],
            ['Best streak', meta.bestStreak],
          ].map(([name, value]) => (
            <div key={name}>
              <b>{value}</b>
              <small>{name}</small>
            </div>
          ))}
        </div>
      </div>
      <p className="fine-print">Model duel results are saved in this browser. Practice is unranked.</p>
      <button className="primary" onClick={share}>
        <Share2 /> Share record
      </button>
      <div aria-live="polite">
        {feedback === 'copied' && <p className="fine-print">Fight record copied.</p>}
        {feedback === 'manual' && (
          <label className="share-fallback">
            Copy your record
            <textarea
              readOnly
              value={text + ' ' + new URL('/', window.location.href).href}
              onFocus={(e) => e.target.select()}
            />
          </label>
        )}
      </div>
      <div className="record-unlock">
        <Icon />
        <div>
          <strong>Counter stance</strong>
          <p>
            {meta.unlockedCounter
              ? 'Unlocked permanently.'
              : 'Win three model duels in a row to unlock.'}
          </p>
        </div>
      </div>
    </section>
  );
}

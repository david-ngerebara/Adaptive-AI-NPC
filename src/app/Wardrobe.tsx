import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Grid2X2, Shirt, X } from 'lucide-react';
import { FighterArt } from '../wardrobe/FighterArt';
import {
  looks,
  outfitName,
  setIndex,
  setOutfit,
  slotNames,
  slots,
  type Outfit,
  type Slot,
} from '../wardrobe/catalog';

type Tab = 'set' | Slot;
export function Wardrobe({ outfit, equip }: { outfit: Outfit; equip: (next: Outfit) => void }) {
  const [gallery, setGallery] = useState(false);
  const [tab, setTab] = useState<Tab>('set');
  const current = tab === 'set' ? setIndex(outfit) : outfit[tab];
  const label = tab === 'set' ? 'Outfits' : slotNames[tab];
  const itemName = (index: number) => (tab === 'set' ? looks[index].name : looks[index][tab].name);
  const change = (index: number) =>
    equip(tab === 'set' ? setOutfit(index) : { ...outfit, [tab]: index });
  const step = (dir: number) =>
    change(((current < 0 ? (dir > 0 ? -1 : 0) : current) + dir + looks.length) % looks.length);
  return (
    <div className="locker-page">
      <div className="section-title">
        <h1 className="page-title">Dress up</h1>
        <span className="equipment-note">
          <Check /> Equipped on P1
        </span>
      </div>
      <div className="locker-layout">
        <div className="dressing-room">
          <div className="platform" />
          <FighterArt outfit={outfit} />
          <h2>{outfitName(outfit)}</h2>
        </div>
        <div className="wardrobe-tools">
          <p className="wardrobe-description">Choose from 20 outfits or mix your favorite pieces.</p>
          <div className="closet-tabs" role="group" aria-label="Clothing category">
            {(['set', ...slots] as const).map((key) => (
              <button key={key} aria-pressed={key === tab} onClick={() => setTab(key)}>
                {key === 'set' ? 'Outfits' : slotNames[key]}
              </button>
            ))}
          </div>
          <div className="selection-row">
            <button
              className="icon-button"
              aria-label={'Previous ' + label.toLowerCase() + ' option'}
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <select value={current} aria-label={label} onChange={(e) => change(Number(e.target.value))}>
              {current === -1 && (
                <option value={-1} disabled>
                  Custom mix
                </option>
              )}
              {looks.map((look, i) => (
                <option key={look.name} value={i}>
                  {itemName(i)}
                </option>
              ))}
            </select>
            <button
              className="icon-button"
              aria-label={'Next ' + label.toLowerCase() + ' option'}
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </div>
          <button className="text-link gallery-button" onClick={() => setGallery(true)}>
            <Grid2X2 /> Browse all 20 outfits
          </button>
          <div className="equipped-list">
            <h3>
              <Shirt /> Wearing
            </h3>
            {slots.map((slot) => (
              <div key={slot}>
                <span>{slotNames[slot]}</span>
                <strong>{looks[outfit[slot]][slot].name}</strong>
              </div>
            ))}
          </div>
          <a className="primary" href="#/menu">
            Done <ArrowRight />
          </a>
        </div>
      </div>
      {gallery && (
        <Lookbook
          outfit={outfit}
          close={() => setGallery(false)}
          pick={(index) => {
            equip(setOutfit(index));
            setTab('set');
            setGallery(false);
          }}
        />
      )}
    </div>
  );
}

function Lookbook({
  outfit,
  close,
  pick,
}: {
  outfit: Outfit;
  close: () => void;
  pick: (index: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet lookbook"
      aria-labelledby="collection-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sheet-inner">
        <header>
          <h2 id="collection-title">Outfit collection</h2>
          <button className="icon-button" onClick={close} aria-label="Close collection">
            <X size={18} />
          </button>
        </header>
        <div className="look-grid">
          {looks.map((look, i) => (
            <button
              key={look.name}
              aria-label={'Equip ' + look.name}
              aria-pressed={setIndex(outfit) === i}
              onClick={() => pick(i)}
            >
              <span aria-hidden="true">
                <FighterArt outfit={setOutfit(i)} />
              </span>
              <strong>{look.name}</strong>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

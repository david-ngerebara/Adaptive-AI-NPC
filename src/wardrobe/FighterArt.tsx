import { memo, useLayoutEffect, useRef } from 'react';
import { looks, outfitName, setIndex, type Outfit } from './catalog';
import { drawFighter, type Pose } from './drawFighter';

export const FighterArt = memo(function FighterArt({
  outfit,
  pose = 'guard',
}: {
  outfit: Outfit;
  pose?: Pose;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const classic = setIndex(outfit) === 0;
  useLayoutEffect(() => {
    if (ref.current) drawFighter(ref.current, outfit, pose);
  }, [outfit, pose, classic]);
  const label =
    'Challenger wearing ' +
    outfitName(outfit) +
    ', ' +
    looks[outfit.hair].hair.name +
    ', ' +
    looks[outfit.top].top.name +
    ', ' +
    looks[outfit.pants].pants.name +
    ' and ' +
    looks[outfit.shoes].shoes.name;
  if (classic)
    return (
      <span
        role="img"
        aria-label={label}
        className="fighter-art classic"
        style={{ backgroundPositionX: { guard: '0%', strike: '50%', dodge: '100%' }[pose] }}
      />
    );
  return (
    <canvas
      className="fighter-art dressed"
      ref={ref}
      width={416}
      height={416}
      role="img"
      aria-label={label}
    />
  );
});

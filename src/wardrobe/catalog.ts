export const slots = ['hair', 'top', 'pants', 'shoes'] as const;
export type Slot = (typeof slots)[number];
export type Outfit = Record<Slot, number>;
export const slotNames = { hair: 'Hair', top: 'Tops', pants: 'Pants', shoes: 'Shoes' };

// Each set supplies four independently wearable pieces. Shape names drive the articulated renderer.
type Piece = { name: string; shape: string; color: string; trim: string };
const piece = (name: string, shape: string, color: string, trim: string): Piece => ({
  name,
  shape,
  color,
  trim,
});
function look(name: string, hair: Piece, top: Piece, pants: Piece, shoes: Piece) {
  return { name, hair, top, pants, shoes };
}
export const looks = [
  look(
    'Blue Shift',
    piece('Voltage spikes', 'spikes', '#182854', '#24dbff'),
    piece('Circuit track jacket', 'track', '#03cde7', '#fff5d7'),
    piece('Cobalt track pants', 'stripe', '#20294f', '#1760fc'),
    piece('Ion trainers', 'trainer', '#21345e', '#09d9f4'),
  ),
  look(
    'Cherry Bomb',
    piece('Cherry space buns', 'buns', '#cb345d', '#ff9da9'),
    piece('Cherry varsity', 'varsity', '#ad194c', '#ffe7c3'),
    piece('Ink pleats', 'pleat', '#302846', '#f28bab'),
    piece('Soda high-tops', 'high', '#ed4c76', '#fff0d2'),
  ),
  look(
    'Solar Flare',
    piece('Sunburst crest', 'crest', '#f68526', '#ffdd78'),
    piece('Saffron wrap', 'wrap', '#ed8931', '#682747'),
    piece('Ember hakama', 'wide', '#702e42', '#ffc260'),
    piece('Sunset wraps', 'wrap', '#522d48', '#f4b74c'),
  ),
  look(
    'Night Courier',
    piece('Midnight sweep', 'sweep', '#182636', '#56e7d7'),
    piece('Courier shell', 'hood', '#12777d', '#8dffdc'),
    piece('Utility cargos', 'cargo', '#344958', '#9cf1c5'),
    piece('Courier boots', 'boot', '#303a4b', '#73dacd'),
  ),
  look(
    'Bubblegum Pop',
    piece('Candy pony', 'pony', '#dd69bb', '#ffd1ed'),
    piece('Pop crop jacket', 'crop', '#fb87b1', '#992c89'),
    piece('Lilac flares', 'flare', '#9566cb', '#fdc9f8'),
    piece('Bubble platforms', 'platform', '#d34a9f', '#fff0ef'),
  ),
  look(
    'White Noise',
    piece('Silver fringe', 'fringe', '#acc5dd', '#f7fdff'),
    piece('Polar tech vest', 'vest', '#d8e8f1', '#5a7398'),
    piece('Glacier joggers', 'jog', '#768ba4', '#e3fcff'),
    piece('Polar runners', 'runner', '#ccddeb', '#46dbff'),
  ),
  look(
    'After Hours',
    piece('Violet locs', 'locs', '#543079', '#b389ff'),
    piece('Plum long coat', 'coat', '#50366c', '#d69cff'),
    piece('Shadow slacks', 'pleat', '#332e49', '#9d80b0'),
    piece('Velvet loafers', 'loafer', '#564163', '#e1c274'),
  ),
  look(
    'Pit Stop',
    piece('Redline hawk', 'hawk', '#c8343c', '#ffaf68'),
    piece('Grid racing suit', 'race', '#ea3d45', '#ffecbc'),
    piece('Grid leathers', 'panel', '#3c3847', '#ff684b'),
    piece('Apex racers', 'runner', '#dc3945', '#ffeac7'),
  ),
  look(
    'Sea Glass',
    piece('Lagoon waves', 'wave', '#258f96', '#a4f5e2'),
    piece('Surf jersey', 'jersey', '#83dacc', '#204b77'),
    piece('Tide shorts', 'short', '#286781', '#ace4c7'),
    piece('Reef sneakers', 'trainer', '#719c9f', '#edffd9'),
  ),
  look(
    'Old School',
    piece('Box fade', 'fade', '#392c3d', '#b78177'),
    piece('Letterman jacket', 'varsity', '#334a99', '#ffe1a4'),
    piece('Denim cuffs', 'jog', '#455678', '#b6c4d8'),
    piece('Court high-tops', 'high', '#fbf2cd', '#a94d42'),
  ),
  look(
    'Stargazer',
    piece('Comet pony', 'pony', '#46369c', '#a68bff'),
    piece('Orbit anorak', 'hood', '#4e4c95', '#d4a1fe'),
    piece('Orbital cargos', 'cargo', '#3b436c', '#ac9bff'),
    piece('Moon boots', 'boot', '#6874a8', '#d8dbff'),
  ),
  look(
    'Golden Hour',
    piece('Honey coils', 'locs', '#986327', '#ffe39a'),
    piece('Marigold knit', 'knit', '#eaa950', '#92494e'),
    piece('Amber bells', 'flare', '#794338', '#f6b679'),
    piece('Honey platforms', 'platform', '#ab6338', '#ffde98'),
  ),
  look(
    'Black Lotus',
    piece('Lotus topknot', 'knot', '#2c2438', '#de95be'),
    piece('Lotus gi', 'wrap', '#333044', '#e082b4'),
    piece('Obsidian hakama', 'wide', '#312d44', '#ac7f9e'),
    piece('Lotus bindings', 'wrap', '#38293e', '#cf93b6'),
  ),
  look(
    'Blue Monday',
    piece('Indigo wave', 'wave', '#304f99', '#7ba8ff'),
    piece('Denim overshirt', 'coat', '#507ba3', '#c4ddff'),
    piece('Washed denim', 'pleat', '#516884', '#bedaf0'),
    piece('Blue suede', 'loafer', '#465877', '#c8e6df'),
  ),
  look(
    'Firecracker',
    piece('Copper twin buns', 'buns', '#a04d31', '#ffbb7a'),
    piece('Fire drill vest', 'vest', '#fb6143', '#fff39a'),
    piece('Signal cargos', 'cargo', '#514637', '#fcab4b'),
    piece('Signal stompers', 'boot', '#784531', '#ffcc67'),
  ),
  look(
    'Mint Condition',
    piece('Peppermint fringe', 'fringe', '#87cabc', '#e5ffed'),
    piece('Mint warmup', 'track', '#96e6bb', '#20576f'),
    piece('Fresh track pants', 'stripe', '#275a68', '#94e7c1'),
    piece('Mint courts', 'high', '#81beae', '#f4ffe0'),
  ),
  look(
    'Blacklight',
    piece('Ultraviolet crest', 'crest', '#7136bd', '#ff72e1'),
    piece('UV mesh jersey', 'jersey', '#773faf', '#dfff5f'),
    piece('Pulse shorts', 'short', '#393052', '#caef58'),
    piece('Glow runners', 'runner', '#8245b7', '#d6ff6a'),
  ),
  look(
    'Snow Day',
    piece('Frosted sweep', 'sweep', '#c9e7ef', '#ffffff'),
    piece('Alpine sweater', 'knit', '#5878a9', '#f5f7e6'),
    piece('Alpine panels', 'panel', '#405975', '#b9d7e6'),
    piece('Snow stompers', 'boot', '#8c9fb9', '#fff4db'),
  ),
  look(
    'Rose Circuit',
    piece('Rose undercut', 'fade', '#b45a82', '#ffb3d1'),
    piece('Rose bolero', 'crop', '#c35b83', '#f8dfe6'),
    piece('Mulberry tights', 'panel', '#69425f', '#f599bd'),
    piece('Blush platforms', 'platform', '#b26c91', '#ffe4de'),
  ),
  look(
    'Grand Prix',
    piece('Finish-line spikes', 'spikes', '#262d42', '#f8db53'),
    piece('Podium jacket', 'race', '#e7ab26', '#202c54'),
    piece('Podium leathers', 'stripe', '#313b55', '#ffc634'),
    piece('Checkered flats', 'trainer', '#e6b02e', '#faf0cc'),
  ),
];
export function setOutfit(index: number): Outfit {
  return { hair: index, top: index, pants: index, shoes: index };
}
export function setIndex(outfit: Outfit) {
  return slots.every((slot) => outfit[slot] === outfit.top) ? outfit.top : -1;
}
export function outfitName(outfit: Outfit) {
  return looks[setIndex(outfit)]?.name ?? 'Custom mix';
}
export function readOutfit(value: unknown): Outfit {
  const outfit = setOutfit(0);
  if (typeof value !== 'object' || !value) return outfit;
  for (const slot of slots) {
    const index = (value as Partial<Outfit>)[slot];
    if (typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < looks.length)
      outfit[slot] = index;
  }
  return outfit;
}

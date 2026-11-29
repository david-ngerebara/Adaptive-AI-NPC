import { looks, type Outfit } from './catalog';

export type Pose = 'guard' | 'strike' | 'dodge';
type Point = readonly [number, number];
type Limb = readonly [Point, Point, Point];
type Gear = (typeof looks)[number]['hair'];
type Rig = { hip: Point; lean: number; head: Point; arms: [Limb, Limb]; legs: [Limb, Limb] };
const rigs: Record<Pose, Rig> = {
  guard: {
    hip: [96, 114],
    lean: 9,
    head: [108, 41],
    arms: [
      [
        [113, 69],
        [128, 89],
        [143, 72],
      ],
      [
        [89, 72],
        [71, 96],
        [96, 103],
      ],
    ],
    legs: [
      [
        [102, 113],
        [117, 147],
        [127, 188],
      ],
      [
        [91, 113],
        [78, 149],
        [63, 189],
      ],
    ],
  },
  strike: {
    hip: [84, 121],
    lean: 24,
    head: [106, 53],
    arms: [
      [
        [105, 79],
        [140, 75],
        [176, 74],
      ],
      [
        [90, 83],
        [65, 105],
        [87, 103],
      ],
    ],
    legs: [
      [
        [90, 120],
        [129, 137],
        [123, 188],
      ],
      [
        [80, 117],
        [62, 152],
        [35, 188],
      ],
    ],
  },
  dodge: {
    hip: [107, 141],
    lean: -18,
    head: [88, 83],
    arms: [
      [
        [104, 110],
        [118, 126],
        [135, 110],
      ],
      [
        [86, 113],
        [80, 137],
        [102, 129],
      ],
    ],
    legs: [
      [
        [111, 140],
        [142, 150],
        [127, 189],
      ],
      [
        [99, 137],
        [109, 156],
        [66, 188],
      ],
    ],
  },
};
const ink = '#14172c',
  skin = '#e7ac78',
  lightSkin = '#f6c794';
const hairShapes: Record<string, [string, string, string]> = {
  spikes: [
    'M18 5 Q29 -10 15 -22 L16 -31 9 -25 Q4 -39 -11 -40 L-6 -31 Q-17 -39 -31 -36 L-22 -26 Q-34 -28 -43 -34 Q-40 -18 -28 -14 L-45 -19 Q-39 -6 -26 -4 L-35 -5 Q-28 4 -13 7 L-8 0 -4 1 0 -12 Q15 -13 18 5Z',
    'M-35 -27 Q-16 -23 1 -13 Q-12 -27 -35 -27Z',
    'M8 -25 Q25 -13 17 6 Q18 -11 8 -25Z',
  ],
  buns: [
    'M-18 6 Q-29 -1 -23 -16 C-44 -13 -42 -42 -25 -40 Q-15 -41 -11 -30 Q0 -37 12 -28 C19 -44 39 -37 32 -23 Q29 -16 20 -16 Q24 -4 15 1 L11 -10 Q1 -8 -5 -14 L-10 -2Z',
    'M-36 -28 Q-34 -39 -24 -36 Q-31 -35 -36 -28Z',
    'M-14 -19 Q-1 -31 12 -22 Q0 -24 -14 -19Z',
  ],
  crest: [
    'M-19 7 Q-29 -1 -21 -16 L-33 -24 -18 -23 Q-22 -33 -21 -39 L-7 -28 Q-10 -41 -3 -48 L5 -30 17 -42 14 -25 24 -29 Q25 -13 16 -3 L10 -13 Q1 -6 -9 -9 L-10 4Z',
    'M-15 -30 L-6 -14 -21 -20Z',
    'M-2 -37 L3 -17 11 -29 6 -12 -1 -10Z',
  ],
  sweep: [
    'M-20 7 Q-31 0 -25 -17 Q-30 -21 -33 -21 Q-24 -35 -7 -33 Q14 -37 27 -25 Q18 -25 15 -21 Q29 -14 18 6 Q16 -5 9 -5 Q4 3 -5 5 L-3 -3 -14 3Z',
    'M-23 -23 Q-7 -34 9 -26 Q-6 -28 -23 -23Z',
    'M-8 -16 Q7 -25 20 -15 Q8 -19 -8 -11Z',
  ],
  pony: [
    'M-15 -21 Q-31 -42 -42 -25 Q-42 -12 -54 -9 Q-36 -2 -22 -18 Q-26 -5 -17 5 L-10 2 -6 -9 Q4 -7 13 -15 L17 -1 Q30 -20 12 -29 Q-2 -37 -15 -21Z',
    'M-42 -15 Q-37 -35 -22 -25 Q-35 -29 -42 -15Z',
    'M-12 -21 Q2 -35 15 -22 Q3 -27 -12 -17Z',
  ],
  fringe: [
    'M-19 7 Q-29 -5 -26 -18 L-30 -20 Q-24 -34 -10 -32 Q9 -40 22 -24 L18 -23 Q27 -11 17 6 L13 -1 8 8 5 -2 -1 4 -1 -6 -9 3 -10 -2Z',
    'M-22 -20 Q-15 -31 0 -29 Q-13 -26 -22 -16Z',
    'M3 -26 Q14 -24 16 -12 L13 -15Z',
  ],
  locs: [
    'M-19 2 Q-31 5 -29 -7 Q-37 -7 -32 -19 Q-37 -30 -24 -31 Q-25 -41 -12 -36 Q-4 -45 4 -36 Q12 -39 16 -30 Q28 -29 24 -17 Q29 -7 22 -3 Q23 7 16 8 L13 -9 Q5 -16 2 -7 Q1 3 -5 0 L-6 -10 -12 -6 -14 5Z',
    'M-24 -27 Q-18 -34 -14 -30 Q-21 -28 -23 -18Z',
    'M3 -29 Q12 -31 14 -21 Q10 -26 3 -24Z',
  ],
  hawk: [
    'M-20 4 Q-26 -9 -17 -18 L-28 -26 -17 -25 -22 -35 -6 -29 -2 -44 6 -33 18 -39 16 -26 26 -28 Q21 -11 12 -10 Q5 -16 -5 -12 L-13 -2Z',
    'M-16 -28 L0 -21 -5 -26Z',
    'M2 -33 L5 -23 16 -30 8 -18Z',
  ],
  wave: [
    'M-19 9 Q-34 2 -25 -12 Q-40 -24 -22 -29 Q-20 -38 -5 -32 Q6 -39 17 -29 Q31 -24 20 -13 Q26 -4 17 6 Q18 -4 10 -7 Q3 -4 -2 -11 Q-5 -2 -12 0Z',
    'M-29 -21 Q-25 -31 -13 -26 Q-24 -28 -29 -17Z',
    'M-4 -24 Q10 -33 19 -22 Q9 -25 1 -18Z',
  ],
  fade: [
    'M-21 6 Q-26 -3 -23 -14 Q-32 -20 -24 -30 Q-19 -37 -10 -32 Q1 -39 11 -34 Q26 -33 23 -23 Q25 -13 15 -13 Q1 -12 -8 -17 L-13 -4 -16 -2Z',
    'M-22 -26 Q-17 -32 -8 -29 L-17 -24Z',
    'M-3 -28 Q9 -35 17 -28 Q4 -29 -3 -24Z',
  ],
  knot: [
    'M-19 6 Q-32 -2 -23 -19 C-40 -23 -35 -42 -23 -43 Q-10 -44 -9 -31 Q6 -37 16 -25 Q25 -17 17 -5 L11 -14 Q5 -7 -7 -9 L-13 3Z',
    'M-31 -31 Q-28 -41 -19 -38 Q-25 -36 -31 -28Z',
    'M-17 -18 Q-7 -31 11 -23 Q-2 -25 -17 -13Z',
  ],
};

export function drawFighter(canvas: HTMLCanvasElement, outfit: Outfit, pose: Pose) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const c = ctx;
  c.setTransform(canvas.width / 208, 0, 0, canvas.height / 208, 0, 0);
  c.clearRect(0, 0, 208, 208);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const shape = (d: string, fill: string | CanvasGradient, outline = 1.8) => {
    const path = new Path2D(d);
    c.fillStyle = fill;
    c.fill(path);
    if (outline) {
      c.strokeStyle = ink;
      c.lineWidth = outline;
      c.stroke(path);
    }
  };
  const line = (from: Point, to: Point, color: string, width: number) => {
    c.beginPath();
    c.moveTo(...from);
    c.lineTo(...to);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  const limb = ([a, b, d]: Limb, width: number, fill: string) => {
    for (const [color, size] of [
      [ink, width + 3],
      [fill, width],
    ] as const) {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.lineTo(...d);
      c.strokeStyle = color;
      c.lineWidth = size;
      c.stroke();
    }
  };
  const between = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const rig = rigs[pose],
    hair = looks[outfit.hair].hair,
    top = looks[outfit.top].top;
  const pants = looks[outfit.pants].pants,
    shoes = looks[outfit.shoes].shoes;

  function shoe(at: Point, gear: Gear) {
    c.save();
    c.translate(...at);
    const tall = ['boot', 'high', 'wrap'].includes(gear.shape);
    const cuff = tall ? -13 : -5;
    shape(
      `M-7 ${cuff} L6 ${cuff - 1} L8 1 Q11 4 16 4 Q23 6 21 12 L-9 12 Q-11 8 -7 ${cuff}Z`,
      gear.color,
    );
    shape('M-9 9 Q1 10 7 9 L21 8 21 12 Q12 15 -9 13Z', gear.trim, 1.2);
    if (gear.shape === 'wrap') {
      for (let y = -10; y < 4; y += 4) line([-5, y], [5, y + 2], gear.trim, 2);
    }
    if (gear.shape === 'loafer') {
      shape('M1 0 L9 2 11 6 3 5Z', gear.trim, 0);
    }
    if (gear.shape === 'platform') {
      shape('M-10 10 L21 9 22 15 -10 16Z', gear.trim, 1.5);
    }
    if (gear.shape === 'boot' || gear.shape === 'high') {
      line([-5, cuff + 2], [5, cuff + 1], gear.trim, 3);
    }
    if (gear.shape === 'runner') {
      shape('M-6 3 L2 5 14 1 6 8 -5 7Z', gear.trim, 0);
    }
    if (gear.shape !== 'wrap' && gear.shape !== 'loafer') {
      line([3, 1], [9, -1], gear.trim, 1.7);
      line([5, 4], [12, 2], gear.trim, 1.7);
    }
    c.restore();
  }
  function leg(joints: Limb) {
    const [hip, knee, foot] = joints;
    const wide = ['cargo', 'wide', 'flare'].includes(pants.shape);
    const short = pants.shape === 'short';
    limb(joints, wide ? 17 : 13, short ? skin : pants.color);
    if (short) {
      const hem = between(hip, knee, 0.86);
      line(hip, hem, ink, 22);
      line(hip, hem, pants.color, 19);
    }
    if (pants.shape === 'stripe') {
      const shift = (p: Point): Point => [p[0] - 4, p[1]];
      line(shift(hip), shift(knee), pants.trim, 3.5);
      line(shift(knee), shift(foot), pants.trim, 3.5);
    }
    if (pants.shape === 'wide' || pants.shape === 'flare') {
      const hem = between(knee, foot, 0.95);
      shape(
        `M${knee[0] - 7} ${knee[1]} L${hem[0] - 11} ${hem[1]} Q${hem[0]} ${hem[1] + 5} ${hem[0] + 10} ${hem[1] + 1} L${knee[0] + 7} ${knee[1]}Z`,
        pants.color,
        1,
      );
      line([hem[0] - 7, hem[1] - 1], [hem[0] + 7, hem[1]], pants.trim, 2);
    }
    if (pants.shape === 'cargo') {
      const [x, y] = between(hip, knee, 0.66);
      c.save();
      c.translate(x, y);
      shape('M-9 -5 L2 -4 1 7 -10 6Z', pants.color, 1.3);
      line([-8, -3], [0, -2], pants.trim, 2);
      c.restore();
    }
    if (pants.shape === 'jog') {
      line(between(knee, foot, 0.82), foot, pants.trim, 13);
    }
    if (pants.shape === 'panel') {
      line(between(hip, knee, 0.87), between(knee, foot, 0.25), pants.trim, 11);
    }
    if (pants.shape === 'pleat') {
      line(between(hip, knee, 0.22), between(hip, knee, 0.85), pants.trim, 1.3);
    }
    shoe(foot, shoes);
  }
  function arm(joints: Limb) {
    const [shoulder, elbow, hand] = joints;
    const long = ['varsity', 'hood', 'coat', 'race', 'knit'].includes(top.shape);
    limb(joints, 11, long ? (top.shape === 'varsity' ? top.trim : top.color) : skin);
    if (!long && top.shape !== 'vest') {
      const hem = between(shoulder, elbow, 0.44);
      line(shoulder, hem, ink, 17);
      line(shoulder, hem, top.color, 14);
      line(between(shoulder, elbow, 0.38), hem, top.trim, 14);
    }
    line(between(elbow, hand, 0.63), between(elbow, hand, 0.83), long ? top.trim : '#f7eddc', 12);
    c.save();
    c.translate(...hand);
    shape('M-7 -4 Q-5 -10 3 -9 Q10 -8 10 -1 Q11 5 5 7 Q-3 10 -8 4 Q-11 0 -7 -4Z', skin);
    shape('M-5 -4 Q-2 -8 4 -6 L6 -4 Q0 -5 -5 -2Z', lightSkin, 0);
    c.restore();
  }
  leg(rig.legs[0]);
  leg(rig.legs[1]);
  arm(rig.arms[0]);
  c.save();
  c.translate(...rig.hip);
  c.rotate((rig.lean * Math.PI) / 180);
  const long = top.shape === 'coat',
    cropped = top.shape === 'crop';
  const hem = long ? 13 : cropped ? -9 : 1;
  shape('M-9 -49 Q-1 -58 8 -54 L6 -41 -6 -34Z', skin);
  shape(
    'M-10 -46 Q-19 -42 -17 -29 L-12 1 Q0 7 13 0 L14 -37 8 -46 0 -39Z',
    cropped ? '#34304b' : top.color,
  );
  shape(
    `M-10 -46 Q-18 -45 -18 -33 L-15 -15 -18 ${hem} Q0 ${hem + 6} 15 ${hem} L14 -17 16 -38 9 -45 2 -40Z`,
    top.color,
  );
  shape(`M-13 -33 Q-10 -19 -6 -16 L-9 ${hem} -16 ${hem} -13 -18Z`, '#17204042', 0);
  if (['track', 'varsity', 'race', 'crop', 'coat', 'hood'].includes(top.shape)) {
    shape(
      `M-5 -45 L2 -38 9 -46 7 -30 6 ${hem + 1} 1 ${hem + 1} 1 -31Z`,
      long || top.shape === 'track' ? '#152c59' : top.trim,
      0,
    );
    line([-13, hem - 2], [-3, hem], top.trim, 2);
  }
  if (top.shape === 'hood') {
    shape('M-8 -48 Q-22 -54 -21 -40 L-13 -31 -2 -43 8 -42Z', top.trim);
    line([-2, -39], [-3, -28], ink, 1.4);
  }
  if (top.shape === 'wrap') {
    shape('M-8 -46 L-13 -43 11 -20 13 -27Z', top.trim, 0);
    shape('M10 -45 L14 -40 -8 -11 -13 -12Z', top.trim, 0);
  }
  if (top.shape === 'wrap' || top.shape === 'vest') {
    shape('M-15 -9 L14 -10 14 -4 -16 -2Z', top.trim, 1);
  }
  if (top.shape === 'vest') {
    shape('M-11 -35 L-3 -35 -4 -23 -12 -24Z', top.trim, 1);
    shape('M4 -34 L12 -35 11 -24 4 -23Z', top.trim, 1);
  }
  if (top.shape === 'knit') {
    shape(
      'M-16 -32 L-10 -28 -5 -32 1 -28 7 -32 14 -29 14 -23 7 -27 1 -23 -5 -27 -11 -23 -16 -26Z',
      top.trim,
      0,
    );
  }
  if (top.shape === 'jersey') {
    c.font = 'bold 12px sans-serif';
    c.fillStyle = top.trim;
    c.fillText('07', -8, -20);
    line([-13, -8], [12, -8], top.trim, 2);
  }
  if (top.shape === 'race') {
    c.fillStyle = top.trim;
    for (let row = 0; row < 2; row++) {
      for (let column = row; column < 5; column += 2) c.fillRect(-12 + column * 4, -30 + row * 4, 4, 4);
    }
  }
  if (top.shape === 'varsity') {
    c.font = 'bold 11px serif';
    c.fillStyle = top.trim;
    c.fillText('A', -12, -28);
  }
  c.restore();
  c.save();
  c.translate(...rig.head);
  shape('M-17 -12 Q-7 -25 9 -19 Q22 -15 19 3 Q18 20 7 23 Q-7 25 -15 12 Q-22 8 -20 1Z', skin, 2);
  shape('M-2 -16 Q20 -19 17 3 Q17 17 8 20 Q0 22 -5 17 Q-9 9 -2 -16Z', lightSkin, 0);
  const [base, shine, streak] = hairShapes[hair.shape];
  shape(base, hair.color);
  shape(shine, '#ffffff40', 0);
  shape(streak, hair.trim, 0.6);
  shape('M-12 4 Q-16 -2 -19 2 Q-22 7 -17 11 Q-15 13 -12 11Z', skin, 0);
  c.restore();
  arm(rig.arms[1]);
}

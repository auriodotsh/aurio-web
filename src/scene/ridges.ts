/** The banner artwork the hero is made of: its size, its sun, and its ridges traced in its own pixels. */
export const ART = { w: 1330, h: 724, sun: [593, 191, 22.6] as [number, number, number] };

type Line = [number, number][];
const far: Line = [
  [0, 332],
  [50, 315],
  [100, 292],
  [150, 275],
  [200, 257],
  [250, 241],
  [300, 232],
  [345, 229],
  [400, 236],
  [450, 253],
  [500, 274],
  [550, 285],
  [600, 279],
  [650, 250],
  [700, 218],
  [750, 198],
  [800, 180],
  [850, 168],
  [900, 157],
  [950, 147],
  [1000, 139],
  [1030, 137],
  [1100, 142],
  [1200, 152],
  [1330, 170],
  [1900, 330],
];
const middle: Line = [
  [0, 520],
  [200, 462],
  [400, 426],
  [450, 436],
  [500, 440],
  [550, 438],
  [600, 430],
  [650, 415],
  [700, 392],
  [750, 360],
  [800, 340],
  [850, 330],
  [880, 329],
  [950, 336],
  [1000, 349],
  [1050, 367],
  [1100, 389],
  [1150, 413],
  [1200, 440],
  [1330, 500],
  [1900, 720],
];
const near: Line = [
  [0, 369],
  [50, 356],
  [100, 350],
  [150, 347],
  [200, 350],
  [250, 360],
  [300, 376],
  [350, 408],
  [400, 446],
  [450, 470],
  [500, 490],
  [600, 524],
  [700, 553],
  [800, 581],
  [900, 608],
  [1000, 637],
  [1100, 664],
  [1200, 690],
  [1330, 724],
  [1900, 880],
];
export const RIDGES = [far, middle, near];

export const ridgeAt = (line: Line, x: number) => {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < x) i++;
  const [a, b] = [line[i - 1], line[i]];
  const u = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  return a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u) * 0.35 + u * 0.65);
};

/** Where the art sits on a screen: its scale, and where its top left corner is. Always on the bottom edge. The 4/5 shape is the same switch as in landing.css. */
export function layout(w: number, h: number) {
  if (w / h < 0.8) {
    const s = Math.max((h * 0.57) / ART.h, w / 700);
    // when the words reach down to the sun, the art sits lower: nothing is ever written over it. 358 and 2.08 are the
    // height of the hero's words in landing.css, around its two headline lines.
    const sun = 358 + 2.08 * Math.min(112, 0.155 * w) + 22.6 * s;
    return { s, x: w / 2 - 560 * s, y: Math.max(h - ART.h * s, sun - ART.sun[1] * s) };
  }
  // beside the words: the painting ends where they begin
  const s = Math.min((w * 0.69) / 1180, (h * 0.94) / ART.h);
  return { s, x: Math.min(0, w * 0.6 - 1180 * s), y: h - ART.h * s };
}

/** The sun in pixels on a w × h screen: x, y, radius. The opening hands its own sun over to this one. */
export function sunAt(w: number, h: number): [number, number, number] {
  const { s, x, y } = layout(w, h);
  return [x + ART.sun[0] * s, y + ART.sun[1] * s, (ART.sun[2] + 0.6) * s];
}

/** Outlines of the far, middle and near hills in pixels on a w × h screen, for the opening. */
export function skylines(w: number, h: number, cols: number): number[][] {
  const { s, x, y } = layout(w, h);
  return RIDGES.map((line) =>
    Array.from({ length: cols }, (_, c) => y + ridgeAt(line, ((c / (cols - 1)) * w - x) / s) * s),
  );
}

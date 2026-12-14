import { PETAL_PATHS, PETAL_POINTS } from "@/brand/petals";

/** centre of each petal */
const MID = PETAL_POINTS.map((p) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
});

// background, petal colour, which petal, rotation
const LOOKS: [string, string, number, number][] = [
  ["#f6d3cb", "#7b0224", 0, 0],
  ["#4a0115", "#f2b84b", 1, 12],
  ["#d9dff5", "#4b5bb5", 2, -8],
  ["#fbe2b5", "#d4562c", 1, -20],
  ["#cfe6dc", "#1d6b55", 2, 22],
  ["#f7c9d3", "#b01f4b", 0, 16],
  ["#e8ddcf", "#7a5537", 1, 4],
  ["#10394a", "#bfe9f2", 0, -14],
  ["#ece7e4", "#8d7f86", 2, 8],
  ["#ffd9a0", "#33020f", 0, 26],
  ["#b3122f", "#ffe9df", 1, 30],
];
/** Placeholder pictures for coins without an image. */
export function CoinArt({
  look,
  image,
  size = 44,
  round = false,
  name = "",
}: {
  look: number;
  image?: string;
  size?: number;
  round?: boolean;
  name?: string;
}) {
  const style = { width: size, height: size, borderRadius: round ? "50%" : size * 0.28 };
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img src={image} alt={name} className="art-img" style={style} />;
  const [bg, body, petal, rot] = LOOKS[((look % LOOKS.length) + LOOKS.length) % LOOKS.length];
  const at = MID[petal];
  return (
    <svg
      viewBox="-70 -70 140 140"
      className="art-img"
      style={{ ...style, background: bg }}
      role="img"
      aria-label={name}
    >
      <g transform={`rotate(${rot}) scale(0.94)`}>
        <g transform={`translate(${-at[0]} ${-at[1]})`}>
          <path d={PETAL_PATHS[petal]} fill={body} />
        </g>
      </g>
    </svg>
  );
}

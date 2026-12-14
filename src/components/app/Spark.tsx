export function Spark({ data, up, w = 96, h = 34 }: { data: number[]; up: boolean; w?: number; h?: number }) {
  const pts = data.slice(-120).filter((_, i) => i % 4 === 0);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const d = pts
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${((i / (pts.length - 1)) * w).toFixed(1)} ${(h - 3 - ((v - min) / (max - min || 1)) * (h - 6)).toFixed(1)}`,
    )
    .join("");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="spark"
      style={{ width: w, height: h, color: up ? "var(--up)" : "var(--down)" }}
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

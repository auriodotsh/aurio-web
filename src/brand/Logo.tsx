import { PETAL_PATHS } from "./petals";
import { WORD, WORD_STROKE, WORD_W } from "./wordmark";

export function Mark({ className = "", spin = false }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="-104 -104 208 208" className={className} fill="currentColor" aria-hidden="true">
      <g className={spin ? "mark-spin" : undefined}>
        {PETAL_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 -2 ${WORD_W} 75`} className={className} role="img" aria-label="AURIO">
      {WORD.map((l, i) => (
        <g key={i}>
          {l.fill && <path d={l.fill} fill="currentColor" fillRule="evenodd" />}
          {l.stroke && <path d={l.stroke} fill="none" stroke="currentColor" strokeWidth={WORD_STROKE} />}
        </g>
      ))}
    </svg>
  );
}

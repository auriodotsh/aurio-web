"use client";
import Link from "next/link";
import { useId } from "react";
import { PETAL_PATHS } from "@/brand/petals";

type BtnProps = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  kind?: "wine" | "ghost" | "light" | "sun";
  size?: "s" | "m" | "l";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  "aria-label"?: string;
};
/** The fill grows out of the cursor, like the sun in the mark. */
export function Btn({
  children,
  href,
  onClick,
  kind = "wine",
  size = "m",
  className = "",
  type = "button",
  disabled,
  ...rest
}: BtnProps) {
  const cls = `btn btn-${kind} btn-${size} ${className}`;
  const track = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  const inner = (
    <>
      <i aria-hidden="true" />
      <span>{children}</span>
    </>
  );
  if (href)
    return (
      <Link
        href={href}
        className={cls}
        onPointerEnter={track}
        onPointerLeave={track}
        onClick={onClick}
        {...rest}
      >
        {inner}
      </Link>
    );
  return (
    <button
      type={type}
      className={cls}
      onPointerEnter={track}
      onPointerLeave={track}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {inner}
    </button>
  );
}

export function Switch({
  on,
  onChange,
  label,
  disabled,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!on);
      }}
    >
      <i />
    </button>
  );
}

/** Maker's tank: the logo filled with whatever BNB is left. */
export function PetalTank({ level, className = "" }: { level: number; className?: string }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const y = 104 - Math.min(1, Math.max(0, level)) * 208;
  return (
    <svg
      viewBox="-104 -104 208 208"
      className={`tank ${className}`}
      role="img"
      aria-label={`${Math.round(level * 100)}%`}
    >
      <clipPath id={id}>
        {PETAL_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x="-104" y="-104" width="208" height="208" className="tank-empty" />
        <g className="tank-level" style={{ transform: `translateY(${y}px)` }}>
          <path
            className="tank-wave tank-wave-b"
            d="M-312 0q26-9 52 0t52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0V230H-312Z"
          />
          <path
            className="tank-wave"
            d="M-312 3q26 8 52 0t52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0 52 0V230H-312Z"
          />
        </g>
      </g>
    </svg>
  );
}

const I: Record<string, React.ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5Z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  flame: (
    <path d="M12 3c.6 3.2 5.5 5.4 5.5 10.2A5.6 5.6 0 0 1 12 19a5.6 5.6 0 0 1-5.5-5.8c0-2.2 1.2-3.7 2.3-4.8.3 1.3.9 2 1.7 2.4C10.300 8 10.800 5 12 3Z" />
  ),
  wallet: (
    <>
      <path d="M4 7.500A2.500 2.500 0 0 1 6.500 5H17v3" />
      <rect x="4" y="8" width="16.500" height="11" rx="2.500" />
      <path d="M16.300 13.500h.01" />
    </>
  ),
  book: (
    <path d="M5 5.500A1.500 1.500 0 0 1 6.500 4H19v14H6.500A1.500 1.500 0 0 0 5 19.500V5.500ZM5 19.500A1.500 1.500 0 0 0 6.500 20H19" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.500" />
      <path d="m16 16 4 4" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  image: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="3" />
      <circle cx="9" cy="10" r="1.500" />
      <path d="m5 17 4.500-4 3 2.500L16 12l4 4" />
    </>
  ),
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2.500" />
      <path d="M5.500 15H5a1.500 1.500 0 0 1-1.500-1.500V5A1.500 1.500 0 0 1 5 3.500h8.500A1.500 1.500 0 0 1 15 5v.5" />
    </>
  ),
  link: (
    <path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-.8.800M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l.8-.8" />
  ),
  menu: <path d="M4 8h16M4 16h16" />,
  lock: (
    <>
      <rect x="5.500" y="10.500" width="13" height="9" rx="2.500" />
      <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
    </>
  ),
  floor: <path d="M4 5h16M6.500 10h11M9 15h6M10.500 20h3" />,
  gate: <path d="M14 4.500h4.500v15H14M4.500 12H14M10.500 8.500 14 12l-3.500 3.500" />,
  pair: (
    <>
      <circle cx="9" cy="12" r="5.500" />
      <circle cx="15" cy="12" r="5.500" />
    </>
  ),
  badge: (
    <>
      <path d="M12 3.500 18.500 6v5.500c0 4-2.700 7-6.500 9-3.800-2-6.500-5-6.500-9V6Z" />
      <path d="m9 12 2.200 2.200L15.200 10" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="9" r="3" />
      <path d="M3.500 19c.4-3.300 2.600-5 5.500-5s5.100 1.700 5.500 5M15.500 6.300a3 3 0 0 1 0 5.400M17 14.300c2 .6 3.200 2.200 3.500 4.700" />
    </>
  ),
  percent: (
    <>
      <path d="M18 6 6 18" />
      <circle cx="7.500" cy="7.500" r="2.500" />
      <circle cx="16.500" cy="16.500" r="2.500" />
    </>
  ),
  bolt: <path d="M13 3.500 6 13.500h5.500L11 20.500l7-10h-5.500Z" />,
  first: <path d="M5 19V11M12 19V5M19 19v-5" />,
  text: <path d="M5 7h14M5 12h14M5 17h8" />,
  trash: <path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7" />,
  crop: <path d="M7 3.500V17h13.500M3.500 7H17v13.500" />,
  fold: <path d="M14 7l-5 5 5 5M19 7l-5 5 5 5" />,
};
export function Icon({ name, className = "" }: { name: string; className?: string }) {
  if (name === "maker")
    return (
      <svg viewBox="-112 -112 224 224" className={`ic ${className}`} fill="currentColor" aria-hidden="true">
        {PETAL_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  return (
    <svg
      viewBox="0 0 24 24"
      className={`ic ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {I[name]}
    </svg>
  );
}

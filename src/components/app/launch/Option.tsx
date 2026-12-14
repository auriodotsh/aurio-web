"use client";
import { Icon, Switch } from "@/components/ui";
import type { Setup } from "@/lib/launch";

export type Section = "maker" | "first" | "fee" | "floor" | "toll" | "pair" | "badge" | "takeover" | "about";

type Panel = {
  open: Section | null;
  setOpen: (section: Section | null) => void;
};
export type OptionProps = Panel & {
  setup: Setup;
  update: (change: Partial<Setup>) => void;
};

/** One row of the launch form. Rows with `onToggle` can be switched off, the others always apply. */
export function Option({
  id,
  icon,
  title,
  text,
  value,
  on = true,
  onToggle,
  open,
  setOpen,
  children,
}: Panel & {
  id: Section;
  icon: string;
  title: string;
  text: string;
  value?: string;
  on?: boolean;
  onToggle?: (on: boolean) => void;
  children: React.ReactNode;
}) {
  const expanded = on && open === id;
  const toggle = (next: boolean) => {
    onToggle?.(next);
    setOpen(next ? id : null);
  };
  const expand = () => setOpen(expanded ? null : id);
  return (
    <section className="optx" data-on={on} data-open={expanded}>
      <div className="optx-head" onClick={() => (on ? expand() : toggle(true))}>
        <span className="optx-ic">
          <Icon name={icon} />
        </span>
        <div>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        {on && value && <b className="optx-val num">{value}</b>}
        {onToggle && <Switch on={on} onChange={toggle} label={title} />}
        <button
          type="button"
          className="optx-more"
          aria-label={title}
          aria-expanded={expanded}
          disabled={!on}
          onClick={(e) => {
            e.stopPropagation();
            expand();
          }}
        >
          <Icon name="down" />
        </button>
      </div>
      <div className="optx-body" inert={!expanded}>
        <div>
          <div className="optx-in">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Chips<T extends string | number>({
  label,
  items,
  value,
  onPick,
}: {
  label: string;
  items: readonly (readonly [T, string])[];
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {items.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const filled = max > min ? (value - min) / (max - min) : 1;
  return (
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ "--p": filled } as React.CSSProperties}
      onChange={(e) => onChange(+e.target.value)}
    />
  );
}

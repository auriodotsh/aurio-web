"use client";
/** The sun grows from where you clicked, covers the page, and lifts on the next one. */
let el: HTMLDivElement | null = null;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function wipe(x: number, y: number, then: () => void, color = "#5c0119") {
  if (calm()) return then();
  el?.remove();
  el = document.createElement("div");
  el.className = "wipe";
  el.style.background = color;
  document.body.append(el);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  const a = el.animate(
    [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }],
    { duration: 620, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" },
  );
  a.onfinish = then;
  setTimeout(lift, 4000); // never leave the page covered
}
export function lift() {
  const e = el;
  if (!e) return;
  el = null;
  const a = e.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 420,
    easing: "ease-out",
    fill: "forwards",
  });
  a.onfinish = () => e.remove();
}

"use client";
import { useEffect, useRef, useState } from "react";
/** true while the element is near the screen, so animations rest when nobody sees them */
export function useVisible<T extends Element>(margin = "80px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

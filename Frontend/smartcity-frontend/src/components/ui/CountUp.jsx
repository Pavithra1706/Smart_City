import { useEffect, useRef, useState } from 'react';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView(threshold = 0.25) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

// Counts up to a number once it is on screen.
export default function CountUp({ to }) {
  const [ref, seen] = useInView();
  const target = Number(to);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen || Number.isNaN(target)) return undefined;
    if (reduced()) { setN(target); return undefined; }
    let raf; let t0;
    const tick = (t) => {
      t0 = t0 || t;
      const p = Math.min(1, (t - t0) / 1100);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, target]);
  if (Number.isNaN(target)) return <span>{to}</span>;
  return <span ref={ref}>{n}</span>;
}

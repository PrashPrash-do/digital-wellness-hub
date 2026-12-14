import { useEffect, useRef } from 'react';
const bump = (p: number, c: number, w: number) => Math.exp(-(((p - c) / w) ** 2));
export const ecg = (p: number) => .12 * bump(p, .18, .035) - .15 * bump(p, .34, .012) + bump(p, .37, .014) - .25 * bump(p, .4, .014) + .25 * bump(p, .62, .06);
export const pleth = (p: number) => .85 * bump(p, .3, .11) + .35 * bump(p, .56, .1);
export const breath = (p: number) => .5 - .5 * Math.cos(p * Math.PI * 2);

/** A sweeping monitor trace: draws left to right and wipes just ahead of the pen. */
export default function Trace({ wave, perMin, color, running, label }: { wave: (p: number) => number; perMin: number; color: string; running: boolean; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ x: 0, phase: 0, y: -1 });
  const rate = useRef(perMin); rate.current = perMin;
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, dpr = devicePixelRatio || 1;
    const size = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; state.current = { x: 0, phase: 0, y: -1 }; };
    size();
    const s = () => state.current;
    const draw = (dt: number) => {
      const speed = 130 * dpr, steps = Math.max(1, Math.round(speed * dt / 2));
      for (let i = 0; i < steps; i++) {
        const st = s(), x = st.x + speed * dt / steps;
        st.phase = (st.phase + dt / steps * rate.current / 60) % 1;
        const y = c.height * .8 - wave(st.phase) * c.height * .62;
        g.clearRect(st.x + 1, 0, 26 * dpr, c.height);
        if (st.y >= 0) { g.strokeStyle = color; g.lineWidth = 2.2 * dpr; g.shadowColor = color; g.shadowBlur = 8; g.beginPath(); g.moveTo(st.x, st.y); g.lineTo(x, y); g.stroke(); }
        st.y = y; st.x = x;
        if (x > c.width) { st.x = 0; st.y = -1; }
      }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { for (let i = 0; i < c.width / dpr / 2.2; i++) draw(1 / 60); return; }
    let raf = 0, last = performance.now();
    const loop = (t: number) => { draw(Math.min(.05, (t - last) / 1000)); last = t; raf = requestAnimationFrame(loop); };
    if (running) raf = requestAnimationFrame(loop);
    addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [wave, color, running]);
  return <canvas ref={ref} role="img" aria-label={label} />;
}

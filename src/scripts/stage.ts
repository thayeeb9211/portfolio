/** Runs a 3D scene only while it is on screen, the page is visible and motion is wanted. */
export const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

interface Runnable { resize(w: number, h: number): void; update(dt: number): void; render(): void; quality(ratio: number): void }

export function run(scene: Runnable, box: HTMLElement, each?: () => void) {
  let visible = false, paused = false, last = 0, id = 0, slow = 0, frames = 0;
  const fit = () => { if (box.clientWidth && box.clientHeight) { scene.resize(box.clientWidth, box.clientHeight); scene.render(); each?.(); } };
  const frame = (now: number) => {
    id = 0;
    const dt = last ? (now - last) / 1000 : 0.016; last = now;
    // On a slow machine, draw fewer pixels before giving up any motion.
    if (++frames > 10 && frames < 70) { slow += dt; if (frames === 69 && slow / 58 > 0.034) { scene.quality(slow / 58 > 0.07 ? 0.6 : 1); fit(); } }
    scene.update(dt); scene.render(); each?.(); next();
  };
  const next = () => { if (visible && !paused && !document.hidden && !id) id = requestAnimationFrame(frame); };
  const wake = () => { last = 0; next(); };
  new ResizeObserver(fit).observe(box);
  new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) wake(); }, { rootMargin: '80px' }).observe(box);
  document.addEventListener('visibilitychange', wake);
  fit();
  return { pause(on: boolean) { paused = on; if (!on) wake(); } };
}
/** Lets the text and still picture appear first, then fetches the 3D code. */
export const whenIdle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));

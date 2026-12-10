import { gsap } from 'gsap';

/** Dock-style scroll ruler on the right edge: ticks swell near the current position; click/drag to scrub. */
export function initRuler(lenis) {
  if (!matchMedia('(pointer: fine)').matches) return;
  const root = document.getElementById('ruler');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const state = { hover: 0, pointerY: -999, dragging: false };
  let W = 0, H = 0, dpr = 1;

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = root.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
  };

  const draw = () => {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const limit = Math.max(lenis.limit, 1);
    const p = Math.min(Math.max(lenis.animatedScroll / limit, 0), 1);
    const thumbH = Math.max(36, (H * H) / (limit + H));
    const thumbY = p * (H - thumbH) + thumbH / 2;
    const step = 9;
    const n = Math.floor(H / step);
    for (let i = 0; i <= n; i++) {
      const y = i * step + 4;
      const major = i % 5 === 0;
      const base = major ? 8 : 4;
      const d1 = (y - thumbY) / 70;
      const swell = Math.exp(-d1 * d1) * (6 + state.hover * 10);
      const d2 = (y - state.pointerY) / 60;
      const hov = Math.exp(-d2 * d2) * 14 * state.hover;
      const len = base + swell + hov;
      const a = 0.18 + Math.exp(-d1 * d1) * 0.6;
      ctx.fillStyle = `rgba(29,29,31,${a})`;
      ctx.fillRect(W - 4 - len, y, len, 1);
    }
    ctx.fillStyle = '#1d1d1f';
    ctx.beginPath();
    ctx.roundRect(W - 3, thumbY - thumbH / 2, 3, thumbH, 2);
    ctx.fill();
  };

  const seek = (clientY) => lenis.scrollTo((clientY / H) * lenis.limit, { immediate: true, force: true });

  root.addEventListener('pointerenter', () => gsap.to(state, { hover: 1, duration: 0.5, ease: 'power3.out', onUpdate: draw }));
  root.addEventListener('pointerleave', () => { if (!state.dragging) gsap.to(state, { hover: 0, duration: 0.5, ease: 'power3.out', onUpdate: draw }); state.pointerY = -999; });
  root.addEventListener('pointermove', (e) => { state.pointerY = e.clientY; if (state.dragging) seek(e.clientY); draw(); });
  root.addEventListener('pointerdown', (e) => { state.dragging = true; root.setPointerCapture(e.pointerId); seek(e.clientY); });
  const up = () => { state.dragging = false; };
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);

  new ResizeObserver(() => { resize(); draw(); }).observe(root);
  lenis.on('scroll', draw);
  resize();
  draw();
}

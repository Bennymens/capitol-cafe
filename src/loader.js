import { gsap } from 'gsap';
import { reduced } from './ui.js';

const SPIN = 270; // deg per second
const CFG = {
  hold: 0.25,
  digits: { duration: 0.5, ease: 'power3.in', stagger: 0.04, away: 135, stretch: 1.3 },
  flight: { duration: 1.05, at: 0.2 },
  hero: 0.75,
  nav: 0.55,
  still: 0.4,
};

function drawMark(ctx, w, h, deg) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  // Sideways 3D Y-axis turntable rotation
  const rad = (deg * Math.PI) / 180;
  ctx.scale(Math.cos(rad), 1);
  const s = Math.min(w / 120, h / 100);
  ctx.scale(s, s);
  ctx.translate(-60, -50);

  // Two-tone rising steam wisps
  ctx.fillStyle = '#b86145';
  ctx.beginPath();
  ctx.moveTo(51, 35);
  ctx.bezierCurveTo(47, 26, 51, 16, 54, 9);
  ctx.bezierCurveTo(54, 18, 52, 25, 55, 34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1d1d1f';
  ctx.beginPath();
  ctx.moveTo(56, 38);
  ctx.bezierCurveTo(59, 27, 63, 18, 58, 7);
  ctx.bezierCurveTo(57, 18, 54, 27, 56, 38);
  ctx.closePath();
  ctx.fill();

  // Dark brown soup/sauce fill
  ctx.fillStyle = '#5b4336';
  ctx.beginPath();
  ctx.ellipse(52, 48, 22, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Charcoal gravy-boat / lamp bowl & spout
  ctx.strokeStyle = '#1d1d1f';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(10, 43);
  ctx.bezierCurveTo(23, 43, 35, 45, 76, 47);
  ctx.bezierCurveTo(77, 65, 65, 78, 49, 78);
  ctx.bezierCurveTo(31, 78, 20, 62, 10, 43);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#1d1d1f';
  ctx.beginPath();
  ctx.moveTo(13, 45);
  ctx.bezierCurveTo(23, 64, 34, 76, 50, 76);
  ctx.bezierCurveTo(64, 76, 74, 66, 76, 50);
  ctx.bezierCurveTo(71, 67, 61, 75, 49, 75);
  ctx.bezierCurveTo(35, 75, 24, 63, 13, 45);
  ctx.closePath();
  ctx.fill();

  // Terracotta S-curved handle
  ctx.strokeStyle = '#b86145';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(77, 52);
  ctx.bezierCurveTo(88, 45, 95, 51, 88, 60);
  ctx.bezierCurveTo(82, 67, 81, 74, 87, 79);
  ctx.stroke();

  // Terracotta oval pedestal base
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(50, 86, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/** Returns a promise resolved when the hero can start animating. */
export function runLoader({ onHeroIn, onNavIn, onDone }) {
  const root = document.querySelector('.app-loader');
  const mark = root.querySelector('.app-loader__mark');
  const canvas = root.querySelector('.app-loader__canvas');
  const count = root.querySelector('.app-loader__count');
  const ctx = canvas.getContext('2d');
  const html = document.documentElement;
  const app = document.getElementById('app');
  app.setAttribute('inert', '');

  let fontsReady = !document.fonts;
  document.fonts?.ready.then(() => (fontsReady = true));
  let pageReady = document.readyState === 'complete';
  addEventListener('load', () => (pageReady = true));

  let progress = 0, shown = '', deg = 0, finishing = false, flying = false, sizeW = 88, sizeH = 74;
  const t0 = performance.now();

  const paint = (w, h) => {
    const dpr = Math.min(devicePixelRatio || 1, 3);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pw, ph);
    ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    drawMark(ctx, w, h, deg);
  };

  const setCount = (str) => {
    if (str === shown) return;
    shown = str;
    while (count.children.length < str.length) count.append(document.createElement('span'));
    while (count.children.length > str.length) count.lastElementChild.remove();
    [...count.children].forEach((c, i) => { c.className = 'app-loader__digit'; c.textContent = str[i]; });
    root.setAttribute('aria-valuenow', str);
  };

  const tick = (_, dtMs) => {
    const dt = Math.min(dtMs, 100) / 1000;
    if (!reduced && !flying) deg = (deg + SPIN * dt) % 360;
    if (!finishing) {
      const t = (performance.now() - t0) / 1000;
      const timeline = Math.min(t / 1.7, 1);
      const eased = 1 - Math.pow(1 - timeline, 3);
      const target = fontsReady && pageReady ? eased : Math.min(eased, 0.92);
      progress += (target - progress) * (1 - Math.exp(-6 * dt));
      setCount(String(Math.floor(progress * 100 + (target >= 1 && progress > 0.985 ? 1 : 0))));
      if (progress > 0.995 && target >= 1) finish();
    }
    if (!flying) paint(sizeW, sizeH);
  };

  const cleanup = () => {
    gsap.ticker.remove(tick);
    html.classList.remove('is-loading', 'is-landing');
    app.removeAttribute('inert');
    root.remove();
    onDone?.();
  };

  const fly = () => {
    const from = mark.getBoundingClientRect();
    const target = () => {
      const el = document.querySelector('.nav__brand .logo-mark');
      return el.getBoundingClientRect();
    };
    flying = true;
    root.classList.add('is-flying');
    const settle = Math.ceil(deg / 360) * 360; // end upright (0 deg) so it matches the static SVG lamp
    const startDeg = deg;
    const u = { v: 0 };
    gsap.to(u, {
      v: 1,
      duration: CFG.flight.duration,
      ease: 'none',
      onUpdate() {
        const e = gsap.parseEase('power3.inOut')(u.v);
        const to = target();
        const w = from.width + (to.width - from.width) * e;
        const h = from.height + (to.height - from.height) * e;
        mark.style.transform = `translate(${(to.left - from.left) * e}px, ${(to.top - from.top) * e}px)`;
        mark.style.width = `${w}px`;
        mark.style.height = `${h}px`;
        deg = startDeg + (settle - startDeg) * gsap.parseEase('power2.out')(u.v);
        paint(w, h);
      },
      onComplete: cleanup,
    });
    gsap.delayedCall(CFG.hero, onHeroIn);
    gsap.delayedCall(CFG.nav, onNavIn);
  };

  const finish = () => {
    finishing = true;
    const tl = gsap.timeline({ delay: CFG.hold });
    if (!reduced) {
      tl.to([...count.children], { yPercent: -CFG.digits.away, scaleY: CFG.digits.stretch, transformOrigin: '50% 100%', force3D: false, duration: CFG.digits.duration, ease: CFG.digits.ease, stagger: CFG.digits.stagger }, 0);
    }
    tl.call(() => {
      html.classList.add('is-landing');
      app.removeAttribute('inert');
      if (reduced) {
        root.classList.add('is-fading');
        onHeroIn(); onNavIn();
        gsap.delayedCall(CFG.still, cleanup);
      } else fly();
    }, [], reduced ? 0 : CFG.flight.at);
  };

  const ro = new ResizeObserver(([e]) => {
    if (e) {
      sizeW = e.contentRect.width;
      sizeH = e.contentRect.height;
    }
  });
  ro.observe(mark);
  html.classList.add('is-loading');
  gsap.ticker.add(tick);
}

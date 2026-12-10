import '@fontsource-variable/inter-tight';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initRollLinks, initButtons, initMobileNav, reduced } from './ui.js';
import { initRuler } from './ruler.js';
import { initAboutStage } from './aboutStage.js';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

initRollLinks();
initButtons();
initMobileNav(lenis);
initRuler(lenis);

const checkpoints = [...document.querySelectorAll('.about-cp')];
const totalSteps = Math.max(1, checkpoints.length - 1);
const dotBtns = [...document.querySelectorAll('#aboutDots button')];
const ambient = document.getElementById('glassAmbient');

const aboutStage = initAboutStage(document.getElementById('aboutCanvas'), { reduced, steps: totalSteps });
gsap.ticker.add((_, dtMs) => aboutStage.tick(Math.min(dtMs / 1000, 0.05)));

const CP_THEMES = [
  { a: '#f4c7a8', b: '#cfe2ff', c: '#fde6c4' }, // 01 Tesano, Accra
  { a: '#f5a898', b: '#fde4b8', c: '#ffd9c2' }, // 02 Ghanaian & Continental
  { a: '#f5c495', b: '#e2ecff', c: '#f7dfba' }, // 03 Corporate & Institutional
  { a: '#f2b8c6', b: '#e7d5ff', c: '#ffe8c2' }, // 04 Full-Scale Logistics
  { a: '#f5bfa0', b: '#d7e8ff', c: '#fce3c5' }, // 05 Headquarters (Location Pin)
  { a: '#f7d68c', b: '#f5c4a8', c: '#fff0c4' }, // 06 Recognition (Medal)
  { a: '#f0b8c8', b: '#d8e2ff', c: '#fde2c4' }, // 07 Event Scale (Guests)
  { a: '#d4e2ff', b: '#f2ccb0', c: '#e6effc' }, // 08 Operations (Gears)
  { a: '#f5ad92', b: '#fde0b2', c: '#ffd8be' }, // 09 Culinary (Cloche)
  { a: '#f4bdd0', b: '#f8e0c2', c: '#eee0ff' }, // 10 Events (Celebrations)
  { a: '#cfe0ff', b: '#e8d8f8', c: '#f7e6cf' }, // 11 Institutional (Building)
  { a: '#f0c2a0', b: '#d6e7f7', c: '#f7e1c4' }, // 12 Logistics (Truck)
  { a: '#d4e2ff', b: '#f4c7a8', c: '#f2efe9' }, // 13 Finale
];

// Initial visibility: only checkpoint 0 visible
checkpoints.forEach((cp, i) => {
  gsap.set(cp, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 42, scale: i === 0 ? 1 : 0.96 });
});

/** Trigger bespoke entrance bounce when a checkpoint with an icon becomes active. */
const animateIcon = (cp) => {
  if (reduced || !cp) return;
  const type = cp.dataset.icon;
  const wrap = cp.querySelector('.about-icon');
  if (!type || !wrap) return;

  gsap.killTweensOf(wrap);
  gsap.killTweensOf(wrap.querySelectorAll('g, ellipse, circle, path'));

  if (type === 'pin') {
    const pin = wrap.querySelector('.ic-pin-body');
    const ripple = wrap.querySelector('.ic-ripple');
    gsap.fromTo(wrap, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)' });
    gsap.fromTo(pin, { y: -20, scaleY: 1.15 }, { y: 0, scaleY: 1, duration: 0.85, ease: 'bounce.out' });
    gsap.fromTo(ripple, { scale: 0.4, opacity: 0.9, transformOrigin: '50% 50%' }, { scale: 1.25, opacity: 0.25, duration: 0.85, ease: 'power2.out' });
  } else if (type === 'medal') {
    const body = wrap.querySelector('.ic-medal-body');
    gsap.fromTo(wrap, { scale: 0.65, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2.2)' });
    gsap.fromTo(body, { rotation: -22, transformOrigin: '50% 8%' }, { rotation: 0, duration: 1.15, ease: 'elastic.out(1, 0.35)' });
  } else if (type === 'guests') {
    const main = wrap.querySelector('.ic-guests-main');
    const side = wrap.querySelector('.ic-guests-side');
    gsap.fromTo(wrap, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
    gsap.fromTo(main, { y: 12, scale: 0.85, transformOrigin: '50% 80%' }, { y: 0, scale: 1, duration: 0.75, ease: 'elastic.out(1, 0.45)' });
    gsap.fromTo(side, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.1, ease: 'back.out(1.8)' });
  } else if (type === 'operations') {
    const a = wrap.querySelector('.ic-gear-a');
    const b = wrap.querySelector('.ic-gear-b');
    gsap.fromTo(wrap, { scale: 0.68, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
    gsap.fromTo(a, { rotation: -90, transformOrigin: '20px 26px' }, { rotation: 0, duration: 0.95, ease: 'back.out(1.6)' });
    gsap.fromTo(b, { rotation: 110, transformOrigin: '34px 15px' }, { rotation: 0, duration: 0.95, ease: 'back.out(1.6)' });
  } else if (type === 'culinary') {
    const cloche = wrap.querySelector('.ic-cloche');
    const steam = wrap.querySelector('.ic-steam');
    gsap.fromTo(wrap, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' });
    gsap.fromTo(cloche, { y: -12 }, { y: 0, duration: 0.8, ease: 'bounce.out' });
    gsap.fromTo(steam, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, delay: 0.18, ease: 'power2.out' });
  } else if (type === 'events') {
    const rings = wrap.querySelector('.ic-rings');
    const sparkle = wrap.querySelector('.ic-sparkle');
    gsap.fromTo(wrap, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' });
    gsap.fromTo(rings, { scale: 0.75, transformOrigin: '50% 60%' }, { scale: 1, duration: 0.85, ease: 'elastic.out(1, 0.42)' });
    gsap.fromTo(sparkle, { scale: 0, rotation: -45, transformOrigin: '24px 12px' }, { scale: 1, rotation: 0, duration: 0.7, delay: 0.14, ease: 'back.out(2.4)' });
  } else if (type === 'institutional') {
    const bld = wrap.querySelector('.ic-building');
    gsap.fromTo(wrap, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.8)' });
    gsap.fromTo(bld, { y: 16, scaleY: 0.85, transformOrigin: '50% 100%' }, { y: 0, scaleY: 1, duration: 0.85, ease: 'elastic.out(1, 0.45)' });
  } else if (type === 'logistics') {
    gsap.fromTo(wrap, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.8)' });
  }
};

let lastActive = 0;
const setActiveDot = (idx) => {
  if (idx === lastActive) return;
  lastActive = idx;
  dotBtns.forEach((b, k) => b.classList.toggle('is-on', k === idx));
  const th = CP_THEMES[idx];
  if (th && ambient) {
    ambient.style.setProperty('--ga-a', th.a);
    ambient.style.setProperty('--ga-b', th.b);
    ambient.style.setProperty('--ga-c', th.c);
  }
  animateIcon(checkpoints[idx]);
};

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '#aboutStage',
    start: 'top top',
    end: () => `+=${Math.round(innerHeight * (totalSteps * 1.25))}`,
    pin: true,
    scrub: 1.35,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      aboutStage.state.progress = self.progress;
      setActiveDot(Math.round(self.progress * totalSteps));
    },
  },
});

// Choreograph all checkpoint text reveals synced cleanly to the half-flips of the falling card
for (let i = 0; i < totalSteps; i++) {
  const isLast = i === totalSteps - 1;
  tl.to(checkpoints[i], { autoAlpha: 0, y: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, i + 0.65)
    .fromTo(
      checkpoints[i + 1],
      { autoAlpha: 0, y: 42, scale: isLast ? 0.94 : 0.96 },
      { autoAlpha: 1, y: 0, scale: 1, duration: isLast ? 0.6 : 0.55, ease: 'power3.out' },
      i + 0.95,
    );
}
tl.to({}, { duration: 0.5 }, totalSteps + 0.55);

// Click any checkpoint pill (01..13) to smoothly glide straight to it
dotBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    const st = tl.scrollTrigger;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * (idx / totalSteps);
    lenis.scrollTo(targetY, { duration: 1.5, easing: (x) => 1 - Math.pow(1 - x, 4) });
  });
});

/* ---------- marquees ---------- */
{
  const rows = [...document.querySelectorAll('.marquee')].map((el) => ({
    track: el.firstElementChild, dir: Number(el.dataset.speed), x: 0, half: 0,
  }));
  const measure = () => rows.forEach((r) => (r.half = r.track.scrollWidth / 2));
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  gsap.ticker.add((_, dtMs) => {
    const dt = dtMs / 1000;
    const v = lenis.velocity || 0;
    rows.forEach((r) => {
      r.x += r.dir * (70 + Math.abs(v) * 14) * dt * (v < -0.5 ? -0.6 : 1);
      if (r.half) r.x = ((r.x % r.half) + r.half) % r.half;
      const x = r.dir > 0 ? -r.x : r.x - r.half;
      gsap.set(r.track, { x, skewX: gsap.utils.clamp(-8, 8, -v * 0.3) });
    });
  });
}

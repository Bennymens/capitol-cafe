import '@fontsource-variable/inter-tight';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initRollLinks, initButtons, reduced } from './ui.js';
import { initRuler } from './ruler.js';
import { initAboutStage } from './aboutStage.js';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

initRollLinks();
initButtons();
initRuler(lenis);

const aboutStage = initAboutStage(document.getElementById('aboutCanvas'), { reduced });
gsap.ticker.add((_, dtMs) => aboutStage.tick(Math.min(dtMs / 1000, 0.05)));

const checkpoints = [...document.querySelectorAll('.about-cp')];
const dotBtns = [...document.querySelectorAll('#aboutDots button')];
const ambient = document.getElementById('glassAmbient');

const CP_THEMES = [
  { a: '#f4c7a8', b: '#cfe2ff', c: '#fde6c4' }, // 01 Born in Accra
  { a: '#f5a898', b: '#fde4b8', c: '#ffd9c2' }, // 02 Craft over volume
  { a: '#f5c495', b: '#e2ecff', c: '#f7dfba' }, // 03 Every detail, plated
  { a: '#f2b8c6', b: '#e7d5ff', c: '#ffe8c2' }, // 04 All occasions
  { a: '#d4e2ff', b: '#f4c7a8', c: '#f2efe9' }, // 05 Finale
];

// Initial visibility: only checkpoint 0 visible
checkpoints.forEach((cp, i) => {
  gsap.set(cp, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 42, scale: i === 0 ? 1 : 0.96 });
});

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
};

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '#aboutStage',
    start: 'top top',
    end: () => `+=${Math.round(innerHeight * 7.5)}`,
    pin: true,
    scrub: 1.35,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      aboutStage.state.progress = self.progress;
      setActiveDot(Math.round(self.progress * 4));
    },
  },
});

// Choreograph the 5 checkpoint text reveals synced cleanly to the 4 half-flips of the falling card
tl
  // CP0 out -> CP1 in
  .to(checkpoints[0], { autoAlpha: 0, y: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 0.65)
  .fromTo(checkpoints[1], { autoAlpha: 0, y: 42, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out' }, 0.95)
  // CP1 out -> CP2 in
  .to(checkpoints[1], { autoAlpha: 0, y: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 1.65)
  .fromTo(checkpoints[2], { autoAlpha: 0, y: 42, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out' }, 1.95)
  // CP2 out -> CP3 in
  .to(checkpoints[2], { autoAlpha: 0, y: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 2.65)
  .fromTo(checkpoints[3], { autoAlpha: 0, y: 42, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out' }, 2.95)
  // CP3 out -> CP4 center finale in
  .to(checkpoints[3], { autoAlpha: 0, y: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 3.65)
  .fromTo(checkpoints[4], { autoAlpha: 0, y: 40, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, 3.95)
  .to({}, { duration: 0.5 }, 4.55);

// Click any checkpoint pill (01..05) to smoothly glide straight to it
dotBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    const st = tl.scrollTrigger;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * (idx / 4);
    lenis.scrollTo(targetY, { duration: 1.5, easing: (x) => 1 - Math.pow(1 - x, 4) });
  });
});

// Entrance animation for the frosted glass Capitol details below
ScrollTrigger.create({
  trigger: '#aboutDetails',
  start: 'top 84%',
  once: true,
  onEnter: () => {
    gsap.from('.about-stat, .about-pillar', { y: 36, opacity: 0, duration: 0.85, stagger: 0.07, ease: 'power3.out' });
  },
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

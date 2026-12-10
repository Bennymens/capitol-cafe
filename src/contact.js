import '@fontsource-variable/inter-tight';
import './style.css';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { split, initRollLinks, initButtons, initMobileNav, reduced } from './ui.js';
import { initRuler } from './ruler.js';

const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced });
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

initRollLinks();
initButtons();
initMobileNav(lenis);
initRuler(lenis);

document.querySelectorAll('[data-reveal]').forEach((el) => {
  const mode = el.dataset.reveal;
  const parts = split(el, { chars: mode === 'hero-chars' });
  gsap.set(parts, { yPercent: reduced ? 0 : 115 });
  gsap.to(parts, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: mode === 'hero-chars' ? 0.022 : 0.018, delay: 0.08 });
});
document.documentElement.classList.add('is-ready');

gsap.from(['.ct-card', '.ct-stack__card', '.booking-form-card'], {
  y: 34, opacity: 0, duration: 0.85, stagger: 0.07, ease: 'power3.out', delay: 0.15,
});

// 3D tilt & fan on the stacked hospitality photo deck
const stack = document.getElementById('ctStack');
const stackCards = [...stack.querySelectorAll('.ct-stack__card')];
const frontImg = document.getElementById('ctFrontImg');
const TOPIC_THEMES = {
  'Catering Inquiry': { img: '/cards/dish-5.jpg', a: '#f5b895', b: '#f7d9a8', c: '#d8e4ff' },
  'Private Dining': { img: '/cards/dish-4.jpg', a: '#f7c5b4', b: '#e7d5ff', c: '#ffe8c2' },
  'Corporate Events': { img: '/cards/dish-6.jpg', a: '#d4e2ff', b: '#f4c7a8', c: '#e2f0e8' },
  General: { img: '/cards/dish-1.jpg', a: '#f5a898', b: '#fde4b8', c: '#d8e4ff' },
};
const ambient = document.getElementById('glassAmbient');

if (!reduced && matchMedia('(pointer: fine)').matches) {
  stack.addEventListener('pointermove', (e) => {
    const r = stack.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    stackCards.forEach((c, i) => {
      const mul = (i + 1) * 0.6;
      gsap.to(c, { x: nx * 24 * mul, y: ny * 16 * mul, rotateY: nx * 8, rotateX: -ny * 8, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
    });
  });
  stack.addEventListener('pointerleave', () => {
    stackCards.forEach((c) => gsap.to(c, { x: 0, y: 0, rotateY: 0, rotateX: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' }));
  });
}

// Tap-to-copy feedback on email & phone cards
document.querySelectorAll('.ct-card[data-copy]').forEach((card) => {
  card.addEventListener('click', () => {
    navigator.clipboard?.writeText(card.dataset.copy).catch(() => {});
    const note = card.querySelector('small');
    const prev = note.textContent;
    note.textContent = 'Copied ✓';
    gsap.fromTo(card, { scale: 0.97 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
    setTimeout(() => (note.textContent = prev), 1600);
  });
});

// Topic selector chips -> morph front card in the stacked photo deck
const topicBtns = [...document.querySelectorAll('#topicChips button')];
topicBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    topicBtns.forEach((b) => b.classList.toggle('is-on', b === btn));
    gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
    const th = TOPIC_THEMES[btn.textContent.trim()];
    if (th) {
      ambient?.style.setProperty('--ga-a', th.a);
      ambient?.style.setProperty('--ga-b', th.b);
      ambient?.style.setProperty('--ga-c', th.c);
    }
    const nextSrc = th?.img;
    if (nextSrc && frontImg.getAttribute('src') !== nextSrc) {
      gsap.to(stackCards[2], {
        y: -18, rotate: -6, opacity: 0, scale: 0.94, duration: 0.24, ease: 'power2.in',
        onComplete: () => {
          frontImg.src = nextSrc;
          gsap.fromTo(stackCards[2], { y: 20, rotate: 5, opacity: 0, scale: 0.92 }, { y: 0, rotate: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.5)' });
        },
      });
    }
  });
});

// Contact form submit
const form = document.getElementById('contactForm');
const done = document.getElementById('contactDone');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  gsap.to(form, {
    opacity: 0, y: -12, duration: 0.28, ease: 'power2.in',
    onComplete: () => {
      form.style.display = 'none';
      done.classList.add('is-on');
      done.setAttribute('aria-hidden', 'false');
      gsap.fromTo(done, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
    },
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

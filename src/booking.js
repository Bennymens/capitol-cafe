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

gsap.from(['.bk-block', '.booking-form-card'], {
  y: 36, opacity: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out', delay: 0.15,
});

/* ---------- interactive rolling digit odometer for live estimate ---------- */
const digitsWrap = document.getElementById('sumDigits');
const DIGIT_SLOTS = 5;
const digitCells = [];
for (let i = 0; i < DIGIT_SLOTS; i++) {
  const d = document.createElement('span'); d.className = 'digit';
  const s = document.createElement('span'); s.className = 'digit__strip';
  for (let n = 0; n < 10; n++) { const x = document.createElement('span'); x.textContent = n; s.append(x); }
  d.append(s); digitsWrap.append(d); digitCells.push(s);
}
const rollTotal = (val, instant = false) => {
  const str = String(val).padStart(DIGIT_SLOTS, ' ');
  digitCells.forEach((s, i) => {
    const ch = str[i];
    s.parentElement.style.display = ch === ' ' ? 'none' : '';
    if (ch !== ' ') gsap.to(s, { yPercent: -Number(ch) * 10, duration: instant ? 0 : 0.75, ease: 'power3.out', delay: i * 0.03, overwrite: 'auto' });
  });
};

/* ---------- interactive booking state + morphing preview ---------- */
const STYLE_THEMES = {
  Plated: { img: '/cards/dish-6.jpg', a: '#f4c7a8', b: '#cfe2ff', c: '#fde6c4' },
  Buffet: { img: '/cards/dish-5.jpg', a: '#f5b895', b: '#f7d9a8', c: '#d8e4ff' },
  'Family Style': { img: '/cards/dish-4.jpg', a: '#f7c5b4', b: '#e7d5ff', c: '#ffe8c2' },
  'Cocktail Reception': { img: '/cards/dish-8.jpg', a: '#f5a8b8', b: '#ffd7b5', c: '#d6e6ff' },
};
const ambient = document.getElementById('glassAmbient');
const applyTheme = (name) => {
  const th = STYLE_THEMES[name] || STYLE_THEMES.Plated;
  ambient?.style.setProperty('--ga-a', th.a);
  ambient?.style.setProperty('--ga-b', th.b);
  ambient?.style.setProperty('--ga-c', th.c);
  morphImg(th.img);
};

let styleName = 'Plated';
let pkgName = 'Signature';
let rate = 48;
let guests = 45;

const sumMeta = document.getElementById('sumMeta');
const sumImg = document.getElementById('sumImg');
const guestOut = document.getElementById('guestOut');
const guestRange = document.getElementById('guestRange');
const bookingCard = document.getElementById('bookingCard');

const updateSummary = (instant = false) => {
  guestOut.textContent = `${guests} guests`;
  sumMeta.textContent = `${pkgName} · ${styleName} · ${guests} guests`;
  rollTotal(rate * guests, instant);
};
updateSummary(true);

const morphImg = (src) => {
  if (!src || sumImg.getAttribute('src') === src) return;
  gsap.to(sumImg, {
    scale: 1.16, opacity: 0, filter: 'blur(8px)', duration: 0.22, ease: 'power2.in',
    onComplete: () => {
      sumImg.src = src;
      gsap.fromTo(sumImg, { scale: 0.88, opacity: 0, filter: 'blur(8px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.45, ease: 'back.out(1.5)' });
    },
  });
};

// Subtle 3D tilt on summary card
if (!reduced && matchMedia('(pointer: fine)').matches) {
  bookingCard.addEventListener('pointermove', (e) => {
    const r = bookingCard.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(bookingCard, { rotateY: nx * 3.5, rotateX: -ny * 3.5, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
  });
  bookingCard.addEventListener('pointerleave', () => {
    gsap.to(bookingCard, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
  });
}

// Service style sliding pill
const styleWrap = document.getElementById('stylePills');
const styleBtns = [...styleWrap.querySelectorAll('button')];
const styleBg = document.getElementById('stylePillBg');
const placeStyle = (btn, instant = false) => {
  gsap.to(styleBg, { x: btn.offsetLeft - 4, width: btn.offsetWidth, duration: instant ? 0 : 0.6, ease: 'elastic.out(1, 0.6)' });
};
placeStyle(styleBtns[0], true);
document.fonts?.ready.then(() => placeStyle(styleWrap.querySelector('.is-on'), true));

styleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    styleBtns.forEach((b) => b.classList.toggle('is-on', b === btn));
    styleName = btn.dataset.style;
    placeStyle(btn);
    applyTheme(styleName);
    updateSummary();
  });
});

// Package selector
const pkgBtns = [...document.querySelectorAll('#pkgCards .bk-pkg')];
pkgBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    pkgBtns.forEach((b) => b.classList.toggle('is-on', b === btn));
    pkgName = btn.dataset.pkg;
    rate = Number(btn.dataset.rate);
    gsap.fromTo(btn, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
    updateSummary();
  });
});

guestRange.addEventListener('input', () => {
  guests = Number(guestRange.value);
  updateSummary();
});

// Course chips
document.querySelectorAll('#dishChips button').forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('is-on');
    gsap.fromTo(chip, { scale: 0.92 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
  });
});

// Form submit -> confirmation morph
const form = document.getElementById('bookingForm');
const done = document.getElementById('bookingDone');
const doneDesc = document.getElementById('bookingDoneDesc');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const picked = [...document.querySelectorAll('#dishChips button.is-on')].map((b) => b.textContent);
  doneDesc.textContent = `${pkgName} (${styleName}) for ${guests} guests — ${picked.length ? picked.join(', ') : 'Chef selection'}. Our team will confirm within 24 hours.`;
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

document.getElementById('bookingReset').addEventListener('click', () => {
  done.classList.remove('is-on');
  done.setAttribute('aria-hidden', 'true');
  form.style.display = '';
  gsap.fromTo(form, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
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

import '@fontsource-variable/inter-tight';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { split, initRollLinks, initButtons, initMobileNav, reduced } from './ui.js';
import { runLoader } from './loader.js';
import { initRuler } from './ruler.js';
import { initHeroStage } from './heroStage.js';
import { initDevicesStage } from './devicesStage.js';

gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll (Lenis) driven by GSAP's ticker ---------- */
const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced });
lenis.stop(); // locked while the loader runs
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : document.querySelector(id);
    if (target === null || (id !== '#top' && !target)) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4), offset: id === '#top' ? 0 : -10 });
  });
});

initRollLinks();
initButtons();
initMobileNav(lenis);

/* hero flyers + seamless 3D phones stage inside one continuous pinned viewport (zero divider seam) */
const heroStage = initHeroStage(document.getElementById('heroCards'), { reduced });
const devicesStageEl = document.getElementById('devicesStage');
const devicesCopy = document.getElementById('devicesCopy');
const devicesStage = initDevicesStage(devicesStageEl, { reduced });
gsap.ticker.add((_, dtMs) => {
  const dt = Math.min(dtMs / 1000, 0.05);
  heroStage.tick(dt, lenis.velocity || 0);
  devicesStage.tick(dt);
});

const heroSplit = document.getElementById('heroSplit');
const heroShowcase = document.getElementById('heroShowcase');
const heroBanner = document.getElementById('heroBanner');
const heroBannerText = document.getElementById('heroBannerText');
const heroDistort = document.getElementById('heroDistort');
const distortBtns = [...document.querySelectorAll('#distortModes button')];
const distortAmtEl = document.getElementById('distortAmt');
const distortFill = document.getElementById('distortFill');
const distortOut = document.getElementById('distortOut');

const syncDistortHUD = (mode, amt) => {
  const btnMode = mode === 4 ? 3 : mode; // both Barrel(3) & Pincushion(4) highlight "Bend"
  distortBtns.forEach((b) => b.classList.toggle('is-on', Number(b.dataset.dmode) === btnMode));
  const pct = Math.round(amt * 100);
  distortOut.textContent = `${pct}%`;
  distortFill.style.width = `${gsap.utils.clamp(8, 92, (amt / 2) * 92)}%`;
};

distortBtns.forEach((b) => {
  b.addEventListener('click', () => {
    heroStage.state.userOverride = true;
    const m = Number(b.dataset.dmode);
    heroStage.state.distortMode = m;
    if (m === 0) heroStage.state.distortAmount = 0;
    else if (heroStage.state.distortAmount < 0.25) heroStage.state.distortAmount = 1.4;
    syncDistortHUD(heroStage.state.distortMode, heroStage.state.distortAmount);
  });
});

// Draggable "Amount" slider pill
{
  let dragging = false;
  const setFromX = (clientX) => {
    const r = distortAmtEl.getBoundingClientRect();
    const frac = gsap.utils.clamp(0, 1, (clientX - r.left) / r.width);
    heroStage.state.userOverride = true;
    heroStage.state.distortAmount = frac * 2.0;
    if (heroStage.state.distortMode === 0 && frac > 0.05) heroStage.state.distortMode = 3;
    syncDistortHUD(heroStage.state.distortMode, heroStage.state.distortAmount);
  };
  distortAmtEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    distortAmtEl.setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  });
  distortAmtEl.addEventListener('pointermove', (e) => { if (dragging) setFromX(e.clientX); });
  distortAmtEl.addEventListener('pointerup', () => { dragging = false; });
  distortAmtEl.addEventListener('pointercancel', () => { dragging = false; });
}

const scItems = [...document.querySelectorAll('#showcaseList li')];
const scTicksWrap = document.getElementById('showcaseTicks');
const TICK_COUNT = 56;
for (let i = 0; i < TICK_COUNT; i++) scTicksWrap.append(document.createElement('i'));
const scTicks = [...scTicksWrap.children];

let lastActiveSc = -1;
const syncShowcaseUI = (idxFloat) => {
  const active = Math.round(gsap.utils.clamp(0, scItems.length - 1, idxFloat));
  if (active === lastActiveSc) return;
  lastActiveSc = active;
  scItems.forEach((el, k) => {
    const dist = Math.abs(k - active);
    el.classList.toggle('is-on', k === active);
    const op = dist === 0 ? 1 : dist === 1 ? 0.56 : dist === 2 ? 0.38 : dist === 3 ? 0.25 : dist === 4 ? 0.17 : 0.11;
    el.style.setProperty('--sc-op', op);
  });
  const centerTick = (active / (scItems.length - 1)) * (TICK_COUNT - 1);
  scTicks.forEach((t, k) => t.classList.toggle('is-hot', Math.abs(k - centerTick) < 4.5));
};
syncShowcaseUI(0);

const heroTl = gsap.timeline({
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: () => `+=${Math.round(innerHeight * 35)}`,
    pin: true,
    scrub: 1.45,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      heroStage.state.active = self.isActive;
      if (!self.isActive) devicesStage.state.active = false;
    },
    onUpdate: () => {
      const t = heroTl.time();
      const splitActive = t > 3.1 && t < 5.1;
      heroSplit.classList.toggle('is-active', splitActive);
      heroSplit.setAttribute('aria-hidden', String(!splitActive));

      const scActive = t > 6.0 && t < 11.9;
      heroShowcase.classList.toggle('is-active', scActive);
      heroShowcase.setAttribute('aria-hidden', String(!scActive));
      syncShowcaseUI(heroStage.state.showcaseIdx);

      const distActive = t > 16.0 && t < 20.6;
      heroDistort.classList.toggle('is-active', distActive);
      heroDistort.setAttribute('aria-hidden', String(!distActive));

      // Pause heroStage once 3D phones completely cover the viewport, and activate devicesStage during handoff
      const inPhones = t > 20.3;
      devicesStage.state.active = inPhones;
      heroStage.state.active = t < 22.0;

      // Automatically cycle GPU distortion modes on scroll (Barrel Bend -> Prism -> Pincushion Bend -> Hyper-warp into Phones)
      if (!distActive && t <= 16.0) {
        heroStage.state.userOverride = false;
      } else if (t >= 20.4) {
        // Hyper-warp tunnel launch into the 3D phones
        const hp = gsap.utils.clamp(0, 1, (t - 20.4) / 1.2);
        heroStage.state.distortMode = 4;
        heroStage.state.distortAmount = 1.45 + hp * 1.75;
      } else if (distActive && !heroStage.state.userOverride) {
        const dp = gsap.utils.clamp(0, 1, (t - 16.2) / 4.1);
        if (dp < 0.36) {
          heroStage.state.distortMode = 3; // Barrel Bend
          heroStage.state.distortAmount = 1.15 + (dp / 0.36) * 0.35;
        } else if (dp < 0.7) {
          heroStage.state.distortMode = 2; // Prism
          heroStage.state.distortAmount = 1.65 + Math.sin(((dp - 0.36) / 0.34) * Math.PI) * 0.3;
        } else {
          heroStage.state.distortMode = 4; // Pincushion Bend
          heroStage.state.distortAmount = 1.2 + ((dp - 0.7) / 0.3) * 0.25;
        }
        syncDistortHUD(heroStage.state.distortMode, heroStage.state.distortAmount);
      }
    },
  },
});
heroTl
  // Phase 1: Radial glowing stream -> 3D fanned carousel ring
  .to(['.hero__title', '.hero__foot'], { autoAlpha: 0, y: -28, duration: 0.4, ease: 'power2.inOut' }, 0)
  .to('.hero__glow', { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.05)
  .to(heroStage.state, { morph: 1, duration: 1.1, ease: 'sine.inOut' }, 0.06)
  // Phase 2: Scroll-driven rotation of the 3D ring
  .to(heroStage.state, { ringScroll: 1.0, duration: 0.85, ease: 'sine.inOut' }, 1.15)
  // Phase 3: Back-to-front peel from the 3D ring -> tilted 5x6 left split-screen grid
  .to(heroStage.state, { gridMorph: 1, duration: 1.65, ease: 'sine.inOut' }, 2.0)
  // Phase 4: Reveal right-side split-screen copy ("Start with the good part")
  .fromTo(heroSplit, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 3.15)
  .fromTo('.hero__split-notes p, .hero__split-cta', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power3.out' }, 3.35)
  // Phase 5: Alternating horizontal row glide (left / right / left / right)
  .to(heroStage.state, { gridSlide: 1.0, duration: 1.35, ease: 'none' }, 3.65)
  // Phase 6: Fade out split-screen copy & morph tilted grid -> right-side 3D Carousel + left category list
  .to(heroSplit, { autoAlpha: 0, y: -24, duration: 0.45, ease: 'power2.in' }, 5.05)
  .to(heroStage.state, { showcaseMorph: 1, duration: 1.45, ease: 'sine.inOut' }, 5.15)
  .fromTo(heroShowcase, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power3.out' }, 6.1)
  // Phase 7: Scroll through all 7 preset categories (Carousels -> Rings -> Grids -> Rolls -> Fields -> Reveals -> Trails)
  .to(heroStage.state, { showcaseIdx: 6, duration: 4.8, ease: 'none' }, 6.85)
  // Phase 8: Fade out left category list & morph cards into centered fanned deck
  .to(heroShowcase, { autoAlpha: 0, y: -40, duration: 0.65, ease: 'power2.inOut' }, 11.75)
  .to(heroStage.state, { stackMorph: 1, duration: 1.55, ease: 'sine.inOut' }, 11.8)
  // Phase 9: Big difference-blended headline slides in from the right across the stacked deck and completely out the left
  .set(heroBanner, { autoAlpha: 1 }, 12.1)
  .fromTo(heroBannerText, { x: () => innerWidth * 1.05, xPercent: 0 }, { x: 0, xPercent: -105, duration: 3.1, ease: 'none' }, 12.15)
  .set(heroBanner, { autoAlpha: 0 }, 15.26)
  // Phase 10: Expand centered deck into full-screen "Distort anything" GPU poster wall + HUD
  .to(heroStage.state, { distortMorph: 1, duration: 1.35, ease: 'sine.inOut' }, 15.5)
  .fromTo(heroDistort, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 16.35)
  // Phase 11: Glide across giant posters while cycling Barrel Bend -> Prism -> Pincushion Bend
  .to(heroStage.state, { distortPan: 1.0, duration: 4.1, ease: 'none' }, 16.4)
  // Phase 12: Seamless hyper-warp rainbow tunnel handoff directly into the 3D silver-titanium phones (zero divider seam!)
  .to(heroDistort, { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 20.3)
  .fromTo(devicesStageEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.75, ease: 'power2.inOut' }, 20.85)
  .to(devicesStage.state, { progress: 1, duration: 4.4, ease: 'none' }, 20.75)
  // Phase 13: Flanking phones glide out, middle phone comes closer & gently bounces with "On every -> device" copy
  .to(devicesStage.state, { solo: 1, duration: 1.8, ease: 'sine.inOut' }, 25.4)
  .fromTo(devicesCopy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }, 26.25)
  // Hold cleanly on the floating bouncing phone before releasing to Export
  .to({}, { duration: 1.1 }, 27.3);

// Allow clicking any preset title in the left list to smoothly scroll right to that formation
scItems.forEach((el, idx) => {
  el.addEventListener('click', () => {
    const st = heroTl.scrollTrigger;
    if (!st) return;
    const totalDur = heroTl.duration();
    const targetTime = 6.85 + (idx / 6) * 4.8;
    const targetY = st.start + (st.end - st.start) * (targetTime / totalDur);
    lenis.scrollTo(targetY, { duration: 1.4, easing: (x) => 1 - Math.pow(1 - x, 4) });
  });
});

/* ---------- reveals ---------- */
const heroItems = [];
document.querySelectorAll('[data-reveal]').forEach((el) => {
  const mode = el.dataset.reveal;
  const parts = split(el, { chars: mode === 'hero-chars' });
  gsap.set(parts, { yPercent: reduced ? 0 : 115 });
  if (mode.startsWith('hero')) {
    heroItems.push({ el, parts, mode });
    return;
  }
  ScrollTrigger.create({
    trigger: el, start: 'top 88%', once: true,
    onEnter: () => gsap.to(parts, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.03 }),
  });
});
document.documentElement.classList.add('is-ready');

const heroIn = () => {
  heroItems.forEach(({ parts, mode }, i) => {
    gsap.to(parts, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: mode === 'hero-chars' ? 0.025 : 0.02, delay: i * 0.08 });
  });
  gsap.to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.15, delay: 0.3 });
  gsap.to(heroStage.state, { gate: 1, duration: reduced ? 0 : 1.5, ease: 'expo.out', delay: 0.15 });
};

/* ---------- export jelly ---------- */
{
  const card = document.getElementById('jelly');
  const ring = document.getElementById('ring');
  const txt = document.getElementById('ringText');
  const p = { v: 0 };
  ScrollTrigger.create({
    trigger: card, start: 'top 80%', once: true,
    onEnter: () => {
      gsap.from(card, { scale: 0.6, yPercent: 20, duration: 1.4, ease: 'elastic.out(1, 0.32)' });
      gsap.to(p, { v: 1, duration: 2.4, ease: 'power2.inOut', delay: 0.3, onUpdate: () => {
        ring.style.strokeDashoffset = 276.46 * (1 - p.v);
        txt.textContent = `${Math.round(p.v * 100)}%`;
      } });
    },
  });
  let lx = 0, ly = 0, down = false, ox = 0, oy = 0;
  const to = gsap.quickTo(card, 'x', { duration: 0.35, ease: 'power3.out' });
  const toY = gsap.quickTo(card, 'y', { duration: 0.35, ease: 'power3.out' });
  card.addEventListener('pointerdown', (e) => { down = true; lx = e.clientX; ly = e.clientY; card.setPointerCapture(e.pointerId); card.style.cursor = 'grabbing'; });
  card.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    ox += dx; oy += dy;
    to(ox * 0.5); toY(oy * 0.5);
    gsap.to(card, { skewX: gsap.utils.clamp(-14, 14, -dx * 0.6), scaleX: 1 + Math.min(Math.abs(dx) * 0.006, 0.12), scaleY: 1 - Math.min(Math.abs(dx) * 0.003, 0.06), duration: 0.2, overwrite: 'auto' });
  });
  const release = () => {
    if (!down) return;
    down = false; ox = oy = 0; card.style.cursor = '';
    gsap.to(card, { x: 0, y: 0, skewX: 0, scaleX: 1, scaleY: 1, duration: 1.4, ease: 'elastic.out(1, 0.28)', overwrite: 'auto' });
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);
  card.querySelectorAll('.export__pills span').forEach((s) => s.addEventListener('pointerenter', () => gsap.fromTo(s, { scale: 1.25 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.35)' })));
}

/* ---------- pricing: digit rolls + animated toggle ---------- */
{
  const cols = [];
  document.querySelectorAll('.digits').forEach((wrap) => {
    const len = Math.max(wrap.dataset.m.length, wrap.dataset.y.length);
    const cells = [];
    for (let i = 0; i < len; i++) {
      const d = document.createElement('span'); d.className = 'digit';
      const s = document.createElement('span'); s.className = 'digit__strip';
      for (let n = 0; n < 10; n++) { const x = document.createElement('span'); x.textContent = n; s.append(x); }
      d.append(s); wrap.append(d); cells.push(s);
    }
    cols.push({ wrap, cells });
  });
  const setPrice = (mode, instant) => cols.forEach(({ wrap, cells }) => {
    const str = wrap.dataset[mode].padStart(cells.length, ' ');
    cells.forEach((s, i) => {
      const ch = str[i];
      s.parentElement.style.display = ch === ' ' ? 'none' : '';
      if (ch !== ' ') gsap.to(s, { yPercent: -Number(ch) * 10, duration: instant ? 0 : 1, ease: 'power3.out', delay: i * 0.05, overwrite: 'auto' });
    });
  });
  setPrice('m', true);
  const toggle = document.getElementById('toggle');
  const btns = [...toggle.querySelectorAll('button')];
  const pill = toggle.querySelector('i');
  const place = (btn, instant) => gsap.to(pill, { x: btn.offsetLeft - 4, width: btn.offsetWidth, duration: instant ? 0 : 0.7, ease: 'elastic.out(1, 0.55)' });
  place(btns[0], true);
  document.fonts?.ready.then(() => place(toggle.querySelector('.is-on'), true));
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.classList.toggle('is-on', x === b));
    place(b); setPrice(b.dataset.bill === 'year' ? 'y' : 'm');
  }));
  ScrollTrigger.create({ trigger: '#plans', start: 'top 85%', once: true, onEnter: () => gsap.from('.plan', { y: 80, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 }) });
}

/* ---------- marquees: speed + direction react to scroll velocity ---------- */
{
  const rows = [...document.querySelectorAll('.marquee')].map((el) => {
    const track = el.firstElementChild;
    return { track, dir: Number(el.dataset.speed), x: 0, half: 0 };
  });
  const measure = () => rows.forEach((r) => (r.half = r.track.scrollWidth / 2));
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  gsap.ticker.add((_, dtMs) => {
    const dt = dtMs / 1000;
    const v = lenis.velocity || 0;
    rows.forEach((r) => {
      // always travels in its own direction; scroll speed adds boost, scrolling up reverses briefly
      r.x += r.dir * (70 + Math.abs(v) * 14) * dt * (v < -0.5 ? -0.6 : 1);
      if (r.half) r.x = ((r.x % r.half) + r.half) % r.half; // wrap in [0, half)
      const x = r.dir > 0 ? -r.x : r.x - r.half;
      gsap.set(r.track, { x, skewX: gsap.utils.clamp(-8, 8, -v * 0.3) });
    });
  });
}

/* ---------- ruler & boot ---------- */
initRuler(lenis);

runLoader({
  onHeroIn: heroIn,
  onNavIn: () => document.getElementById('nav').classList.add('is-in'),
  onDone: () => { lenis.start(); ScrollTrigger.refresh(); },
});

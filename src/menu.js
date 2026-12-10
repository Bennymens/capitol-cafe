import '@fontsource-variable/inter-tight';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { split, initRollLinks, initButtons, initMobileNav, reduced } from './ui.js';
import { initRuler } from './ruler.js';

gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

initRollLinks();
initButtons();
initMobileNav(lenis);
initRuler(lenis);

/* ---------- menu catalog ---------- */
const DISHES = [
  {
    id: 'jollof',
    cat: 'mains',
    catLabel: 'Mains',
    name: 'Smoky Party Jollof & Charred Chicken',
    price: '$28',
    img: '/cards/dish-1.jpg',
    desc: 'Long-grain jasmine rice slow-braised in wood-fired tomato-pepper reduction, paired with spiced charred chicken, golden kelewele, and house black shito.',
    tags: ['Signature', 'Halal', 'Spicy Option'],
  },
  {
    id: 'waakye',
    cat: 'mains',
    catLabel: 'Mains',
    name: 'Accra Waakye Feast Bowl',
    price: '$26',
    img: '/cards/dish-3.jpg',
    desc: 'Sorghum-leaf infused rice and black-eyed peas served with tender braised beef, soft-boiled egg, ripe avocado, toasted gari, and sweet plantain.',
    tags: ['Chef’s Pick', 'Gluten-Free'],
  },
  {
    id: 'buffet',
    cat: 'platters',
    catLabel: 'Platters',
    name: 'Grand Capitol Buffet & Small Chops',
    price: '$48',
    img: '/cards/dish-5.jpg',
    desc: 'Full hammered-brass chafing spread with spiced beef skewers, mini meat pies, kelewele bites, puff-puff, and seasonal accompaniments for 15+ guests.',
    tags: ['Events', 'Shareable', '15+ Guests'],
  },
  {
    id: 'tasting',
    cat: 'grills',
    catLabel: 'Grills',
    name: 'Chef’s Plated Tasting Course',
    price: '$54',
    img: '/cards/dish-7.jpg',
    desc: 'Seared heritage protein glazed in roasted pepper jus with caramelized plantain purée, micro-herbs, and crispy shallots plated live on site.',
    tags: ['Plated', 'Live Chef'],
  },
  {
    id: 'sobolo',
    cat: 'drinks',
    catLabel: 'Drinks & Sweet',
    name: 'Spiced Hibiscus Sobolo & Pairing Flight',
    price: '$18',
    img: '/cards/dish-8.jpg',
    desc: 'Chilled ruby hibiscus infused with crushed ginger, cloves, pineapple peel, and citrus — served tableside in crystal glassware or mocktail pitchers.',
    tags: ['Zero-Proof', 'Vegan', 'House Brew'],
  },
  {
    id: 'kelewele',
    cat: 'starters',
    catLabel: 'Starters',
    name: 'Ginger-Spiced Kelewele & Peanut Crunch',
    price: '$16',
    img: '/cards/dish-1.jpg',
    desc: 'Crisp caramelized ripe plantain cubes tossed in fresh ginger, cayenne, and star anise, finished with roasted Accra groundnuts.',
    tags: ['Vegan', 'Gluten-Free', 'Starter'],
  },
  {
    id: 'suya',
    cat: 'grills',
    catLabel: 'Grills',
    name: 'Charcoal-Grilled Beef & Shito Skewers',
    price: '$24',
    img: '/cards/dish-5.jpg',
    desc: 'Prime sirloin skewers rubbed in toasted groundnut suya spice, flame-charred over open coals and served with pickled red onions.',
    tags: ['High Protein', 'Dairy-Free'],
  },
  {
    id: 'gala-table',
    cat: 'platters',
    catLabel: 'Platters',
    name: 'Candlelit Gala Family Table',
    price: '$65',
    img: '/cards/dish-8.jpg',
    desc: 'Curated multi-course family-style dinner service with custom menu printing, cocktail pairings, and dedicated Capitol hospitality staff.',
    tags: ['Full Service', 'Custom Menu'],
  },
  {
    id: 'plantain-tart',
    cat: 'drinks',
    catLabel: 'Drinks & Sweet',
    name: 'Caramelized Plantain & Herb Tartlet',
    price: '$15',
    img: '/cards/dish-7.jpg',
    desc: 'Warm spiced plantain & vanilla bean tartlet finished with toasted coconut cream and sea salt flakes.',
    tags: ['Dessert', 'Vegetarian'],
  },
];

/* ---------- text reveals ---------- */
document.querySelectorAll('[data-reveal]').forEach((el) => {
  const mode = el.dataset.reveal;
  const parts = split(el, { chars: mode === 'hero-chars' });
  gsap.set(parts, { yPercent: reduced ? 0 : 115 });
  if (mode.startsWith('hero')) {
    gsap.to(parts, { yPercent: 0, duration: 1.05, ease: 'power4.out', stagger: mode === 'hero-chars' ? 0.022 : 0.018, delay: 0.1 });
  } else {
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(parts, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.03 }),
    });
  }
});
document.documentElement.classList.add('is-ready');

/* ---------- 3D rotating dish spotlight ring ---------- */
const ringWrap = document.getElementById('menuRing');
const spotlightCaption = document.getElementById('spotlightCaption');
const spotDishes = DISHES.slice(0, 6);
const ringCards = spotDishes.map((d, i) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'menu-ring__card';
  card.innerHTML = `<img src="${d.img}" alt="${d.name}" loading="eager" />`;
  card.addEventListener('click', () => openModal(d));
  ringWrap.append(card);
  return { el: card, dish: d, idx: i };
});

let ringAngle = 0;
let activeSpot = 0;
const renderRing = (dt) => {
  if (!reduced) ringAngle += dt * 0.28 + Math.min(Math.abs(lenis.velocity || 0) * 0.002, 0.04);
  const rx = Math.min(innerWidth * 0.28, 300);
  const rz = 160;
  let bestZ = -Infinity, bestIdx = 0;

  ringCards.forEach(({ el, idx }) => {
    const a = (idx / ringCards.length) * Math.PI * 2 + ringAngle;
    const x = Math.sin(a) * rx;
    const z = Math.cos(a) * rz;
    const depth = (z + rz) / (2 * rz); // 0 back .. 1 front
    const scale = 0.62 + depth * 0.44;
    const rotY = (a * 180) / Math.PI;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${(Math.sin(a * 2) * 8).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    el.style.opacity = (0.38 + depth * 0.62).toFixed(3);
    el.style.zIndex = String(Math.round(depth * 100));
    if (z > bestZ) { bestZ = z; bestIdx = idx; }
  });

  if (bestIdx !== activeSpot) {
    activeSpot = bestIdx;
    const d = spotDishes[bestIdx];
    spotlightCaption.querySelector('.ms-cat').textContent = d.catLabel;
    spotlightCaption.querySelector('.ms-name').textContent = d.name;
    spotlightCaption.querySelector('.ms-price').textContent = d.price;
  }
};
gsap.ticker.add((_, dtMs) => renderRing(Math.min(dtMs / 1000, 0.05)));

/* ---------- morphing filter pills & 3D tilt dish grid ---------- */
const grid = document.getElementById('menuGrid');
const filters = document.getElementById('menuFilters');
const filterBtns = [...filters.querySelectorAll('button')];
const filterPill = document.getElementById('filterPill');

const placePill = (btn, instant = false) => {
  gsap.to(filterPill, {
    x: btn.offsetLeft - 5,
    width: btn.offsetWidth,
    duration: instant ? 0 : 0.65,
    ease: 'elastic.out(1, 0.6)',
  });
};
placePill(filterBtns[0], true);
document.fonts?.ready.then(() => placePill(filters.querySelector('.is-on'), true));

const dishEls = DISHES.map((d) => {
  const el = document.createElement('article');
  el.className = 'dish-card';
  el.dataset.cat = d.cat;
  el.innerHTML = `
    <div class="dish-card__media">
      <img src="${d.img}" alt="${d.name}" loading="lazy" />
      <span class="dish-card__badge">${d.catLabel}</span>
    </div>
    <div class="dish-card__info">
      <div class="dish-card__top">
        <h3>${d.name}</h3>
        <span class="dish-card__price">${d.price}</span>
      </div>
      <p>${d.desc}</p>
      <div class="dish-card__tags">${d.tags.map((t) => `<span>${t}</span>`).join('')}</div>
    </div>
  `;
  // Subtle 3D perspective tilt on hover
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: nx * 10, rotateX: -ny * 10, y: -6, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { rotateY: 0, rotateX: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
    });
  }
  el.addEventListener('click', () => openModal(d));
  grid.append(el);
  return el;
});

gsap.from(dishEls, {
  y: 44, opacity: 0, scale: 0.94, duration: 0.85, stagger: 0.06, ease: 'power3.out',
  scrollTrigger: { trigger: grid, start: 'top 86%', once: true },
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle('is-on', b === btn));
    placePill(btn);

    const show = [], hide = [];
    dishEls.forEach((el) => ((cat === 'all' || el.dataset.cat === cat) ? show : hide).push(el));

    gsap.to(hide, {
      opacity: 0, scale: 0.88, y: 16, duration: 0.28, ease: 'power2.in',
      onComplete: () => {
        hide.forEach((el) => (el.style.display = 'none'));
        show.forEach((el) => (el.style.display = ''));
        gsap.fromTo(show,
          { opacity: 0, scale: 0.9, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.55, stagger: 0.05, ease: 'back.out(1.4)', overwrite: 'auto' }
        );
        ScrollTrigger.refresh();
      },
    });
  });
});

/* ---------- morphing dish detail modal & tasting tray ---------- */
const modal = document.getElementById('dishModal');
const modalCard = document.getElementById('dishModalCard');
const trayBar = document.getElementById('trayBar');
const trayCount = document.getElementById('trayCount');
let currentDish = null;
const tray = [];

function openModal(d) {
  currentDish = d;
  document.getElementById('dmImg').src = d.img;
  document.getElementById('dmImg').alt = d.name;
  document.getElementById('dmCat').textContent = d.catLabel;
  document.getElementById('dmTitle').textContent = d.name;
  document.getElementById('dmDesc').textContent = d.desc;
  document.getElementById('dmPrice').textContent = `${d.price} / guest`;
  document.getElementById('dmTags').innerHTML = d.tags.map((t) => `<span>${t}</span>`).join('');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  gsap.fromTo(modalCard, { scale: 0.86, y: 32, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' });
}

const closeModal = () => {
  gsap.to(modalCard, {
    scale: 0.92, y: 18, opacity: 0, duration: 0.25, ease: 'power2.in',
    onComplete: () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    },
  });
};
document.getElementById('dishClose').addEventListener('click', closeModal);
document.getElementById('dishBackdrop').addEventListener('click', closeModal);

document.getElementById('dmAdd').addEventListener('click', () => {
  if (!currentDish) return;
  tray.push(currentDish.name);
  trayCount.textContent = `${tray.length} ${tray.length === 1 ? 'dish' : 'dishes'} selected`;
  trayBar.classList.add('is-on');
  trayBar.setAttribute('aria-hidden', 'false');
  closeModal();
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

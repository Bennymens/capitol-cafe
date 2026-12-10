import { gsap } from 'gsap';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Split an element's text into masked words (and optionally chars), preserving inline children. */
export function split(el, { chars = false } = {}) {
  const inner = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(' ');
          const w = document.createElement('span');
          w.className = 'w';
          const wi = document.createElement('span');
          wi.className = 'wi';
          if (chars) {
            [...part].forEach((c) => {
              const ch = document.createElement('span');
              ch.className = 'ch';
              ch.textContent = c;
              wi.append(ch);
            });
            inner.push(...wi.children);
          } else {
            wi.textContent = part;
            inner.push(wi);
          }
          w.append(wi);
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('hero__marquee')) {
        walk(n);
      }
    });
  };
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
  return inner;
}

/** Roll link: per-character vertical roll between two stacked copies of the label. */
export function initRollLinks(root = document) {
  const cfg = {
    stagger: 0.025,
    come: { duration: 0.7, ease: 'back.out(1.7)' },
    go: { duration: 0.45, ease: 'power3.out' },
    away: 135,
    stretch: 1.3,
  };
  root.querySelectorAll('[data-roll]').forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = '';
    el.classList.add('roll');
    const sr = Object.assign(document.createElement('span'), { className: 'sr', textContent: text });
    const make = () => {
      const line = document.createElement('span');
      line.className = 'roll__line';
      line.setAttribute('aria-hidden', 'true');
      [...text].forEach((c) => {
        const s = document.createElement('span');
        s.className = 'roll__char';
        s.textContent = c === ' ' ? '\u00a0' : c;
        line.append(s);
      });
      return line;
    };
    const now = make();
    const next = make();
    next.classList.add('roll__line--next');
    el.append(sr, now, next);
    const a = [...now.children];
    const b = [...next.children];
    gsap.set(a, { transformOrigin: '50% 100%', force3D: false });
    gsap.set(b, { transformOrigin: '50% 0%', force3D: false, yPercent: cfg.away, scaleY: cfg.stretch });
    const run = (over) => {
      if (reduced) return;
      const [out, inn] = over ? [a, b] : [b, a];
      const outTo = over ? { yPercent: -cfg.away, scaleY: cfg.stretch } : { yPercent: cfg.away, scaleY: cfg.stretch };
      gsap.to(out, { ...outTo, ...cfg.go, stagger: cfg.stagger, overwrite: 'auto' });
      gsap.to(inn, { yPercent: 0, scaleY: 1, ...cfg.come, stagger: cfg.stagger, overwrite: 'auto' });
    };
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && run(true));
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && run(false));
    el.addEventListener('focus', () => run(true));
    el.addEventListener('blur', () => run(false));
  });
}

/** Spring "pull" button: the skin's edge stretches toward the pointer and snaps back elastically. */
export function initButtons(root = document) {
  const pull = { s: 8, m: 10, l: 12 };
  root.querySelectorAll('[data-btn]').forEach((btn) => {
    const skin = btn.querySelector('.btn__skin');
    const label = btn.querySelector('.btn__label');
    const arrow = btn.querySelector('.btn__arrow');
    const size = btn.classList.contains('btn--l') ? 'l' : btn.classList.contains('btn--s') ? 's' : 'm';
    const u = { start: 0, end: 0 };
    const apply = () => {
      btn.style.setProperty('--pull-start', u.start.toFixed(2));
      btn.style.setProperty('--pull-end', u.end.toFixed(2));
    };
    const spring = (k) => gsap.to(u, { [k]: 0, duration: 0.75, ease: 'elastic.out(1, 0.32)', onUpdate: apply, overwrite: 'auto' });
    btn.addEventListener('pointerenter', (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const fromLeft = e.clientX - r.left < r.width / 2;
      gsap.killTweensOf(u);
      u.start = u.end = 0;
      u[fromLeft ? 'start' : 'end'] = pull[size];
      apply();
      spring(fromLeft ? 'start' : 'end');
      if (arrow) gsap.fromTo(arrow, { x: -6 }, { x: 0, duration: 0.5, ease: 'back.out(2)' });
      gsap.fromTo(label, { x: fromLeft ? 4 : -4 }, { x: 0, duration: 0.75, ease: 'elastic.out(1, 0.4)' });
    });
    btn.addEventListener('pointerleave', (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const toLeft = e.clientX - r.left < r.width / 2;
      u.start = u.end = 0;
      u[toLeft ? 'start' : 'end'] = -pull[size] * 0.5;
      apply();
      spring(toLeft ? 'start' : 'end');
    });
    btn.addEventListener('pointerdown', () => gsap.to(skin, { scale: 0.96, duration: 0.15, ease: 'power2.out' }));
    addEventListener('pointerup', () => gsap.to(skin, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }));
  });
}

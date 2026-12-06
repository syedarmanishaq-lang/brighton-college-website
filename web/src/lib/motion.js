/* Motion upgrade (preview) — GSAP + ScrollTrigger + Lenis.
   Motion only: no layout, content, colour or copy changes.
   Fail-safe design (same discipline as the reference motion system):
   - Nothing is hidden by CSS. GSAP sets initial states only when it
     runs, so if JS fails the site is exactly as before.
   - prefers-reduced-motion disables everything (no Lenis, no
     triggers, no curtain, no Ken Burns, no magnetic).
   - Lenis runs on desktop (fine pointer, >= 1024px) only; mobile
     keeps native scroll.
   - All setup is idempotent and re-runs on route change + DOM
     mutations, so async content (news, gallery, faculty) is covered.
   - Route changes kill page-level triggers so nothing leaks across
     pages. The progress-bar trigger survives (id 'progress'). */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis = null;
let inited = false;
let reduced = false;
let observer = null;
let resizeTimer = 0;
let scanTimer = 0;
let heroDoneFor = '';
let heroTl = null;
let galleryCount = -1;
let galleryTween = null;
let firstNav = true;

const DESKTOP = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
const FINE_POINTER = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
const IS_REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Lenis ---------- */
function startLenis() {
  if (lenis) return;
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}
function destroyLenis() {
  if (!lenis) return;
  lenis.destroy();
  lenis = null;
  delete window.__lenis;
}

/* ---------- Word splitting (hero title + quotes) ----------
   Splits text nodes into per-word spans, keeping <br> and inline
   elements (e.g. the gold italic span in the hero title) intact.
   Urdu is safe: words are split at spaces only, so the cursive
   joining inside each word is untouched. */
function splitWords(el, cls) {
  if (!el) return;
  if (el.dataset.split === cls && el.querySelector(`.${cls}`)) return; // already split
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        String(child.textContent).split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
          const s = document.createElement('span');
          s.className = cls;
          s.textContent = part;
          frag.append(s);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  el.dataset.split = cls;
}
function unwrapWords(el, cls) {
  if (!el) return;
  el.querySelectorAll(`.${cls}`).forEach((s) => s.replaceWith(document.createTextNode(s.textContent)));
  el.normalize();
  delete el.dataset.split;
}

/* ---------- Hero intro (Home only, runs once per page view) ---------- */
function setupHero() {
  const hero = document.querySelector('.hero-v2');
  if (!hero) return;
  const key = `${window.location.pathname}|${document.documentElement.lang}`;
  if (heroDoneFor === key) return;
  heroDoneFor = key;
  const title = hero.querySelector('.hero-v2-title');
  splitWords(title, 'hw');
  const words = hero.querySelectorAll('.hero-v2-title .hw');
  if (heroTl) heroTl.kill();
  heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const eyebrow = hero.querySelector('.hero-v2-eyebrow');
  const proof = hero.querySelector('.hero-v2-proof');
  const actions = hero.querySelectorAll('.hero-v2-actions .btn');
  const facts = hero.querySelectorAll('.hero-v2-fact');
  if (eyebrow) heroTl.from(eyebrow, { y: 14, autoAlpha: 0, duration: 0.6 }, 0.05);
  if (words.length) heroTl.from(words, { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.05 }, 0.12);
  if (proof) heroTl.from(proof, { y: 16, autoAlpha: 0, duration: 0.6 }, 0.35);
  if (actions.length) heroTl.from(actions, { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, 0.45);
  if (facts.length) heroTl.from(facts, { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.07 }, 0.55);
}

/* ---------- Scroll reveals ---------- */
function setupReveals(main) {
  main.querySelectorAll('[data-reveal]:not([data-rv-done])').forEach((el) => {
    el.setAttribute('data-rv-done', '');
    gsap.from(el, {
      y: 26, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  main.querySelectorAll('[data-reveal-stagger]:not([data-rv-done])').forEach((group) => {
    // Children with their own entrance animation keep it (no double motion).
    const kids = [...group.children].filter((c) => !c.matches('.pinned, .fac-card'));
    if (!kids.length) return; // empty for now (async) — retry on the next scan
    group.setAttribute('data-rv-done', '');
    gsap.from(kids, {
      y: 24, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: group, start: 'top 88%', once: true },
    });
  });
}

/* ---------- Word-by-word scroll-lit quotes ---------- */
function setupQuoteWords(main) {
  main.querySelectorAll('.principal-quote, .quote-box').forEach((el) => {
    if (el.dataset.qwDone && el.querySelector('.mw')) return;
    splitWords(el, 'mw');
    el.dataset.qwDone = '1';
    const words = el.querySelectorAll('.mw');
    if (!words.length) return;
    gsap.to(words, {
      opacity: 1, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: 0.6 },
    });
  });
}

/* ---------- Magnetic + text-roll CTAs (fine pointer only) ----------
   gsap-performance: quickTo reuses one tween per property instead of
   creating a new tween on every mousemove; the button rect is read
   once per hover (mouseenter) instead of per mousemove, so no
   read/write layout thrashing. Press feedback (micro-interaction
   spec): subtle scale-down on pointerdown, spring back on release. */
const magState = new WeakMap();
function onMagEnter(e) {
  const btn = e.currentTarget;
  // Interrupt any elastic return still running (interruptible motion);
  // quickTo resumes from the button's current x/y, so no jump.
  gsap.killTweensOf(btn, 'x,y');
  let st = magState.get(btn);
  if (!st) {
    st = {
      xTo: gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' }),
      yTo: gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' }),
      rect: null,
      rectAt: 0,
    };
    magState.set(btn, st);
  }
  st.rect = btn.getBoundingClientRect();
  st.rectAt = performance.now();
}
function onMagMove(e) {
  const st = magState.get(e.currentTarget);
  if (!st || !st.rect) return;
  // Re-read the rect at most twice a second: keeps the pull correct
  // if the page scrolled/resized mid-hover, without a layout read
  // on every mousemove.
  const now = performance.now();
  if (now - st.rectAt > 500) {
    st.rect = e.currentTarget.getBoundingClientRect();
    st.rectAt = now;
  }
  const r = st.rect;
  const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  st.xTo(x * 6);
  st.yTo(y * 5);
}
function onMagLeave(e) {
  const btn = e.currentTarget;
  magState.delete(btn); // quickTo rebuilt on next enter; elastic return runs instead
  gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
  gsap.to(btn, { scale: 1, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
}
function onMagDown(e) {
  gsap.to(e.currentTarget, { scale: 0.97, duration: 0.15, ease: 'power2.out', overwrite: 'auto' });
}
function onMagUp(e) {
  gsap.to(e.currentTarget, { scale: 1, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
}
function setupCtas() {
  if (!FINE_POINTER()) return;
  document.querySelectorAll(
    '.hero-v2-actions .btn, .cta-visit .btn, .nav-cta, .top-cta .btn',
  ).forEach((btn) => {
    if (btn.dataset.ctaDone) return;
    btn.dataset.ctaDone = '1';
    btn.classList.add('btn-roll');
    if (!btn.querySelector('.roll')) {
      const roll = document.createElement('span');
      roll.className = 'roll';
      const a = document.createElement('span');
      const b = document.createElement('span');
      b.setAttribute('aria-hidden', 'true');
      while (btn.firstChild) a.appendChild(btn.firstChild);
      b.innerHTML = a.innerHTML;
      roll.appendChild(a);
      roll.appendChild(b);
      btn.appendChild(roll);
    }
    btn.addEventListener('mouseenter', onMagEnter);
    btn.addEventListener('mousemove', onMagMove);
    btn.addEventListener('mouseleave', onMagLeave);
    btn.addEventListener('pointerdown', onMagDown);
    btn.addEventListener('pointerup', onMagUp);
    btn.addEventListener('pointercancel', onMagUp);
  });
}

/* ---------- Spotlight hover light on cards (fine pointer only) ---------- */
function setupSpotlight(main) {
  if (!FINE_POINTER()) return;
  main.querySelectorAll(
    '.prog-card, .news-card, .event-card, .card, .g-item, .stat-band-item, .visit-card',
  ).forEach((el) => el.classList.add('spot'));
  if (!document.documentElement.dataset.spotBound) {
    document.documentElement.dataset.spotBound = '1';
    document.addEventListener('mousemove', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('.spot') : null;
      if (!t) return;
      const r = t.getBoundingClientRect();
      if (!r.width || !r.height) return;
      t.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      t.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    }, { passive: true });
  }
}

/* ---------- Gallery: pinned horizontal scroll (desktop only) ---------- */
function teardownGallery() {
  let did = false;
  if (galleryTween) {
    if (galleryTween.scrollTrigger) galleryTween.scrollTrigger.kill();
    galleryTween.kill();
    galleryTween = null;
    did = true;
  }
  const pinned = document.querySelectorAll('.hscroll-on');
  if (pinned.length) { pinned.forEach((s) => s.classList.remove('hscroll-on')); did = true; }
  const grid = document.querySelector('.gallery-grid');
  if (grid) gsap.set(grid, { clearProps: 'transform' });
  return did;
}
function setupGallery(main) {
  const section = main.querySelector('[data-hscroll]');
  if (!section) { const d = teardownGallery(); galleryCount = -1; return d; }
  if (!DESKTOP() || IS_REDUCED()) { const d = teardownGallery(); galleryCount = -1; return d; }
  const grid = section.querySelector('.gallery-grid');
  if (!grid) return false;
  const count = grid.children.length;
  if (count === galleryCount && galleryTween) return false; // already built for this content
  galleryCount = count;
  teardownGallery();
  if (count < 2) return false;
  section.classList.add('hscroll-on');
  galleryTween = gsap.to(grid, {
    x: () => -(grid.scrollWidth - document.documentElement.clientWidth + 32),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.max(0, grid.scrollWidth - document.documentElement.clientWidth + 400)}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  return true;
}

/* ---------- Page setup (idempotent; re-runs on route change + DOM changes) ----------
   ScrollTrigger.refresh() runs only when this scan actually changed
   something (new triggers, or a gallery pin built/torn down) — the
   gsap-performance rule: refresh on real layout change, debounced,
   never on every scan. */
export function setupPage() {
  if (!inited || reduced) return;
  const main = document.getElementById('main');
  if (!main) return;
  const before = ScrollTrigger.getAll().length;
  setupHero();
  setupReveals(main);
  setupQuoteWords(main);
  setupCtas();
  setupSpotlight(main);
  const galleryChanged = setupGallery(main);
  if (galleryChanged || ScrollTrigger.getAll().length !== before) ScrollTrigger.refresh();
}

/* ---------- Curtain page transition ---------- */
function playCurtain() {
  const curtain = document.querySelector('.page-curtain');
  if (!curtain) return;
  gsap.killTweensOf(curtain);
  gsap.set(curtain, { visibility: 'visible', yPercent: 0 });
  gsap.to(curtain, {
    yPercent: -101, duration: 0.65, ease: 'power3.inOut', delay: 0.1,
    onComplete: () => gsap.set(curtain, { visibility: 'hidden' }),
  });
}

/* ---------- Route change (called from MotionManager, layout effect = before paint) ---------- */
export function onRouteChange() {
  if (!inited || reduced) { window.scrollTo(0, 0); return; }
  if (firstNav) { firstNav = false; return; } // first mount: no curtain, no scroll jump
  if (heroTl) heroTl.kill();
  ScrollTrigger.getAll().forEach((t) => { if (!t.vars || t.vars.id !== 'progress') t.kill(); });
  teardownGallery();
  galleryCount = -1;
  heroDoneFor = '';
  playCurtain();
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
  requestAnimationFrame(() => { setupPage(); });
}

/* ---------- Reduced-motion preference flips mid-session ---------- */
function onReducedChange() {
  const now = IS_REDUCED();
  if (now === reduced) return;
  reduced = now;
  if (now) {
    destroyLenis();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    if (galleryTween) { galleryTween.kill(); galleryTween = null; }
    document.querySelectorAll('.hscroll-on').forEach((s) => s.classList.remove('hscroll-on'));
    gsap.set('[data-reveal], [data-reveal-stagger] > *', { clearProps: 'all' });
    gsap.set('.btn-roll, .gallery-grid', { clearProps: 'transform' });
    document.querySelectorAll('.hero-v2-title, .principal-quote, .quote-box').forEach((el) => {
      unwrapWords(el, 'hw');
      unwrapWords(el, 'mw');
      delete el.dataset.qwDone;
    });
    document.querySelectorAll('.page-curtain').forEach((c) => gsap.set(c, { visibility: 'hidden' }));
    document.documentElement.classList.remove('js-motion');
    document.documentElement.classList.add('reduced-motion');
  } else {
    document.documentElement.classList.remove('reduced-motion');
    document.documentElement.classList.add('js-motion');
    if (DESKTOP()) startLenis();
    heroDoneFor = '';
    setupPage();
  }
}

/* ---------- Init (once) ---------- */
export function initMotion() {
  if (inited) return;
  reduced = IS_REDUCED();
  if (reduced) {
    document.documentElement.classList.add('reduced-motion');
    return;
  }
  document.documentElement.classList.add('js-motion');
  inited = true;
  if (DESKTOP()) startLenis();
  const bar = document.querySelector('.scroll-progress');
  if (bar) {
    gsap.set(bar, { scaleX: 0 });
    gsap.to(bar, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { id: 'progress', trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    });
  }
  const curtain = document.querySelector('.page-curtain');
  if (curtain) gsap.set(curtain, { yPercent: 101, visibility: 'visible' });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener) {
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', onReducedChange);
  }
  const main = document.getElementById('main');
  if (main && typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(() => {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(setupPage, 300);
    });
    observer.observe(main, { childList: true, subtree: true });
  }
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Crossing the desktop/mobile line rebuilds (or drops) Lenis + gallery.
      if (DESKTOP() && !lenis) startLenis();
      if (!DESKTOP() && lenis) destroyLenis();
      setupPage();
    }, 250);
  });
  setupPage();
}

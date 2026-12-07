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
let firstNav = true;
let wipeObserver = null;
let heroBgZoom = null;
let devHeroBgZoom = null;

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

/* ---------- Hero intro (Home + Developer, runs once per page view) ----------
   Choreography (one entrance per hero, cast before timing):
   - Lead: the title words — first, furthest, staggered 40–50ms (a wave,
     not a metronome: word stagger 0.05, proof 0.03, facts 0.06).
   - Support: eyebrow, proof, actions, facts — overlap the lead, smaller
     moves, same power3.out family, so the hero reads as one gesture.
   - Decoration: crumbs + glow orbs — fade only, no movement.
   The dev title words add a 3D flip-up (rotationX -35, perspective 700)
   so the extruded headline arrives with depth; the home title keeps
   its settled 14px rise. */
function setupHero() {
  const key = `${window.location.pathname}|${document.documentElement.lang}`;
  if (heroDoneFor === key) return;
  const hero = document.querySelector('.hero-v2');
  const dev = document.querySelector('.dev-hero');
  if (!hero && !dev) return;
  heroDoneFor = key;
  if (heroTl) heroTl.kill();
  heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  if (hero) {
    const title = hero.querySelector('.hero-v2-title');
    splitWords(title, 'hw');
    const words = hero.querySelectorAll('.hero-v2-title .hw');
    const proof = hero.querySelector('.hero-v2-proof');
    if (proof) splitWords(proof, 'hw');
    const proofWords = hero.querySelectorAll('.hero-v2-proof .hw');
    const eyebrow = hero.querySelector('.hero-v2-eyebrow');
    const actions = hero.querySelectorAll('.hero-v2-actions .btn');
    const facts = hero.querySelectorAll('.hero-v2-fact');
    if (eyebrow) heroTl.from(eyebrow, { y: 10, autoAlpha: 0, duration: 0.9 }, 0.05);
    if (words.length) heroTl.from(words, { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.04 }, 0.12);
    if (proofWords.length) heroTl.from(proofWords, { y: 10, autoAlpha: 0, duration: 0.8, stagger: 0.03 }, 0.35);
    if (actions.length) heroTl.from(actions, { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.45);
    if (facts.length) heroTl.from(facts, { y: 10, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.55);
  }
  if (dev) {
    const crumbs = dev.querySelector('.crumbs');
    const eyebrow = dev.querySelector('.dev-hero-eyebrow');
    const title = dev.querySelector('.dev-hero-title');
    splitWords(title, 'hw');
    const words = dev.querySelectorAll('.dev-hero-title .hw');
    const proof = dev.querySelector('.dev-hero-proof');
    if (proof) splitWords(proof, 'hw');
    const proofWords = dev.querySelectorAll('.dev-hero-proof .hw');
    const actions = dev.querySelectorAll('.dev-hero-actions .btn');
    const facts = dev.querySelectorAll('.dev-hero-fact');
    if (crumbs) heroTl.from(crumbs, { y: 8, autoAlpha: 0, duration: 0.7 }, 0.05);
    if (eyebrow) heroTl.from(eyebrow, { y: 10, autoAlpha: 0, duration: 0.9 }, 0.08);
    if (words.length) heroTl.from(words, { y: 16, rotationX: -35, autoAlpha: 0, duration: 0.9, stagger: 0.05, transformPerspective: 700 }, 0.14);
    if (proofWords.length) heroTl.from(proofWords, { y: 10, autoAlpha: 0, duration: 0.8, stagger: 0.03 }, 0.38);
    if (actions.length) heroTl.from(actions, { y: 12, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.48);
    if (facts.length) heroTl.from(facts, { y: 10, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.58);
  }
}

/* ---------- Scroll reveals (restrained but visible) ----------
   One clear motion idea per section: a section that contains a
   staggered grid, a word-lit line or a wipe image only fades in —
   its children carry the motion. Plain sections rise gently (28px).
   Grid cards rise 28px with a whisper of scale, cascading at the
   reference 90ms stagger. */
function setupReveals(main) {
  main.querySelectorAll('[data-reveal]:not([data-rv-done])').forEach((el) => {
    el.setAttribute('data-rv-done', '');
    const hasInner = el.querySelector('[data-reveal-stagger], [data-wordlit], .principal-quote, .quote-box, .principal-photo, .news-card-img');
    const tween = hasInner
      ? { autoAlpha: 0, duration: 0.9, ease: 'power3.out' }
      : { y: 28, autoAlpha: 0, duration: 0.9, ease: 'power3.out' };
    gsap.from(el, { ...tween, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  main.querySelectorAll('[data-reveal-stagger]:not([data-rv-done])').forEach((group) => {
    // Children with their own entrance animation keep it (no double motion).
    // Word-lit cards light up instead of rising — one idea per card.
    const kids = [...group.children].filter((c) => !c.matches('.pinned, .fac-card') && !c.querySelector('[data-wordlit]'));
    if (!kids.length) return; // empty for now (async) — retry on the next scan
    group.setAttribute('data-rv-done', '');
    gsap.from(kids, {
      y: 28, scale: 0.985, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger: group, start: 'top 88%', once: true },
      onComplete: () => kids.forEach((k) => { k.dataset.revealed = '1'; }),
    });
  });
}

/* ---------- Word-by-word scroll-lit quotes ---------- */
function setupQuoteWords(main) {
  main.querySelectorAll('.principal-quote, .quote-box, [data-wordlit]').forEach((el) => {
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
  gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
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
    '.hero-v2-actions .btn, .cta-visit .btn, .nav-cta, .top-cta .btn, .dev-hero-actions .btn, .dev-contact-actions .btn',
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
    '.prog-card, .news-card, .event-card, .card, .g-item, .stat-band-item, .visit-card, .dev-service-card, .dev-contact',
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

/* ---------- Image wipe reveals (reference pattern) ----------
   Clip-path wipe, 1.35s, staggered 90ms within each grid — the same
   treatment as Newon/Talism. An IntersectionObserver adds 'in';
   the clip starts as a 1px sliver so nothing ever flashes visible. */
function setupWipes(main) {
  if (!wipeObserver && 'IntersectionObserver' in window) {
    wipeObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); wipeObserver.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  }
  main.querySelectorAll('.principal-photo, .news-card-img, .g-item, .card > img').forEach((el) => {
    if (el.dataset.wipeDone) return;
    el.dataset.wipeDone = '1';
    el.classList.add('wipe');
    const gridChild = el.closest('.grid > *, .news-grid > *, .gallery-grid > *') || el;
    const sibs = gridChild.parentElement ? [...gridChild.parentElement.children] : [];
    const i = Math.max(0, sibs.indexOf(gridChild));
    el.style.setProperty('--stagger', (i % 4) * 90 + 'ms');
    if (wipeObserver) wipeObserver.observe(el);
    else el.classList.add('in');
  });
}

/* ---------- Gentle inner-image parallax (reference pattern) ----------
   The image sits scaled 1.15 inside its overflow-hidden frame and
   drifts -5% to +5% as its frame crosses the viewport (scrubbed).
   One idea per image: the wrapper wipes, the image drifts — never
   both on the same element. */
function setupParallax(main) {
  main.querySelectorAll('.principal-photo img, .news-card-img img, .dev-intro-fig img, .dev-services-fig img, .dev-service-photo img').forEach((img) => {
    if (img.dataset.plxDone) return;
    img.dataset.plxDone = '1';
    img.classList.add('plx-img');
    gsap.set(img, { scale: 1.15 });
    gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- Hero background: slow zoom + scroll parallax ----------
   Real element (not a pseudo) so GSAP can drive it: a 12s breathing
   zoom (scale 1.10 to 1.03) plus a scrubbed 10% drift as the hero
   scrolls away. The layer is inset -20% so the drift never shows a gap.
   Developer hero: same zoom + drift on the photo, plus two more
   parallax layers at different speeds — the glow orbs drift with the
   scroll (orb A down, orb B up) and idle-float sideways, while the
   hero content rises and the 3D headline tilts away (rotationX -10,
   perspective 900) as the hero scrolls off. Three speeds, one scroll. */
function setupHeroBg() {
  const hero = document.querySelector('.hero-v2');
  const bg = hero && hero.querySelector('.hero-bg');
  if (bg && !heroBgZoom) {
    heroBgZoom = gsap.fromTo(bg, { scale: 1.1 }, { scale: 1.03, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(bg, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }
  const dev = document.querySelector('.dev-hero');
  const devBg = dev && dev.querySelector('.dev-hero-bg');
  if (devBg && !devHeroBgZoom) {
    devHeroBgZoom = gsap.fromTo(devBg, { scale: 1.1 }, { scale: 1.03, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(devBg, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: dev, start: 'top top', end: 'bottom top', scrub: true } });
    const inner = dev.querySelector('.dev-hero-inner');
    if (inner) gsap.to(inner, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: dev, start: 'top top', end: 'bottom top', scrub: true } });
    const title = dev.querySelector('.dev-hero-title');
    if (title) gsap.to(title, { rotationX: -10, yPercent: -14, transformPerspective: 900, ease: 'none', scrollTrigger: { trigger: dev, start: 'top top', end: 'bottom top', scrub: true } });
    const orbA = dev.querySelector('.dev-orb-a');
    const orbB = dev.querySelector('.dev-orb-b');
    if (orbA) {
      gsap.to(orbA, { y: 60, ease: 'none', scrollTrigger: { trigger: dev, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(orbA, { x: 24, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    if (orbB) {
      gsap.to(orbB, { y: -50, ease: 'none', scrollTrigger: { trigger: dev, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(orbB, { x: -20, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
  }
}

/* ---------- Card hover lift (fine pointer only, gentle) ----------
   A calm -4px lift, no tilt — the old design note was right that
   floaty hover is AI slop, so this stays small. Only after the
   card's entrance reveal has finished, so a hover can never
   interrupt (and strand) the reveal tween. */
function setupCardLift(main) {
  if (!FINE_POINTER()) return;
  main.querySelectorAll('.prog-card, .news-card, .event-card, .card').forEach((el) => {
    if (el.dataset.liftDone) return;
    el.dataset.liftDone = '1';
    el.addEventListener('mouseenter', () => {
      if (!el.dataset.revealed) return;
      gsap.to(el, { y: -4, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('mouseleave', () => {
      if (!el.dataset.revealed) return;
      gsap.to(el, { y: 0, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
    });
  });
}

/* ---------- Developer service cards + intro photo: 3D tilt + lift (fine pointer only) ----------
   Pointer-driven 3D tilt (rotateX/rotateY, max 5deg — restrained, the
   card stays readable) with a -4px lift, driven by quickTo so the
   pointer can move freely without spawning a tween per mousemove.
   The card's photo zooms gently on hover (scale 1.15 to 1.26) while
   the card tilts — photo and card move as one object.
   The rect is read once per hover (mouseenter), not per mousemove.
   Only after the card's entrance reveal finished, so a hover can
   never interrupt (and strand) the reveal tween. Reduced motion
   never reaches here (setupPage is gated). */
const tiltState = new WeakMap();
function setupDevTilt(main) {
  if (!FINE_POINTER()) return;
  main.querySelectorAll('.dev-service-card, .dev-intro-fig').forEach((el) => {
    if (el.dataset.tiltDone) return;
    el.dataset.tiltDone = '1';
    gsap.set(el, { transformPerspective: 800 });
    const photo = el.querySelector('.dev-service-photo img');
    const st = {
      rxTo: gsap.quickTo(el, 'rotationX', { duration: 0.4, ease: 'power3.out' }),
      ryTo: gsap.quickTo(el, 'rotationY', { duration: 0.4, ease: 'power3.out' }),
      rect: null,
    };
    tiltState.set(el, st);
    el.addEventListener('mouseenter', () => {
      if (!el.dataset.revealed) return;
      st.rect = el.getBoundingClientRect();
      gsap.to(el, { y: -4, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
      if (photo) gsap.to(photo, { scale: 1.26, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('mousemove', (e) => {
      if (!el.dataset.revealed) return;
      if (!st.rect) st.rect = el.getBoundingClientRect(); // hover began mid-reveal: rect was never read
      const r = st.rect;
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      st.ryTo(px * 10);
      st.rxTo(-py * 10);
    });
    el.addEventListener('mouseleave', () => {
      st.rxTo(0);
      st.ryTo(0);
      if (photo) gsap.to(photo, { scale: 1.15, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(el, { y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    });
  });
}

/* ---------- Developer hero: animated code-glyph layer ----------
   Five faint monospace columns drifting slowly at different speeds
   (yoyo) with a slow opacity breathe, plus a scroll parallax at its
   own speed between the photo and the content. No green, no falling
   rain — restrained, premium. Reduced motion never reaches here. */
function setupDevCodeLayer() {
  const layer = document.querySelector('.dev-code-layer');
  if (!layer || layer.dataset.codeDone) return;
  layer.dataset.codeDone = '1';
  layer.querySelectorAll('.dev-code-col').forEach((col, i) => {
    gsap.to(col, { y: (i % 2 ? -34 : 34), duration: 14 + i * 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(col, { opacity: 0.55, duration: 6 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  gsap.to(layer, { yPercent: -6, ease: 'none',
    scrollTrigger: { trigger: '.dev-hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ---------- Developer page: page-wide depth + scroll motion ----------
   Every section carries its own layer of the same choreography, so
   no part of the page feels dead while scrolling — but everything
   stays restrained (one idea per section, transform/opacity only):
   - Intro: the text drifts slower than the photo (parallax); the
     photo parallaxes on scroll, tilts on hover, and settles in with
     a whisper of rotationX.
   - Services: the wide image parallaxes; the grid drifts at its own
     speed; icons drift against their cards; cards settle in with a
     whisper of rotationX (3D entrance, once).
   - Contact: children stagger in with the same 3D settle; the bg
     photo, glow and orbs parallax at three speeds.
   Reduced motion never reaches here (setupPage is gated). */
function setupDevSections(main) {
  const introText = main.querySelector('.dev-intro-text');
  if (introText && !introText.dataset.dpDone) {
    introText.dataset.dpDone = '1';
    gsap.fromTo(introText, { yPercent: 3 }, { yPercent: -3, ease: 'none',
      scrollTrigger: { trigger: '.dev-intro', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  const introFig = main.querySelector('.dev-intro-fig');
  if (introFig && !introFig.dataset.settleDone) {
    introFig.dataset.settleDone = '1';
    gsap.from(introFig, { rotationX: 5, transformPerspective: 900, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: introFig, start: 'top 88%', once: true } });
  }
  const svcFig = main.querySelector('.dev-services-fig');
  if (svcFig && !svcFig.dataset.settleDone) {
    svcFig.dataset.settleDone = '1';
    gsap.from(svcFig, { rotationX: 5, transformPerspective: 900, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: svcFig, start: 'top 88%', once: true } });
  }
  const grid = main.querySelector('.dev-services-grid');
  if (grid && !grid.dataset.dpDone) {
    grid.dataset.dpDone = '1';
    gsap.fromTo(grid, { yPercent: 4 }, { yPercent: -4, ease: 'none',
      scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(grid.children, { rotationX: 7, transformPerspective: 800, duration: 1.0, ease: 'power3.out', stagger: 0.11,
      scrollTrigger: { trigger: grid, start: 'top 88%', once: true } });
    grid.querySelectorAll('.dev-service-icon').forEach((icon) => {
      gsap.fromTo(icon, { y: -4 }, { y: 4, ease: 'none',
        scrollTrigger: { trigger: icon.closest('.dev-service-card'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
  const contact = main.querySelector('.dev-contact');
  if (contact && !contact.dataset.dpDone) {
    contact.dataset.dpDone = '1';
    const bg = contact.querySelector('.dev-contact-bg');
    if (bg) gsap.fromTo(bg, { yPercent: -8 }, { yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } });
    const glow = contact.querySelector('.dev-contact-glow');
    if (glow) {
      gsap.to(glow, { y: 40, ease: 'none',
        scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to(glow, { x: 30, duration: 10, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    const orbA = contact.querySelector('.dev-contact-orb-a');
    const orbB = contact.querySelector('.dev-contact-orb-b');
    if (orbA) {
      gsap.to(orbA, { y: 50, ease: 'none',
        scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to(orbA, { x: 20, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    if (orbB) {
      gsap.to(orbB, { y: -40, ease: 'none',
        scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to(orbB, { x: -18, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    const kids = contact.querySelectorAll('.dev-contact-inner > *');
    if (kids.length) gsap.from(kids, { rotationX: 5, transformPerspective: 800, duration: 0.9, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger: contact, start: 'top 85%', once: true } });
  }
}

/* ---------- Gallery: NO pinned horizontal scroll (owner order, 6 Dec 2026) ----------
   The desktop pinned strip is removed entirely — the owner did not like
   the one-line gallery on laptop. The gallery is a normal multi-row
   grid on ALL screens (like mobile), and its items enter with the
   wipe-reveal cascade as you scroll through it (see setupWipes).
   There is no pin, no pin spacer, no progress bar / counter. */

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
  setupWipes(main);
  setupParallax(main);
  setupHeroBg();
  setupDevCodeLayer();
  setupDevSections(main);
  setupCtas();
  setupSpotlight(main);
  setupCardLift(main);
  setupDevTilt(main);
  if (ScrollTrigger.getAll().length !== before) ScrollTrigger.refresh();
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
  if (heroBgZoom) { heroBgZoom.kill(); heroBgZoom = null; }
  if (devHeroBgZoom) { devHeroBgZoom.kill(); devHeroBgZoom = null; }
  gsap.killTweensOf('.dev-orb-a, .dev-orb-b, .dev-code-col, .dev-code-layer, .dev-contact-orb-a, .dev-contact-orb-b, .dev-contact-glow');
  gsap.set('.hero-bg', { clearProps: 'transform' });
  gsap.set('.dev-hero-bg, .dev-hero-inner, .dev-hero-title, .dev-orb-a, .dev-orb-b, .dev-code-layer, .dev-code-col, .dev-contact-bg, .dev-contact-glow, .dev-contact-orb-a, .dev-contact-orb-b, .dev-services-grid, .dev-service-card, .dev-service-icon, .dev-intro-text, .dev-intro-fig, .dev-services-fig, .dev-contact-inner > *', { clearProps: 'transform' });
  gsap.set('.plx-img', { clearProps: 'transform' });
  ScrollTrigger.getAll().forEach((t) => { if (!t.vars || t.vars.id !== 'progress') t.kill(); });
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
    gsap.set('[data-reveal], [data-reveal-stagger] > *', { clearProps: 'all' });
    gsap.set('.btn-roll, .gallery-grid', { clearProps: 'transform' });
    if (heroBgZoom) { heroBgZoom.kill(); heroBgZoom = null; }
    if (devHeroBgZoom) { devHeroBgZoom.kill(); devHeroBgZoom = null; }
    gsap.killTweensOf('.dev-orb-a, .dev-orb-b, .dev-code-col, .dev-code-layer, .dev-contact-orb-a, .dev-contact-orb-b, .dev-contact-glow');
    gsap.set('.hero-bg, .plx-img', { clearProps: 'transform' });
    gsap.set('.dev-hero-bg, .dev-hero-inner, .dev-hero-title, .dev-orb-a, .dev-orb-b, .dev-code-layer, .dev-code-col, .dev-contact-bg, .dev-contact-glow, .dev-contact-orb-a, .dev-contact-orb-b, .dev-services-grid, .dev-service-card, .dev-service-icon, .dev-intro-text, .dev-intro-fig, .dev-services-fig, .dev-contact-inner > *', { clearProps: 'transform' });
    document.querySelectorAll('.plx-img').forEach((img) => { delete img.dataset.plxDone; });
    document.querySelectorAll('.wipe').forEach((el) => { el.classList.remove('wipe', 'in'); delete el.dataset.wipeDone; });
    document.querySelectorAll('.hero-v2-title, .hero-v2-proof, .dev-hero-title, .dev-hero-proof, .principal-quote, .quote-box, [data-wordlit]').forEach((el) => {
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

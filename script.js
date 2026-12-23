// EBS Home Concept: door-to-switch story (GSAP 3 + ScrollTrigger + Lenis)
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Add ?nolenis to the address to test the story with the browser's own scrolling
const noLenis = /[?&]nolenis\b/.test(location.search);

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function tryLoad(...urls) {
  for (const u of urls) {
    try { await loadScript(u); return true; } catch (e) { /* try the next source */ }
  }
  return false;
}

async function boot() {
  await tryLoad(
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js');
  if (typeof gsap !== 'undefined') await tryLoad(
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js');
  if (!reduce && !noLenis) await tryLoad(
    'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js',
    'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js');
  initFinish();
  initStory();
}

// Finish selector: sets the live preview colour
function initFinish() {
  const btns = $$('[data-finish]');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.finish-preview').forEach(p => p.style.setProperty('--finish', b.dataset.finish));
  }));
  if (btns[0]) btns[0].click();
}

// Stage: doors open (0-35), camera steps through (35-60), zoom to the switch (60-100)
function initStory() {
  const runway = $('.runway');
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || reduce) {
    runway.classList.add('static');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  if (typeof Lenis !== 'undefined' && !noLenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Timeline units: the whole pinned run is 100 units long
  const tl = gsap.timeline({
    scrollTrigger: { trigger: runway, start: 'top top', end: '+=220%', pin: true, scrub: 1, anticipatePin: 1 }
  });
  tl.to('.cue', { opacity: 0, duration: 4 }, 0)
    .to('.half.left', { rotationY: -108, duration: 35, ease: 'power1.inOut' }, 0)
    .to('.half.right', { rotationY: 108, duration: 35, ease: 'power1.inOut' }, 0)
    .to('.half.left', { xPercent: -100, duration: 25, ease: 'power1.in' }, 35)
    .to('.half.right', { xPercent: 100, duration: 25, ease: 'power1.in' }, 35)
    .to('.room-img', { scale: 1.15, duration: 25, ease: 'none' }, 35)
    .to('.room-img', { scale: 2.1, duration: 40, ease: 'power1.inOut' }, 60)
    .fromTo('.spec-card', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 14, ease: 'power1.out' }, 80);
}

boot();

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Load GSAP, ScrollTrigger and Lenis in order, from a backup CDN if one is blocked
const loadScript = src => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = src; s.onload = resolve; s.onerror = reject;
  document.head.appendChild(s);
});
const tryLoad = async (...srcs) => {
  for (const src of srcs) { try { await loadScript(src); return true; } catch (e) {} }
  return false;
};

async function boot() {
  if (typeof gsap === 'undefined') await tryLoad(
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js');
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger === 'undefined') await tryLoad(
    'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js');
  if (typeof Lenis === 'undefined' && !reduce) await tryLoad(
    'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js',
    'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js');
  initStory();
}

function initStory() {
  const story = $('.story');
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || reduce) {
    story.classList.add('static');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // Smooth, draggy scrolling when Lenis is available
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // One scrubbed timeline drives the whole story:
  // door opens -> camera enters the foyer -> toggle flips -> pans to keypad -> dimmer turns -> finale
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: true }
  });
  tl.to('.intro', { opacity: 0, duration: 0.8 }, 0)
    .to('.cue', { opacity: 0, duration: 0.4 }, 0)
    .fromTo('.room', { scale: 1.35 }, { scale: 1, duration: 3.6, ease: 'power1.out' }, 0.4)
    .to('.door', { rotateY: -80, duration: 2.6, ease: 'power2.inOut' }, 0.4)
    .to('.door', { opacity: 0, duration: 0.6 }, 3.0)
    .to('.foyer-glow', { opacity: 1, duration: 1.2 }, 2.4)
    .to('.toggle .knob', { top: '52%', duration: 0.8, ease: 'power2.inOut' }, 3.0)
    .to('.room', { xPercent: -25, duration: 2, ease: 'power1.inOut' }, 4.2)
    .to('.room', { xPercent: -50, duration: 2, ease: 'power1.inOut' }, 7.0)
    .to('.knob-rotary', { rotation: 270, duration: 2, ease: 'power1.inOut' }, 9.2)
    .to('.room', { xPercent: -75, duration: 2, ease: 'power1.inOut' }, 11.4);
}

boot();

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  initClickable();
  initMaster();
}

// Finish selector: updates the live plate preview
function initClickable() {
  $$('.finishes button').forEach(b => b.addEventListener('click', () => {
    $$('.finishes button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelector('.preview-plate').style.setProperty('--finish', b.dataset.finish);
  }));
  $$('.finishes button')[0].classList.add('on');
  // Keypad scenes can be tapped
  $$('.kbtn').forEach(b => b.addEventListener('click', () => b.classList.toggle('lit')));
}

function initMaster() {
  const master = $('.master');
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || reduce) {
    master.classList.add('static');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // Add ?nolenis to the address to test the story with the browser's own scrolling
  const noLenis = /[?&]nolenis\b/.test(location.search);
  if (typeof Lenis !== 'undefined' && !noLenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Beat 1 (0-10%): closed door. Beat 2 (10-25%): lever turns, door swings, camera steps through.
  // Beat 3 (25-85%): camera pans wall to wall; toggle, keypad and dimmer respond.
  // Beat 4 (85-100%): pull back to the finale.
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.master', start: 'top top', end: 'bottom bottom', scrub: true }
  });
  tl.to('.intro', { opacity: 0, duration: 0.8 }, 0.4)
    .to('.cue', { opacity: 0, duration: 0.4 }, 0.6)
    .to('.lever', { rotation: -22, duration: 1, ease: 'power2.inOut' }, 1.0)
    .to('.door', { rotateY: -80, transformPerspective: 1600, duration: 2.4, ease: 'power2.inOut' }, 1.2)
    .to('.door', { opacity: 0, duration: 0.6 }, 3.2)
    .fromTo('.wall', { scale: 1.35 }, { scale: 1, duration: 3.2, ease: 'power1.out' }, 1.0)
    .to('.foyer-glow', { opacity: 1, duration: 1.2 }, 3.0)
    // Stop 1: toggle flips up with a detent, glow stays
    .to('.toggle .knob', { top: '52%', duration: 0.8, ease: 'power2.inOut' }, 4.4)
    // Stop 2: pan to keypad, scenes light up one by one
    .to('.wall', { xPercent: -100, duration: 1.8, ease: 'power1.inOut' }, 5.4)
    .to('.kbtn', { opacity: 1, stagger: 0.35, duration: 0.4 }, 7.0)
    // Stop 3: pan to dimmer, dial turns 0 to 240 degrees, halo brightens 10% to 100%
    .to('.wall', { xPercent: -200, duration: 1.8, ease: 'power1.inOut' }, 8.6)
    .to('.knob-rotary', { rotation: 240, duration: 1.8, ease: 'power1.inOut' }, 10.4)
    .to('.halo', { opacity: 1, duration: 1.8, ease: 'power1.inOut' }, 10.4)
    // Beat 4: pan to finale and pull back
    .to('.wall', { xPercent: -300, duration: 1.8, ease: 'power1.inOut' }, 12.2)
    .to('.wall', { scale: 0.92, duration: 1.6, ease: 'power1.inOut' }, 14.0);
}

boot();

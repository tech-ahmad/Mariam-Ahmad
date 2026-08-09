/* ==========================================================================
   Main orchestration — preloader, scene reveals, interactions
   ========================================================================== */
(function(){
  "use strict";

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-reveal-ready');

  /* ---------------------------------------------------------------------
     Preloader
     --------------------------------------------------------------------- */
  function runPreloader(){
    const preloader = document.getElementById('preloader');
    const finish = () => {
      preloader.classList.add('is-hidden');
      document.body.style.overflow = '';
      initEverything();
    };
    document.body.style.overflow = 'hidden';
    // Give the gold line + text time to play, then reveal the page
    setTimeout(finish, REDUCED_MOTION ? 400 : 2600);
  }

  /* ---------------------------------------------------------------------
     Ambient + atmospheric particles
     --------------------------------------------------------------------- */
  function initAtmosphere(){
    if(!window.LuxuryParticles) return;
    LuxuryParticles.initAmbientCanvas();

    const small = window.innerWidth < 640;

    const introPetals = document.querySelector('#scene-intro .petals-layer');
    LuxuryParticles.spawnPetals(introPetals, small ? 10 : 18);

    const finalePetals = document.querySelector('#scene-finale .petals-layer');
    LuxuryParticles.spawnPetals(finalePetals, small ? 16 : 28);

    const lanternLayer = document.querySelector('#scene-finale .lanterns-layer');
    LuxuryParticles.spawnLanterns(lanternLayer, small ? 5 : 9);

    const finaleMotes = document.querySelector('#scene-finale .motes-layer');
    LuxuryParticles.spawnMotes(finaleMotes, small ? 10 : 18);

    // Rising sparkle motes — verse, quran, prayer (spiritual / reflective scenes)
    document.querySelectorAll('#scene-verse .motes-layer, #scene-quran .motes-layer, #scene-prayer .motes-layer')
      .forEach(layer => LuxuryParticles.spawnMotes(layer, small ? 8 : 14));

    // Soft floating gold orbs — event and countdown scenes
    document.querySelectorAll('#scene-event .orbs-layer, #scene-countdown .orbs-layer')
      .forEach(layer => LuxuryParticles.spawnOrbs(layer, small ? 5 : 9));
  }

  /* ---------------------------------------------------------------------
     Scroll-triggered scene reveals (GSAP if available, else IntersectionObserver)
     --------------------------------------------------------------------- */
  function initReveals(){
    const hasGSAP = window.gsap && window.ScrollTrigger;
    if(hasGSAP){
      gsap.registerPlugin(ScrollTrigger);
      document.querySelectorAll('[data-scene]').forEach(scene => {
        const items = scene.querySelectorAll('.reveal-item');
        if(!items.length) return;
        const stagger = parseFloat(scene.dataset.stagger) || 0.14;
        gsap.set(items, { opacity: 0, y: 28 });
        gsap.to(items, {
          opacity: 1, y: 0,
          duration: 1.1,
          ease: 'power3.out',
          stagger: stagger,
          scrollTrigger: {
            trigger: scene,
            start: 'top 70%',
            once: true
          }
        });
      });
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if(entry.isIntersecting){
            entry.target.querySelectorAll('.reveal-item').forEach((el, i) => {
              el.style.transition = `opacity .9s var(--ease-soft) ${i * 0.12}s, transform .9s var(--ease-soft) ${i * 0.12}s`;
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            });
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      document.querySelectorAll('[data-scene]').forEach(scene => io.observe(scene));
    }
  }

  /* ---------------------------------------------------------------------
     Scene-triggered fireworks (intro + finale)
     --------------------------------------------------------------------- */
  function initFireworksTriggers(){
    if(!window.LuxuryParticles) return;
    const introFx = LuxuryParticles.createFireworks('fireworks-intro');
    const finaleFx = LuxuryParticles.createFireworks('fireworks-finale');

    const introEl = document.getElementById('scene-intro');
    const finaleEl = document.getElementById('scene-finale');

    let introSeen = false;
    let finaleInterval = null;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.target === introEl && entry.isIntersecting && !introSeen){
          introSeen = true;
          introFx && introFx.start(5);
        }
        if(entry.target === finaleEl){
          if(entry.isIntersecting && !finaleInterval && !REDUCED_MOTION){
            finaleFx && finaleFx.start(4);
            finaleInterval = setInterval(() => { finaleFx && finaleFx.start(3); }, 6000);
          } else if(!entry.isIntersecting && finaleInterval){
            clearInterval(finaleInterval);
            finaleInterval = null;
          }
        }
      });
    }, { threshold: 0.5 });

    if(introEl) io.observe(introEl);
    if(finaleEl) io.observe(finaleEl);
  }

  /* ---------------------------------------------------------------------
     Top navbar — named links that scroll to each scene, active-state tracking
     --------------------------------------------------------------------- */
  function initNavbar(){
    const links = Array.from(document.querySelectorAll('.nav-link'));
    if(!links.length) return;

    links.forEach(link => {
      link.addEventListener('click', () => {
        const target = document.getElementById(link.dataset.target);
        if(target) target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
      });
    });

    const targets = links
      .map(link => document.getElementById(link.dataset.target))
      .filter(Boolean);

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(!entry.isIntersecting) return;
        const idx = targets.indexOf(entry.target);
        if(idx === -1) return;
        links.forEach(l => l.classList.remove('is-active'));
        links[idx].classList.add('is-active');
      });
    }, { threshold: 0.5 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------------------------------------------------------------------
     Boot sequence
     --------------------------------------------------------------------- */
  function initEverything(){
    initAtmosphere();
    initReveals();
    initNavbar();
    initFireworksTriggers();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', runPreloader);
  } else {
    runPreloader();
  }
})();

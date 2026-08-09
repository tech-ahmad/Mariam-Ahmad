/* ==========================================================================
   Particle systems: ambient stars/sparkles, DOM petals & lanterns, fireworks
   ========================================================================== */
(function(){
  "use strict";

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Ambient background canvas — soft stars + drifting gold sparkles
     --------------------------------------------------------------------- */
  function initAmbientCanvas(){
    const canvas = document.getElementById('bg-particles');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, dpr;
    let particles = [];

    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = document.documentElement.scrollHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = document.documentElement.scrollHeight + 'px';
    }

    function seed(){
      const density = window.innerWidth < 640 ? 60 : 120;
      particles = Array.from({length: density}, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (Math.random() * 1.4 + 0.3) * dpr,
        baseAlpha: Math.random() * 0.5 + 0.15,
        tw: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.15 + 0.03,
        drift: (Math.random() - 0.5) * 0.08,
        gold: Math.random() < 0.28
      }));
    }

    let raf;
    function draw(t){
      ctx.clearRect(0, 0, w, h);
      for(const p of particles){
        p.tw += 0.015;
        const alpha = p.baseAlpha * (0.6 + 0.4 * Math.sin(p.tw));
        p.y += p.speed * dpr;
        p.x += p.drift * dpr;
        if(p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? `rgba(240,215,140,${alpha})` : `rgba(246,241,230,${alpha * 0.7})`;
        ctx.shadowBlur = p.gold ? 6 : 0;
        ctx.shadowColor = 'rgba(212,175,55,0.6)';
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    resize();
    seed();
    if(!REDUCED_MOTION){
      raf = requestAnimationFrame(draw);
    } else {
      draw(0);
      cancelAnimationFrame(raf);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); seed(); }, 250);
    });
  }

  /* ---------------------------------------------------------------------
     DOM-based floating petals
     --------------------------------------------------------------------- */
  function spawnPetals(container, count){
    if(!container || REDUCED_MOTION) return;
    for(let i = 0; i < count; i++){
      const petal = document.createElement('span');
      petal.className = 'js-petal';
      const size = Math.random() * 8 + 6;
      petal.style.width = size + 'px';
      petal.style.height = size + 'px';
      petal.style.left = Math.random() * 100 + '%';
      const duration = Math.random() * 8 + 9;
      const delay = Math.random() * 8;
      petal.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
      petal.style.animation = `floatPetal ${duration}s linear ${delay}s infinite`;
      petal.style.opacity = String(Math.random() * 0.4 + 0.5);
      container.appendChild(petal);
    }
  }

  /* ---------------------------------------------------------------------
     DOM-based floating lanterns
     --------------------------------------------------------------------- */
  function spawnLanterns(container, count){
    if(!container || REDUCED_MOTION) return;
    for(let i = 0; i < count; i++){
      const lantern = document.createElement('span');
      lantern.className = 'js-lantern';
      lantern.style.left = (Math.random() * 90 + 5) + '%';
      const duration = Math.random() * 10 + 14;
      const delay = Math.random() * 6;
      lantern.style.setProperty('--drift', (Math.random() * 60 - 30) + 'px');
      lantern.style.animation = `floatLantern ${duration}s ease-in ${delay}s infinite, flicker 2s ease-in-out infinite`;
      container.appendChild(lantern);
    }
  }

  /* ---------------------------------------------------------------------
     Fireworks — canvas based, mostly gold, triggered on demand
     --------------------------------------------------------------------- */
  function createFireworks(canvasId){
    const canvas = document.getElementById(canvasId);
    if(!canvas) return null;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, particles = [], raf, running = false;

    function resize(){
      const rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = rect.width * dpr;
      h = canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }
    resize();
    window.addEventListener('resize', resize);

    const palette = ['212,175,55', '240,215,140', '201,168,106', '246,241,230'];

    function burst(x, y){
      const count = REDUCED_MOTION ? 0 : (Math.random() * 18 + 26);
      for(let i = 0; i < count; i++){
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = (Math.random() * 2.2 + 1.2) * dpr;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: Math.random() * 0.01 + 0.012,
          color: palette[Math.floor(Math.random() * palette.length)],
          r: Math.random() * 1.6 * dpr + 0.6 * dpr
        });
      }
    }

    function loop(){
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.012 * dpr;
        p.life -= p.decay;
        if(p.life > 0){
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color},${Math.max(p.life,0)})`;
          ctx.fill();
        }
      });
      particles = particles.filter(p => p.life > 0);
      ctx.globalCompositeOperation = 'source-over';
      if(running) raf = requestAnimationFrame(loop);
    }

    return {
      start(burstCount = 4){
        if(running) return;
        running = true;
        resize();
        for(let i = 0; i < burstCount; i++){
          setTimeout(() => {
            burst(Math.random() * w * 0.7 + w * 0.15, Math.random() * h * 0.4 + h * 0.1);
          }, i * 420);
        }
        raf = requestAnimationFrame(loop);
        setTimeout(() => { running = false; cancelAnimationFrame(raf); }, burstCount * 420 + 2200);
      },
      stop(){
        running = false;
        cancelAnimationFrame(raf);
        ctx.clearRect(0, 0, w, h);
      }
    };
  }

  /* ---------------------------------------------------------------------
     Confetti burst — gold rectangles bursting outward + falling, for the ring box
     --------------------------------------------------------------------- */
  function createConfetti(canvasId){
    const canvas = document.getElementById(canvasId);
    if(!canvas) return null;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, pieces = [], raf, running = false;

    function resize(){
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = rect.width * dpr;
      h = canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }
    window.addEventListener('resize', resize);

    const colors = ['#d4af37', '#f0d78c', '#c9a86a', '#f6f1e6'];

    function loop(){
      ctx.clearRect(0, 0, w, h);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05 * dpr;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.008;
        if(p.life > 0){
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(p.life, 0);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      });
      pieces = pieces.filter(p => p.life > 0);
      if(pieces.length && running){
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
        ctx.clearRect(0, 0, w, h);
      }
    }

    return {
      start(){
        if(REDUCED_MOTION) return;
        resize();
        running = true;
        const cx = w / 2, cy = h / 2;
        const count = window.innerWidth < 640 ? 40 : 64;
        for(let i = 0; i < count; i++){
          const angle = Math.random() * Math.PI * 2;
          const speed = (Math.random() * 3.2 + 1.4) * dpr;
          pieces.push({
            x: cx, y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (2 * dpr),
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.3,
            size: (Math.random() * 5 + 4) * dpr,
            life: 1,
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
    };
  }

  /* ---------------------------------------------------------------------
     DOM-based rising sparkle motes (for verse / quran / prayer scenes)
     --------------------------------------------------------------------- */
  function spawnMotes(container, count){
    if(!container || REDUCED_MOTION) return;
    for(let i = 0; i < count; i++){
      const mote = document.createElement('span');
      mote.className = 'js-mote';
      const size = Math.random() * 4 + 2;
      mote.style.width = size + 'px';
      mote.style.height = size + 'px';
      mote.style.left = Math.random() * 100 + '%';
      const duration = Math.random() * 7 + 8;
      const delay = Math.random() * 8;
      mote.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      mote.style.animation = `floatUp ${duration}s ease-in-out ${delay}s infinite`;
      mote.style.opacity = String(Math.random() * 0.5 + 0.4);
      container.appendChild(mote);
    }
  }

  /* ---------------------------------------------------------------------
     DOM-based soft floating gold orbs (for event / countdown scenes)
     --------------------------------------------------------------------- */
  function spawnOrbs(container, count){
    if(!container || REDUCED_MOTION) return;
    for(let i = 0; i < count; i++){
      const orb = document.createElement('span');
      orb.className = 'js-orb';
      const size = Math.random() * 22 + 14;
      orb.style.width = size + 'px';
      orb.style.height = size + 'px';
      orb.style.left = Math.random() * 100 + '%';
      const duration = Math.random() * 12 + 16;
      const delay = Math.random() * 10;
      orb.style.setProperty('--drift', (Math.random() * 60 - 30) + 'px');
      orb.style.animation = `floatOrb ${duration}s ease-in-out ${delay}s infinite`;
      container.appendChild(orb);
    }
  }

  window.LuxuryParticles = { initAmbientCanvas, spawnPetals, spawnLanterns, spawnMotes, spawnOrbs, createFireworks, createConfetti };
})();

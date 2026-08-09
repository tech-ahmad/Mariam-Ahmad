/* ==========================================================================
   Background music — smooth fade in/out, browser-compliant (no autoplay)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const music = document.getElementById('bg-music');
    const musicToggle = document.getElementById('music-toggle');
    let hasStarted = false;

    function startMusic() {
        if (hasStarted) return;
        hasStarted = true;
        music.volume = 0.5; // adjust default volume, 0 to 1
        music.play().then(() => {
            musicToggle.setAttribute('aria-pressed', 'true');
        }).catch(() => {
            // Some browsers may still block it — user can tap the toggle manually
            hasStarted = false;
        });
    }

    // Trigger on first interaction anywhere on the page
    ['click', 'touchstart', 'scroll', 'keydown'].forEach(evt => {
        document.addEventListener(evt, startMusic, { once: true, passive: true });
    });

    // Keep manual toggle working too, in case they want to pause/replay
    musicToggle.addEventListener('click', () => {
        if (music.paused) {
            music.play();
            musicToggle.setAttribute('aria-pressed', 'true');
        } else {
            music.pause();
            musicToggle.setAttribute('aria-pressed', 'false');
        }
    });
});

(function(){
  "use strict";

  const audio = document.getElementById('bg-music');
  const btn = document.getElementById('music-toggle');
  if(!audio || !btn) return;

  const FADE_MS = 1400;
  const TARGET_VOLUME = 0.55;
  let fadeTimer = null;
  let isPlaying = false;

  audio.volume = 0;

  function clearFade(){
    if(fadeTimer){ clearInterval(fadeTimer); fadeTimer = null; }
  }

  function fadeTo(target, duration){
    clearFade();
    const steps = 24;
    const stepTime = duration / steps;
    const startVol = audio.volume;
    const delta = (target - startVol) / steps;
    let count = 0;
    fadeTimer = setInterval(() => {
      count++;
      audio.volume = Math.min(Math.max(startVol + delta * count, 0), 1);
      if(count >= steps){
        clearFade();
        audio.volume = target;
        if(target === 0) audio.pause();
      }
    }, stepTime);
  }

  function play(){
    audio.play().then(() => {
      isPlaying = true;
      btn.classList.add('is-playing');
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', 'Pause background music');
      fadeTo(TARGET_VOLUME, FADE_MS);
    }).catch(() => {
      // Autoplay/file blocked — fail silently, keep UI in paused state
      isPlaying = false;
      btn.classList.remove('is-playing');
      btn.setAttribute('aria-pressed', 'false');
    });
  }

  function pause(){
    isPlaying = false;
    btn.classList.remove('is-playing');
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Play background music');
    fadeTo(0, FADE_MS);
  }

  btn.addEventListener('click', () => {
    if(isPlaying){
      pause();
    } else {
      play();
    }
  });

  // If the audio source fails to load (e.g. no file provided yet), disable gracefully
  audio.addEventListener('error', () => {
    btn.style.opacity = '0.35';
    btn.style.cursor = 'not-allowed';
    btn.setAttribute('aria-label', 'Background music unavailable');
    btn.disabled = true;
  }, true);

  window.LuxuryMusic = { play, pause };
})();

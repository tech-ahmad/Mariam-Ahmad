/* ==========================================================================
   Countdown — 16 August 2026, 12:00 PM Pakistan Standard Time (UTC+5)
   ========================================================================== */
(function(){
  "use strict";

  // 12:00 PM PKT == 07:00 UTC
  const TARGET = new Date('2026-08-16T07:00:00Z').getTime();

  const RING_CIRC = 2 * Math.PI * 52; // matches r=52 in the SVG rings

  const els = {
    days: document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-minutes'),
    seconds: document.getElementById('cd-seconds')
  };
  const rings = {
    days: document.querySelector('.ring-fill[data-unit="days"]'),
    hours: document.querySelector('.ring-fill[data-unit="hours"]'),
    minutes: document.querySelector('.ring-fill[data-unit="minutes"]'),
    seconds: document.querySelector('.ring-fill[data-unit="seconds"]')
  };

  function pad(n){ return String(n).padStart(2, '0'); }

  function setRing(el, fraction){
    if(!el) return;
    const offset = RING_CIRC * (1 - Math.min(Math.max(fraction, 0), 1));
    el.style.strokeDasharray = String(RING_CIRC);
    el.style.strokeDashoffset = String(offset);
  }

  function tick(){
    const now = Date.now();
    let diff = TARGET - now;
    if(diff < 0) diff = 0;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if(els.days) els.days.textContent = pad(days);
    if(els.hours) els.hours.textContent = pad(hours);
    if(els.minutes) els.minutes.textContent = pad(minutes);
    if(els.seconds) els.seconds.textContent = pad(seconds);

    // Ring fractions — days ring scaled against a 365 day outer bound for visual motion
    setRing(rings.days, days / 365);
    setRing(rings.hours, hours / 24);
    setRing(rings.minutes, minutes / 60);
    setRing(rings.seconds, seconds / 60);
  }

  if(els.days){
    tick();
    setInterval(tick, 1000);
  }
})();

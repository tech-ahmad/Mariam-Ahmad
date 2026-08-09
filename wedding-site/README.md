# The Beginning of Forever
### Engagement invitation — Muhammad Ahmad &amp; Mariam Abid · 16 August 2026

A cinematic, single-page engagement invitation. Pure HTML5 / CSS3 / vanilla JS,
with GSAP + ScrollTrigger loaded from CDN for scene reveals, and hand-built
canvas/SVG animation for particles, fireworks, the ring box, and the legacy tree.
No build tools, no npm, no backend — just open `index.html` or deploy to GitHub Pages.

---

## 1. Scenes in this version

Per your latest direction, the Legacy Tree and Couple Portrait scenes have
been removed. The flow is now: Opening Verse → Save the Date → Ring Exchange
→ Quran Verse → Event Details → Countdown → Prayer → Thank You. The
illustration files (`groom-illustration.svg` / `bride-illustration.svg`) are
still in `assets/images/` in case you want to bring the portrait scene back
later — just ask and I can re-add it.

## 2. Add background music (the one thing still needed)

No music file is included — I can't source or embed copyrighted tracks.
See the "what music suits it" notes further down for style guidance.


Drop a royalty-free instrumental (piano/strings, no vocals) into:

```
assets/music/background.mp3
```

The player (`js/music.js`) already handles fade-in/fade-out and respects
browser autoplay policies — it will simply stay paused with a dimmed icon
until a file is present, and light up automatically once one is.

## 3. Fill in time & venue

Both currently display "Coming Soon" in Scene 8 (Event Card) as instructed.
Update them directly in `index.html` (`.event-value` under the Time and Venue
rows) once confirmed. The countdown in Scene 9 targets **16 August 2026,
12:00 PM Pakistan Standard Time** — update the ISO timestamp at the top of
`js/countdown.js` if the ceremony time changes.

## 4. File structure

```
/
├── index.html
├── css/
│   ├── style.css        → design tokens, layout, all scene styling
│   └── animations.css   → keyframes
├── js/
│   ├── main.js           → boot sequence, scroll reveals, ring box, tree, fireworks
│   ├── particles.js       → ambient stars, petals, lanterns, fireworks engine
│   ├── countdown.js      → live countdown to the ceremony
│   └── music.js           → background music toggle with fades
├── assets/
│   ├── images/            → photos + OG cover go here
│   ├── icons/              → favicon
│   ├── music/               → background.mp3 goes here
│   └── fonts/                → unused (fonts load from Google Fonts CDN); kept for offline hosting if desired
└── README.md
```

## 5. Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "The Beginning of Forever"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then in the repo: **Settings → Pages → Deploy from branch → `main` / `root`**.
The site will be live at `https://<your-username>.github.io/<repo-name>/`.

## 6. Notes

- **No ring scene**: removed per request. The flow is now Opening Verse →
  Save the Date → Quran Verse → Venue → Countdown → Prayer → Thank You.
- **Continuous ambient motion everywhere**: every remaining scene now has its
  own quietly-looping decoration — rising gold sparkle motes on the verse,
  Quran, and prayer scenes; soft floating gold orbs on the venue and countdown
  scenes; falling petals on the "Save the Date" and "Thank You" scenes; and
  floating lanterns plus a repeating (not one-off) fireworks burst on
  "Thank You," so it stays lively for as long as a guest lingers there.
- **No replay button** — removed per request.
- **Monogram consistency**: the favicon now reads "M&M" to match the
  preloader and navbar branding (it previously showed "MA").
- **Cinematic pacing**: scenes snap into place as you scroll, and text
  reveals line-by-line rather than all at once — tune the pace per scene via
  the `data-stagger="0.5"` attribute on any `<section data-scene>` in
  `index.html` (seconds between each line).
- **Arabic verses**: the Bismillah and the Ar-Rum 30:21 ayah are shown in
  Arabic script (Amiri font) above their English translations. Ameen also
  appears in Arabic beside the English word.
- **Top navbar**: two gold pill buttons, Venue and Countdown, centered in a
  slim glass bar — edit labels/targets in the `.site-nav-links` block in
  `index.html` (each button needs `data-target="scene-id"`).
- Fully responsive — mobile-first, tested down to small phone widths.
- Respects `prefers-reduced-motion` (particles, fireworks, and long
  transitions are disabled or shortened for visitors who request it).
- Music never autoplays — the gold toggle below the navbar starts it with a
  smooth fade.
- All animation is hand-rolled with GSAP/ScrollTrigger + native canvas — no
  React, Vue, Angular, Bootstrap, or jQuery, per the brief.

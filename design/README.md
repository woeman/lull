# LULL design

LULL uses **Observatory at Night**, Direction B of the concept art in Will's Google Drive
(`LULL > Concept art`, with the notes in the `LULL UI directions` doc). The mock-ups are kept in
[`concept-art/`](concept-art/) at 60% size for reference. Directions A (Museum & Atlas) and C (Modern
Minimal Lab) are kept too, in case a light theme is wanted later.

## Palette

| Role | Name | Hex |
| --- | --- | --- |
| Page | Deep Observatory Navy | `#0B1324` |
| Cards | Midnight Slate Glass | `#141F38` |
| Main text | Starlight Ivory | `#F0ECE1` |
| Secondary text | Dusty Periwinkle | `#94A3B8` |
| Lines and active states | Burnished Gold | `#D4AF6A` |
| Progress | Celestial Teal | `#4E8A9B` |

Gold is kept for active states, hairlines and graticules, so it always marks what matters.

## Type

- Headings: **Fraunces** (variable, normal and italic)
- Body and controls: **Plus Jakarta Sans**
- Figures and labels: **JetBrains Mono**

All three are self-hosted from `assets/fonts/` (Latin subset, SIL Open Font License, licences alongside),
so they work offline.

## Art taken from the mock-ups

`tools/extract-observatory-art.py` cuts these from the concept art. Run it again if the art changes:

- `assets/observatory/globe.webp`: the glowing globe from the desktop Home, edges faded to transparent.
- `assets/observatory/figure.webp`: the anatomical figure from the Anatomy screen.
- `assets/observatory/icons/*.png`: the gold line icons from the Stations screen (15 subjects) and the
  three tab icons (observatory, armillary globe, compass), turned into gold with a transparent background.

## Where it is used

- `observatory.css`: the tokens, fonts, shared bar and the Home, Stations and Profile pages. It also
  re-tints the stations (plain view), Learn and Today through their own colour variables.
- `observatory-nav.js`: the shared bar (Home, Stations, Learn, Today, Profile; date and streak). On a phone it
  becomes the bottom tab bar.
- `home.html` + `home.js`, `stations.html` + `stations.js`, `profile.html` + `profile-page.js`.

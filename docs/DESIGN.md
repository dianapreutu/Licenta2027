# Scar Monitor: visual design spec

This file is the reference for the visual redesign. It describes the approved mockups (light and dark, six screens: Home, History, Evolution, Compare, Journal). Only the look changes. Logic, data, routes and texts stay as they are.

## Ground rules

- Keep React + Vite, plain CSS, JavaScript only. No new libraries, no CSS frameworks, no icon packs. Icons stay inline SVG (stroke 1.8, round caps and joins, `currentColor`).
- Keep the pink palette and the fonts Fraunces (headings, big numbers) and Nunito (everything else).
- Both themes must work. Colors are CSS variables in `:root`, overridden in `:root[data-theme="dark"]`. The welcome page stays light and visually identical to now.
- Every user-visible text goes through `t()` (ro and en). Do not hardcode new strings.
- Real photos stay real (`PhotoCard`, `useObjectUrl`, `<img>`). The mockups use placeholder skin-colored rectangles with a pink line instead of photos.
- Check at 360 px width in light and dark. Respect `prefers-reduced-motion`.
- Contrast: body text at least 4.5:1, muted text at least 4.5:1 on its surface.

## Tokens

Keep existing variable names. Change or add these values.

| Token | Light | Dark |
|---|---|---|
| `--color-bg` | `#fbf6f7` | `#171115` |
| `--color-surface` | `#ffffff` | `#221a1f` |
| `--color-text` | `#3d2a31` | `#eadde2` |
| `--color-heading` | `#5b2a3c` | `#f5dbe3` |
| `--color-muted` | `#7a6571` | `#b3a0a9` |
| `--color-border` | `#e5c3cf` | `#392c33` |
| `--color-soft` (chips, icon tiles, segmented track) | `#f6e1e7` | `#3a2430` |
| `--color-primary` (accent text, icons, chart line) | `#b84f6d` | `#e08aa0` |
| `--color-primary-fill` (solid accent fills) | `#b84f6d` | `#a8466a` |
| `--color-soft-text` | `#7a3a52` | `#f2b6c6` |
| `--color-input-border` (new) | `#d6a9ba` | `#4d3b44` |
| `--color-input-bg` (new) | `#fdf0f4` | `#1a1317` |
| `--gradient-bg` (new, page background) | `linear-gradient(180deg,#fbe3ea 0%,#fcf1f4 34%,#fbf6f7 62%,#f8e6ec 100%)` | `linear-gradient(180deg,#2a1823 0%,#1a1117 38%,#171115 62%,#22141c 100%)` |
| `--gradient-fill` (new, buttons, active segment, RO pill) | `linear-gradient(135deg,#c9657f,#a8446a)` | `linear-gradient(135deg,#bb5580,#8f3358)` |
| `--gradient-hero` (new, home progress card) | `linear-gradient(135deg,#b5526f,#7e3350)` | `linear-gradient(135deg,#5a2640,#2b1626)` |
| `--shadow-card` (new) | `0 12px 26px -14px rgba(126,51,80,.38)` | `0 10px 24px -16px rgba(0,0,0,.7)` |
| `--shadow-button` (new) | `0 14px 26px -12px rgba(184,79,109,.7)` | `0 14px 30px -10px rgba(224,138,160,.5)` |

Page background: `var(--gradient-bg)` on the app container, plus two soft radial glows (decorative, `pointer-events:none`, behind content): top-left `radial-gradient(circle, #f2bccb, transparent 70%)` 420 px, and right side lower down `#eeb4c4` 360 px (dark: `#5a2a42` and `#45223a`).

Radii: cards 22 px, hero card 28 px, buttons 18-20 px, inputs 14 px, chips and pills 999 px, icon tiles 13 px.

Type: headings Fraunces 500. Page title 22 px, section title 18 px, hero number 44 px, stat number 24-26 px. Body Nunito 14-15 px, small 12-13 px, labels 11-12 px uppercase with letter-spacing .08em.

Layout: page side padding 20 px. Vertical rhythm 12-16 px between cards.

## Shared components

- **Card**: `--color-surface`, `1px solid var(--color-border)`, radius 22, `--shadow-card`.
- **Primary button**: height 52-56, radius 18-20, `--gradient-fill`, white text 800, `--shadow-button`, no border.
- **Secondary button**: height 52, surface background, border, text `--color-soft-text`, 800.
- **Segmented control**: track `--color-soft`, padding 4, radius 18. Active segment: `--gradient-fill`, white text, small shadow. Inactive text `--color-soft-text`.
- **Input / select / textarea**: height 46 (textarea 72+), radius 14, `1px solid var(--color-input-border)`, background `--color-input-bg`, padding 0 14. Placeholder in `--color-muted`.
- **Chip / badge**: background `--color-soft`, text `--color-primary` or `--color-soft-text`, 11.5-12 px, 800, radius 999.
- **Icon tile**: 38x38, radius 13, `--color-soft` background, `--color-primary` icon (20 px).
- **Header**: logo tile 36x36 radius 12 with the pink gradient, brand name Fraunces 20 px. Right side: RO|EN switch (pill track `--color-soft`, active `--gradient-fill` white), theme button and backup button as 34 px round `--color-soft` buttons (the backup label stays hidden below 460 px, as now).
- **Bottom nav**: floating, `left/right 20`, `bottom 18`, height 64, radius 24, surface + border + stronger shadow. Active item: pill with `--color-soft` background, `--color-primary` icon and label, 800. Inactive: `--color-muted`, 700. Keep safe-area padding.

## Screens

**Home** (`HomePage`). Order: hero progress card, actions, stats, Explore tiles, then the existing sections that the mockup does not show (ongoing care, About card with steps and privacy note) restyled with the same card style and placed after Explore.
- Greeting line (muted 13 px) and title "Ziua N de monitorizare" (Fraunces 27 px, heading color).
- Hero card: radius 28, `--gradient-hero`, white text, padding 20, soft white radial highlight in the top-right corner, shadow `0 22px 40px -18px rgba(126,51,80,.55)` (dark: a faint 1 px rose outline plus a rose glow). Content: small uppercase label ("Suprafață · date"), big value with unit, a chip with the change vs the first measurement, the latest photo as a 92x112 rounded thumbnail (real photo, `object-fit: cover`, 2 px translucent white border, no coin or overlay), and a sparkline of the area over time with a soft blurred glow under a thin (2 px, 62% white) line, a gradient area fill at 22% white fading to 0, small ring markers, and a larger highlighted last point. Footer row: first date, calibration note.
- Hero fallbacks: with no photo, show a friendly empty card with the "Fă o poză" action. With a photo but no contour, show the latest photo card (as now) restyled, with the "draw contour" hint. With fewer than two measured photos, hide the sparkline and the change chip. Values in mm² only when calibrated, otherwise px². Never invent numbers.
- Actions row: "Fă o poză" (primary, camera icon) and a 56x56 secondary icon button (draw contour on the latest photo).
- Stats: three small cards (photos, with contour, care entries).
- Explore: 2x2 tiles, each a card with icon tile, bold title, muted detail. On hover (pointer devices) `translateY(-2px)`.

**History** (`HistoryPage`). Same structure as now. Summary card with three values (Fraunces, accent color) separated by dividers. Month titles Fraunces 18 px. Photo grid 2 columns, gap 12; each photo card has a 3:4 image, date (700) and the area in accent color 800. The "Galerie" badge uses the chip style. Bottom actions: secondary "Încarcă din galerie", primary "Fă o poză".

**Evolution** (`EvolutionPage`, `EvolutionChart`). Intro title "Ziua N de monitorizare" with the muted line under it. Segmented control (Suprafață / Lungime). Chart card: label, big value (Fraunces 34 px) with unit, chip "Față de prima", then the chart: dashed grid lines in `--color-border`, y labels 10 px muted, area gradient from `--color-primary` at 30% to 0, line 2.2 px `--color-primary` with a blurred copy behind it (stroke 7, 35% opacity), small hollow markers, a larger glowing last point. Keep the existing selection and threshold behavior. Then the measurement list card (rows separated by 1 px borders), the counters card, the two buttons, and the CSV hint.

**Compare** (`ComparePage`). Page title, two selects with labels above, the slider image area (radius 22, card shadow, white divider line 3 px with a 38 px round white handle with arrows, translucent dark labels "Înainte" / "După" at the top corners), the hint, then the details card with rows (label muted, value heading color, the difference row in 800 weight), then the calibration hint.

**Journal** (`JournalPage`). Segmented control (Îngrijiri / Simptome). Form card (title Fraunces 19 px, fields as above, primary "Adaugă" button full width). Entry cards: title 800 with an "în curs" chip, muted date line, notes, an accent text button "Încheie azi", and a 30 px round soft delete button. The symptoms tab uses the same cards; symptom bars: track `--color-soft`, fill `--gradient-fill`, radius 999, height 8.

## Motion

- Page content appears with a short fade and 8 px upward slide (300 ms, ease-out, staggered by about 40 ms for the first 6 items).
- The chart line draws in once (stroke-dashoffset, 700 ms).
- Buttons: `transform: scale(.98)` on press. Tiles: lift on hover.
- All of the above is disabled under `prefers-reduced-motion: reduce`.

## Out of scope for the redesign

Camera, contour and calibration screens keep their current layout and only receive the shared tokens (colors, buttons, inputs). The welcome page is untouched.

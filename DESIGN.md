---
name: Hermine Tuner
description: A string-by-string microphone tuner drawn as the Camac Hermine itself.
colors:
  f-string-navy: "#1B2142"
  navy-hover: "#283066"
  ink-2: "#4A4F6B"
  ink-3: "#6B7088"
  c-string-red: "#B71F2C"
  error-bg: "#F8E3E4"
  tick-green: "#17683F"
  green-bg: "#E1EFE6"
  zone-in-tune: "#BFDFCB"
  tighten-amber: "#8A4B08"
  tighten-bg: "#F6EBDD"
  focus-blue: "#3550C8"
  selection-tint: "#C9D2F2"
  showroom-wall-top: "#ECEDE9"
  showroom-wall: "#DFE0DB"
  paper: "#F8F8F5"
  card-white: "#FFFFFF"
  line: "#CDD0D4"
  segment-track: "#E9EAEE"
  string-red: "#C42430"
  string-navy: "#1E2547"
  string-natural: "#E6DDCB"
  string-wire: "#A39886"
  lever-blue: "#2B4BB0"
  eyelet-brown: "#3B2A1A"
  spruce: "#F1E2BF"
  spruce-grain: "#D9BF8C"
  cherry-light: "#D08C46"
  cherry-mid: "#A9612A"
  cherry-dark: "#6A3614"
  mahogany-light: "#A4553A"
  mahogany-mid: "#73311F"
  mahogany-dark: "#401810"
  walnut-light: "#94704F"
  walnut-mid: "#634430"
  walnut-dark: "#36241A"
  maple-light: "#EDD3A6"
  maple-mid: "#D3A96E"
  maple-dark: "#9F7442"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontFeature: "tnum"
  headline:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  title:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.25
  label:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: "tnum"
rounded:
  meter: "3px"
  input: "10px"
  hint: "12px"
  card: "14px"
  sheet: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.f-string-navy}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.pill}"
    height: "56px"
    typography: "{typography.title}"
  button-primary-hover:
    backgroundColor: "{colors.navy-hover}"
  button-primary-on:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
  button-round:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.pill}"
    size: "56px"
  button-ghost:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 12px"
    typography: "{typography.label}"
  button-ghost-pressed:
    backgroundColor: "{colors.f-string-navy}"
    textColor: "{colors.card-white}"
  chip:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 14px"
  chip-pressed:
    backgroundColor: "{colors.f-string-navy}"
    textColor: "{colors.card-white}"
  segmented-track:
    backgroundColor: "{colors.segment-track}"
    rounded: "{rounded.pill}"
    padding: "3px"
  segmented-option-checked:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
    height: "34px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.pill}"
    size: "44px"
  input-number:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.input}"
    height: "44px"
    width: "92px"
  hint-tighten:
    backgroundColor: "{colors.tighten-bg}"
    textColor: "{colors.tighten-amber}"
    rounded: "{rounded.hint}"
  hint-in-tune:
    backgroundColor: "{colors.green-bg}"
    textColor: "{colors.tick-green}"
    rounded: "{rounded.hint}"
  hint-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.c-string-red}"
    rounded: "{rounded.hint}"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.f-string-navy}"
    rounded: "{rounded.sheet}"
---

# Design System: Hermine Tuner

## Overview

**Creative North Star: "The Instrument Is the Interface"**

The screen is a lit harp showroom with a quiet instrument card beside it. The Camac Hermine is drawn in full and faithfully: curved pillar, S-curved neck with chrome tuning pins and Camac levers, spruce soundboard with eyelets, four-foot base, red C and navy F strings, eight wound bass wires. It stands against a stone-grey wall lit from the upper left, with a soft blurred floor shadow. Every tuning act happens on that drawing: a string is chosen by tapping it, the selected string glows and carries a navy number tag, it vibrates while sounding, and its eyelet turns into a green tick once tuned.

Everything that is not the harp is a paper panel in the harp's own ink. UI ink is the F-string navy; C-string red appears only where the instrument would put it (C strings, the C swatch) or where something has gone wrong. Hierarchy comes from scale contrast, not from colour: the string number and note are huge, heavy and tabular; the rest steps down quickly to small semi-bold labels. The density is calm and one-handed: few controls, large targets, the main action at the thumb.

This is a light, material world. It is the explicit opposite of a dark chromatic tuner with a glowing gauge needle.

**Key Characteristics:**
- A realistic, hand-built SVG harp is the primary control surface, not an illustration.
- Showroom-wall stage (soft top-left light) beside a flat paper panel.
- One ink (F-string navy), one alarm red (C-string), one confirmation green that always pairs with a tick or word.
- One typeface, Atkinson Hyperlegible Next, at three weights (400, 600, 800), tabular numerals everywhere.
- Pill and circle controls; white fills with hairline borders; navy marks "on".

## Colors

A restrained cool-neutral UI wrapped around warm, finish-selectable wood: the warmth lives in the instrument, the coolness in the interface.

### Primary
- **F-String Navy** (`f-string-navy`): the single UI ink. Body text, headings, the primary button fill, pressed chips, the string number tag, the live needle, the browser theme colour. Hover deepens to **Navy Hover** (`navy-hover`).
- **Ink 2 / Ink 3** (`ink-2`, `ink-3`): navy-tinted greys for secondary text (subtitle, meta line, legends) and tertiary labels (meter ticks, Target/Heard terms).

### Secondary
- **C-String Red** (`c-string-red`): the C swatch under the string number and error text on **Error Wash** (`error-bg`). It never decorates.

### Tertiary
- **Tick Green** (`tick-green`) on **Green Wash** (`green-bg`): in-tune hint, completed eyelets, the in-tune needle, the hold-progress bar, the note when its string is done. The meter's tolerance zone sits in `green-bg` and deepens to `zone-in-tune` when the reading is inside it.
- **Tighten Amber** (`tighten-amber`) on **Amber Wash** (`tighten-bg`): Tighten and Loosen hints alike. Direction is carried by the arrow and the word, not by a second hue.

### Neutral
- **Showroom Wall** (`showroom-wall-top` → `showroom-wall`): the stage gradient and the app bar. A white radial wash at 38% / 30% is the light source.
- **Paper** (`paper`): the tuning panel and the settings sheet.
- **Card White** (`card-white`): fills of round, ghost and chip controls and inputs.
- **Line** (`line`): every hairline border and divider.
- **Segment Track** (`segment-track`): the inset track of the Guided / Any string switch.
- **Focus Blue** (`focus-blue`): focus rings and, at 30% alpha, the selected-string halo. **Selection Tint** (`selection-tint`) for text selection.

### Instrument palette
These colours belong to the drawing and must stay faithful to the physical harp.
- **Strings:** `string-red` (C), `string-navy` (F), `string-natural` (fluorocarbon, with a faint `#6E5D44` shadow line so it reads on spruce), `string-wire` (wound bass, with a light highlight; coloured bass wires carry a short silk band of red or navy at the top).
- **Hardware:** chrome gradient (`#FFFFFF` → `#B9BDC2` → `#6E7378`) for pins, levers and the neck band; `lever-blue` dot on F levers, red dot on C levers; `eyelet-brown` eyelets.
- **Soundboard:** `spruce` with `spruce-grain` stripes rotated along the board.
- **Finishes** (light / mid / dark): cherry (default), mahogany, walnut, maple. Each drives four gradients (pillar, neck, sidewall, base) plus a turbulence-noise grain filter.

### Named Rules
**The One Ink Rule.** All interface text, borders-when-active and filled controls use F-string navy. A second UI hue is a new design decision, not a tweak.

**The Red Is a C Rule.** Red marks C strings and errors, nothing else. No red badges, no red accents.

**The Green Never Alone Rule.** Every green state ships with a tick, an "In tune" word, or a filled progress bar. Colour alone never says "tuned".

## Typography

**Display Font:** Atkinson Hyperlegible Next (with system-ui, sans-serif), self-hosted at 400, 600 and 800.

**Character:** a single hyperlegible grotesque chosen for children and arm's-length reading. Its slashed zero and tabular figures make numbers unambiguous while they change.

### Hierarchy
- **Display** (800, 3.4rem / 4.6rem from 900px / 2.8rem on short phones, 0.95, -0.035em): the note name. The octave is a subscript at 0.42em, weight 600, `ink-2`.
- **Headline** (800, 2.6rem / 3.2rem desktop, 1, -0.03em): the string number.
- **Title** (800, 1.05–1.25rem): app name, sheet title, hint word (Tighten / Loosen / In tune), primary button label.
- **Body** (400, 0.86–0.95rem, 1.25–1.45): hint detail, meta line, about text (max 65ch).
- **Label** (600, 0.75–0.9rem): progress, legends, meter labels, Target/Heard, chips and ghost buttons.

### Named Rules
**The Scale Contrast Rule.** The string identity is the loudest thing outside the harp; everything else is at least 2× smaller. Do not add a third heavy size between them.

**The Tabular Rule.** `font-variant-numeric: tabular-nums` is set on the root. Readouts (Hz, cents, string count) must not jitter as digits change.

## Layout

A two-region app inside a full-height shell (`100svh`, safe-area insets respected).

- **Mobile (default):** app bar, then the stage (harp fills the remaining height, about 55–60% of the viewport), then the panel stacked below with a top hairline. Panel order is fixed: identity (number + note), meter, hint + numbers, controls, secondary row. The primary action sits at the bottom centre within thumb reach, flanked by 56px previous/next buttons.
- **Desktop (≥900px):** stage on the left at full height, a 440px panel on the right with a left hairline, vertically centred, more generous padding (28px 32px, 18px gaps). The settings sheet becomes a centred 520px dialog.
- **Compact (≤420px wide):** the reference button shortens its label ("Note"); the secondary row stops wrapping.
- **Short (≤700px tall, <900px wide):** the subtitle hides, the panel gap tightens to 8px, and the type steps down.

Spacing is a tight 4 / 8 / 12 / 18 / 32 rhythm. Panel gap is 12px on mobile and 18px on desktop.

## Elevation & Depth

Depth belongs to the instrument; the interface is nearly flat. The stage gets light from a radial white wash and a two-stop wall gradient. The harp gets volume from multi-stop wood gradients, grain filters, a white rim highlight down the pillar and plinth, and a blurred floor ellipse (`#2B2620` at 0.28, blur 14) offset toward the light's far side. Panel surfaces are flat and separated by hairlines.

### Shadow Vocabulary
- **Primary lift** (`box-shadow: 0 2px 6px rgb(27 33 66 / 0.25)`): the primary button only.
- **Segment thumb** (`box-shadow: 0 1px 3px rgb(27 33 66 / 0.18)`): the checked segmented option.
- **Needle** (`box-shadow: 0 1px 2px rgb(27 33 66 / 0.25)`): the meter needle.
- **Sheet** (`box-shadow: 0 -8px 30px rgb(27 33 66 / 0.2)`, backdrop `rgb(20 22 34 / 0.38)`): the settings sheet.

### Named Rules
**The Lit Showroom Rule.** Light comes from the upper left in every drawing on the stage. Highlights sit on the left edges and shadows fall to the right.

**The Flat Panel Rule.** Panel controls are flat with hairline borders. Only the primary action casts a shadow.

## Shapes

Round and soft, echoing tuning pins and levers. Every interactive control is a full pill or a circle (56px round nav, 44px icon buttons, 40px ghost and chip pills, a 56px pill primary). Containers soften less: hint 12px, input 10px, the sheet 20px (top corners only on mobile). The meter zone is near-square (3px). Focus rings follow the control's shape. Icons are 24px-grid line glyphs drawn as inline SVG symbols (stroke 1.9, round caps and joins, 22px; 28px at stroke 2.2 in the hint; 18px in ghost buttons).

## Components

### Buttons
- **Primary (Listen):** navy pill, 56px tall, white 800 label with a mic icon. Hover deepens to `navy-hover`, press scales to 0.98. While listening it inverts to white with a 2px inset navy ring and a stop icon.
- **Round (Prev / Next):** 56px white circle, 1.5px `line` border. The border turns navy on hover, the button scales to 0.94 on press, and it drops to 0.35 opacity when disabled at either end of the harp.
- **Ghost (Play note / Lever / Start over):** 40px white pill, 1px `line` border, 18px icon, 600 label. The border turns navy on hover. `aria-pressed="true"` fills it navy.
- **Icon button (Settings / Close):** 44px transparent circle with a 7% navy wash on hover.

### Chips & Segmented
- **Chips** (A4 pitch, tolerance, stand, language, note names, finishes): 40px white pills. When pressed they fill navy. Finish chips add a 28px wood-gradient disc.
- **Segmented (Guided / Any string):** `segment-track` pill, 3px inset. The checked option is a white 34px pill with the thumb shadow.

### Inputs / Fields
- **Number input (A4):** 92×44, 1.5px `line` border, 10px radius, white, 600 1.1rem.
- **Radios / checkboxes:** native controls at 20px with `accent-color` navy, in 40px rows.
- **Focus (all):** 2.5px `focus-blue` outline, 3px offset.

### Tuning meter (signature)
A ±50¢ strip, 58px tall. Hairline ticks are drawn every 5¢ (tall at 0, medium every 10¢) and snapped to device pixels at 1 device-pixel width. A green tolerance zone (width = ±tolerance) is centred. The 3px needle stays at 35% grey when idle, turns navy when live and green when in tune, and slides with a 140ms ease. Flat / 0 / Sharp labels sit beneath.

### Hint (signature)
A 56px-min, 12px-radius row: a 28px icon, then the word (Title) and detail (Body). States: muted (no fill, `ink-2`), Tighten / Loosen (amber wash, up / down arrow), In tune (green wash, check), error (red wash). A 4px green bar along the bottom fills left to right as the in-tune reading is held. Target / Heard numbers sit to its right and hide in the error state.

### String identity
"String" label over the huge number, with a 30×4 swatch beneath in the string's real colour (red, navy, natural with a hairline, or a wire gradient). The note name and subscript octave sit beside it, with a meta line (solfège · octave · material) under the note. When a string completes, the note turns green and settles from 1.12× with a slight blur over 700ms.

### The harp (signature)
A 620-wide SVG viewBox drawn from geometry rather than imported art: string x = 540 − (n − 1) × 9.7, a 2.13-slope soundboard, and a monotone-cubic bridge curve. Strings thicken toward the bass (0.85→1.9 for gut-weight fluorocarbon, 2.3+ for wires).
- **Selected string:** a 13px `focus-blue` halo at 30%, 3.2px stroke, other strings at 72% opacity, and a navy pill tag with the number above the neck.
- **Done:** the eyelet grows and turns green with a white tick.
- **Levers:** rotate between 58° (down) and −14° (up) over 220ms.
- **Sounding:** the string vibrates with two ghost copies.
- **Stand:** low feet or high legs redraws the base and moves the floor shadow.

### Settings sheet
A bottom sheet on mobile (20px top corners, rises 40px over 280ms) and a centred dialog on desktop. It has a sticky header with the title and close button, and its fieldsets are separated by hairlines with 0.82rem 600 `ink-2` legends.

## Do's and Don'ts

### Do:
- **Do** make the harp drawing the place where strings are chosen, watched and confirmed. Panel controls mirror it; they don't replace it.
- **Do** keep instrument colours faithful: red C strings, navy F strings, natural fluorocarbon, wound bass wires, and the four Camac finishes with cherry as the default.
- **Do** pair every tuning state with an icon and a word (arrow + Tighten / Loosen, check + In tune).
- **Do** use F-string navy for all "on" and pressed states, and white fills with `line` hairlines for "off".
- **Do** set every number in tabular Atkinson Hyperlegible Next and snap meter hairlines to device pixels.
- **Do** use the single `--ease` curve (`cubic-bezier(0.16, 1, 0.3, 1)`) at 140–280ms, and collapse all motion under `prefers-reduced-motion`.
- **Do** keep touch targets at 40px or more, and the primary action at 56px within thumb reach on mobile.

### Don't:
- **Don't** draw a dark-themed gauge or a glowing needle dial. The meter is a light, flat strip.
- **Don't** use C-string red for decoration, badges or emphasis.
- **Don't** signal in-tune with green alone.
- **Don't** add a second typeface or a display face. Hierarchy is weight and scale within Atkinson.
- **Don't** add shadows to panel controls other than the primary button. Depth belongs to the stage.
- **Don't** replace the drawn instrument with a photo or a generic harp icon, or imply Camac endorsement.

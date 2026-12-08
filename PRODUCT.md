# Product

<!-- impeccable:product-schema 1 -->

> The init interview probe returned "user unavailable". Facts marked *(inferred)* come from the original brief alone and await confirmation.

## Platform

web

## Stack

delegated *(inferred)*: Vite + TypeScript, no UI framework, installable PWA, deployed to GitHub Pages from a public GitHub repository. Chosen for zero-runtime weight on phones, offline use after first load, and a trivial static deploy.

## Users

Harpists who own a Camac Hermine 34-string lever harp: students, teachers tuning a classroom of harps, and gigging players. They hold a phone (or sit at a laptop) next to the harp, pluck one string at a time, and need to get all 34 strings in tune before playing. Many are young students who tune with a teacher's help.

## Product Purpose

An open-source web tuner built specifically for the Camac Hermine. It listens through the device microphone, knows every string of the instrument (number, octave, note, colour), and walks the player through the whole harp string by string, showing how far each string is from pitch and when it is in tune. Success: a player tunes the whole harp without needing to know which note each string should be.

## Positioning

Generic chromatic tuners only report the nearest note. This tuner knows the Hermine's 34-string layout (C2 to A6; Camac numbering 1A to 6C), the red C / dark F string colouring, and the lever-harp tuning convention, so it tells the player *which string* to pluck next and whether *that* string is right.

## Operating Context

- Tuning happens before every practice or performance, often in a noisy room, with the phone propped on a stand or held in one hand while the other turns the tuning key.
- Lever harps are commonly tuned in E♭ major with levers down (B♭, E♭, A♭) so levers can raise to the naturals; others tune in C major. *(inferred: support both, plus per-string overrides.)*
- Orchestras and teachers in France often use A4 = 442 Hz; others 440 Hz. Reference pitch must be adjustable.
- Strings: Camac Alliance fluorocarbon. String 1 is the highest (A6), string 34 the lowest (C2).

## Capabilities and Constraints

- Microphone pitch detection in the browser (Web Audio API); no audio leaves the device.
- Guided mode: progresses through strings in a chosen order (low to high or high to low), auto-advances once a string holds in tune.
- Free mode: pick any string; auto-detect the nearest string.
- Reference tone playback for tuning by ear.
- Works on mobile and desktop; installable and usable offline after first visit.
- Bilingual UI: English and French *(inferred)*.
- Not affiliated with Camac Harps; the Camac and Hermine names are used descriptively only.

## Evidence on Hand

- Camac's published range: "34 strings, 1A to 6C · A1 - C34" (camac-harps.com Hermine page).
- No photographs, logos, testimonials, or endorsements. None may be invented or implied.

## Product Principles

1. The harp, not the note: every screen speaks in strings (number, colour, octave) first, note names second.
2. One hand is busy: controls must be reachable and readable at arm's length, and the tuning readout must be legible at a glance.
3. Honest readings: show stability and signal quality; never claim "in tune" from a noisy or unstable reading.
4. Private by construction: audio is processed locally and never recorded or sent.

## Accessibility & Inclusion

Readout must not rely on colour alone (shape/position and text carry the sharp/flat/in-tune state). Respect reduced motion. Usable by children.

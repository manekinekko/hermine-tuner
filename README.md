# Hermine Tuner

A free, open-source microphone tuner built for one instrument: the **Camac Hermine**, the 34-string lever harp from Camac Harps (France).

**Use it:** https://manekinekko.github.io/hermine-tuner/

![Hermine Tuner on desktop](docs/desktop.png)

Most tuners only tell you the nearest note. Hermine Tuner knows your harp. It shows a drawing of the Hermine, lights up the string to pluck, and guides you through all 34 strings in order. For each string it tells you whether to **tighten** or **loosen**, marks it in tune once it holds, then moves on to the next one.

<p align="center"><img src="docs/mobile.png" width="320" alt="Hermine Tuner on a phone" /></p>

## Features

- **A faithful Hermine.** The drawing has a curved pillar, an S-curved neck with tuning pins and a lever on every string, and a spruce soundboard with string eyelets. **C strings are red and F strings are dark**, and the eight bass strings (27–34) are wound wires. You can choose the finish (cherry, mahogany, walnut or natural maple) and the stand (low feet or high legs).
- **Guided tuning.** It works through the harp string by string, from bass to treble or treble to bass, and auto-advances once a string holds in tune. A string that is still ringing from the previous step is ignored.
- **Any-string mode.** Pluck any string and the tuner recognises it.
- **Lever harp tunings.** With levers down you can tune in E♭ major (B♭, E♭, A♭; the default), B♭ major, F major or C major. Tap a lever on the drawing to engage it and check its regulation one semitone up.
- **Reference pitch.** Set A4 anywhere from 415 to 466 Hz, with one-tap 440 and 442 Hz.
- **Reference tone.** Plays a plucked tone for tuning by ear. While the microphone is off, dragging a finger across the strings plays them too.
- **English and French**, with letter names (C D E) or solfège (Do Ré Mi).
- **Private.** Sound is analysed on your device with the Web Audio API, and is never recorded or sent anywhere.
- **Installable PWA** that works offline once loaded.

## String chart

Camac numbers strings from the top. String 1 is A6 (octave 1) and string 34 is C2 (octave 6), so the range reads "1A to 6C".

| Strings | Material | Range |
|---|---|---|
| 1–26 | Alliance fluorocarbon | A6 down to D3 |
| 27–34 | Wound bass wires | C3 down to C2 |

## How it works

- `src/harp.ts` holds the instrument model: string numbering, octaves, colours, materials, tunings, levers and frequencies.
- `src/pitch.ts` is a [YIN](http://audition.ens.fr/adc/pdf/2002_JASA_YIN.pdf) pitch detector with parabolic interpolation and a median smoother. In guided mode the search is narrowed around the target string to avoid octave errors on the bass wires.
- `src/harp-view.ts` is the SVG drawing of the harp, proportioned from Camac's profile photographs.
- `src/main.ts` contains the tuning flow, settings and persistence.

The unit tests check that all 34 string frequencies are detected within 1 cent from synthetic plucked tones.

## Develop

```sh
npm install
npm run dev     # http://localhost:5173
npm test
npm run build
```

The microphone only works on `https` or `localhost`.

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Disclaimer

This is an independent open-source project. It is not affiliated with or endorsed by Camac Harps. "Camac" and "Hermine" are used only to describe the instrument this tuner is designed for.

## License

[MIT](LICENSE)

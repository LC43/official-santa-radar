# 🎅 Santa Tracker

## Radar do Pai Natal™

A tiny Christmas control room for keeping an eye on Santa’s rocket sleigh. Pick a destination, start a countdown, customize the story, and let everyone watch the flight unfold with sparkles, snow, confetti, and sound effects. ✨

<p align="center">
  <img src="docs/screenshots/tracker.webp" alt="Santa Tracker showing Santa arriving over Braga" width="800" />
</p>

<p align="center"><em>O Pai Natal chegou a Braga. Feliz Natal! 🎄</em></p>

## What’s inside

- 🌍 **Live tracker** — a glowing globe, flight path, local arrival time, animated sky, and a flight log.
- 🛷 **Parent dashboard** — manage the countdown at `/dash` without interrupting the tracker view.
- 📍 **Any destination** — search thousands of cities and center the globe on the next stop.
- 🌐 **Built in translations** — switch between Portuguese and English, or add your own language and wording.
- 🔊 **Optional sound effects** — upload MP3, WAV, or OGG clips for the final countdown and landing.
- 🎁 **A little extra magic** — reduced motion support, responsive layouts, replay mode, and a celebratory arrival sequence.

<p align="center">
  <img src="docs/screenshots/dashboard.webp" alt="Santa Tracker parent dashboard" width="800" />
</p>

## Start the sleigh

```bash
npm install
npm run dev
```

Then open:

- **Tracker:** <http://localhost:42113/>
- **Parent dashboard:** <http://localhost:42113/dash>

The tracker starts in Portuguese with Braga, Portugal as its default destination. The dashboard can launch a five minute flight, a thirty second flight, or any countdown from one second to 24 hours.

## A quick flight

1. Open `/dash` and choose a destination.
2. Start a preset countdown or enter a custom duration.
3. Open the tracker in another tab and share it with the family.
4. Turn on snow and sound effects, then wait for the landing sparkle shower. ✨

To test the landing quickly from the command line:

```bash
npm run countdown -- 30
```

## Tech notes

This is a small Vite app with vanilla JavaScript, CSS, and HTML. The Vite plugin provides the local flight API and Server-Sent Events stream. Settings are stored in `.santa/`, while the active countdown lives in `countdown.json`; both are ignored by Git.

The project uses:

- [Vite](https://vite.dev/) for development and production builds
- [Lucide](https://lucide.dev/) for interface icons
- [Fontsource](https://fontsource.org/) for Fredoka and Nunito
- [GeoNames city data](https://www.geonames.org/) for destination search

## Build for production

```bash
npm run build
npm run preview
```

Made with cocoa, pixels, and a suspiciously powerful sleigh booster. ☕🚀

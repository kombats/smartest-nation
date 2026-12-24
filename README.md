# Smartest Nation

A fast, competitive 1v1 global trivia duel web app inspired by `smartestcountry.com`, built with clean Vanilla HTML, CSS, and JavaScript (zero build step, zero required frameworks).

**Live Demo:** [kombats.github.io/smartest-nation](https://kombats.github.io/smartest-nation/)

## What's New
- **156 verified trivia questions** across 7 categories (`General`, `Capitals`, `Flags`, `Science`, `History`, `Sports`, `Math` + `Random`), strongly enriched with African & global knowledge and anti-repeat memory.
- **33 crisp inline SVG flags** (Nigeria, Ghana, Senegal, Cameroon, Tanzania, Mali, Côte d'Ivoire, Benin, Madagascar, Sierra Leone, Gabon, Botswana, Jamaica, Japan, Ukraine, Switzerland, and more).
- **Zero-dependency Web Audio sound effects** (click, match found, correct/wrong chimes, countdown ticks, victory fanfare, draw/defeat cadences) with a persistent mute toggle.
- **Richer UI animations**: Victory confetti burst, score pop, subtle wrong-answer shake, staggered option reveals, urgent timer pulse, and full `prefers-reduced-motion` support.
- **Real-Time Multiplayer (Supabase)**: Works instantly in **Solo Rivals** mode out of the box, and includes a drop-in **Supabase Realtime** client + PostgreSQL Elo RPC so you can turn on **Live Online** 1v1 duels in 3 minutes.

## Run Locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Enable Live Online Multiplayer

See [`MULTIPLAYER_SETUP.md`](./MULTIPLAYER_SETUP.md) for the 3-minute Supabase free-tier setup using [`supabase/schema.sql`](./supabase/schema.sql) and [`config.example.js`](./config.example.js).

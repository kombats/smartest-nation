# Smartest Nation

A fast, competitive 1v1 global trivia duel web app inspired by `smartestcountry.com`, built with clean Vanilla HTML, CSS, and JavaScript (zero build step, zero frameworks).

## Features

- **No-signup 1v1 duel loop**: Pick your country (40 nations included, defaults to Nigeria), choose a category and difficulty (`Standard` or `Hard`), and jump straight into a 5-question match.
- **7+ categories**: General, Capitals, Flags (crisp inline SVG flags), Science, History, Sports, Math, and Random.
- **Real chess-style Elo math**:
  - Personal rating starts at **1200** (K=40 for first 20 games, K=16 thereafter, minimum +1 on win).
  - Country ratings center around **1500**, updating both your country and your opponent's country after every duel.
- **Global Leaderboards**: Season (monthly), Weekly, and All-Time tabs with country search, category filter, and a pinned card for your nation.
- **Personal Stats**: Win rate, accuracy, points/game, streak tracking, fastest right answer, inline SVG Elo progression chart, matchup insights, and last-10 strip.
- **Shareable challenge cards**: One-click clipboard copy with emoji result summary.
- **Light / Dark theme toggle** with `localStorage` persistence.

## Run Locally

Because there's no build step, open `index.html` directly or serve it with any static server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Taking It Live With Real Multiplayer

Right now opponents are calibrated simulated rivals stored locally in `localStorage`. To wire up live stranger matchmaking:

1. Add a WebSocket server (e.g., **PartyKit**, **Socket.io**, or **Supabase Realtime**).
2. Queue players by `(category, difficulty)` and pair two from different countries.
3. Move question selection, timers, answer checking, and Elo updates server-side to prevent cheating.
4. Persist match results and country ratings in **PostgreSQL** with cron resets for weekly (Monday UTC) and seasonal (1st of month UTC) leaderboards.

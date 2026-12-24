# Live Multiplayer Setup (Supabase Free Tier)

Because GitHub Pages only hosts static files, **Smartest Nation** uses **Supabase Realtime** (Presence + Broadcast) and **PostgreSQL RPC** for live 1v1 matchmaking and global Elo standings — with zero extra server hosting needed.

By default, the app works immediately in **Solo Rivals** mode. Follow these 3 steps (about 3 minutes) to turn on **Live Online** duels for everyone visiting your site:

## Step 1: Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com/) and create a new free project.
2. Once ready, open **SQL Editor → New Query**.
3. Copy and paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
   - This creates the `countries`, `players`, `matches`, and `question_reports` tables, Row Level Security (RLS) policies, seeded nations, and the atomic `record_match` Elo RPC function.

## Step 2: Grab Your Public Keys
1. In Supabase, open **Project Settings → API**.
2. Copy:
   - **Project URL** (looks like `https://your-project.supabase.co`)
   - **`anon` public key** *(safe for browser apps; never use `service_role`!)*

## Step 3: Connect Smartest Nation
You have two options:

- **Option A — Quick browser test (no code edit):**
  Click **Live Online** on the home screen (or **Configure live server**), paste your URL and `anon` key, and hit **Save & Connect**. Open the site in two tabs (or share your link with a friend!) to duel live.

- **Option B — Enable globally for all visitors:**
  Create `config.js` from [`config.example.js`](./config.example.js), paste your **Project URL** and **`anon` key**, include `<script src="config.js"></script>` before `multiplayer.js` in `index.html`, and push to `main`. GitHub Pages redeploys automatically!

## Optional Alternative: PartyKit / Socket.io
If you prefer a dedicated stateful server with server-side timers and anti-cheat question dispatch, deploy a small room worker using **PartyKit** or **Node + Socket.io** and swap out the `findLiveOpponent` / `joinRoom` methods in `multiplayer.js`.

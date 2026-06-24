# Recipe Canvas

A shared recipe board for your friend group. Friends text recipes to a Twilio number (text and/or photo), and they appear as 3x5 index cards on a pannable, zoomable infinite canvas.

## Stack

- Astro (static site + React islands)
- Supabase (Postgres + Storage)
- Twilio (SMS/MMS)
- Netlify (hosting + serverless functions)

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
cp .env.local.example .env
```

Astro reads `.env` locally. Netlify uses the same variable names in its dashboard.

3. Create a [Supabase](https://supabase.com) project and run the migration in [`supabase/migrations/001_recipes.sql`](supabase/migrations/001_recipes.sql) from the SQL editor.

4. Add your Supabase URL, anon key, and service role key to `.env`.

5. Start the dev server:

```bash
npm run dev
```

To test the Twilio webhook locally (including `/api/sms/inbound`):

```bash
npm run dev:netlify
```

This runs Astro plus Netlify Functions together via the Netlify CLI.

## Supabase migration

Run [`supabase/migrations/001_recipes.sql`](supabase/migrations/001_recipes.sql) in your Supabase SQL editor. It creates:

- `recipes` table with full-text search
- public read RLS on recipes
- `recipe-images` storage bucket with public read access

Recipe inserts happen through the Twilio webhook using the service role key, which bypasses RLS.

## Twilio setup

1. Buy a Twilio phone number with SMS (and MMS if you want photo recipes).
2. In the Twilio console, set the number's **Messaging webhook** to:

```
https://your-site.netlify.app/api/sms/inbound
```

Use HTTP POST for incoming messages.

3. Add these to your environment:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER`

4. Optional but recommended: set `ALLOWED_PHONES` to a comma-separated list of friend numbers in E.164 format (`+15551234567`). If omitted, any sender can add recipes.

### How texting works

- Send a text message to your Twilio number to add a recipe.
- The first line becomes the card title.
- Attach a photo to include an image on the card.
- You'll get an automatic reply: `Got it! Your recipe is live.`

## Deploy to Netlify

1. Push this repo to GitHub.
2. Create a new site in [Netlify](https://netlify.com) connected to the repo.
3. Build settings are already defined in [`netlify.toml`](netlify.toml):
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
4. Add all environment variables from `.env.local.example` in the Netlify dashboard (Site settings → Environment variables).
5. Deploy, then confirm the Twilio webhook URL points to your Netlify domain.
6. Share the site link and Twilio number with your friends.

## Usage

- **Pan**: click and drag the canvas
- **Zoom**: scroll or pinch
- **Search**: use the search bar to filter cards by title or ingredients
- **Focus results**: pans the canvas to matching recipes
- **View recipe**: click any card to open the full recipe

## Estimated cost

Roughly **$2–5/month** for a small friend group:

- Twilio phone number (~$1.15/mo)
- ~$0.01 per inbound/outbound SMS
- Supabase and Netlify free tiers for modest usage

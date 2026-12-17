# Geirfa — Drilio Geirfa Gymraeg

A standalone version of the Welsh vocabulary drill app, built to run
outside Claude's artifact sandbox — mainly so the Welsh pronunciation
feature (via Bangor University's free Techiaith TTS API) can actually
work, without whatever network restriction blocks it inside Claude.

## What's different from the Claude artifact version

- **Progress storage**: uses the browser's `localStorage` instead of
  Claude's `window.storage`. Works the same way (struggling/mastered
  flags persist between visits), but only on the one browser/device
  you use it in — it won't sync across devices the way the Claude
  version's account-linked storage does.
- Everything else (the word list, matching logic, fuzzy-typing
  tolerance, gender colour-coding, the intensifier cluster, etc.) is
  identical.

## Running it locally

You'll need [Node.js](https://nodejs.org) installed (any reasonably
recent version, 18+).

```bash
npm install
npm run dev
```

Then open the local address it prints (usually `http://localhost:5173`).

## Deploying to Vercel

**Easiest way — no command line needed:**

1. Put this folder in a GitHub repository (create a new repo, upload
   these files, or use `git init` / `git push` if you're comfortable
   with git).
2. Go to [vercel.com](https://vercel.com), sign in (a GitHub account
   works fine for this), and click **"Add New… → Project"**.
3. Select your repository. Vercel automatically detects this is a
   Vite project — you shouldn't need to change any settings.
4. Click **Deploy**. You'll get a live URL in about a minute.

**Alternative — Vercel's own command-line tool:**

```bash
npm install -g vercel
vercel
```

Follow the prompts; it'll deploy straight from this folder without
needing GitHub at all.

## Updating the word list later

All the vocabulary lives in the `WORDS` array near the top of
`src/App.jsx` — just add new `{ cy: "...", en: "...", type: "..." }`
entries in the same style as the existing ones, save, and redeploy
(or just `git push` if it's connected to Vercel — it'll redeploy
automatically).

## Your own words (Fy ngeiriau)

Learners can add their own words (Welsh, English, and optionally type,
gender and a note) and revise them on their own or mixed with the
site's list. They're saved in the browser's `localStorage`
(`geirfa-own-words-v1`); the chosen list is `geirfa-pool-v1`.

Because a browser keeps saved data per web address, the
**Lawrlwytho copi / Llwytho copi** (download / load backup) buttons
save and restore a JSON file of the words and progress marks. That's
how a learner moves to another device, and how words survive if the
app ever moves to a new address. Nothing is sent to any server.

## Spelling check

When a learner adds a word, its Welsh is checked against
`public/geiriau-sillafu.json` (about 80,700 words). The list is
Bangor University's Welsh spelling dictionary (hunspell-cy, LGPL v3 or
later; see `public/NOTICE-geiriau-sillafu.txt` and the licence files
beside it), as used in the Odliadur app. It loads only when the
"add words" panel is opened.

The list has no mutated forms, so the check also tries the unmutated
form (nghadair → cadair, ddysgu → dysgu, henw → enw). Unknown words
get up to three suggestions (a swapped pair of letters counts as one
mistake). The check only warns: pressing Add again keeps the word,
because some correct dialect words (e.g. moyn) aren't in the list.

## Voice choice

The listen button offers North or South, both female voices from Bangor's
speech service: `benyw-gogledd-pro` (the default) and `benyw-deheuol-pro`.
There is no southern male voice (checked December 2026), so gender isn't
offered as a choice. The choice is saved in `geirfa-voice-v1`.

## Finding a word to add

The "Fy ngeiriau" panel opens on a search box. Learners type English (or
Welsh, mutations allowed) and tap a suggestion to add it; the type and,
for nouns, the gender come with it, and the saved meaning is the one they
searched for. Suggestions come from `public/geiriadur-en-cy.json`
(about 10,700 entries adapted from Wiktionary, CC BY-SA 4.0; see
`public/NOTICE-geiriadur-en-cy.txt`) and from the site's own list.
Older, literary or rare words rank lower. If nothing fits, "Add it
yourself" opens a two-field form (Welsh, English), with type, gender and
note folded under "More details"; that form uses the spelling check.

## English help for beginners

Every Welsh label has its English beside or under it in smaller, lighter
text (the `Bi` component in `src/Bi.jsx`). Learners can switch the English
off with "Saesneg: ymlaen · English: on"; the choice is saved in
`geirfa-english-v1`. "Ailosod cynnydd · Reset progress" now asks for a
second tap before clearing progress.

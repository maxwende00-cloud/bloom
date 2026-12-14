# Bloom

The app was called Blattwerk until Dec 2026. Internal names keep the old spelling on purpose: IndexedDB database `blattwerk`, localStorage keys `blattwerk.*`, backup id `"app": "blattwerk"`. Never rename those, or installed apps lose their data and old backups stop loading. The GitHub repo is `maxwende00-cloud/bloom`, live at https://maxwende00-cloud.github.io/bloom/.

Mobile-first web app (PWA) to track houseplants: what you own, where it stands, when to water and fertilize, and why.
Owner: Max. Planning happened in the "Coding" project; the full concept is in docs/konzept.md.

## Updates must never lose data (rule from Max, Dec 2026)
Everyone's plants, diary and wishes live in IndexedDB on their own device; an update only swaps the app files and must keep all of it.
- Schema changes only ADD a new `this.version(n+1)` in src/db/db.ts. Never edit or delete an existing version block or store, never rename the database. If a field changes shape, migrate it in an `.upgrade()` that keeps the data.
- src/db/upgrade.test.ts opens a first-release database with the current schema and must keep passing unchanged; extend it for each new version.
- Never change the app's address (https://maxwende00-cloud.github.io/bloom/): data belongs to the origin and path, so a new URL starts with an empty app. Same for the localStorage keys `blattwerk.*`.
- The example plant is only added on an empty device and never again.
- Installed apps request persistent storage on start (src/lib/install.ts) so the browser does not evict the data.

## Wording rule (Max, Dec 2026)
The app never mentions sources: no "laut Quelle", no source names (NC State, Clinitox, UW-Madison), no source links in the UI. Information is stated plainly; where data is missing the app says "noch keine Infos". Sources stay in the data files and docs/datencheck.md for checking. src/data/wording.test.ts fails if a forbidden word appears in plant texts or app strings.

## Fixed decisions
- UI language: German. Code, comments and commit messages: English.
- Everything is free: no paid APIs, no accounts, no backend. All data stays on the device (IndexedDB), with JSON export/import as backup.
- No AI features for now (an AI photo identification via the user's own Claude/Gemini key was discussed and shelved in Dec 2026; the AIY Plants model knows only 8 of our plants).
- Pflanzen-Check "Was fehlt ihr?" (/check, src/lib/diagnose.ts + src/screens/Check.tsx): a chat with the sprout buddy, rule-based, no AI. One to three symptoms (a cause that explains several gets a bonus and says "Passt zu: …"), soil, light and recent changes are weighed against the plant's own problem list, general symptom rules (UW-Madison "Houseplant Care") and known plant facts (no drainage, windowsill in winter, radiator). Shows up to 3 likely causes with reasons and tips, always as a guess; can note the result in the diary as a problem entry. Entry points: a coral card "Was fehlt <name>?" with a small buddy face (src/components/BuddyAvatar.tsx) between Nächstes Düngen and Vermehrung on each plant page (hidden while a cutting roots), and Profil below Urlaubsmodus.
- Room floor plan, window direction and light factor are v2, not MVP.
- Plant data lives in data/plants.json (100 plants, each checked against its NC State Extension page (Alocasia 'Frydek': Missouri Botanical Garden Plant Finder), Monstera also UW-Madison; report in docs/datencheck.md). Never invent care data: a field the source does not cover stays null and the app shows "noch keine Infos". German text sits in each plant's `de` block (`de.about`: 2-3 sentences on origin, growth and name, written in our own words from the plant's NC State page, shown in the Lexikon and on plant pages); shared labels in data/plants.de.json. Latin names follow the Catalogue of Life; German names German Wikipedia. Tools and rules for new plants: scripts/datacheck/.
- Watering logic: the plant's dryness rule (finger test) is the truth; `start_interval_days` is only the first reminder guess, adjusted by season (summer Apr-Sep, winter Oct-Mar, eased over 3 weeks), pot factor and a learned factor (0.6-1.6, +-10 % per "noch feucht" / "war trocken").

## Stack (proposed, change if Max prefers)
- Vite + React + TypeScript
- Dexie (IndexedDB wrapper) for storage
- vite-plugin-pwa for install + offline
- Plain CSS with the tokens in design/tokens.css

## Design ("Botanisches Journal")
- Name and logo: "Bloom" set in Schoolbell (`--font-wordmark`); logo is a hand-drawn five-petal flower (DoodleFlower) on a cream disc in an olive pebble (`--oliv` #6E7D4B). App icons are generated from public/app-icon.svg.
- Bottom nav: a floating long oval (`--nav-bar-h`, `--nav-gap`, `--nav-item-w` in app.css), only as wide as its four tabs. `--nav-height` is its whole footprint; use it for anything that must sit above the bar.
- Sprout buddy (called "der kleine Sprössling" in the app; never "Spross"): an original character with a round head peeking over the bar, hands on its edge (src/components/SproutBuddy.tsx; easter egg: tapping the top of his head closes his eyes and floats up a heart; other screens can make him talk or think via src/lib/buddyTalk.ts, used by the plant check whose chat bubbles fly out of his mouth) sitting exactly on the top edge of the oval bar above its right end, in front of the content (z-index 12, taps pass through); pages end with `--buddy-room` of extra space so the last card can scroll past him.
- Startup screen: #splash in index.html (logo, Schoolbell wordmark, "Deine Zimmerpflanzen"), shown for at least 2 s (src/lib/splash.ts). Do not replace it with third-party characters (e.g. Smiski): the app is public.
- Tokens: design/tokens.css. Fonts: Fraunces (plant names, headings), Inter (UI).
- Palette "Kraftpapier" (Dec 2026, from a sticker/kraft-paper reference): cream background #F3EAD3, sage-olive #8E9E6A, apricot #F2B865, dusty blue #8DB9D3, terracotta #DE6F55, dark olive text #3A4429. Token names stayed (moos, senf, wasser, ...), only values changed; see design/tokens.css.
- Coloured fills (apricot, sage, blue) always take `--tinte` (dark olive ink) for text and icons; terracotta takes `--creme`; destructive buttons use `--rost` with `--creme`. Avoid hard-coded colours in CSS: use tokens.
- Signature: plant images with an arched top (like a window).
- Icons and icon buttons: hand-drawn "Doodle" icons (src/components/Doodle.tsx, slight wobble via an SVG turbulence filter) on imperfect "pebble" shapes (`--pebble-1..4` in tokens.css). Active nav tab fills its pebble: Heute Senf, Regal Salbei, Wünsche Koralle, Profil Wasser. Small utility icons (back, search, trash, chevrons) stay Lucide. New icons: draw them in the Doodle style, don't reuse reference artwork.
- Clickable mockups of all key screens: see design/README.md.
- Bottom nav: Heute, Regal, Wünsche, Profil.

## Implementation notes
- Fonts: Shantell Sans (Arrow Type, weight 650) via `--font-brand` for the app name, h1 titles and plant names, chosen to match the hand-drawn icons (Charm was tried first and felt too fancy). Latin names stay Fraunces italic; UI text is Inter. One token in src/styles/app.css switches it.
- Dark mode: never let a dark-theme override repaint a coloured fill (active nav pebble, buttons); ink icons on dark fills become invisible. Scope such rules with :not(.active).
- Theme: System / Hell / Dunkel in Profil. Stored in localStorage (`blattwerk.theme`) so index.html can set `data-theme` before first paint; dark styles use `:root[data-theme="dark"]`, not media queries.
- Fertilizer plans: src/data/fertilize.ts maps each `fertilize` text in plants.json to a reminder (or kind "none"); a test fails if a plant's text has no plan. src/data/plants.test.ts guards the data (German text, pests, sources, unique names).
- Example plant: "Didem" (Efeutute, Epipremnum aureum) is added once on an empty device (devices that already got the earlier example "Stella" keep her; never touch existing data) (src/db/example.ts, flag `blattwerk.exampleSeeded`).
- Botanical names: render with <Latin name=… /> (genus/species italic, cultivars, var. and × upright).
- Diary: watering/fertilizing entries are written automatically; manual types are photo, note, new_leaf, repotted (updates the pot), problem. Milestones (anniversaries, leaf counts) are computed, not stored. Deleting a watering/fertilizing entry recomputes lastWateredOn/lastFertilizedOn from what is left.
- Backup: one JSON file (`app: "blattwerk"`, `format: 1`) with rooms, plants, diary and the theme; photos inline as base64 data URLs. Import validates first, then replaces or merges (merge matches rooms by name). Bump `BACKUP_FORMAT` in src/lib/backup.ts and keep reading old formats when the data model changes. Last backup time lives in localStorage (`blattwerk.lastBackup`).
- Profile name: Profil → "Dein Name" (localStorage `blattwerk.name`, max 30 chars); once set, the card shows the name as text beside the initial with a pencil button to edit, greets on Heute and Profil, included in backups.
- Regal: one continuous 2-column grid in the user's own order (`sortOrder`, else createdAt). Hold a card and drag to rearrange (dnd-kit: touch hold 350 ms, mouse 250 ms, keyboard Space + arrows); reordering inside a room tab keeps the other rooms' slots. With several rooms each card names its room, the room tabs filter.
- Plant photos: tap the hero photo on a plant page to see it whole (src/components/PhotoViewer.tsx, portal into <body> so it sits above the nav and buddy). No photo: HangingPlant (src/components/HangingPlant.tsx), an original watercolour-style plant in a terracotta pot hanging on cords from the top edge of the image area, swaying gently; flat fills, no SVG filter, so it stays sharp. Do not copy reference artwork into it: the app is public.
- Pots: terracotta, plastic, glazed, glass (glass counts like plastic: factor 1.0). Plants have optional `onWindowsill`; in winter the plant page warns about cold roots and the Urlaub checklist suggests moving them. Not a watering factor: no source gives one.
- Ableger tracker: when adding a plant, choose Neue Pflanze / Ableger von einer deiner Pflanzen (`?ableger=<id>`, species and room copied) / Ableger von woanders (free-text `cutting.from`). Plant fields `origin`, `parentId` (kept for the family tree later), `cutting {medium water|soil, takenOn, rootedOn}`. While rooting (`isRooting`) there are no watering or fertilizer reminders; "Hat Wurzeln: eintopfen" sets the pot and starts normal care. Diary types `cutting` (on child and mother) and `rooted`.
- Propagation data: plants.json `propagation` = methods from each plant's NC State "Propagation Strategy" (+ offsets where the page text names them), `de.propagation_note` for page-specific tips; how-to steps and rooting care in src/data/propagation.ts, paraphrased from the NC State Extension Gardener Handbook ch. 13. Water-glass rooting is not in the source: the app says so.
- Pet toxicity: two sources. NC State (plants.json `toxic_to_pets`) and Clinitox, University of Zurich veterinary toxicology (`toxicity_ch` {grade, url}, 57 of 100 plants). `toxicToPets` is cautious: true if Clinitox rates it toxic or the sources disagree. The Lexikon shows one verdict; where the data disagrees it says so and warns. Unknown toxicity is never shown as "safe": Lexikon card "Noch keine Infos" with a caution note, "Giftigkeit unbekannt" chips (Lexikon page, plant page), "Giftigkeit?" tag in the list; the pet-safe filter only shows plants known to be non-toxic. Clinitox covers toxicity only; there is no comparable German-language per-species care source, so care data stays NC State.
- Heizungszeit (Oct-Mar, src/lib/heating.ts): optional plant fields `onWindowsill` and `nearRadiator`; notes on the plant page and a "Heizungszeit" card on Heute. Plant-specific parts only from the source (min. temperature, humidity, notes about heating air).
- Rooms: Profil -> Räume (/raeume) renames (no duplicates) and deletes rooms; plants of a deleted room move to another room first.
- Diary entries can be edited (pencil in the full diary, `?bearbeiten=<id>`): hand-written ones fully, automatic ones (watering, fertilizing, Ableger) date and note only; a changed watering/fertilizing day moves the schedule.
- Placeholder plants: HangingPlant derives its whole look from the plant id (`seed`): one of five leaf shapes, five leaf colourings (incl. variegated and silvery), four growth forms (trailing, upright bush, long trailers, compact), six pot colours, plus small angle/size jitter. No seed = the classic look.
- Sprout buddy: waves once after the startup screen (not at night), sleepy 22:00-6:00 (closed eyes, drooping sprout, floating "z"); dev only `?nacht=1`.
- Wünsche: "Vielleicht auch was für dich?" shows 3 ideas (src/lib/suggest.ts). With 2+ plants: Lexikon plants you neither own nor wish for, matched to one of your plants by watering type, high humidity or a rough light group (from the source's light text, positive statements only); playful wording, but every claim comes from the data. Otherwise popular easy picks with data-backed lines. Pet owners never get plants a source calls toxic. Rotates daily and with the refresh button.
- Urlaubsmodus (/urlaub, Profil menu): trip in localStorage `blattwerk.vacation` {from, to, sitter, done} (src/lib/trip.ts). src/lib/vacation.ts plans it: everything is checked the day before leaving, then the normal interval says who manages alone and which days the sitter waters (`dry_fully` plants: finger test first). No water amounts (not in the sources): the sitter sheet gives each plant's water rule. Share via the share sheet or clipboard, print with print CSS. Heute shows a banner 14 days before, while away and 3 days after the return.
- Wunschliste: store `wishlist` (priority 1-3, target price, note). "Passt das zu mir?" (src/lib/fit.ts) only compares facts from the species data plus the pets setting (Profil, localStorage `blattwerk.pets`); light matching waits for v2 rooms. "Gekauft" opens the add-plant form with `?wunsch=`; on save the note becomes the first diary entry and the wish is removed. Backups include the wishlist and pets (older backups without them still load).
- Installable app (PWA): vite-plugin-pwa in vite.config.ts (manifest, offline precache, `registerType: 'prompt'` with UpdatePrompt banner). Icons are generated from public/app-icon.svg (no SVG filters there) with `npx pwa-assets-generator`. `base: './'` so the build runs from any sub-path. Install card in Profil (src/lib/install.ts). The service worker only runs in the production build: test with `npm run build` + `npm run preview` (port 4173). Installing on a phone needs HTTPS hosting.
- Dev only: `?heute=2026-06-10` in the URL pretends it is that day (season testing).
- Tests: `npm test` (vitest) covers the watering and fertilizer engines.

## MVP scope (build in this order)
1. Project setup, tokens, fonts, bottom nav, empty screens
2. Lexikon from data/plants.json (list + detail)
3. Add plant (species, nickname, photo, room, pot) and Regal grouped by room
4. Watering engine + Heute tab ("Gegossen", "Prüfen", "noch feucht")
5. Fertilizer reminders (none in winter)
6. Plant diary (auto entries for watering/fertilizing, manual photo/notes)
7. JSON backup export/import
Done after the MVP: Wunschliste (v0.2).
Done: Urlaubsmodus (v0.3).
Next ideas: family tree of Ableger (parentId is stored).
Done: Pflanzen-Check "Was fehlt ihr?".
Later: photo comparison, then v2 room map.

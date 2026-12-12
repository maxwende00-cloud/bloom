# Blattwerk – App-Konzept

Dec 12, 2026 · @Max

## Overview

Blattwerk is a mobile-first web app (German UI) that knows every plant you own, where it stands in your apartment, and what it needs this week. All data stays on the device (localStorage / IndexedDB), like the investment app; photo diagnosis is the only feature that calls an external API.

Three principles guide every screen:

- **Explain, don't just remind.** Every task says why ("Monstera: weniger gießen, weil Winter und Nordfenster").
- **The plant is the hero.** Your own photos carry the UI; chrome stays quiet.
- **One tap per daily action.** Watering a plant, or all plants in a room, is a single tap with undo.

## Name ideas

**Blattwerk** is the working name (German, warm, calm). App-store and domain availability still need a check. The other candidates stay listed as fallbacks.

| Name | Feel | Note |
| --- | --- | --- |
| Blattwerk | German, crafted, calm | Strong fit for a German UI |
| Rootine | Playful, habit-focused | Pun lands in English and German |
| Fensterbank | Homely, literal | The windowsill is where plants live |
| Grünzeug | Casual, funny | Colloquial "greenery" |
| Topfpflege | Practical, clear | Says exactly what it does |
| Leafy | Friendly, short | Probably taken in many stores |
| Wurzelwerk | Earthy, sturdy | Pairs with Blattwerk as a family |
| Sprössling | Cute, beginner-friendly | Umlaut can be awkward in URLs |
| Chlorophyll | Nerdy, scientific | Hard to type |
| Plant Shelf | Neutral, descriptive | Current placeholder |

## Features

The app has five tabs: **Heute** (today's tasks), **Regal** (my plants by room), **Wunschliste**, **Lexikon** (plant database), **Profil** (settings, vacation mode, backup).

### 1. Regal: my plants and the room map

- Add a plant in three steps: pick the species from the Lexikon, give it a nickname and photo, place it in a room.
- Each plant stores its room and pot info (size in cm, material, drainage yes/no), which feed the watering logic. Window direction and light come in v2.
- v1 groups plants by room. A drawn floor plan with plants placed on windows and shelves comes in v2.
- Plant detail page: photo, next watering, care card (light, water, humidity, temperature, toxicity for pets), diary timeline.

### 2. Wunschliste

- Save any Lexikon plant to the wishlist with a priority (1 to 3), target price, and a note ("Bauhaus hat sie für 15 €").
- **Passt das zu mir?** check: compares the plant's care level, humidity and pet safety with your home and plants, and flags a match ("Ähnliche Pflege wie deine Monstera") or a warning ("Giftig für Katzen"). Light matching follows in v2.
- One tap moves a wished plant to the Regal when you buy it, keeping the note as its first diary entry.

### 3. Pflanzentagebuch (plant diary)

- Timeline per plant with entry types: Foto, Gegossen, Gedüngt, Umgetopft, Neues Blatt, Problem, Notiz.
- Watering and fertilising from the Heute tab are logged automatically.
- Photo comparison: slide between two dated photos to see growth.
- Milestones: "1 Jahr bei dir", "10. neues Blatt".

### 4. Smart watering

Each plant gets a watering interval computed from its species, then adjusted for season, light and pot:

```latex
Interval = Base_{season} \cdot f_{pot} \cdot f_{learned}
```

- **Base by season:** each species has a summer interval (April to September) and a winter interval (October to March) in days. The switch eases over 3 weeks instead of jumping on a fixed date.
- **Light factor:** comes in v2 (south window 0.85, east/west 1.0, north 1.2, more than 2 m from a window 1.3).
- **Pot factor:** terracotta 0.85, plastic or glazed 1.0, under 12 cm 0.85, over 25 cm 1.15, no drainage shows a warning.
- **Learned factor:** when you tap "Erde noch feucht, später", the interval grows by 10 %; repeated "war schon trocken" shrinks it by 10 %. Bounded between 0.6 and 1.6.
- **Finger test first:** every reminder shows the plant's dryness rule from the database ("oberes Drittel trocken", "ganz durchtrocknen"). Plants that hate overwatering get "Prüfen" instead of "Gießen".
- Fertiliser reminders follow the same logic, paused in winter.
- Notifications: web push where supported, plus a daily summary on the Heute tab.

### 5. Foto-Diagnose

- Take a photo with the camera, then answer 2 to 3 quick questions (where is the damage, what colour, how fast). The answers are matched against that species' problem list and the general symptom table, giving likely causes ranked by fit, what to do now, and what to watch next week.
- Optional later: automatic recognition of the photo by an AI image model. That needs an online service and a paid API key, so it stays an add-on.
- Each diagnosis is saved as a Problem entry in the diary, with a follow-up reminder in 7 days.
- Planned for a later version; the photo is kept in the diary either way.

### 6. Urlaubsmodus (vacation mode)

- Enter dates away; the app plans for that window.
- **Before you leave:** a checklist (water everything the day before, move sun-sensitive plants back from the window, group humidity lovers in the bathroom).
- **Who needs help:** plants that can last the trip are marked green; those that need a sitter get a list with the exact days.
- **Plant-sitter sheet:** a printable / shareable page (PDF or link) with photo, nickname, room, amount ("ca. 200 ml"), and dates per plant, in plain German.
- After return: reminders resume, and plants overdue get flagged for a check.

### 7. Pflegewissen (care explanations)

- Every rule in the app links to a short explanation card: why winter means less water, what humidity does, how to read a yellow leaf.
- Lexikon entries show care at a glance (icons plus 1 to 5 scales) and a symptom table per species.

## Data model

Six local stores in IndexedDB; the Lexikon ships as a static JSON file so it can grow to hundreds of species later without code changes. Export/import as one JSON backup file.

| Store | Key fields |
| --- | --- |
| species (Lexikon, read-only) | id, name\_de, name\_latin, light, water\_rule, dryness\_check, start\_interval\_days {summer, winter}, fertilize, temp\_min\_c, humidity, growth\_rate, size\_indoor\_cm, toxic\_to\_pets, problems\[\], pests\[\], source |
| rooms | id, name (floor plan and window spots in v2) |
| plants | id, species\_id, nickname, photo, room\_id, pot { size\_cm, material, drainage }, acquired\_on, learned\_factor |
| diary | id, plant\_id, date, type (Foto, Gegossen, Gedüngt, Umgetopft, Neues Blatt, Problem, Notiz), photo?, text?, diagnosis? |
| wishlist | id, species\_id, priority (1–3), target\_price\_eur, note, added\_on |
| settings | hemisphere, summer/winter months, vacation { from, to }, api\_key, notification prefs |

## Starter plant database

> Update Dec 2026: the Lexikon now has 50 plants, all re-checked against their sources; the table below is the original planning state and partly outdated. Current data: data/plants.json, check report: docs/datencheck.md.

The Lexikon starts with 20 common houseplants. Each row comes from that plant's page in the [NC State Extension Gardener Plant Toolbox](https://plants.ces.ncsu.edu/), with general rules from [UW-Madison Extension: Houseplant Care](https://hort.extension.wisc.edu/articles/houseplant-care/). The full data with pests and sources is in plants.json for the app.

These sources describe watering as a dryness rule, never as a fixed number of days. So the app's core is the **watering rule** (finger test against the plant's dryness level). The **start interval** is only Blattwerk's first guess for the reminder, and it adjusts each time you log "noch feucht" or "war trocken".

"General rule" for fertilizing means every 1 to 2 months from spring to autumn at label strength, and none in winter. A dash means the source gives no figure. Problems marked "(general)" come from general houseplant guidance, not that plant's page.

| Plant | Watering rule | Start interval summer / winter (days) | Fertilizing | Min temp (°C) | Humidity | Growth, indoor size (cm) | Toxic to pets | Typical problems |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Monstera](https://plants.ces.ncsu.edu/plants/all/monstera-deliciosa/) / *Monstera deliciosa* | Water thoroughly, then let the top 1/4 to 1/3 of the soil dry; less in winter | 7 / 14 | General rule | 16 | high | rapid, 180-240 | Yes | Leaves 'sweat' or yellow: soil too wet, root rot risk; brown leaf edges: humidity too low; no splits in new leaves: too little light |
| [Efeutute](https://plants.ces.ncsu.edu/plants/epipremnum-aureum/) / *Epipremnum aureum* | Let soil dry between waterings | 7 / 12 | Every other month, not in winter | - | medium | medium, vine 180-240+ | Yes | Blackened leaf edges, root rot: overwatering; lost variegation: too little light; bare stems: normal ageing, prune back |
| [Bogenhanf](https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/) / *Dracaena trifasciata* | Let soil dry between waterings spring to autumn; in winter only every 1-2 months | 14 / 45 | General rule | 10 | low | medium, up to 120 | Yes | Soft, rotting base: overwatering, root rot |
| [Glücksfeder](https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/) / *Zamioculcas zamiifolia* | Only when soil is completely dry: about twice a month in summer, once a month in winter | 14 / 30 | Balanced liquid fertilizer 1-2 times a year | 16 | low | slow, 60-120 | Yes | Brown, scorched leaves: direct sun; yellow, soft stems: wet feet |
| [Einblatt](https://plants.ces.ncsu.edu/plants/spathiphyllum/) / *Spathiphyllum* | Keep moist but not soggy; let it dry slightly between waterings; bottom watering works well | 5 / 9 | 1/4 strength, flush soil between feedings; spring to autumn | 16 | medium | medium, about 90 | Yes | Brown tips: direct sun, underwatering, low humidity or fertilizer salt; slow growth: cold below 16 °C, damage below 4 °C |
| [Grünlilie](https://plants.ces.ncsu.edu/plants/chlorophytum-comosum/) / *Chlorophytum comosum* | Grows best in moist soil, tolerates drying; reduce in winter | 7 / 12 | Light feeding only; overfeeding reduces plantlets | 7 | medium | medium, 30-45 | No | Brown leaf tips: chlorine, fluoride or salts in tap water |
| [Geigenfeige](https://plants.ces.ncsu.edu/plants/ficus-lyrata/) / *Ficus lyrata* | Moist but well drained; sensitive to overwatering | 7 / 12 | General rule | 13 | medium | medium, 60-300 | Yes | Leaf drop: too much or too little water; brown spots: temperature swings near heaters; scorch: direct sun |
| [Gummibaum](https://plants.ces.ncsu.edu/plants/ficus-elastica/) / *Ficus elastica* | Water regularly, avoid overwatering; reduce from autumn to late winter | 8 / 16 | General rule | 13 | medium | rapid, 60-300 | Yes | Leaf drop: overwatering, cold or draughts; some lower leaves yellowing: normal |
| [Philodendron](https://plants.ces.ncsu.edu/plants/philodendron-hederaceum/) / *Philodendron hederaceum* | Keep slightly moist; reduce in winter | 7 / 12 | General rule | - | medium | rapid, vine 120+ | Yes | Root rot: soil too wet; leaf spots |
| [Goldfruchtpalme](https://plants.ces.ncsu.edu/plants/dypsis-lutescens/) / *Dypsis lutescens* | Moist but not soggy during the growing season | 5 / 10 | General rule | - | high | medium, 150-250 | No | Brown frond tips: dry air (general); repot every 2-3 years |
| [Korbmarante](https://plants.ces.ncsu.edu/plants/goeppertia-orbifolia/) / *Goeppertia orbifolia* | Consistently moist, never soggy; rain or filtered water | 5 / 8 | Monthly in the growing season | 18 | high (60 %+) | rapid, 60-90 | No | Brown tips: fluoride or salts in tap water; brown, curling edges: humidity too low; faded colour: too little light; leaf spots: wet foliage |
| [Aloe](https://plants.ces.ncsu.edu/plants/aloe-vera/) / *Aloe vera* | Let soil dry completely; less in winter; clay pot with drainage holes | 14 / 30 | General rule | - | low | medium, 30-60 | Yes | Root rot: overwatering |
| [Echeverie](https://plants.ces.ncsu.edu/plants/echeveria-elegans/) / *Echeveria elegans* | Dry, well-drained soil; overwatering is the most common problem | 14 / 30 | General rule | - | low | slow, under 15 | No | Rot: overwatering; stretched rosette: too little light (general) |
| [Drachenbaum](https://plants.ces.ncsu.edu/plants/dracaena-marginata/) / *Dracaena marginata* | Let dry between waterings, but not severely | 10 / 16 | Low need: slow-release, spring to autumn | - | medium | slow, up to 180 | Yes | Brown tips: fluoride in water; leaf spots |
| [Yucca-Palme](https://plants.ces.ncsu.edu/plants/yucca-gigantea/) / *Yucca gigantea* | Drought tolerant; overwatering causes root rot | 14 / 28 | General rule | 10 | low | rapid, compact indoors | Yes | Root rot: overwatering; dieback: cold or sudden temperature change |
| [Schmetterlingsorchidee](https://plants.ces.ncsu.edu/plants/phalaenopsis/) / *Phalaenopsis* | Mature plants about weekly, more in summer heat; let medium dry somewhat; never stand in water | 7 / 12 | Half strength twice a month, or quarter strength weekly | 13 | high | slow, 45-60 | No | Wrinkled leaves: too little water, or roots rotted in soggy medium; bud drop: change in temperature, humidity, water or location; needs about 13 °C for a week in autumn to set flower spikes |
| [Elefantenfuß](https://plants.ces.ncsu.edu/plants/beaucarnea-recurvata/) / *Beaucarnea recurvata* | Water deeply in summer, let dry out between; greatly reduce in winter | 14 / 35 | General rule | 10 | low | slow, 180-240 | No | Stem rot: overwatering |
| [Schusterpalme](https://plants.ces.ncsu.edu/plants/aspidistra-elatior/) / *Aspidistra elatior* | Regularly spring to autumn, sparingly in winter; drought tolerant | 10 / 21 | General rule | - | low | slow, 30-90 | No | Leaf scorch: direct sun (general) |
| [Ufopflanze](https://plants.ces.ncsu.edu/plants/pilea-peperomioides/) / *Pilea peperomioides* | Moist, well-drained mix; overwatering causes root rot | 7 / 12 | General rule | - | medium | rapid, 20-30 | No | Leggy growth: too little light; leaf spots: wet foliage; root rot: overwatering |
| [Schwertfarn](https://plants.ces.ncsu.edu/plants/nephrolepis-exaltata/) / *Nephrolepis exaltata* | Keep moist, never let it dry out; less in winter | 3 / 6 | General rule | 16 | high | rapid, 60-90 | No | Scale and spider mites: air too dry; brown dots under fronds: spores, normal |

General care rules the app uses for every plant ([UW-Madison Extension](https://hort.extension.wisc.edu/articles/houseplant-care/)):

- **Finger test:** push a finger about 2.5 cm into the soil and water only if it is dry.
- **Pots:** small and clay pots dry faster than large and plastic ones, so the pot factor shortens or lengthens the interval.
- **Fertilizer:** only during active growth (spring to autumn), never in winter; too much burns leaves.
- **Repotting:** in spring, one pot size larger; a pot that is too big holds water and causes root rot.
- **Tap water:** chlorine, fluoride and salts cause brown tips; let tap water stand 24 hours. In Germany, water hardness (Kalk) matters more than fluoride, so Calathea and Einblatt get a "kalkarm gießen" note.

Still to research before launch: Germany-specific toxicity checks against a vet source, and growth-rate data per month, which the sources give only as slow, medium or rapid. Next plants: Alocasia, Strelitzie, Kentia, Peperomia, Tradescantia, Hoya, Kakteen, Birkenfeige, Dieffenbachia, Croton, Begonie.

## Visual design direction

The direction is **"Botanisches Journal"**: warm paper backgrounds, deep moss green, a mustard-yellow accent, and a serif headline font, so the app feels like a well-kept plant notebook rather than a to-do list. The clickable mockup shows the key screens: https://claude.ai/artifact/KHAegL9ZQM985rNJCFusZx

> Update Dec 2026: the palette moved to "Kraftpapier" (sage-olive, cream, apricot, dusty blue, terracotta), taken from a kraft-paper sticker reference. Current values live in design/tokens.css.

| Token | Value | Use |
| --- | --- | --- |
| Papier | #F3EAD3 | App background (warm cream) |
| Karte | #FBF6E9 | Cards, sheets |
| Moos | #3A4429 | Primary text, nav, primary buttons (dark olive) |
| Salbei | #8E9E6A | Sage-olive: summary card, chips, Regal tab |
| Senf | #F2B865 | Apricot accent: due today, call to action (dark ink on it) |
| Wasser | #8DB9D3 | Dusty blue: watering progress, Profil tab |
| Koralle | #DE6F55 | Terracotta: Wünsche tab, repot entries |
| Frost | #A7C6D9 | Winter mode |

- **Type:** Fraunces (serif) for plant names and headings, Inter for UI text and numbers. Latin names in Fraunces italic.
- **Shapes:** 20 px radius cards, pill chips, round plant photos with an arched top (like a window or pot) as the signature shape.
- **Icons:** thin line icons (Lucide), 1.75 px stroke.
- **Motion:** a soft water-drop ripple when you tap "Gegossen"; the leaf on the plant card fills up as the next watering approaches.
- **Season theme:** the header shifts from warm sun to cool frost tint when winter mode starts, so the user sees why intervals changed.
- **Dark mode:** night-greenhouse palette (#141C17 background, moss cards, same accents).

Key screens in the mockup: Heute, Regal (by room), Pflanze (detail with diary), Wunschliste, Foto-Diagnose, Urlaubsmodus.

## Build order

1. **MVP:** Lexikon (20 researched plants), add plants by room, smart watering with summer/winter and dryness rules, fertilizer reminders, Heute tab, diary basics, JSON backup.
2. **v0.2:** Wunschliste with "Passt das zu mir?", photo comparison, web push.
3. **v0.3:** Urlaubsmodus with plant-sitter sheet; Foto-Diagnose with camera plus symptom database.
4. **v2:** room floor plan, window direction and light factor, more plants in the database.
5. **Later:** AI image recognition as an add-on, PWA install, optional sync between devices.

Open questions:

- Is Blattwerk free in the app stores and as a domain?
- Which toxicity source should the app cite for pets in Germany?
- Should the AI image recognition add-on happen at all, or is the symptom database enough?

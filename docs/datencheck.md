# Datencheck Lexikon

Dec 12, 2026 · checked for Max

Every plant in `data/plants.json` was checked field by field against its source, the Latin names against the botanical reference, and the German names against German Wikipedia. The Lexikon grew from 20 to 50 plants. This page lists what was wrong, what changed, and what is still open.

## How it was checked

| What | Checked against | How |
| --- | --- | --- |
| Care data (light, water, fertilizer, temperature, humidity, growth, size, pets, problems, pests) | The plant's page in the [NC State Extension Gardener Plant Toolbox](https://plants.ces.ncsu.edu/); for Monstera also [UW-Madison: Monstera](https://hort.extension.wisc.edu/articles/monstera-deliciosa/) | Page downloaded, text read in full, each field compared |
| General care rules | [UW-Madison: Houseplant care](https://hort.extension.wisc.edu/articles/houseplant-care/) | Article read in full |
| Accepted Latin names and synonyms | NC State page ("Previously known as") and the [Catalogue of Life](https://www.catalogueoflife.org/) (latest release, uses Kew's World Checklist) | All 50 names matched by script; Kew's own site blocks scripts |
| Cultivar names | NC State page ("Cultivars / Varieties") | Copied by script, not retyped |
| German names | [German Wikipedia](https://de.wikipedia.org/) | Latin name → German article title and first sentence |

Rules applied to every field:

- **Only what the source says.** If the source says nothing, the field is empty and the app shows "keine Angabe in der Quelle". Nothing is filled in from general knowledge.
- **Toxic to pets:** yes if the page lists cats or dogs (or says "toxic to pets"); no if the page tags it non-toxic or says "safe for pets"; otherwise "keine Angabe".
- **Humidity:** high if the source says high/humid; medium if it says medium, moderate or normal room humidity; low if it says it tolerates low humidity or dry air. A tip to use a humidifier alone does not count.
- **Watering category (Fingerprobe):** "keep moist, never dry out" → Immer feucht; "top quarter to third" → Oberes Drittel; "let dry between waterings" → Zwischendurch abtrocknen; only "dry completely" → Ganz durchtrocknen; "moist but not soggy" or no rule → Obere 2–3 cm (UW-Madison finger test).
- **Minimum temperature:** the lower end of the preferred range the source gives, otherwise the stated limit, in °C rounded.
- **Reminder intervals** (Sommer/Winter days) are Blattwerk's own first guess and are labelled as such; they follow the source where it gives a frequency (Glücksfeder, Bogenhanf, Schmetterlingsorchidee, Fittonie).

## Names that were wrong or outdated

| Was | Now | Why |
| --- | --- | --- |
| *Dypsis lutescens* | *Chrysalidocarpus lutescens* | Moved back to *Chrysalidocarpus* (palm revision 2022); NC State and Catalogue of Life agree |
| *Dracaena marginata* | *Dracaena reflexa* var. *angustifolia* | Old name is a synonym; German name confirmed: **Gerandeter Drachenbaum** |
| Aloe | **Echte Aloe** | German name of *Aloe vera* |
| Drachenbaum | **Gerandeter Drachenbaum** | There are now two Dracaenas in the Lexikon |

All other Latin names were already accepted. Former names are now shown and searchable (e.g. *Sansevieria trifasciata*, *Saintpaulia ionantha*, *Schefflera arboricola*, *Calathea orbifolia*). Botanical names are now typeset by convention: genus and species italic, cultivar names, "var." and "×" upright.

## Corrections to the original 20 plants

| Plant | Field | Was | Now (source) |
| --- | --- | --- | --- |
| Monstera | Light | bright indirect | moderate brightness, no direct sun (NC State); UW: bright in summer, direct sun in winter |
| Monstera | Pests | fern scale, mealybugs, spider mites | aphids, mealybugs, scale, spider mites (UW) |
| Efeutute | Humidity | medium | keine Angabe |
| Efeutute | Size | vine 180–240 cm | keine Angabe (that figure was its height as ground cover) |
| Efeutute | Pests | + thrips | thrips removed (not in source) |
| Bogenhanf | Watering | dry fully | dry between waterings |
| Bogenhanf | Size | up to 120 cm | keine Angabe |
| Bogenhanf | Pests | + thrips | thrips removed |
| Glücksfeder | Humidity | low | keine Angabe |
| Glücksfeder | Problems | "yellowing, soft stems: wet feet" | "does not tolerate wet feet" (the symptom was not in the source) |
| Einblatt | Humidity, growth | medium, medium | keine Angabe (the page has no growth rate) |
| Einblatt | Pests | mealybugs, mites | mealybugs |
| Einblatt | Note | "kalkarm gießen" | removed (no source) |
| Grünlilie | Problems | brown tips from chlorine, fluoride **or salts** | chlorine and fluoride |
| Geigenfeige | Watering | top third | top 2–3 cm (source: moist, well drained) |
| Gummibaum | Watering | top third | top 2–3 cm (source: water regularly, avoid overwatering) |
| Gummibaum | Problems | leaf drop; yellow lower leaves normal | "does not do well with drafts or cold" (the old two were not in the source) |
| Gummibaum | Pests | mealybugs, scale, spider mites | none (source names none) |
| Philodendron | Size | vine 120+ cm | 10–180 cm (source dimensions) |
| Goldfruchtpalme | Size | 150–250 cm | keine Angabe (source only gives 3–9 m in the wild) |
| Goldfruchtpalme | Problems | brown tips from dry air (general) | removed; note added: palm heart is toxic to humans |
| Korbmarante | Watering | top 2–3 cm | always moist (source: "consistently moist") |
| Korbmarante | Note | kalkarm gießen | distilled or rain water (source, because of fluoride) |
| Aloe | Humidity | low | keine Angabe; diseases added (leaf spot, aloe rust, sooty mould) |
| Echeverie | Humidity, size | low, under 15 cm | keine Angabe |
| Echeverie | Watering | dry fully | dry between waterings (source: prefers dry soil) |
| Echeverie | Problems | stretched rosette (general) | removed |
| Drachenbaum | Watering | top third | dry between waterings, not severely |
| Drachenbaum | Humidity | medium | keine Angabe |
| Drachenbaum | Pests | mites, thrips, scale, mealybugs | mites, thrips (source) |
| Yucca | Humidity | low | medium (source: normal indoor humidity is adequate) |
| Yucca | Watering | dry fully | dry between waterings |
| Schmetterlingsorchidee | Light | low to medium | low light, east window best |
| Schmetterlingsorchidee | Min. temperature | 13 °C | keine Angabe (13 °C is the autumn chill that triggers flowering, not a minimum; now in the note) |
| Schmetterlingsorchidee | Growth | slow | keine Angabe |
| Schmetterlingsorchidee | Pests | + thrips, false spider mites | removed (source: scale, mealybugs) |
| Schmetterlingsorchidee | Interval | 7 / 12 days | 6 / 7 days (source: about weekly) |
| Elefantenfuß | Watering | dry fully | dry between waterings |
| Schusterpalme | Watering, humidity | top third, low | top 2–3 cm, keine Angabe |
| Schwertfarn | Problems, pests | scale and spider mites from dry air | removed (the source's problem section is empty); root rot from winter overwatering added |
| General rules | Tap water | "salts" and "in Germany Kalk matters more" | removed (not in UW-Madison) |

## The 30 new plants

Monstera 'Thai Constellation' (cultivar listed on the NC State *Monstera deliciosa* page), Monstera adansonii, Pfeilblatt (*Alocasia* × *mortfontanensis*), Paradiesvogelblume, Kentiapalme, Peperomie, Zebra-Ampelkraut, Wachsblume, Birkenfeige, Dieffenbachie, Kroton, Gebetspflanze, Flamingoblume, Syngonium, Kleine Strahlenaralie, Mexikanische Bergpalme, Geldbaum, Zebra-Haworthie, Weihnachtskaktus, Duftender Drachenbaum, Nestfarn, Leuchterblume, Erbsenpflanze, Fittonie, Usambaraveilchen, Flammendes Käthchen, Glückskastanie, Gefleckte Efeutute, Weihnachtsstern, Zimmer-Alpenveilchen.

Efeu (*Hedera helix*) was planned but dropped: its NC State page describes an invasive garden ground cover and gives no indoor care, so most fields would have been empty.

Points worth knowing:

- **'Thai Constellation'** has its own entry. The source says variegated cultivars need more light than green ones; growth and size for the cultivar are not given, so they show "keine Angabe".
- **Weihnachtskaktus:** NC State uses the name for the hybrid *Schlumbergera* × *buckleyi*; German Wikipedia uses it for *S. truncata*. Both are sold as Weihnachtskaktus; the Lexikon says so.
- **Zimmer-Alpenveilchen** grows in winter and rests in summer, and the source gives no fertilizer advice, so it gets no fertilizer reminders and a longer summer watering interval.
- **Pets "keine Angabe"**: Kroton (toxic to humans, pets not mentioned), Gebetspflanze, Nestfarn, Leuchterblume.

## Typos in the source, fixed

- Erbsenpflanze cultivar 'Vareigata' → 'Variegata'
- Grünlilie synonym "Anthericum Comosum" → *Anthericum comosum* (species epithets are lowercase)
- Broken quotation marks in cultivar names (Geigenfeige 'Little Sunshine', Peperomie 'Minima', Einblatt 'Sensation', Alpenveilchen 'Tilebarn Karpathos')

## Still open

- **German names without a Wikipedia article for the species** (used: common trade or genus names): Philodendron, Korbmarante, Echeverie, Schusterpalme, Ufopflanze, Monstera adansonii, Pfeilblatt, Peperomie, Syngonium, Zebra-Haworthie, Leuchterblume, Fittonie.
- **Pet toxicity** comes from NC State (USA). A German or veterinary source (e.g. a vet faculty's poison plant list) would be a good second check, as noted in the concept.
- **Sizes** are only given where the source names an indoor or pot size; outdoor sizes from the wild were not used.

Tools and rules for adding plants later: `scripts/datacheck/README.md`.


## Vermehrung (Dez. 2026)

- `propagation`: die Methoden aus dem Feld „Propagation Strategy“ der jeweiligen NC-State-Pflanzenseite (Teilung, Stecklinge, Blattstecklinge, Absenker, Wurzelstecklinge, Samen, Veredeln). „Kindel“ zusätzlich dort, wo der Seitentext Offsets, Pups, Plantlets oder Suckers nennt (Grünlilie, Ufopflanze, Haworthie, Echeverie, Yucca, Alocasia).
- Keine Angabe (null) bei Schusterpalme, Nestfarn, Elefantenfuß, Bergpalme, Kroton, Schwertfarn und Phalaenopsis: Deren Seiten nennen keine Methode.
- `de.propagation_note`: nur wo die Pflanzenseite selbst einen Tipp gibt (13 Pflanzen), in eigenen Worten.
- Anleitungen (Steckling, Blattsteckling, Kindel, Teilung, Absenker, Stammstücke, Blattstücke beim Bogenhanf) und Pflege während der Bewurzelung: zusammengefasst aus dem NC State Extension Gardener Handbook, Kapitel 13 „Propagation“ (https://content.ces.ncsu.edu/extension-gardener-handbook/13-propagation). Die älteren Einzelpublikationen zu Stecklingen sind dort zurückgezogen.
- Bewurzeln im Wasserglas behandelt die Quelle nicht; die App sagt das, statt Pflegetipps zu erfinden.


## Giftigkeit: zweite Quelle Clinitox (Dez. 2026)

Clinitox ist die tiermedizinische Giftpflanzen-Datenbank des Instituts für Veterinärpharmakologie und -toxikologie der Universität Zürich (https://www.clinitox.ch). Für jede Pflanze ist die Einstufung mit Link gespeichert (`toxicity_ch`).

- 40 von 50 Pflanzen sind dort verzeichnet (teils unter älteren Namen: Sansevieria, Schefflera, Saintpaulia, Dracaena marginata, Yucca elephantipes, Ceropegia linearis subsp. woodii).
- Nicht verzeichnet: Goldfruchtpalme, Korbmarante, Echeverie, Monstera adansonii, Alocasia × mortfontanensis, Paradiesvogelblume, Haworthie (nur H. fasciata), Erbsenpflanze, Glückskastanie, Gefleckte Efeutute. Dort gilt weiter NC State.
- Übereinstimmung mit NC State: 32 Pflanzen. Unterschiede:
  - Geldbaum und Yucca: NC State giftig, Clinitox ungiftig.
  - Elefantenfuß: NC State ungiftig, Clinitox giftig.
  - Wachsblume: NC State ungiftig, Clinitox „in Ausnahmefällen sehr stark giftig“.
  - Kroton (giftig), Gebetspflanze, Nestfarn, Leuchterblume (ungiftig): NC State ohne Angabe, Clinitox füllt die Lücke.
- Regel in der App: Warnung, wenn Clinitox giftig sagt oder die Quellen uneins sind; die Lexikon-Seite zeigt beide Einstufungen.
- Pflegedaten: Clinitox enthält nur Giftigkeit. Eine vergleichbare deutschsprachige, wissenschaftliche Quelle mit Pflegeangaben pro Art gibt es nicht; die Pflegedaten bleiben bei NC State (und UW-Madison).


## 14 weitere Pflanzen: Monstera, Calathea, Alocasia (Dez. 2026)

Gleiches Vorgehen wie bei den ersten 50: Seite heruntergeladen und ganz gelesen, Felder nach den Regeln oben, Namen per Skript von der Seite (names-from-pages.mjs) und gegen den Catalogue of Life geprüft (alle 14 angenommen), Texte auf Deutsch in eigenen Worten.

| Pflanze | Quelle |
| --- | --- |
| Silber-Monstera (*Monstera siltepecana*), *Monstera epipremnoides*, Mini-Monstera (*Rhaphidophora tetrasperma*) | NC State |
| Pfauenpflanze (*Goeppertia makoyana*), *G. roseopicta*, Zebra-Korbmarante (*G. zebrina*), *G. ornata*, *G. crocata*, *G. insignis* (Handel: Calathea lancifolia), *G. rufibarba*, *G. warszewiczii* | NC State |
| *Alocasia* 'Calidora', *Alocasia sarawakensis* 'Yucatan Princess' | NC State |
| *Alocasia* 'Frydek' | Missouri Botanical Garden Plant Finder (taxonid 263576); Giftigkeit von der NC-State-Gattungsseite *Alocasia* |

Hinweise:
- Deutsche Namen: Für keine der 14 Arten gibt es einen Artikel in der deutschen Wikipedia. Verwendet sind die im Handel üblichen Namen (oft „Calathea …“), sonst der Name der Quelle.
- *Monstera epipremnoides*: Das Feld „Propagation Strategy“ sagt Blattstecklinge, der Text der Seite Stecklinge; übernommen ist der Text.
- *Goeppertia roseopicta*: Die Seite übersetzt den Artnamen als „zebra-striped“; das stimmt nicht (roseopicta = „rosa bemalt“). Die Namensdeutung ist deshalb weggelassen.
- *Goeppertia ornata*: Tippfehler der Quelle im Sortennamen ('Roseolineata' ohne öffnendes Anführungszeichen) korrigiert.
- *Calathea crocata* ist bei Clinitox als ungiftig verzeichnet (stimmt mit NC State überein); die anderen 13 sind dort nicht verzeichnet.
- Neue Düngeregel „alle 1–2 Monate im Frühling und Sommer“ ('Calidora', steht so auf der Seite).
- Nicht aufgenommen: *Alocasia macrorrhizos* (4–5 m, keine Zimmerpflanze); *A. × amazonica* 'Polly' ist bereits Sorte des Pfeilblatts. Für *Alocasia zebrina*, *A. cucullata* und Monstera 'Albo Variegata' gab es keine geeignete Quellseite.


## 36 weitere Pflanzen: 100 im Lexikon (Dez. 2026)

Gleiches Vorgehen: NC-State-Seite heruntergeladen und gelesen (kompakter Auszug der Pflegesätze und Felder je Pflanze), Namen, Synonyme und Sorten per Skript von der Seite, Artnamen im Catalogue of Life geprüft, Giftigkeit zusätzlich bei Clinitox, deutsche Namen über Weiterleitungen der deutschen Wikipedia, Texte in eigenen Worten.

Neu: Philodendron erubescens, Philodendron 'Birkin', Baum-Philodendron (P. bipinnatifidum, auch Thaumatophyllum), Epipremnum pinnatum, Scindapsus treubii, Herz-Hoya (H. kerrii), Hoya pubicalyx, Glücksbambus (Dracaena sanderiana), Kletterfeige (Ficus pumila), Efeu (Hedera helix), Peperomia caperata, Wassermelonen-Peperomie (P. argyraea), Pilea cadierei, Oxalis triangularis, Stromanthe thalia, Ctenanthe oppenheimiana, Lanzenrosette (Aechmea fasciata), Guzmanie (Guzmania lingulata), Klivie (Clivia miniata), Sedum morganianum, Opuntia microdasys, Christusdorn (Euphorbia milii), Frauenhaarfarn (Adiantum raddianum), Geweihfarn (Platycerium bifurcatum), Feder-Spargel (Asparagus setaceus), Rhapis excelsa, Japanischer Sagopalmfarn (Cycas revoluta), Cissus alata, Bubikopf, Curio radicans, Kolbenfaden (Aglaonema, Gattung), Kalanchoe tomentosa, Dracaena angolensis, Purpurblättrige Dreimasterblume (Tradescantia spathacea), Aeschynanthus radicans, Hypoestes phyllostachya.

Hinweise:
- Bubikopf: Der Catalogue of Life führt Soleirolia soleirolii inzwischen als Synonym von *Parietaria soleirolii*; übernommen, alter Name als Synonym.
- Deutsche Namen: wo die deutsche Wikipedia einen deutschen Artikel hat (Gemeiner Efeu, Lanzenrosette, Klivie, Christusdorn, Feder-Spargel, Japanischer Sagopalmfarn, Bubikopf, Kolbenfaden, Purpurblättrige Dreimasterblume), dieser; sonst gängige Handelsnamen oder der lateinische Name. Bewusst nicht verwendet: „Glücksklee“ für Oxalis triangularis (das ist O. tetraphylla), „Kanonierblume“ für Pilea cadierei (das ist P. microphylla).
- Clinitox: 57 von 100 Pflanzen verzeichnet. Uneins mit NC State: Cissus alata (NC State ungiftig, Clinitox schwach giftig): Bloom warnt vorsichtshalber. Der Clinitox-Treffer für Epipremnum pinnatum ist der Eintrag der Goldenen Efeutute ('Aureum') und wurde nicht übernommen.
- Ohne Tierangabe auf der Seite (toxic_to_pets null): Pilea cadierei (widersprüchliche Tags), Stromanthe, Ctenanthe, Frauenhaarfarn, Kolbenfaden, Aeschynanthus.
- Japanischer Sagopalmfarn: Mindesttemperatur −9 °C ist die genannte Überlebensgrenze (15 °F), keine Wohlfühltemperatur.
- Neue Düngeregeln: „ein- bis zweimal in der Wachstumszeit“ (Sedum), „Langzeitdünger in der Wachstumszeit“ (Rhapis), „viermal in der Wachstumszeit“ (Cissus).
- Sortenlisten von Begleittext bereinigt (z. B. „'Minima' or Miniature Creeping Fig“ → 'Minima'); 'Aglaonema pictum' aus den Kolbenfaden-Sorten entfernt (eigene Art).
- Nicht aufgenommen, weil keine Quellseite: Philodendron gloriosum und melanochrysum, Hoya linearis, Begonia maculata und rex, Aglaonema commutatum (als Art), Anthurium clarinervium, Aloe aristata, Pteris cretica.

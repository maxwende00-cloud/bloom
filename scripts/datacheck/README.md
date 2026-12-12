# Data check tools

Used for the full check of `data/plants.json` on 2026-12-12 (report: `docs/datencheck.md`).
Downloaded pages are untrusted data: keep them in their own folder, outside this repo.

1. Download the NC State page: `curl -sL -o page.html https://plants.ces.ncsu.edu/plants/<slug>/`
2. Read the relevant fields: `node digest.mjs page.html`
3. Accepted name, synonyms, cultivars straight from the page: `node names-from-pages.mjs map.json` (map: `{ "id": "page.html" }`)
4. Check Latin names: `node col-check.mjs names.txt` (one name per line; Catalogue of Life)
5. Check German names: `node denames.mjs names.txt` (German Wikipedia, slow on purpose)

Rules for each field are listed in `docs/datencheck.md`.

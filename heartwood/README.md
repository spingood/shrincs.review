# Heartwood

An interactive family history: a radial tree of ancestors with rich profiles, plus artifacts, a timeline, a map and a
readable family history. React 19, TypeScript, Tailwind CSS 4, Leaflet, Vite. No server and no API keys.

The sample family is fictional. The places, archives and wider historical events are real; the people, quotations and
citations were invented, and the document images are illustrations.

## Run it

Needs Node 20.19+ or 22.12+.

```sh
cd heartwood
npm install
npm run dev        # http://localhost:5173
```

`npm run build` writes a static site to `dist/` that works on any host, in any folder. `npm run preview` serves it.
`npm test` checks relationships, layout, sample data and import.

## Keyboard

| Key | Does |
|---|---|
| `/` or `Ctrl/⌘ K` | Search people, documents and places |
| `↑` `↓` in the tree | To a parent, back to the child |
| `←` `→` in the tree | Along the same generation |
| `Enter`, `Esc` | Open and close a profile |
| `+` `−` `0` in the tree | Zoom in, out, fit |
| `←` `→` in a document | Previous, next |

## Use your own family

### Quick: import a GEDCOM

Export a `.ged` file from Ancestry, MyHeritage, Gramps, RootsMagic or similar. In the app, open the database icon (top
right) and drop the file in. It is read in your browser and saved only in that browser's storage.

Imported: people, parents and children, births, marriages, deaths, occupations, residence, census, emigration and
naturalisation events, notes (as stories), sources, and places. The first person in the file becomes the centre; change
that with `meta.homePersonId`. Not imported: media, because a GEDCOM only holds file paths, and coordinates unless the
file has `MAP` tags, so many files need `lat`/`lng` added before the map fills in.

### Full: edit the JSON

1. Import your GEDCOM, then choose **Export JSON**. (Or start from `src/data/family.json`.)
2. Set `meta.homePersonId`, and add stories, artifacts, coordinates and chapters.
3. Save it as `src/data/family.json` to make it the built-in family, or import the JSON through the same dialog.
4. Put scans in `public/artifacts/` and point `image` (and optionally a smaller `thumb`) at `artifacts/your-file.jpg`.

The types in [`src/lib/types.ts`](src/lib/types.ts) are the full reference. In short:

```jsonc
{
  "meta": { "title": "The Berg family", "homePersonId": "ada-berg" },
  "people": [{
    "id": "ada-berg", "given": "Ada", "surname": "Berg", "sex": "F",
    "birth": { "date": "1990-05-03", "placeId": "bergen" },       // dates may be "1990" or "1990-05"
    "story": ["Ada is the daughter of [[bo-berg|Bo]].{{register}}"], // [[person|label]] links, {{source}} cites
    "notes": [], "sourceIds": ["register"]
  }],
  // Relationships live only here: one entry per couple or single parent.
  "families": [{ "id": "f1", "partnerIds": ["bo-berg"], "childIds": ["ada-berg"], "marriage": { "date": "1985" } }],
  "events":    [{ "id": "e1", "type": "migration", "date": "1912", "title": "…", "text": "…", "personIds": [], "fromPlaceId": "bergen", "placeId": "duluth" }],
  "artifacts": [{ "id": "a1", "title": "…", "kind": "Letter", "date": "1913", "personIds": [], "image": "artifacts/a1.jpg", "original": "…", "translation": "…", "sourceId": "register" }],
  "places":    [{ "id": "bergen", "name": "Bergen", "country": "Norway", "lat": 60.393, "lng": 5.324 }],
  "sources":   [{ "id": "register", "title": "Parish register", "repository": "…", "citation": "…" }],
  "chapters":  [{ "id": "c1", "title": "…", "range": "1600–1700", "blocks": [{ "type": "text", "text": "…" }, { "type": "figure", "artifactId": "a1" }] }]
}
```

IDs use letters, digits, hyphens and underscores. Births, marriages and deaths appear on the timeline and map by
themselves; `events` is for stories. Family colours follow the home person's four grandparents unless you set
`lineages`. The tests assert facts about the sample family, so adjust `src/lib/lib.test.ts` when you replace it.

**Before you publish a site with real people in it**, remove living relatives from the JSON. `living: true` adds a
label; it does not hide anything.

## Where things are

| Path | What |
|---|---|
| `src/lib/kin.ts` | Lookup tables, relationship names, paths to the root |
| `src/lib/layout.ts` | Radial layout and geometry |
| `src/lib/gedcom.ts` | GEDCOM and JSON import |
| `src/views/`, `src/components/` | The five views; profile, document viewer, search, data dialog |
| `src/index.css` | Colours (light and dark), type and motion |
| `scripts/` | Regenerates the sample: `npm run sample:data`, `npm run sample:images` (needs Playwright) |

The map draws a bundled Natural Earth outline and works offline. Its **Street map** button loads OpenStreetMap tiles.

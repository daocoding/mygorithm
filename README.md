# mygorithm

> Know thyself. This time, with a map.

Personal-ontology site: learn ontology from first principles (Ontology School), explore
**Maya's personal map plus the six official sample ontologies from Microsoft's MIT-licensed
Ontology Playground** (Fourth Coffee, E-Commerce, Healthcare, Banking & Finance, Smart
Manufacturing, University) in a fully interactive playground, then build your own mygorithm —
kept in localStorage, exportable as RDF/OWL, and hand-off-able to any AI coach via
**Coach Pack** ([site/coachpack.js](site/coachpack.js)): one markdown artifact carrying the
map, computed diagnostics, and the coaching protocol, so any agent — Claude, a local model,
a coaching bot — is a valid coaching runtime. The protocol travels with the data.

Implemented from the Claude Design project **"Mygorithm Frontend Design"**
(`design/Mygorithm.dc.html`, kept for reference). Hero = the **living graph** variant
(Hero 03, Tony's pick); the design-tool hero switcher is intentionally not shipped.

## Stack

- Static site, **no build step**: vendored Preact + HTM (`site/vendor/preact-htm.module.js`,
  Preact MIT / htm Apache-2.0). No CDN, no external requests — fully self-contained.
- `site/app.js` — the whole app (force simulation, routing, screens) ported 1:1 from the
  design comp's logic. `site/data.js` — ontology data. Hash routing (`#/play`, `#/learn`, …).

## Run locally

```bash
cd site && python3 -m http.server 8123
```

## Deploy (Cloudflare Pages)

```bash
wrangler pages deploy site --project-name=mygorithm --branch=main --commit-dirty=true
```

Production: **https://mygorithm.com** (custom domain on the CF zone; `mygorithm.pages.dev`
remains as the Pages alias). DNS: apex + www CNAME → mygorithm.pages.dev, proxied;
Porkbun mail-forwarding MX/SPF records left untouched.

## Notes

- The six catalogue ontologies are reproduced for study from
  [microsoft/Ontology-Playground](https://github.com/microsoft/Ontology-Playground) (MIT) —
  verified 2026-07-18 against `src/data/sampleOntologies.ts` + `catalogue/official/cosmic-coffee`
  (repo display name: "Fourth Coffee"). Full license text ships at `site/NOTICE.txt`
  (served at `/NOTICE.txt`). mygorithm is an independent project, unaffiliated with
  Microsoft or Halter.
- User maps never leave the browser (localStorage `mygorithm.v1`; RDF export is client-side).

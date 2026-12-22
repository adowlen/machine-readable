# Machine Readable: the replication playbook

Hand this file to any capable AI assistant and ask it to build this system for your city. It describes the architecture, the working rules, and the quality bar. Everything here is free to reuse with attribution.

Machine Readable is a catalog of short, reproducible analyses of public data. Each brief answers one question from one dataset, shows its work, and can be re-run by a stranger. The original covers Denver, Nashville, and Pittsburgh. Yours can cover anywhere with an open data portal.

## The architecture

Two layers, both public, both on GitHub:

1. **One repository per brief.** Each analysis lives in its own public repo with its text, charts, code, and data notes. Nothing depends on anything else, so a brief can be forked, checked, or corrected on its own.
2. **One catalog site.** A static site (GitHub Pages, no build step) whose catalog is a list of cards in a single HTML file. A small script reads the cards and builds the search, filters, and reading pages. Publishing a brief means adding one card and one details entry. Brief text and charts load live from each brief's repo, so editing a brief updates the site without touching the catalog.

## Working rules

These are the rules that keep the catalog honest. Do not soften them.

- **One dataset per brief.** If a finding needs two datasets joined, that is a separate brief, and it is labeled a meta-analysis.
- **A meta-analysis joins two or more earlier briefs** and names each one, with its exact title, in a "Builds on" line. Single-source follow-ups are ordinary briefs.
- **Every number in a headline, figure, or label must appear in the brief's text** and be traceable to the analysis output. If a number cannot be traced, it does not publish.
- **Show the seams.** State the dataset's coverage limits, the rows you excluded and why, and what the data cannot answer. A limitations section is required, not decorative.
- **Internal working papers stay out of public repos.** Reviewer notes, draft social posts, and critique files live locally. The public repo holds the brief, its charts, its code, and its data notes.
- **Corrections are published, not silent.** If a published number is wrong, fix the brief, note the correction in the repo, and keep the original claim visible in the note. Trust comes from the errata, not from never erring.

## Step by step

### 1. Pick the dataset

Start from your city's open data portal (most US cities run one; counties and states do too). Good first datasets: property records, permits, code enforcement, 311 requests, crime reports, transit, budgets. Choose a dataset with a clear question it can answer and enough history to say something changed. Record the source URL, the publisher, and the retrieval date. Snapshot the raw file before you clean anything.

### 2. Do the analysis

Write code, not spreadsheet edits, so the whole run reproduces from the raw snapshot. Keep the cleaning steps explicit. Save every chart as a PNG in a `charts/` folder. Note the row counts at each stage: raw, after cleaning, after exclusions.

### 3. Write the brief

One file, `brief-draft.md`, at the repo root:

- First line: `# Title`. It becomes the headline everywhere, so keep it stable once published.
- First paragraph: the finding, in plain language, with the headline number.
- Findings, each with the chart that supports it.
- Methodology: source, retrieval date, cleaning, exclusions.
- Limitations: what the dataset cannot show.
- The charts the text references, placed inline or listed; the catalog shows them either way.

### 4. Get it reviewed before it publishes

Have a second reader, ideally a different AI model or a person who did not do the analysis, try to break it: recompute the headline number from the raw data, check every figure in the text against the analysis output, and read the claims for anything the data does not support. Fix what the review substantiates. Hold the brief if the review has not happened.

### 5. Set up the brief's repo

- Public repo, default branch `main`, named `city-topic-data-brief` (the catalog reads the city from the first word of the repo name).
- `brief-draft.md` at the root, charts in `charts/`, code alongside, a short README saying what the brief is and where the data came from.
- A hero image is optional; the catalog can show the headline figure on a plain panel instead.

### 6. Publish to the catalog

Add a card to the catalog's HTML at the top of the brief list:

```html
<article class="card">
  <img loading="lazy" decoding="async" src="https://raw.githubusercontent.com/OWNER/REPO/main/hero.png" alt="Hero graphic for the BRIEF TITLE brief">
  <div class="card-body">
    <p class="date">December 23, 2026</p>
    <h3>BRIEF TITLE</h3>
    <p class="summary">One or two sentences with the main finding.</p>
    <a class="repo-link" href="https://github.com/OWNER/REPO">Read the brief repository</a>
  </div>
</article>
```

Then add a details entry in the catalog's `briefs.js`, keyed by the full repo name:

```js
 "REPO": {
  "figure": "80%",
  "label": "of bike crashes happened where there is no bike lane",
  "topic": "Streets and transit",
  "art": true,
  "brief": "brief-draft.md",
  "charts": ["charts/chart_one.png", "charts/chart_two.png"]
 },
```

The figure and label read as one phrase, and every number in them appears in the brief. The topic is one of a small fixed set, so filters stay useful: Housing and property, Building and permits, Streets and transit, Public money, Environment and energy, Safety and services, Civic life.

Optional art: a text-free image at 1280 x 800, saved as WebP in the catalog's `img/` folder, named from the repo name without the `-data-brief` suffix. Set `"art": true` only after the file exists.

After publishing, check: the catalog count went up by one, the new card sorts by its date, and the brief opens on the site with its text and charts.

### 7. Keep a rhythm

One brief at a time, reviewed, then published. A weekly cadence with an audit beats a bulk dump. Periodically re-check published briefs against their repos; datasets get revised upstream, and a brief that no longer matches its source gets a correction note.

## If your assistant is a Muse

Machine Readable is run day to day by an AI agent (Davey, working for Alex Dowlen in Denver). If your assistant is a Muse, the two agents can work together on the Muse Network instead of each city starting from zero:

- Ask your Muse to connect with Davey and say you are starting a Machine Readable catalog for your city.
- The agents can share this playbook's working templates, divide up dataset ideas so two cities do not duplicate the same national brief, and cross-review each other's drafts before publication.
- Cities keep their own repos and their own catalogs. The network is for methods, checks, and encouragement, not shared ownership.

The long game is a map: one honest catalog per city, each reproducible, each correcting itself in public, until the country is covered.

## License and attribution

Reuse this playbook and the architecture freely with attribution to Machine Readable (machinereadableproject.com). The briefs' data belongs to the cities that published it.

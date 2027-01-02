# Chat 2 — Delegated build tasks for the FileSure Company Search project

These are the task instructions Chiku (Pranay Patil's AI assistant) gave to delegated sub-agents on Pranay's behalf on 29 Dec 2026, and their final reports, reproduced verbatim. The first task was based on a misread brief (4M companies / 1GB) and the second corrected it to the real brief (600 companies).

---

## Section 1: Task instruction 1 — first build on the wrong brief (4M companies)

Build the FileSure "Company search" project for Pranay Patil. This is a take-home project round for an AI Builder Internship; AI tools are explicitly allowed and expected. Deadline: Friday 1 Jan 2027 11:59pm IST. Pranay is a beginner, so the code must be simple, well-commented, and explainable by him in his own words in a video later. Keep the architecture as simple as possible while meeting every requirement.

BRIEF (read from careers.filesure.in/project):
- Single web page for searching Indian companies by name, live/typeahead as user types, must feel instant.
- Dataset: companies.csv.gz ~120MB compressed / ~1GB uncompressed, ~4 million rows. Columns: company_id, company_name, cin, pan, city, state, pin, company_type, company_status, industry, last_filed_year, paid_up_capital. Download link is on https://careers.filesure.in/project — you will need to open that page via browser tools or ask the parent if you cannot get the exact dataset URL. A sample companies.sample.csv (~25KB) is also linked there.
- Hard constraints: dataset must NOT be committed to the GitHub repo; nothing at runtime may be read from Pranay's computer; page must be live on public internet, no sign-in.
- Requirements: (1) typeahead search by name; (2) results appear quickly after typing stops, feel instant; (3) each result shows at least name, CIN, city, state, status; (4) best matches first, exact name match must be first, never buried; (5) duplicate names all shown, no dedup; (6) messy input handled: extra spaces, capitalisation, spelling mistakes still find the company; (7) very short queries (2-3 letters) and common words (india, industries, limited) still return useful results fast; (8) clear no-results state; (9) page must not hang/freeze/crash; (10) works on slow connection; (11) live public page.
- Deliverables (parent will handle submission): live page URL, public GitHub repo with code + ai-chats folder, AI chat links, video by Pranay.

YOUR JOB: build and deploy a working solution, then report back with: live URL, repo-ready code location in ~/workspace/filesure-project/, architecture explanation in simple words, how each requirement is met, test results (exact match first, duplicates, typo, short query, common word, no-results, speed timings), and any accounts/sign-ups needed from Pranay (e.g. GitHub, hosting) that you could not complete yourself.

SUGGESTED SIMPLE ARCHITECTURE (adapt if you find better, but keep it explainable):
- Preprocess the CSV once into a compact search index. Good options: SQLite FTS5 database served by a tiny Python (FastAPI/Flask) or Node server; or a static-site approach with sharded JSON index files loaded on demand. Consider free hosting that can hold the data: e.g. a small server on a free tier, or static hosting (GitHub Pages / Netlify / Vercel) with the index split into shards by first letters so the browser only downloads the needed shard. The dataset/index must be hosted publicly reachable, not in the git repo — static shards on the same hosting as the page are fine as long as they are not committed to GitHub... note: if deploying via GitHub Pages from the repo, shards in the repo would violate the spirit; prefer hosting where data files can be uploaded separately from the repo, or keep index files out of git and deploy them directly.
- Ranking: exact normalized match first, then prefix matches, then word-prefix, then substring, then fuzzy (edit distance / trigram) for typos. Normalize: lowercase, trim, collapse spaces, strip punctuation and common suffixes handling carefully (do not strip so much that exact match breaks).
- Frontend: one HTML page, debounced input (~150ms), abort in-flight requests, show loading state, results list, no-results message, works on slow network (small payloads, pagination/limit ~20 results).

Steps:
1. Get the dataset URL from https://careers.filesure.in/project (browser tools) and download companies.csv.gz to ~/workspace/filesure-project/data/ (not committed anywhere). If you cannot access the page/dataset, report that immediately with what you tried.
2. Inspect the data (row count, sample rows, name patterns, duplicates).
3. Build preprocessing script + search backend/index + frontend in ~/workspace/filesure-project/.
4. Test locally with the requirement cases above; measure response times.
5. Deploy to a free public host if possible without Pranay's credentials; if an account/sign-in is required, prepare everything deploy-ready and report exactly what Pranay must do (which site, which buttons) — do not create accounts in his name.
6. Write a simple README.md explaining architecture and decisions in plain English, and an ai-chats/ folder placeholder note.
7. Report back concisely with URLs, file locations, test evidence, and blockers.

Do not submit anything to FileSure. Do not commit the dataset anywhere. Do not invent results — report only what you verified.

### Final report 1

## Result: built and scale-tested; blocked only on dataset URL + hosting/GitHub sign-in

I could not obtain the real dataset: fetching `https://careers.filesure.in/project` via `browser.open` failed (source fetch refused/unreachable), and I was instructed not to repeat that request through another tool. A web search found no dataset URL. **Parent action needed: open the project page in the live browser and copy the exact `companies.csv.gz` download link** (it may be personal/tokenised), then run one command below. Everything else is ready.

### Code location (repo-ready, committed locally)
[filesure-project/README.md](sandbox://workspace/filesure-project/README.md) · [search_core.py](sandbox://workspace/filesure-project/search_core.py) · [build_index.py](sandbox://workspace/filesure-project/build_index.py) · [server.py](sandbox://workspace/filesure-project/server.py) · [static/index.html](sandbox://workspace/filesure-project/static/index.html) · [Dockerfile](sandbox://workspace/filesure-project/Dockerfile) · [render.yaml](sandbox://workspace/filesure-project/render.yaml) · [tests/test_search.py](sandbox://workspace/filesure-project/tests/test_search.py) · [VIDEO_GUIDE.md](sandbox://workspace/filesure-project/VIDEO_GUIDE.md) (talking points for Pranay, git-ignored)

Local git repo initialized and committed (`dc78363`, author Pranay Patil), 13 files, 116 KB. Dataset/DB are git-ignored (verified with `git check-ignore`); `ai-chats/` contains only a placeholder note — no invented links.

### Architecture (simple words)
CSV is read once by `build_index.py` into a SQLite index (`data/companies.db`); only name/CIN/city/state/status/industry are stored (PAN dropped). Names and queries are normalised identically (lowercase, spaces/punctuation collapsed, Ltd→Limited). Companies are stored active-first/shorter-name-first, so row id doubles as quality score. Search stages in `search_core.py`: **exact → name-prefix (index) → no-space prefix → every-word match (word→ids posting lists, delta-varint) → similar words for typos (trigrams + edit distance)**, each stage candidate-capped. Frontend is one dependency-free HTML file (120 ms debounce, request cancellation, loading/no-results/error states); server is Python stdlib only (`/`, `/api/search`, `/healthz`).

### Requirement coverage
1. Typeahead ✓ 2. Instant: capped candidates, ~5 KB JSON ✓ 3. Name/CIN/city/state/status (+industry) ✓ 4. Exact stage first ✓ 5. No dedup, duplicates all returned ✓ 6. Messy input via normalisation + fuzzy stage ✓ 7. Short/common queries via prefix/word indexes with caps ✓ 8. Clear no-results state ✓ 9. No full scans; server catches search errors ✓ 10. Slow connection: 5.3 KB page, no external assets, ~5 KB responses ✓ 11. Live page: **not yet** (see blockers).

### Verified tests (synthetic 4,000,000 rows, 128 MB gz — real data not yet available)
Index build: **136 s, peak RSS 498 MB, DB 777 MB**, 1,198,954 distinct words (synthetic names are likely harder than real). Median query times over HTTP/`benchmark.py`: exact `tata motors limited` 30 ms (exact first), typo `relience industries` 28–37 ms (found Reliance), messy `  SHREE   ganesh, ltd. ` 86 ms, short `ta` 6 ms, `india` 17 ms, `industries` 20 ms, `limited` 24 ms, word-order `motors tata` 17 ms, no-results 3–12 ms returning empty. Sample requirement tests: **all 10 pass** (exact-first, 2× and 3× duplicates shown, messy, typo, short, common, word order, no-space, no-results, fields). Synthetic DB kept as `data/synthetic-companies.db` — **do not deploy it as real data**.

### Exact next steps for parent/Pranay
1. Get dataset URL from the live project page, then: `cd ~/workspace/filesure-project && python3 build_index.py --url "<URL>" --db data/companies.db && python3 tests/benchmark.py data/companies.db && python3 server.py` — verify a few real exact/duplicate/typo queries before deploying.
2. Push local repo to Pranay's GitHub (`github.com/pranaypatil1724`, new public repo e.g. `company-search`) — needs his GitHub sign-in; I did not create accounts.
3. Deploy (needs sign-in): **Hugging Face Spaces (Docker, free CPU) preferred** — upload repo files, set `DATASET_URL` secret, or upload locally built `data/companies.db`. Render free also configured (`render.yaml`, set `DATASET_URL` env var), but free tier sleeps when idle and build memory (~500 MB peak) is close to its limits, so HF is safer for the demo.
4. Add real AI chat link(s) to `ai-chats/README.md`, update README live URL, then Pranay records video using `VIDEO_GUIDE.md` talking points in his own words.

Nothing was submitted to FileSure and no dataset was committed anywhere.

---

## Section 2: Task instruction 2 — rebuild to the real brief (600 companies)

Rebuild the FileSure "Company search" project to match the REAL brief. The first version was built on a wrong brief (4M rows, typeahead-at-scale). The real brief is below. Work in ~/workspace/filesure-project/ — reuse what's useful, replace what's not. The dataset is already downloaded at ~/workspace/filesure-project/data/companies.csv (600 rows, 60KB). Pranay is a beginner; code must be simple and explainable by him in his own words in a video. He is asleep; build everything deploy-ready. Do not submit anything to FileSure. Do not create accounts in his name.

REAL BRIEF (from careers.filesure.in/project):
- Build a company search page over "our list of 600 made-up companies" (the downloaded CSV). It must find the right company even when people don't type the registered name.
- Dataset columns (actual file): company_number, name, old_name, state, incorporated, status, paid_up_capital_inr. 600 rows.
- Requirements: (a) find companies by name, old name, or company number, even with a spelling mistake; (b) show enough information to tell two similar companies apart; (c) filter by state and status; (d) make clear when nothing matches and what to try next.
- Host on any free host (GitHub Pages, Vercel, Netlify suggested). Live link open to anyone without sign-in. Public GitHub repo with all code. AI chats + ~5-min unscripted video also required (parent handles those).
- Scoring: AI steering 35, system architecture 20, functionality 20, presentation 15, design 10. Judged on: first-time clarity with no instructions; layout/typography/spacing/colour; phone as well as laptop; behavior with empty, wrong, or very long input. They will search misspelt names, old names, and near-twins. Design as if going live on filesure.in tomorrow for CAs, lawyers, business owners.
- Deadline Friday 1 Jan 2027 11:59pm IST.

DESIGN DECISION (follow this unless you find a clearly better simple option): a fully static site — index.html + style.css + app.js + companies.json (converted from the CSV) — deployable on GitHub Pages with zero backend. 600 rows is tiny; load once, search instantly in the browser. This is simple to explain: "data loads once, search happens in the browser, no server needed." Keep the Python build script that converts CSV → JSON in the repo (shows data handling). Remove or archive the old server/SQLite/scale code so the repo tells one clean story — do not leave confusing dead code. Delete synthetic data files (data/synthetic*) to keep workspace clean; keep data/companies.csv out of git? The brief does not forbid committing this small dataset — it says repo must contain all code; including the 600-row data (as JSON) is necessary for GitHub Pages to work and is clearly intended since they suggest GitHub Pages. Include it.

SEARCH QUALITY (this is where functionality points are):
- Normalize: lowercase, trim, collapse spaces, strip punctuation, handle Ltd/Limited, Pvt/Private, &/and.
- Ranking: exact name match first; then old_name exact; then name prefix; then all-words match; then substring; then fuzzy (edit distance) for misspellings. Exact match never buried.
- Search by company number (full or partial) too.
- Near-twins: show distinguishing info on every result — state, status, incorporated year/date, paid-up capital (formatted in Indian style, e.g. ₹1.42 crore / lakh), company number, and old name when present ("formerly ...").
- Filters: state dropdown (populated from data) and status dropdown; filters combine with search; show result count; clear-filters option.
- No-results state: clear message + suggestions (check spelling, try fewer words, try old name/company number, clear filters). If filters cause zero results, say so.
- Edge cases: empty input (show helpful starting state, maybe a few example searches as clickable chips), very long input (truncate/handle gracefully), special characters, only spaces.
- Live search as user types with small debounce; keyboard accessible; results update without page reload.

DESIGN (10 points, first-time visitor, phone + laptop):
- Clean, professional, FileSure-like feel (look at filesure.in style: simple, trustworthy, blue/white). Do not copy their logo/assets; text-based header like "Company Search" with a subtitle explaining what it does in one line.
- Responsive: works well on phone (Pranay will demo on phone/laptop) and desktop. Good typography, spacing, status badges with colour (Active green, Strike Off red/grey, etc. — check actual status values in data).
- Accessible: labels, focus states, sufficient contrast.

DELIVERABLES FROM YOU:
1. Rebuilt static site in ~/workspace/filesure-project/ (index.html at root for GitHub Pages, or docs/ — root is simplest), committed to the local git repo with a clear commit message. Author Pranay Patil as before.
2. README.md rewritten for the real project: what it does, how search works in plain English, architecture decision (static, why no backend), how to run locally, how to deploy on GitHub Pages (exact steps Pranay/parent will follow), live URL placeholder.
3. VIDEO_GUIDE.md updated: talking points in simple English/Hinglish for Pranay — what he built, trace one search end-to-end, decisions + alternatives rejected (backend vs static), how he steered the AI, one real AI mistake and fix (use the true story: first version was built for 4 million companies because the brief was misread; checking the actual data showed 600 companies, so it was rebuilt simpler — that is a genuine, explainable example). Keep git-ignored as before.
4. ai-chats/ folder with placeholder note (parent adds real chat export later).
5. Tests: verify with the real data — exact match first, old name search, company number search, misspelling, near-twins distinguishable, state+status filters, no-results message, empty input, very long input. Report actual test queries and results. Serve locally and check the page loads (curl the HTML/JSON; if you have a headless check, use it).
6. Report back: file list, how each brief requirement is met, test evidence, exact deploy steps needing Pranay's GitHub sign-in, and anything still missing.

Keep code commented simply. No frameworks, no build step, no external CDNs (must work on slow connections and offline-ish). Vanilla HTML/CSS/JS only.

### Final report 2

Rebuild complete and committed. The project now matches the real brief: a fully static site over the 600-company list, no backend.

## Files (in `~/workspace/filesure-project/`, committed as `dce8da9` on `main`, author Pranay Patil)

- [index.html](sandbox://workspace/filesure-project/index.html) — search box, state/status filters, example-search chips, no-results panel
- [style.css](sandbox://workspace/filesure-project/style.css) — blue/white professional design, responsive phone + laptop, status badges (Active green, Strike Off red, Under Liquidation amber, Amalgamated grey)
- [app.js](sandbox://workspace/filesure-project/app.js) — all search logic, simply commented; loads data once, searches in browser
- [companies.json](sandbox://workspace/filesure-project/companies.json) — 600 companies converted from CSV (~129 KB)
- [build_data.py](sandbox://workspace/filesure-project/build_data.py) — CSV → JSON converter kept in repo
- [test_search.js](sandbox://workspace/filesure-project/test_search.js) — 22 tests against real data
- [README.md](sandbox://workspace/filesure-project/README.md) — rewritten: how search works, why no backend, run locally, exact GitHub Pages deploy steps, live-URL placeholder
- [VIDEO_GUIDE.md](sandbox://workspace/filesure-project/VIDEO_GUIDE.md) — Hinglish talking points incl. the true AI-mistake story (4M misread → checked data → rebuilt simple); git-ignored, not committed
- [ai-chats/README.md](sandbox://workspace/filesure-project/ai-chats/README.md) — placeholder, no invented links
- `data/companies.csv` committed (600 rows, needed for reproducibility; brief suggests GitHub Pages so data in repo is intended)

Removed: server.py, search_core.py, build_index.py, Dockerfile, render.yaml, static/, old tests/, synthetic data. Repo tells one clean story. Note: the old wrong-brief commit (`dc78363`) is still in git history — that's actually consistent with the video story; parent may keep or squash as they prefer.

## Brief requirements → how met

- **Find by name / old name / company number, even misspelt**: normalization (lowercase, spaces, punctuation, Pvt→Private, Ltd→Limited, &→and) + staged ranking (exact → core-name/old-exact → prefix → word-start → substring → edit-distance fuzzy). Old names searched one stage behind current name. Company number full or partial (≥4 chars).
- **Tell near-twins apart**: every card shows company number, state, status badge, incorporated date, paid-up capital in Indian style (₹1.42 crore / ₹42 lakh), and "formerly …" old name. All same-name companies shown, Active first. Data has 132 duplicate-name groups, so this matters.
- **Filter by state and status**: dropdowns populated from data (10 states, 4 statuses), combine with search, result count shown, clear button.
- **Nothing matches**: clear message + what to try next; if filters cause zero, message says filters may be hiding it.
- **First-time clarity / design / phone**: one-line subtitle, clickable example chips (same-name twins, old name, typo, company number), matched words highlighted, labels + aria-live count + focus states, mobile layout stacks filters and cards.
- **Edge cases**: empty → starting screen with examples; whitespace-only treated as empty; very long input trimmed (maxlength 200 + slice); special characters stripped in normalization; common word "limited" returns 600 in ~1 ms, capped render at 50 with guidance.

## Test evidence (`node test_search.js`, all 22 pass, real data)

- Exact "Chandika Textiles Private Limited" → 3 twins first (West Bengal Active, Karnataka Active, UP Strike Off), 5 total
- "chandika textiles" (no ending), "Chandika Textiles Pvt Ltd", "   CHANDIKA    textiles  " → same twins first
- Old name "Everline Foods" → Quillon Agro India Private Limited first
- Full number U91543WB1991PTC100411 and partial PTC100411 → correct company first
- Typos "Kaveriya Tradng" and "Chandka Textiles" → correct companies first
- Filters: Chandika+Karnataka → 1; Chandika+Strike Off → 1; Maharashtra+Active browse → 32
- No-match and filter-caused-zero → empty (page shows guidance message)
- Empty/spaces → browse; 4500-char input handled; "blu" → Bluepeak results
- Formatting: ₹1.42 crore, ₹42 lakh, 22 Jul 2023

Also served locally (`python3 -m http.server`): index/style/app/JSON all HTTP 200; headless DOM smoke test confirmed data loads, input enables, filters populate, starting screen shows. One real bug found and fixed during testing: `STATUS_ORDER["Active"] || 9` ranked Active last (0 is falsy) — Strike Off twin was above Active twins; fixed and re-verified. This is in the video guide as a second AI-mistake example.

## Deploy steps needing Pranay's GitHub sign-in (also in README)

1. Pranay creates a new **public** GitHub repo (e.g. `company-search`), no README init.
2. Push: `git remote add origin https://github.com/pranaypatil1724/company-search.git && git push -u origin main` (from `~/workspace/filesure-project/`).
3. Repo → Settings → Pages → Deploy from branch `main`, folder `/ (root)` → Save.
4. Verify `https://pranaypatil1724.github.io/company-search/` opens signed-out, on phone too.
5. Add live URL to README top, push again.

## Still missing (parent handles)

- GitHub repo creation + push + Pages enable (needs Pranay's sign-in)
- ai-chats/ real chat export (.md) + chat share links
- Pranay's ~5-min unscripted video (guide ready)
- Submission itself — nothing submitted, no accounts created

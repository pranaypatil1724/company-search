# Company Search

A web page to find a company even when you don't type its registered
name. Search by **company name, old name, or company number** — spelling
mistakes, extra spaces, and short forms like "Pvt Ltd" still work.
Results can be filtered by **state** and **status**, and every result
shows enough detail (company number, state, status, incorporation date,
paid-up capital, old name) to tell two similar companies apart.

**Live page:** _to be added after deployment_

Built for the FileSure AI Builder Internship project round, over their
list of 600 companies (`data/companies.csv`).

## How it works

The whole site is three static files plus the data — no server, no
database, no build step:

| File | What it does |
|---|---|
| `index.html` | The page: search box, state/status filters, results area |
| `style.css` | Layout and colours; responsive for phone and laptop |
| `app.js` | Loads the data once, then searches in the browser |
| `companies.json` | The 600 companies, converted from the CSV |
| `build_data.py` | Converts `data/companies.csv` → `companies.json` |
| `test_search.js` | Tests for the search logic (`node test_search.js`) |

**Why no backend?** 600 companies is a small list (~130 KB as JSON).
The browser downloads it once when the page opens, and after that every
search runs instantly on the list already in memory. A server and
database would add cost, hosting complexity, and a network round-trip
on every keypress — for no benefit at this size. If the list ever grew
to lakhs of companies, the search would move to a server with an index;
the page design would stay the same.

## How search ranks results

Both the typed text and every company name are cleaned the same way
first: small letters, extra spaces removed, punctuation dropped, and
short forms expanded (`Ltd` → `Limited`, `Pvt` → `Private`). Then each
company gets a stage — lower is better:

0. Exact name, or exact company number
1. Exact name without its legal ending ("Chandika Textiles"), or exact old name
2. Name starts with what was typed (or partial company number)
3. Every typed word matches the start of a word in the name ("chan tex")
4. Typed text appears somewhere inside the name
5. Close spelling — edit distance catches typos ("Tradng" → "Trading")

Old names are searched with the same stages, one step behind the
current name, so a company is findable by the name people remember.
Within a stage, Active companies come first, then shorter names.
Same-name companies are never hidden — all of them show, with their
state, status, incorporation date, and capital to tell them apart.

Edge cases handled: empty search shows example searches to try;
no match shows a clear message with what to try next (and says so if
the filters are the reason); very long input is trimmed safely;
results update as you type, with the count announced for screen readers.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(A local server is needed because browsers block `fetch` from `file://`
pages. On the live site this is not an issue.)

Regenerate the data after editing the CSV:

```bash
python3 build_data.py
```

Run the tests:

```bash
node test_search.js
```

## Deploy on GitHub Pages

1. Create a new **public** repository on GitHub (e.g. `company-search`).
   Do not initialise it with a README.
2. Push this folder to it:
   ```bash
   git remote add origin https://github.com/<username>/company-search.git
   git push -u origin main
   ```
3. On GitHub, open the repo → **Settings** → **Pages**.
4. Under "Build and deployment", set Source to **Deploy from a branch**,
   branch **main**, folder **/ (root)**, and click **Save**.
5. Wait a minute, then open `https://<username>.github.io/company-search/`.
   Check it on a phone too, and confirm it opens without signing in.
6. Put that live URL at the top of this README and push again.

No build step or configuration is needed — GitHub Pages serves
`index.html`, `style.css`, `app.js`, and `companies.json` as they are.

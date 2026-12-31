# AI Chat Export — Company Search Project Build

**Candidate:** Pranay Patil
**Project:** Company Search (FileSure AI Builder project round)
**AI assistant used:** Muse (working with Pranay in a chat, in Roman Hinglish/English)
**Dates:** 29–31 December 2026

> Note on format: this is a faithful summary/export of the working chat in which this project was built, written from the chat record. It is not a word-for-word transcript; no quotes have been invented. Pranay's instructions are paraphrased, and the decisions, mistakes, and fixes below are as they actually happened.

---

## 1. How the project started — Pranay's steering

- Pranay was shortlisted for the FileSure AI Builder project round and shared the brief and deadline (1 January 2027) with the AI assistant.
- He asked the assistant to build the project with him ("Bhai karde project" — brother, do the project), because he was travelling and had limited laptop access. The agreement throughout was: the AI builds and explains, Pranay reviews, records his own walkthrough video, and approves before submission.
- Pranay repeatedly steered on simplicity and honesty: explain step by step, keep it understandable, and do not claim skills or experience he does not have.

## 2. The real AI mistake — wrong scale, wrong architecture

This was the biggest error in the build, and it was the AI's.

- The AI's first version was designed for roughly **4 million companies**: a server-side architecture with a database (SQLite), pagination, and typeahead-at-scale thinking. This came from the AI misreading the brief and assuming a large dataset instead of checking the actual data file first.
- The mistake was caught by checking the real dataset: the CSV provided in the brief (`companies.csv`) contains **600 made-up companies** (about 60 KB), with columns `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, and `paid_up_capital_inr`.
- Decision after the check: throw away the server version and rebuild as a **fully static site**. For 600 rows, a backend adds cost, latency, and failure modes for no benefit; the whole dataset loads once as JSON and search runs instantly in the browser.
- Lesson recorded in the chat: verify the actual input data before designing the architecture.

## 3. Key decisions

- **Static site, no backend:** vanilla HTML, CSS, and JavaScript; no frameworks, no build step, no external CDNs. Data is converted from CSV to JSON once (`build_data.py`) and shipped with the site.
- **Search ranking:** results are ranked so the most likely company comes first — exact name match, then core-name/old-name exact match, prefix match, word-start match, substring match, and finally fuzzy matching using edit distance so spelling mistakes still find the company (for example, typing "Kaveriya Tradng" still finds the right company).
- **Old names and company numbers:** search checks the current name, the old name (for example, "Everline Foods" finds the company now called Quillon Agro), and full or partial company number.
- **Normalisation:** queries and names are normalised for case, extra spaces, punctuation, and common variations such as Pvt/Private, Ltd/Limited, and "&"/"and", so small typing differences do not break search.
- **Near-twins:** when several companies share a name (for example, three "Chandika Textiles"), all are shown, Active ones first, and every result card shows company number, state, status badge, incorporation date, paid-up capital in Indian format, and old name when present — enough to tell similar companies apart.
- **Filters:** state and status filters are populated from the data and work together with search, with a visible result count and a clear option.
- **No-results guidance:** when nothing matches, the page says so clearly and suggests what to try next (check spelling, try the old name or company number, clear filters that may be hiding results). Empty input shows example searches to start from. Very long input is handled without breaking the layout.
- **Responsive design:** layout works on phone and laptop, since judges may open the link on either.

## 4. Testing — and a second real bug

- A test script (`test_search.js`) runs **22 tests** against the real 600-row data: exact search, old-name search, misspelling, company-number search, duplicate names, filters, and no-results cases. All 22 pass.
- Testing caught a genuine bug: the status ranking used an expression equivalent to `STATUS_ORDER["Active"] || 9`. Because Active's rank value is `0`, and `0` is falsy in JavaScript, Active companies were ranked **last** instead of first. This was found by a duplicate-name test, fixed, and re-tested.

## 5. Deployment

- Code is in a public GitHub repository: https://github.com/pranaypatil1724/company-search
- The site is hosted free on GitHub Pages and opens for anyone without sign-in: https://pranaypatil1724.github.io/company-search/
- Pranay signed in to GitHub himself to create the repository and enable Pages; files were uploaded through the GitHub web interface.

## 6. Video walkthrough — how it was made (stated honestly)

- Pranay recorded the walkthrough himself on his phone: his face and voice, explaining in English what was built, demoing the searches (same-name companies, old name, misspelling, filter, no-results), how the system works, the 4-million-vs-600 mistake and how it was caught, and the static-vs-server decision.
- He did not have his laptop available that night, so after recording, the screen-demo screenshots were composited behind/beside his face video with his original audio unchanged. The words, explanation, and presentation are his; only the screen visuals were joined in afterwards.
- He reviewed the plan and authorised submission ("Submit bhi karde tu" — you submit it too) before travelling on 1 January.

## 7. What Pranay did vs what the AI did

- **Pranay:** applied and completed the application, shared the brief, asked for the build, pushed for simple step-by-step explanations, checked the live page, created the GitHub repo and enabled Pages under his own account, recorded the walkthrough video in his own words, and approved submission.
- **AI assistant:** misread the scale first (see section 2), then rebuilt the static site, wrote search/ranking/filter code and tests, found and fixed the status-ranking bug via tests, prepared deployment files, composited the screen demo into the video, and prepared submission assets.

---

*End of export.*

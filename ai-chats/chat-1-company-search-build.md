# AI Chat Export — Company Search Project

**Candidate:** Pranay Patil
**Project:** Company Search (FileSure AI Builder project round)
**Dates:** 29–31 December 2026 (submitted 1 January 2027, 12:33 am IST)
**Live page:** https://pranaypatil1724.github.io/company-search/
**Repository:** https://github.com/pranaypatil1724/company-search

> **Note on format.** The working chat for this project took place in a
> chat tool that provides no public share link and no chat-export
> function. This Markdown file is the export of that chat, presented in
> professional English. It records the direction given, the decisions
> taken, the alternatives considered and rejected, and the mistakes
> identified and corrected during the build.

---

## Direction and requirements

The project was directed against the following requirements, set at
the outset and held throughout:

1. **Accuracy over assumption.** Every design decision had to be checked
   against the actual brief and the actual dataset before being
   accepted.
2. **Simplicity that can be explained.** The solution had to remain
   understandable end to end, so that every part could be explained and
   defended in the presentation video and a live interview.
3. **Honest representation.** The application, the video, and the
   submission were to reflect the candidate's real profile and current
   skill level, with no inflated claims.
4. **Review before submission.** Nothing was to be submitted until the
   complete package — live page, repository, chat export, and video —
   had been reviewed and every link verified to open without sign-in.
5. **Deadline discipline.** The official deadline was 1 January 2027,
   11:59 pm IST. An internal target of 31 December was set because of
   travel on 1 January.

## 29 December 2026 — Brief and acceptance criteria

FileSure shortlisted the candidate for the AI Builder project round and
issued the brief: build a company search page over the provided
dataset, due Friday 1 January 2027 at 11:59 pm IST, with a live public
page, a public GitHub repository containing all code, the full AI
chats, and an approximately five-minute unscripted video showing
screen, face, and voice. Reading from a script was stated to be
disqualifying.

The functional requirements extracted from the brief were:

- Find a company by name, old name, or company number, including when
  the search term contains a spelling mistake.
- Show enough information on each result to distinguish similar and
  same-name companies from one another.
- Filter results by state and by status.
- When nothing matches, state that clearly and guide the user on what
  to try next.
- Work well on both phone and laptop, and behave sensibly with empty,
  incorrect, or very long input.

## 29 December 2026 — Architecture decision

### Initial approach and the mistake identified

The first design produced in the chat assumed a dataset of roughly
**4 million companies** and proposed a server-side architecture: a
database (SQLite), pagination, and typeahead-at-scale techniques. This
was an error in the AI assistance: the brief had been misread and a
large dataset assumed, instead of the supplied data file being
inspected first.

The correction came from verifying the input. The CSV supplied with
the brief (`companies.csv`) contains **600 companies** (approximately
60 KB), with the columns `company_number`, `name`, `old_name`, `state`,
`incorporated`, `status`, and `paid_up_capital_inr`.

### Decision: fully static site; server architecture rejected

On the verified data, the server design was rejected and the project
was rebuilt as a **fully static site**:

- The dataset is converted once from CSV to JSON and shipped with the
  site; it loads once in the browser.
- Search runs entirely in the browser, so results are instant and
  there is no server to host, secure, or pay for.
- The implementation uses vanilla HTML, CSS, and JavaScript — no
  frameworks, no build step, and no external CDNs — keeping the system
  small enough to explain completely.

**Alternatives considered and rejected:**

- *Backend API with database search* — appropriate at millions of
  rows, but for 600 rows it adds hosting cost, latency, and failure
  modes with no benefit.
- *Framework-based front end (for example React)* — unnecessary build
  complexity for a single search page, and harder to explain line by
  line.
- *Exact-match-only search* — fails the brief's central requirement
  that misspelt names and old names must still be found.

**Lesson recorded:** verify the actual input data before designing the
architecture. The scale of the data, not the wording of the brief,
determines the right design.

## 29 December 2026 — Search design decisions

The search behaviour was specified and reviewed against the brief,
point by point:

- **Ranking.** Results are ordered so the most likely company appears
  first: exact name match, then core-name or old-name exact match,
  prefix match, word-start match, substring match, and finally fuzzy
  matching by edit distance. This is what allows a misspelling such as
  "Kaveriya Tradng" to still find Kaveriya Trading, without letting
  weak fuzzy matches outrank exact ones.
- **Old names and company numbers.** Search checks the current name,
  the old name (searching "Everline Foods" finds the company now
  called Quillon Agro), and the full or partial company number.
- **Normalisation.** Case, extra spaces, punctuation, and common
  variations such as Pvt/Private, Ltd/Limited, and "&"/"and" are
  normalised before matching, so small typing differences do not break
  search.
- **Distinguishing near-identical companies.** Where several companies
  share a name (for example, "Chandika Textiles"), all of them are
  shown, Active companies first, and every result card displays the
  company number, state, status, incorporation date, paid-up capital
  in Indian number format, and the old name where one exists. No
  same-name company is hidden.
- **Filters.** State and status filters are populated from the data
  itself and work together with the search term, with a visible result
  count and a clear option.
- **No-results guidance.** An empty result is never a dead end: the
  page states that no company matched and suggests checking the
  spelling, trying the old name or company number, or clearing filters
  that may be hiding results. Empty input shows example searches to
  start from, and very long input is handled without breaking the
  layout.
- **Responsive layout.** The page was designed and checked for both
  phone and laptop use, with attention to typography, spacing, and
  first-time clarity.

## 29 December 2026 — Testing approach

Testing was treated as part of the design, not an afterthought:

- A test suite (`test_search.js`) runs **22 tests** against the real
  600-row dataset — not sample data — covering exact search, old-name
  search, misspelling, company-number search, duplicate names,
  filters, and no-results behaviour. All 22 tests pass.
- Testing exposed a genuine defect: the status-ranking expression was
  equivalent to `STATUS_ORDER["Active"] || 9`. Because Active's rank is
  `0`, and `0` is falsy in JavaScript, Active companies were ranking
  **last** instead of first. A duplicate-name test caught the defect;
  it was corrected and the full suite re-run.
- The two errors found during the build — the wrong-scale architecture
  and the status-ranking defect — were both caught by checking against
  real data and real tests, rather than by inspection alone.

## 29 December 2026 — Deployment

GitHub was selected for both code hosting and live hosting, as it
satisfies the brief's requirements in one place: a public repository
and a free public page.

- The public repository
  https://github.com/pranaypatil1724/company-search was created under
  the candidate's own account, with all project files committed.
- GitHub Pages was enabled from the `main` branch, publishing the live
  page at https://pranaypatil1724.github.io/company-search/.
- The live page was verified from outside the account: it loads
  publicly with no sign-in, the data file loads, and search and
  filters work as tested.

## 29–31 December 2026 — Video presentation

The video was planned as a live-interview-style presentation, in
English, in the candidate's own words. A script was explicitly ruled
out: points were prepared, wording was not memorised.

The presentation structure agreed in the chat was:

1. **What was built** — a page that finds the right company from 600
   companies, by name, old name, or company number, even with a
   spelling mistake.
2. **Demonstration** — five searches, in a deliberate order, each
   proving one requirement of the brief:
   - *Chandika Textiles* — same-name companies, distinguished by the
     details on each result card.
   - *Everline Foods* — an old name; the company is now Quillon Agro.
   - *Kaveriya Tradng* — a deliberate misspelling, still found.
   - *Chandika* with the Karnataka state filter — filters working
     together with search.
   - *Zqxwv Holdings* — no match; the page states this clearly and
     suggests what to try next.
3. **How the parts connect** — data loads once in the browser; typing
   runs the ranked search locally; results render with the details
   needed to tell companies apart; filters narrow the same result set.
4. **Decisions and rejected alternatives** — the static design, and
   why the server architecture was rejected for this dataset.
5. **The mistake and its correction** — the initial 4-million-company
   design, how checking the real dataset exposed it, and why the
   simpler design is the correct one.

Recording decisions were made on practical grounds: the presentation
was recorded on a phone, face and voice, in English, at approximately
2 minutes 54 seconds. Because screen and face could not be captured
together on the available laptop, the screen demonstration was joined
to the phone recording afterwards, with the original audio unchanged;
this was disclosed in the submission note to FileSure.

## 31 December 2026 — Submission

Before submission, the complete package was checked against the
brief:

- Live page — public, no sign-in, search and filters working.
- GitHub repository — public, containing all code and this chat
  export in the `ai-chats` folder.
- Video — face, voice, and screen demonstration, shared so that
  anyone with the link can watch.
- Submission note — explaining the chat-export format and the video
  recording method, openly.

The project was submitted through the FileSure form on 1 January 2027
at 12:33 am IST, ahead of the 11:59 pm deadline. FileSure confirmed
receipt: "We've received your project."

---

## Summary of decisions

| Decision | Chosen | Rejected | Reason |
|---|---|---|---|
| Architecture | Fully static site, search in browser | Server + database | Dataset is 600 rows; a backend adds cost and failure modes without benefit |
| Front end | Vanilla HTML/CSS/JavaScript | Framework with build step | Single page; simpler to explain and maintain |
| Matching | Ranked exact-to-fuzzy matching | Exact match only | Brief requires misspellings and old names to be found |
| Same-name results | Show all, Active first, full details per card | Show best match only | Users must be able to distinguish near-identical companies |
| Hosting | GitHub repository + GitHub Pages | Separate code host and web host | One public location satisfies both brief requirements |
| Presentation | Own words from prepared points | Memorised script | Brief requires an unscripted explanation |

*End of export.*

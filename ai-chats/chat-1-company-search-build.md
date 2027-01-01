# AI Chat Export — Company Search Project Build

**Candidate:** Pranay Patil
**Project:** Company Search (FileSure AI Builder project round)
**AI assistant used:** Muse, in a working chat with Pranay
**Dates:** 29–31 December 2026 (submitted 1 January 2027, 12:33 am IST)
**Live page:** https://pranaypatil1724.github.io/company-search/
**Repository:** https://github.com/pranaypatil1724/company-search

> **Note on format.** This working chat took place inside Muse, which
> provides no public share link and no chat-export function. This
> Markdown file is therefore the export of that chat. Pranay's
> instructions and decisions are presented faithfully in professional
> English, and the AI assistant's responses, decisions, and mistakes are
> recorded in full substance. Nothing material has been omitted.

---

## Summary of Pranay's steering decisions

1. He completed the FileSure application honestly from his real profile
   and shared the project brief and deadline with the AI assistant.
2. He directed the build with a clear working rule: the AI would build
   and explain each step, he would review and understand the work,
   record his own walkthrough video, and approve before anything was
   submitted in his name.
3. When the AI's first version was designed at the wrong scale (a server
   and database for roughly 4 million companies), the actual dataset was
   checked — 600 rows — and the heavy version was discarded in favour of
   a simple static page.
4. He required step-by-step explanations he could understand and defend,
   and honest representation of his current skill level throughout.
5. He signed in to GitHub himself, created the repository, and enabled
   GitHub Pages under his own account.
6. He decided the video format himself — recorded on his phone, spoken
   in English, demonstrating five planned searches — and authorised the
   final submission after review.

---

## 29 December 2026 — Application and shortlist

**Pranay** informed the AI assistant that FileSure India had contacted
him through Internshala regarding the AI Builder internship and that the
application was to be completed on careers.filesure.in. He approved
completing the application with the AI's assistance, using only accurate
information from his profile.

**AI assistant** completed the application with him: personal details,
resume, and ten short questions answered honestly — second-year B.Tech
CSE (AI & ML) student in Pune, former Junior Software Developer & AI
Intern at TAKXILA AI (June–December 2026), currently learning Python and
FastAPI/Flask, with no production experience claimed. Housekeeping
answers (own computer, stable internet connection, evening video-call
availability, commitment period, and interest in a full-time role after
the internship) were confirmed with Pranay before being entered.

FileSure shortlisted him the same day and issued the project brief:
build a company search page over the provided dataset, due Friday
1 January 2027 at 11:59 pm IST, with a live public page, a public
GitHub repository, full AI chats, and an approximately five-minute
unscripted video showing screen, face, and voice. The brief stated that
reading from a script would be disqualifying.

## 29 December 2026 — Build direction

**Pranay** directed the AI assistant to build the project with him. He
was travelling during the project window and had limited laptop access,
so the agreed division of work was: the AI would build and explain the
project step by step; Pranay would review it, ensure he understood it,
record the walkthrough video in his own words, and give final approval
before submission. Nothing was to be submitted in his name without his
review.

## 29 December 2026 — The AI's principal mistake, identified and corrected

**AI assistant** reported its first version and the error behind it. The
initial design assumed roughly **4 million companies** and used a
server-side architecture with a database (SQLite), pagination, and
typeahead-at-scale techniques. This resulted from the AI misreading the
brief and assuming a large dataset instead of inspecting the actual data
file first.

Checking the real dataset corrected the error: the CSV supplied with
the brief (`companies.csv`) contains **600 made-up companies** (about
60 KB), with columns `company_number`, `name`, `old_name`, `state`,
`incorporated`, `status`, and `paid_up_capital_inr`. The brief's actual
requirements were to find companies by name, old name, or company number
even with a spelling mistake; to show enough information to distinguish
similar companies; to filter by state and status; and to make clear when
nothing matches and what to try next.

**Decision, agreed with Pranay:** discard the server version and rebuild
as a **fully static site**. For 600 rows, a backend adds cost, latency,
and failure modes without benefit; the entire dataset loads once as
JSON and search runs instantly in the browser. The lesson recorded in
the chat was to verify the actual input data before designing the
architecture.

## 29 December 2026 — The rebuilt static site

**AI assistant** rebuilt the project using vanilla HTML, CSS, and
JavaScript — no frameworks, no build step, and no external CDNs. The
data is converted from CSV to JSON once (`build_data.py`) and shipped
with the site. The search behaviour built and explained to Pranay was:

- **Ranking:** exact name match first, then core-name/old-name exact
  match, prefix, word-start, substring, and finally fuzzy matching by
  edit distance, so a spelling mistake still finds the company (typing
  "Kaveriya Tradng" still finds Kaveriya Trading).
- **Old names and company numbers:** search checks the current name, the
  old name ("Everline Foods" finds the company now called Quillon Agro),
  and the full or partial company number.
- **Normalisation:** case, extra spaces, punctuation, and variations
  such as Pvt/Private, Ltd/Limited, and "&"/"and" are normalised so
  small typing differences do not break search.
- **Near-identical companies:** when several companies share a name
  (for example, "Chandika Textiles"), all are shown with Active
  companies first, and every result card displays the company number,
  state, status badge, incorporation date, paid-up capital in Indian
  format, and old name where present.
- **Filters:** state and status filters populated from the data, working
  together with search, with a result count and a clear option.
- **No-results guidance:** a clear "no company found" state suggesting
  what to try next — check the spelling, try the old name or company
  number, or clear filters that may be hiding results. Empty input shows
  example searches, and very long input is handled without breaking the
  layout.
- **Responsive design:** the page works on both phone and laptop.

**Testing.** `test_search.js` runs **22 tests** against the real
600-row dataset, covering exact search, old-name search, misspelling,
company-number search, duplicate names, filters, and no-results
behaviour. All 22 tests pass. Testing also exposed a second genuine
bug: the status-ranking expression was equivalent to
`STATUS_ORDER["Active"] || 9`; because Active's rank is `0` and `0` is
falsy in JavaScript, Active companies ranked **last** instead of first.
A duplicate-name test caught this; it was fixed and re-tested. The bug
and its fix were reported to Pranay.

## 29 December 2026 — Deployment on GitHub

**Pranay** chose to publish the project on GitHub and completed the
GitHub sign-in himself, including device verification.

**AI assistant** guided the deployment: the public repository
https://github.com/pranaypatil1724/company-search was created under
Pranay's account, all project files were uploaded through the GitHub
web interface, GitHub Pages was enabled from the `main` branch, and the
live page https://pranaypatil1724.github.io/company-search/ was
verified loading publicly — HTTP 200, data JSON loading, search and
filters working — with no sign-in required.

The remaining work was then listed for Pranay: practise and record his
own unscripted video, add the AI chat export, verify that every link
opens without sign-in, and submit once, with an internal target of
31 December because he was travelling to Mumbai on 1 January.

## 29–31 December 2026 — Video preparation

**AI assistant** began live practice with Pranay, one step at a time,
starting with the opening explanation in his own words: the page finds
the right company from 600 companies — by name, old name, or company
number, even with a spelling mistake. The planned structure was: what
was built; one search traced from input to result; decisions made and
the rejected server alternative; how he steered the AI; and the real AI
mistake — the 4-million-company version — and how checking the data
caught it. He was advised explicitly to explain in his own words and
not to memorise a script.

**Pranay** asked how to record the video. The AI assistant explained
phone recording step by step: open the live page, position the phone so
his face is visible, screen-record, deliver the opening explanation,
type each demonstration search while narrating, and close with the live
link and GitHub repository. The target length was about five minutes,
and he was advised to continue past any small mistake rather than
restart, as that is what a natural presentation looks like.

**Pranay** stated his preference to record on his laptop. The AI
assistant provided laptop recording steps, and later corrected one
point honestly: Windows + G captures screen and voice but not the
presenter's face, so if that proved to be a blocker, he should position
his phone to show both his face and the laptop screen and record from
the phone.

**Pranay** decided to present entirely in English. The AI assistant
confirmed this was a good choice, provided the points to cover in
English — opening, the five searches, the AI mistake, and closing —
and advised him not to memorise lines word for word, so that the
presentation would remain in his own words.

**Pranay** confirmed the required video length (about five minutes,
ten minutes maximum) and the exact demonstrations to show. The five
planned searches, in order, were:

1. **Chandika Textiles** — same-name companies, distinguished by the
   details on each result card.
2. **Everline Foods** — an old name; the company is now Quillon Agro.
3. **Kaveriya Tradng** — a deliberate misspelling, still found.
4. **Chandika** with the Karnataka state filter — filters working
   together with search.
5. **Zqxwv Holdings** — no match; the page states this clearly and
   suggests what to try next.

## 31 December 2026 — Recording and submission

**Pranay** confirmed he would record the video on his phone and
requested the full set of points in English as a reference. The AI
assistant provided the complete English text of the points, with the
explicit warning repeated: do not memorise or read it; cover the points
in his own words in the same flow, because reading a script would be
disqualifying.

**Pranay** decided not to use his laptop for recording and asked for
the screen demonstration to be joined with his face-and-voice phone
recording. The AI assistant agreed: he would record face and voice on
the phone, and the screen-demo visuals would be composited with it
afterwards, his audio unchanged. This was disclosed openly in the
submission note to FileSure.

**Pranay** then recorded and sent the video: his face and voice, in
English, covering the introduction, the five demonstration searches,
how the system works, the 4-million-versus-600 mistake, and the
closing — approximately 2 minutes 54 seconds.

**AI assistant** composited the screen-demo screenshots beside his face
video with his original audio untouched, uploaded the final video to
his Google Drive with anyone-with-the-link viewing permission, added
this AI chat export to the repository's `ai-chats` folder, and verified
that the live page, repository, export, and video links all open
without sign-in.

**Pranay** reviewed the prepared submission and authorised it to be
sent. The AI assistant submitted the project through the FileSure form
with the live page, GitHub repository, AI chat export link, and Drive
video link, together with a note explaining that the AI tool provides
no public share link (so the export is saved as Markdown in the
repository) and that the screen demonstration was joined to his phone
recording afterwards. FileSure confirmed receipt — "We've received
your project" — with the submission recorded on 1 January 2027 at
12:33 am IST, ahead of the 11:59 pm deadline.

---

## Division of work

- **Pranay:** completed the application honestly, shared the brief,
  directed the build and set the working rules (step-by-step
  explanations; nothing submitted without his review), confirmed the
  housekeeping answers, signed in to GitHub and created the repository
  and enabled Pages under his own account, chose the video format
  (phone, English, five demonstration searches), recorded the
  walkthrough in his own words, and authorised submission.
- **AI assistant:** initially misjudged the scale (server/database
  design for roughly 4 million companies), identified the error by
  checking the real 600-row CSV, rebuilt the static site, wrote the
  search, ranking, and filter code and the 22 tests, found and fixed
  the Active-status ranking bug through testing, prepared the
  deployment, composited the screen demonstration into Pranay's video,
  and prepared and sent the submission assets at his instruction.

*End of export.*

// Company Search — all searching happens in the browser.
//
// The company list (600 companies) is loaded once from companies.json.
// After that, every keypress searches the list already in memory, so
// results feel instant and no server is needed.
//
// How a search works:
//   1. The typed text and every company name are "cleaned" the same way
//      (small letters, extra spaces removed, Ltd = Limited, Pvt = Private).
//   2. Each company gets a score stage. Lower is better:
//        0 exact name or exact company number
//        1 exact name without its ending ("Chandika Textiles"), or
//          exact old name
//        2 name starts with what was typed
//        3 every typed word matches the start of a word in the name
//        4 typed text appears somewhere inside the name
//        5 spelling is close (small edit distance) — catches typos
//      Old names are checked too, one stage behind the current name.
//   3. Results are sorted by stage, then Active companies first, then
//      shorter names first. An exact match can never be buried.

// ---------- Cleaning text ----------

// Words people write in short form. Both the query and the data are
// converted to the long form, so "Pvt Ltd" finds "Private Limited".
var SHORT_FORMS = { ltd: "limited", pvt: "private", co: "company" };

function normalize(text) {
  var cleaned = String(text || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ") // punctuation becomes a space
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  return cleaned
    .split(" ")
    .map(function (word) {
      return SHORT_FORMS[word] || word;
    })
    .join(" ");
}

// The name without its legal ending, e.g.
// "chandika textiles private limited" -> "chandika textiles".
// People usually search without the ending, so we match against this too.
function coreName(normalized) {
  return normalized
    .replace(/ (private limited|limited|private)$/, "")
    .trim();
}

// ---------- Spelling mistakes ----------

// Edit distance: how many single-letter changes turn a into b.
// "textiels" -> "textiles" is 2 (swap counts as 2 here, still close).
function editDistance(a, b) {
  var rows = [];
  for (var i = 0; i <= b.length; i++) rows[i] = [i];
  for (var j = 0; j <= a.length; j++) rows[0][j] = j;
  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      var cost = a[j - 1] === b[i - 1] ? 0 : 1;
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1, // delete
        rows[i][j - 1] + 1, // insert
        rows[i - 1][j - 1] + cost // replace
      );
    }
  }
  return rows[b.length][a.length];
}

// Is `word` a plausible misspelling of any word in `nameWords`?
// Short words must match exactly (too many false alarms otherwise);
// longer words may differ by 1 letter, very long words by 2.
function fuzzyWordMatch(word, nameWords) {
  if (word.length < 4) return nameWords.indexOf(word) !== -1;
  var allowed = word.length >= 8 ? 2 : 1;
  for (var i = 0; i < nameWords.length; i++) {
    var candidate = nameWords[i];
    if (Math.abs(candidate.length - word.length) > allowed) continue;
    if (editDistance(word, candidate) <= allowed) return true;
  }
  return false;
}

// ---------- Scoring one company ----------

// Prepare a company once when the data loads, so searching stays fast.
function prepare(company) {
  company._name = normalize(company.name);
  company._core = coreName(company._name);
  company._old = normalize(company.oldName);
  company._oldCore = coreName(company._old);
  company._number = company.number.toLowerCase().replace(/[^a-z0-9]/g, "");
  return company;
}

// Score a cleaned name (or old name) against the cleaned query.
// Returns a stage number, or -1 for no match. `offset` pushes old-name
// matches one stage behind current-name matches.
function scoreName(name, core, query, queryCore, queryWords, offset) {
  if (!name) return -1;
  if (name === query) return 0 + offset;
  if (core === queryCore) return 1 + offset;
  if (name.indexOf(query) === 0 || core.indexOf(queryCore) === 0)
    return 2 + offset;

  var nameWords = name.split(" ");
  // Every typed word is the start of some word in the name,
  // e.g. "chan tex" matches "chandika textiles ...".
  var allWordStarts = queryWords.every(function (word) {
    return nameWords.some(function (w) {
      return w.indexOf(word) === 0;
    });
  });
  if (allWordStarts) return 3 + offset;

  if (name.indexOf(query) !== -1) return 4 + offset;

  // Every typed word appears somewhere inside the name.
  var allInside = queryWords.every(function (word) {
    return name.indexOf(word) !== -1;
  });
  if (allInside) return 4 + offset;

  // Last chance: spelling mistakes, word by word.
  var fuzzy = queryWords.every(function (word) {
    return fuzzyWordMatch(word, nameWords);
  });
  if (fuzzy) return 5 + offset;

  return -1;
}

var STATUS_ORDER = {
  Active: 0,
  Amalgamated: 1,
  "Under Liquidation": 2,
  "Strike Off": 3,
};

// Search the prepared list. Returns matching companies, best first.
function searchCompanies(companies, rawQuery, stateFilter, statusFilter) {
  // Very long input: only the first 100 characters can matter.
  var query = normalize(String(rawQuery || "").slice(0, 200));
  var queryCore = coreName(query);
  var queryWords = query ? query.split(" ") : [];
  // Company numbers have no spaces; compare without them.
  var queryNumber = query.replace(/ /g, "");

  var results = [];
  for (var i = 0; i < companies.length; i++) {
    var company = companies[i];
    if (stateFilter && company.state !== stateFilter) continue;
    if (statusFilter && company.status !== statusFilter) continue;

    if (!query) {
      // No search text: filters alone decide (browse mode).
      results.push({ company: company, stage: 9 });
      continue;
    }

    var stage = scoreName(
      company._name, company._core, query, queryCore, queryWords, 0
    );
    var oldStage = scoreName(
      company._old, company._oldCore, query, queryCore, queryWords, 1
    );
    if (oldStage !== -1 && (stage === -1 || oldStage < stage)) {
      stage = oldStage;
    }

    // Company number: exact match is as good as an exact name;
    // a partial number (at least 4 characters) also matches.
    if (queryNumber.length >= 4 && company._number.indexOf(queryNumber) !== -1) {
      var numberStage = company._number === queryNumber ? 0 : 2;
      if (stage === -1 || numberStage < stage) stage = numberStage;
    }

    if (stage !== -1) results.push({ company: company, stage: stage });
  }

  results.sort(function (a, b) {
    if (a.stage !== b.stage) return a.stage - b.stage;
    var statusA = STATUS_ORDER[a.company.status];
    var statusB = STATUS_ORDER[b.company.status];
    var statusDiff =
      (statusA === undefined ? 9 : statusA) -
      (statusB === undefined ? 9 : statusB);
    if (statusDiff !== 0) return statusDiff;
    if (a.company.name.length !== b.company.name.length)
      return a.company.name.length - b.company.name.length;
    return a.company.name.localeCompare(b.company.name);
  });

  return results.map(function (r) {
    return r.company;
  });
}

// ---------- Formatting for display ----------

// Paid-up capital in Indian style: ₹1.42 crore, ₹42 lakh, ₹2,00,000.
function formatCapital(rupees) {
  if (rupees >= 10000000) return "₹" + trimZeros(rupees / 10000000) + " crore";
  if (rupees >= 100000) return "₹" + trimZeros(rupees / 100000) + " lakh";
  return "₹" + rupees.toLocaleString("en-IN");
}

function trimZeros(value) {
  return String(Math.round(value * 100) / 100);
}

var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2023-07-22" -> "22 Jul 2023"
function formatDate(iso) {
  var parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  return Number(parts[2]) + " " + MONTHS[Number(parts[1]) - 1] + " " + parts[0];
}

// ---------- Page behaviour (browser only) ----------

var MAX_SHOWN = 50; // rendering more than this helps nobody

if (typeof document !== "undefined") {
  var allCompanies = [];
  var els = {};

  document.addEventListener("DOMContentLoaded", function () {
    els.input = document.getElementById("search-input");
    els.state = document.getElementById("state-filter");
    els.status = document.getElementById("status-filter");
    els.results = document.getElementById("results");
    els.count = document.getElementById("result-count");
    els.clear = document.getElementById("clear-button");
    els.empty = document.getElementById("empty-state");
    els.noResults = document.getElementById("no-results");
    els.noResultsText = document.getElementById("no-results-text");

    // Load the company list once, then enable search.
    fetch("companies.json")
      .then(function (response) {
        if (!response.ok) throw new Error("load failed");
        return response.json();
      })
      .then(function (data) {
        allCompanies = data.map(prepare);
        fillFilter(els.state, uniqueValues("state"));
        fillFilter(els.status, uniqueValues("status"));
        els.input.disabled = false;
        els.input.focus();
        render();
      })
      .catch(function () {
        els.count.textContent =
          "Sorry, the company list could not be loaded. " +
          "Please check your connection and refresh the page.";
      });

    // Search as the user types, waiting 120 ms after the last keypress
    // so we do not re-render on every single character.
    var timer = null;
    els.input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(render, 120);
    });
    els.state.addEventListener("change", render);
    els.status.addEventListener("change", render);
    els.clear.addEventListener("click", clearAll);

    // Example searches on the starting screen.
    document.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        els.input.value = chip.getAttribute("data-query");
        render();
        els.input.focus();
      });
    });
  });

  function uniqueValues(field) {
    var seen = {};
    allCompanies.forEach(function (c) {
      seen[c[field]] = true;
    });
    return Object.keys(seen).sort();
  }

  function fillFilter(select, values) {
    values.forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function clearAll() {
    els.input.value = "";
    els.state.value = "";
    els.status.value = "";
    render();
    els.input.focus();
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Bold the parts of the name that match typed words, so the eye
  // lands on why this result appeared.
  function highlight(name, queryWords) {
    var safe = escapeHtml(name);
    queryWords.forEach(function (word) {
      if (word.length < 2) return;
      var pattern = new RegExp(
        "(" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")",
        "gi"
      );
      safe = safe.replace(pattern, "<mark>$1</mark>");
    });
    return safe;
  }

  function statusClass(status) {
    return "badge badge-" + status.toLowerCase().replace(/ /g, "-");
  }

  function resultCard(company, queryWords) {
    var oldNameLine = company.oldName
      ? '<p class="formerly">formerly ' +
        highlight(company.oldName, queryWords) +
        "</p>"
      : "";
    return (
      '<article class="card">' +
      '<div class="card-top">' +
      "<h3>" + highlight(company.name, queryWords) + "</h3>" +
      '<span class="' + statusClass(company.status) + '">' +
      escapeHtml(company.status) +
      "</span>" +
      "</div>" +
      oldNameLine +
      '<dl class="facts">' +
      "<div><dt>Company number</dt><dd>" + escapeHtml(company.number) + "</dd></div>" +
      "<div><dt>State</dt><dd>" + escapeHtml(company.state) + "</dd></div>" +
      "<div><dt>Incorporated</dt><dd>" + formatDate(company.incorporated) + "</dd></div>" +
      "<div><dt>Paid-up capital</dt><dd>" + formatCapital(company.capital) + "</dd></div>" +
      "</dl>" +
      "</article>"
    );
  }

  function render() {
    var query = els.input.value;
    var hasQuery = normalize(query) !== "";
    var hasFilters = els.state.value !== "" || els.status.value !== "";

    els.clear.hidden = !(hasQuery || hasFilters);

    // Starting screen: nothing typed, no filters chosen.
    if (!hasQuery && !hasFilters) {
      els.empty.hidden = false;
      els.noResults.hidden = true;
      els.results.innerHTML = "";
      els.count.textContent = allCompanies.length
        ? "Search " + allCompanies.length + " companies by name, old name, or company number."
        : "Loading companies…";
      return;
    }
    els.empty.hidden = true;

    var matches = searchCompanies(
      allCompanies, query, els.state.value, els.status.value
    );

    if (matches.length === 0) {
      els.results.innerHTML = "";
      els.count.textContent = "";
      els.noResults.hidden = false;
      els.noResultsText.textContent = hasFilters
        ? "No company matches your search with these filters. " +
          "The filters may be hiding the company — try clearing them, " +
          "checking the spelling, or searching with fewer words."
        : "No company matches that search. Check the spelling, try " +
          "fewer words, or search by the company's old name or " +
          "company number instead.";
      return;
    }
    els.noResults.hidden = true;

    var queryWords = normalize(query).split(" ").filter(Boolean);
    var shown = matches.slice(0, MAX_SHOWN);
    els.results.innerHTML = shown
      .map(function (company) {
        return resultCard(company, queryWords);
      })
      .join("");

    var label = matches.length === 1 ? "1 company found" : matches.length + " companies found";
    if (matches.length > MAX_SHOWN) {
      label += " — showing the first " + MAX_SHOWN +
        ". Add more words or use the filters to narrow it down.";
    }
    els.count.textContent = label;
  }
}

// Allow the test script (Node) to reuse the search logic.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    normalize: normalize,
    coreName: coreName,
    editDistance: editDistance,
    prepare: prepare,
    searchCompanies: searchCompanies,
    formatCapital: formatCapital,
    formatDate: formatDate,
  };
}

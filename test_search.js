// Tests for the search logic, run against the real company list.
// Run with:  node test_search.js
// Exits with code 1 if any test fails.

var fs = require("fs");
var app = require("./app.js");

var companies = JSON.parse(fs.readFileSync("companies.json", "utf8")).map(
  app.prepare
);

var failures = 0;
function check(label, condition, detail) {
  console.log((condition ? "PASS" : "FAIL") + "  " + label +
    (detail ? "  -> " + detail : ""));
  if (!condition) failures++;
}
function search(q, state, status) {
  return app.searchCompanies(companies, q, state || "", status || "");
}
function names(results, n) {
  return results.slice(0, n || 3).map(function (c) {
    return c.name + " [" + c.state + ", " + c.status + "]";
  }).join(" | ");
}

// 1. Exact full name is first, and all same-name twins are shown.
var r = search("Chandika Textiles Private Limited");
check("exact name first", r[0].name === "Chandika Textiles Private Limited", names(r));
check("all 3 twins shown", r.filter(function (c) {
  return c.name === "Chandika Textiles Private Limited";
}).length === 3, r.length + " results");

// 2. Name without the legal ending still finds the twins first.
r = search("chandika textiles");
check("core name first", r[0].name.indexOf("Chandika Textiles") === 0, names(r));

// 3. Short forms: Pvt Ltd = Private Limited.
r = search("Chandika Textiles Pvt Ltd");
check("Pvt Ltd short form", r[0].name === "Chandika Textiles Private Limited", names(r));

// 4. Old name finds the company, and shows its current name.
r = search("Everline Foods");
check("old name search", r.length > 0 && r[0].name === "Quillon Agro India Private Limited",
  names(r));

// 5. Company number, full and partial.
r = search("U91543WB1991PTC100411");
check("full company number", r.length >= 1 && r[0].number === "U91543WB1991PTC100411",
  names(r));
r = search("PTC100411");
check("partial company number", r.length >= 1 && r[0].number === "U91543WB1991PTC100411",
  names(r));

// 6. Spelling mistakes.
r = search("Kaveriya Tradng");
check("typo in second word", r.length > 0 && r[0].name.indexOf("Kaveriya Trading") === 0,
  names(r));
r = search("Chandka Textiles");
check("typo in first word", r.length > 0 && r[0].name.indexOf("Chandika Textiles") === 0,
  names(r));

// 7. Messy input: extra spaces and capitals.
r = search("   CHANDIKA    textiles  ");
check("messy spaces/capitals", r.length > 0 && r[0].name.indexOf("Chandika Textiles") === 0,
  names(r));

// 8. Filters combine with search.
r = search("Chandika Textiles", "Karnataka", "");
check("state filter", r.length > 0 && r.every(function (c) {
  return c.state === "Karnataka";
}), names(r));
r = search("Chandika Textiles", "", "Strike Off");
check("status filter", r.length > 0 && r.every(function (c) {
  return c.status === "Strike Off";
}), names(r));
r = search("", "Maharashtra", "Active");
check("filters only (browse)", r.length > 0 && r.every(function (c) {
  return c.state === "Maharashtra" && c.status === "Active";
}), r.length + " results");

// 9. No match returns an empty list (page shows the no-results message).
r = search("Zqxwv Nonexistent Holdings");
check("no match is empty", r.length === 0, r.length + " results");
r = search("Chandika Textiles", "Kerala", "Under Liquidation");
check("filters can cause zero", r.length === 0, r.length + " results");

// 10. Empty and whitespace-only input with no filters = browse all
//     (the page shows the starting screen instead of listing these).
check("empty query", search("").length === 600);
check("spaces only", search("     ").length === 600);

// 11. Very long input does not crash and returns quickly.
var longQuery = "chandika ".repeat(500);
var start = Date.now();
r = search(longQuery);
check("very long input", Date.now() - start < 1000, r.length + " results");

// 12. Common word still returns results fast.
start = Date.now();
r = search("limited");
check("common word 'limited'", r.length > 0 && Date.now() - start < 1000,
  r.length + " results in " + (Date.now() - start) + "ms");

// 13. Short query.
r = search("blu");
check("3-letter query", r.length > 0 && r[0].name.indexOf("Bluepeak") === 0, names(r));

// 14. Formatting helpers.
check("capital crore", app.formatCapital(14200000) === "₹1.42 crore",
  app.formatCapital(14200000));
check("capital lakh", app.formatCapital(4200000) === "₹42 lakh",
  app.formatCapital(4200000));
check("date format", app.formatDate("2023-07-22") === "22 Jul 2023",
  app.formatDate("2023-07-22"));

console.log(failures === 0 ? "\nAll tests passed." : "\n" + failures + " test(s) FAILED.");
process.exit(failures === 0 ? 0 : 1);

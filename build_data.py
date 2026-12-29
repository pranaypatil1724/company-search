"""Convert data/companies.csv into companies.json for the web page.

The page is a static site (no server), so the browser needs the company
list as JSON. Run this script once whenever the CSV changes:

    python3 build_data.py

It reads data/companies.csv and writes companies.json next to index.html.
"""

import csv
import json

INPUT = "data/companies.csv"
OUTPUT = "companies.json"


def main():
    companies = []
    with open(INPUT, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            companies.append(
                {
                    "number": row["company_number"].strip(),
                    "name": row["name"].strip(),
                    "oldName": row["old_name"].strip(),
                    "state": row["state"].strip(),
                    "incorporated": row["incorporated"].strip(),
                    "status": row["status"].strip(),
                    # Capital is a whole number of rupees in the CSV.
                    "capital": int(float(row["paid_up_capital_inr"])),
                }
            )

    # Sort by name so the file is easy to eyeball and diff.
    companies.sort(key=lambda c: c["name"].lower())

    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump(companies, f, ensure_ascii=False, indent=1)

    print(f"Wrote {len(companies)} companies to {OUTPUT}")


if __name__ == "__main__":
    main()

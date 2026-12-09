# Fresh Wind Music documents

Branded A4 quotations and invoices (letterhead, logo, bank details, footer).

```bash
cp documents/templates/invoice-template.json documents/invoice-<client>.json   # or quote-template.json
# edit: number, dates, client, project, quantities (set q to 0 for unused lines)
python3 documents/build.py documents/invoice-<client>.json                      # -> documents/output/*.pdf
```

- `business.json` – studio details; `rates.json` – rate card (reference only).
- `bank.local.json` – bank details, **git-ignored** (never committed). Keys: account_name, bank, account_number, branch_code, account_type.
- Client files (`quote-*.json`, `invoice-*.json`) and `output/` are git-ignored.
- Numbering: `FWM-<year>-<4 digits>`, e.g. `FWM-2026-0093`.
- Needs Node + Playwright (`render.js`) and Python 3.

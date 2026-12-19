# Social Research Agent: Phase 1 foundation

A standalone **read-only research-data foundation** for Ezzady. No social-platform scraping, API credentials, automated posting, tool-executing agent, or Status-Sim/Thread-Sim integration. Data is only imported from records you have permission to use.

## Requirements
- Node.js 22+ and npm (Windows, Linux or macOS)
- SQLite via `better-sqlite3` (installed with npm)
- Optional: KoboldCpp 1.125.1 running locally on port 5001

## Start
1. Extract this ZIP anywhere **outside** your Status-Sim and Thread-Sim directories.
2. In a terminal inside the extracted folder, run `npm install`.
3. Run `npm run init` to create the local SQLite database.
4. Run `npm test` for offline unit tests.
5. Import your **authorized** JSONL records: `npm run import -- samples/sample.jsonl`.
6. Check counts: `npm run status`.
7. Export a CSV: `npm run export -- data/exports/posts.csv`.
8. Optional, with KoboldCpp already running: `npm run check:kobold`.

The sample file is **synthetic demonstration data**, not collected from a platform. The app does not auto-import it.

## JSONL record schema
Each line is one JSON object. Required: `platform`, `post_id`, `published_at`, `content`, `source_url`. Optional: `collected_at`, `language`, `topic`, `reply_to`, `engagement`, `classification`, `confidence`. `engagement` must be a JSON object. `confidence` if present must be between 0 and 1. Date strings must parse as dates. Source URLs must be HTTP(S). Platform names are recorded as supplied; no real source is accessed.

Deduplication key: (`platform`, `post_id`). Re-import updates the same record. The source URL is retained for provenance; avoid distributing identifiable records. Classification is a research annotation, not verified truth.

## Boundaries and next phase
- Do not import DMs, nonpublic data, sensitive identifiers, or records obtained in violation of platform terms.
- Check each platform's current official API permissions, rate limits, retention and deletion requirements before connecting a collector.
- Apply pseudonymization, a retention schedule, deletion propagation, and human validation before real research collection.
- KoboldCpp connectivity check only fetches `/v1/models`; it **does not** give Lunaris terminal or file permissions, or transmit research data.
- No autonomous collection or model analysis is enabled in Phase 1.
- This is a single-user local foundation; it is not a hosted multiuser service.

## Configuration
Set `KOBOLD_URL` and `DB_PATH` in the environment if needed. `.env.example` is informational; no automatic .env loader is included. The default DB path is `./data/research.sqlite`. Keep credentials out of Git.

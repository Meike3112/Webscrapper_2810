# Sanitized Publication Audit

**Reviewed:** 2026-11-28

## Scope and checks

- Inspected the project source, CSV, setup documentation, ignore rules, Git status, tracked files, and reachable Git history.
- Checked for common credential and personal-data patterns without displaying values.
- Verified that local environment files, Python caches, and virtual environments are ignored, while `.env.example` remains eligible for version control.
- Reviewed the Supabase Policies screen provided by the project owner.
- No automated tests or builds were run. After the audit, opened the interface through a local static server and confirmed that it loaded 10 books from Supabase.

## Findings

- The project contains a Python scraper and CSV importer, a browser-based book search interface, and a Supabase REST API integration.
- No obvious credential-like or email-address patterns were found in tracked working files or the scanned reachable Git history. These were heuristic checks, not a guarantee that all sensitive data has been found.
- A local environment file is excluded by Git ignore rules. Its values were not disclosed or validated.
- The README was initially untracked and the ignore rules did not cover common Python artifacts or environment-file variants.
- The Supabase dashboard screenshot showed RLS enabled for `public.books` and a policy allowing `SELECT` to the `anon` role. No write policy was shown.
- The project owner supplied the browser project URL and a publishable key; they are now configured in `app.js`. The values are not reproduced in this report.

## Resolutions made

- Expanded `.gitignore` to exclude local environment-file variants, Python bytecode and cache folders, and virtual environments, while allowing `.env.example`.
- Added `.env.example` with placeholder configuration only.
- Updated `README.md` with clearer setup instructions, safer guidance for browser and import keys, and explicit notes about RLS, licensing, data-use terms, and undocumented external assistance.
- Configured the browser with the supplied project URL and publishable key, then verified that the interface loaded 10 books.

## Remaining limitations

- The type and permissions of the separate local import credential were not verified. Keep any privileged import credential local and out of browser code and Git history.
- The existing `anon` read policy makes book data readable to visitors. Review it before publishing if public read access is not intended.
- Import scripts need write access. No public write policy was added; configure a suitably restricted import method rather than granting unrestricted anonymous writes.
- No project license is present, and the source website's current reuse terms were not checked.
- This audit does not prove that the repository or its complete history is free of sensitive information; heuristic scans can miss secrets and personal data.

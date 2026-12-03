# Changelog

## 0.1.1 — 2026-12-03

- Fix the package description encoding so the plugin card shows readable Chinese.

## 0.1.0 — 2026-12-03

First public release.

- Per-session list of files recorded by `dsh-workspace-changes`.
- Diff preview for the latest record of each file.
- Quarantine with a per-batch `manifest.json`.
- Permanent delete behind an explicit confirmation.
- Loopback + same-origin Host endpoint with a narrow path allow-list.
- Refuses filesystem roots, `.git` metadata, quarantine folders, and directories.
- Live-only records, top-level sessions only, 500 files per batch.

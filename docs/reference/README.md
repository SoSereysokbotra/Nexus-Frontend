# Reference: what the data means

These files are **copies** from the data platform repository, `enterprise-data-lake`, taken at commit `7bbfe1f` (2026-12-16). The originals stay there.

**Don't edit them here.** If a definition changes, change it in `enterprise-data-lake`, copy the file again and update the commit above.

| File | Use it for | Original |
|---|---|---|
| [gold.md](gold.md) | Every column the business pages show, and what it means | `docs/data-dictionary/gold.md` |
| [spec-extract.md](spec-extract.md) | API endpoints (§7.6), metric definitions (§7.4.1), data quality (§8), pipelines (§9.1), platform metrics (§12.1), glossary (§19) | `docs/architecture/technical-specification.md` |
| [dq-rules/](dq-rules/) | Rule ids, severities and descriptions for the Quality page | `data-quality/rules/` |
| [platform-meta/](platform-meta/) | Fields and statuses of runs and rule results, for the Pipelines and Quality pages | `ingestion/metadata/sql/` |

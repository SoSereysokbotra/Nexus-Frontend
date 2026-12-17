# Frontend plan — Nexus data platform

**Status:** owner's decisions recorded on 2026-12-16. No frontend code exists yet.
**Rules for the code:** [FRONTEND_STANDARDS.md](../FRONTEND_STANDARDS.md).
**Section numbers** like §7.6 point to the data platform's specification. The parts we need are in [reference/spec-extract.md](reference/spec-extract.md).

## The short version

- We build a **read-only website that shows what the data platform knows**: is it healthy, and what do its Gold datasets say.
- It reads from one place, `data-api-service`. **That service is not built yet** (milestone M6, spec §7.6). The frontend is built first, on sample data, and connected when the service is ready.
- The spec limits this work to about 10% of the project's effort (§12.5), so the first version is eight pages and no more.

## Who it is for

| Person | Comes to find out | Area |
|---|---|---|
| Data engineer | Did last night's runs work? What failed, and why? | Platform |
| Business analyst | How much money came in? Which claims take long? | Business |
| Reviewer or interviewer | Does this platform really work end to end? | Both |

It isn't for insurance customers. A customer-facing website is out of scope (§1.3).

## Pages

### Version 1

| Page | Question it answers | Data API endpoint | Comes from |
|---|---|---|---|
| `/` Overview | Is everything healthy and fresh? | `/v1/platform/*`, `/v1/datasets` | `platform_meta`, Iceberg |
| `/pipelines`, `/pipelines/[runId]` | What ran, what failed, and why? | `/v1/platform/*` | `batch_runs`, `silver_runs`, Airflow |
| `/quality` | Which rules fail, and how many records are in quarantine? | `/v1/platform/*` | `dq_results` |
| `/datasets`, `/datasets/[name]` | What data exists, how fresh is it, and what does it mean? | `/v1/datasets` | Iceberg, data dictionary |
| `/revenue` | How much money did we receive each month? (Q2) | `/v1/revenue/monthly` | `gold.monthly_revenue_v2` |
| `/claims` | Which insurance gets the most claims, and how long do they take? (Q3, Q4) | `/v1/claims/analytics` | `gold.claims_analytics` |
| `/overdue` | Which payments are overdue, and for how long? (Q5) | `/v1/delinquency` | `gold.payment_delinquency` |
| `/customers/[id]` | Where does this customer stand? | `/v1/customers/{id}/360` | `gold.customer_360` |

### Version 2, if there is time

| Page | Waits for |
|---|---|
| `/streaming` | Prometheus and the Kafka and PostgreSQL exporters (M6) |
| `/policies` | An endpoint for `gold.policy_performance`, which §7.6 doesn't have |

### Not planned

- **Query page.** The spec lists one (§12.5), but the Data API has no SQL endpoint, and running SQL from a web page is a large security risk for a small gain. The spec already gives that job to Trino and Superset.
- **Buttons that start, stop or fix something.** Airflow does that.
- **Copies of Grafana charts.** The site links to Grafana for infrastructure details.

## How it fits together

```text
Browser  →  Next.js server  →  data-api-service  →  Trino (Gold)
            holds the key      checks the role       platform_meta
                                                     Airflow, Prometheus
```

The Data API uses API keys (§7.6). A key inside a browser page can be read by anyone, so a small server has to hold it. That is the reason for Next.js instead of a browser-only React app, and it still fits the spec's "thin React app".

| Choice | Decision |
|---|---|
| Framework | Next.js (App Router), React, strict TypeScript, Tailwind CSS. The same as Psara, so there is one way of working to learn. |
| Versions | Pinned when Phase 1 starts, in `package.json` and the lock file |
| Package tool | pnpm |
| Types | Generated from `contracts/data-api-v1.yaml` with `openapi-typescript` |
| Charts | Small SVG components of our own in `components/charts`. Lines and bars are the only forms we need. |
| Where it runs | On the laptop with `pnpm dev`, outside Docker. The Docker VM has 6 GiB, and the data platform needs all of it. |

## How frontend and backend stay out of each other's way

1. Both sides follow one contract file. It says what every answer looks like. The frontend writes it first, as `contracts/data-api-v1.yaml` in this repository. When work on `data-api-service` starts, it is copied to `contracts/data-api/` in `enterprise-data-lake`. From then on that one is the original, and the file here is a copy.
2. Until the real service exists, a small **stand-in server** (`mock-api/`) gives sample answers in exactly that shape. It marks every answer as sample data, and the site then shows a "Sample data" bar.
3. The site always calls one address, `DATA_API_URL`. Connecting the real service means changing that address and its key. The pages don't change, as long as the service follows the contract.

## Missing from the API

The spec describes these endpoints in one line each. The contract has to settle the following before a page is built on it.

| # | Needed | For |
|---|---|---|
| A1 | `/v1/platform/*` split into real endpoints: runs (list with filters, one run), rule results, open quarantine counts, stream status | Overview, Pipelines, Quality, Streaming |
| A2 | Freshness fields with one shape in every answer: `asOf`, `snapshotId`, `publishedAt` | Every page |
| A3 | Totals made by the API: revenue for the chosen period, claims per type, overdue amount per bucket | Revenue, Claims, Overdue |
| A4 | Excluded-record counts per dataset | Revenue, Claims |
| A5 | One paging shape with a total, plus sorting | Pipelines, Overdue |
| A6 | Column names, types and descriptions per dataset | Datasets |
| A7 | Statuses written as `enum` in the contract. The existing services use plain `string`, which gives the frontend no type safety. | All statuses |
| A8 | An endpoint for `gold.policy_performance` | Policies (version 2) |

A3 matters most. Percentiles and rates can't be added up in the browser, so without A3 the Claims page can't show a figure for all types together.

## Steps

Each step ends with something the owner can look at. The next one starts after that.

### Phase 0 — Write the contract
- Write `contracts/data-api-v1.yaml`, covering A1 to A7.
- Update the spec in `enterprise-data-lake` (§7.6, §12.5) with the owner's decisions below, and note that the frontend has its own repository (ADR-001 proposes one repository for everything).

**Done when** every version 1 page can be built from the contract without a guess.

### Phase 1 — Foundation
- Create the project here with the folders, `tokens.css` and all the checks of the standards, and add the CI job.
- Build the `ui` and `charts` components and show them on `/styleguide`.
- Build `AppShell`, the API client, and the stand-in server that follows the contract.
- Add a `CLAUDE.md` that sends every agent to the standards.

**Done when** a deliberate mistake for each automatic check makes CI fail, and the owner has approved `/styleguide`.

### Phase 2 — First page, completely
- Build `/pipelines` with every state: loading, empty, error, stale and success.

It comes first because `platform_meta` already holds real runs, and because it uses the table, filters, statuses and paging that every later page needs.

**Done when** the owner approves the look. The other pages follow it.

### Phase 3 — The rest of version 1
One page at a time: Overview, Quality, Datasets, Revenue, Claims, Overdue, Customer.

### Phase 4 — Connect to the real service
Needs `data-api-service` from M6.
- Point `DATA_API_URL` at the real service. The "Sample data" bar disappears by itself.
- Check at least one number on every business page against Trino.
- Stop Trino, and check that the pages show stale data or a clear error (failure F13).

**Done when** every page reads the real service, and every checked number matches to the cent.

### Phase 5 — Finish
- Accessibility, keyboard, three screen sizes, and screenshot tests.
- README section, and a place in the demo script.
- Version 2 pages, if there is time.

Phases 0 to 3 don't wait for the backend. Only Phase 4 does.

## The owner's decisions

Answered on 2026-12-16.

| # | Question | Decision |
|---|---|---|
| D1 | Which pages? | Platform pages **and** business pages |
| D2 | Do people log in? | **No login** in version 1. The site uses the `analyst` key, so personal data is always masked. |
| D3 | Query page? | **Dropped** |
| D4 | When does it start? | **Frontend first,** as visualization on sample data. It is connected when the backend is done. This replaces "built after M6" in the spec (§12.5). |
| D5 | Follow Psara if it gets a brand colour later? | **No.** It stays black, white and gray. |
| D6 | Name in the header | **Nexus-Data-Platform** |
| D7 | Where does the code live? | In its own folder and repository, **Nexus-Data-Platform-Frontend**, next to the data platform, not inside it |

## Risks

| Risk | What we do |
|---|---|
| The frontend grows and takes time from data engineering | Eight pages, 10% of the effort, and version 2 only if time allows |
| Pages built on sample data don't match the real service | The stand-in server uses the contract's generated types, and Phase 4 checks numbers against Trino |
| Black and gray make failures hard to see | UI-8 gives failures the only filled black box, with an icon and a word |
| The laptop runs out of memory | The frontend runs outside Docker; only the Data API, Trino, the catalog and the databases need to be up |

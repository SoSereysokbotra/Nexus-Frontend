# Extract from the technical specification

The sections the frontend needs, copied word for word from the data lake's `docs/architecture/technical-specification.md`. The section numbers are the original ones, and a reference to a section that isn't here is to the full document. Don't edit this file; see [README.md](README.md).

Where this extract and [PLAN.md](../PLAN.md) differ (pages, start date), PLAN.md holds the owner's newer decision.

### 1.3 Out of scope
- Real customer data. All business records are synthetic, and real PII is never loaded. Public datasets are used only for statistical calibration, optional seeding and reference data, and only after a licence and PII check (§13).
- Multi-currency accounting, tax or actuarial modelling.
- High availability of the local environment. Single-node Kafka and a single Spark worker are acceptable, and the documentation says so.
- Machine learning or predictive models.
- A customer-facing UI. The Spring Boot services expose APIs only. The management dashboard is for engineers (Section 12.5) and is capped at about 10% of effort.
- Full microservice concerns such as service discovery, an API gateway, distributed tracing across services and Kubernetes. The services are deliberately thin; the Data Engineering platform remains the focus.

---

### 2.1 Business questions → Gold datasets

| # | Business question | Answered by | Key metric definition |
|---|---|---|---|
| Q1 | How many customers have active insurance policies? | `gold.customer_360`, `gold.policy_performance` | A customer is *active* if they have ≥ 1 policy with `status = 'ACTIVE'` and `start_date ≤ as_of_date ≤ end_date` |
| Q2 | How much money did the company receive this month? | `gold.monthly_revenue_v2` | Sum of `amount` for payments received in the UTC month of `payment_date` (`status` `COMPLETED` or `REFUNDED`), minus the refunded ones among them. The source records no refund time, so a refund counts in the month its payment was received |
| Q3 | Which types of insurance generate the most claims? | `gold.claims_analytics` | Claim count and claim amount by `policy_type` and month of `filed_at` |
| Q4 | How long does it take to process a claim? | `gold.claims_analytics` | `processing_days = closed_at − filed_at`, where `closed_at` is the first time the claim reached `APPROVED`, `REJECTED` or `PAID`. Reported as average, p50 and p90 |
| Q5 | Which customers have overdue payments? | `gold.payment_delinquency` | A payment is *overdue* if `status IN ('PENDING','FAILED')` and `due_date < as_of_date`. Grouped into buckets of 1–30, 31–60, 61–90 and 90+ days |

These definitions are the **contract with the business**. Changing one requires a version bump of the Gold dataset (Section 7.4).

---

### 2.2 Users

| Persona | Needs | Interface |
|---|---|---|
| Business analyst | Trusted, documented Gold tables | Trino SQL, Superset |
| Data engineer (you) | Pipeline status, failures, data quality, lineage | Airflow UI, Grafana, Spark UI, management dashboard |
| Downstream application (e.g. a call-centre app) | Fast lookup of trusted customer data | `data-api-service` REST API |
| Interviewer / reviewer | A live end-to-end demonstration with evidence | Demo script (`docs/runbooks/demo.md`) |

---

### 7.4 Gold datasets

Every Gold dataset has an owner, a grain, a refresh schedule, a definition in the data dictionary and a **dataset version**. A breaking change to a definition creates `gold.<name>_v2` alongside v1.

| Dataset | Grain | Key columns | Refresh | Partition |
|---|---|---|---|---|
| `gold.customer_360` | 1 row per customer | `customer_id`, `full_name`, `email_masked`, `country_code`, `region`, `active_policy_count`, `total_annual_premium`, `lifetime_paid`, `outstanding_amount`, `overdue_amount`, `claim_count`, `total_claimed`, `last_payment_at`, `is_active_customer` | Daily | none |
| `gold.monthly_revenue_v2` | Month × `policy_type` | `revenue_month`, `policy_type`, `completed_payment_count`, `gross_revenue`, `refunds`, `net_revenue` | Daily (current month recomputed; closed months frozen after reconciliation) | none |
| `gold.monthly_revenue` (v1, superseded) | Month × `policy_type` | As v2, but `gross_revenue` counts `COMPLETED` payments only, so a refunded payment is subtracted without having been added | As v2 | none |
| `gold.claims_analytics` | Month × `policy_type` × `claim_type` | `claim_count`, `total_claimed`, `total_approved`, `approval_rate`, `avg_processing_days`, `p50_processing_days`, `p90_processing_days`, `open_claims` | Daily | `filed_month` |
| `gold.policy_performance` | Month × `policy_type` | `active_policies`, `new_policies`, `lapsed_policies`, `premium_written`, `claims_paid`, `loss_ratio` (= claims_paid / premium_earned). From M4, `new_policies` and `lapsed_policies` are counted from `silver.policy_events`, which captures *when* each transition happened rather than comparing daily snapshots | Daily | none |
| `gold.payment_delinquency` | 1 row per overdue payment, as of a date | `as_of_date`, `customer_id`, `policy_id`, `payment_id`, `amount`, `days_overdue`, `aging_bucket` | Daily snapshot | `as_of_date` |

Gold builds **join across source systems**: customers ↔ policies ↔ payments ↔ claims. This is where the integration value appears. Orphans (Section 8.3) are excluded from joined metrics and counted in a DQ metric, never silently dropped.

**Publishing pattern:** Gold tables are written with `INSERT OVERWRITE` (or `MERGE`) in a single Iceberg commit, **after** the DQ gate passes. Readers therefore never see a half-built table. If the gate fails, the previous snapshot stays live.

#### 7.4.1 Gold column definitions (v1, decided for M3)

The table above names the columns; this section says what each one means. These definitions are part of the contract with the business (§2.1), so a later change to one is a new dataset version.

**Common rules**
- Every dataset is computed **as of a date**, `as_of_date`: a job parameter, by default the current UTC date, so a build and its reconciliation use the same day.
- A record the source deleted (`_is_deleted`) is not counted as a customer, policy, payment or claim. Lookups (a payment's or claim's policy type, a country's region) use every Silver row, deleted or not, because the payment or claim happened either way. Quarantined records are not in Silver, so they are in no Gold number.
- A row whose logical reference is missing from Silver (an orphan, §8.3) is left out of every metric that needs that reference, and the job counts it in its summary.
- Months are UTC months, stored as their first day. Money is `decimal(18,2)`, ratios are `decimal(10,4)` and day counts are `decimal(10,2)`.

**Shared terms**

| Term | Definition |
|---|---|
| Annual premium | `premium_amount ×` periods per year: `MONTHLY` 12, `QUARTERLY` 4, `ANNUAL` 1 |
| Active policy on a day *d* (Q1) | `status = 'ACTIVE'` and `start_date ≤ d ≤ end_date` |
| Coverage period | From `start_date` to `end_date`. A `LAPSED` or `CANCELLED` policy is covered until the day before it ended, taken as `date(updated_at) − 1 day` until `silver.policy_events` dates every transition (M4). A `PENDING` policy has no coverage. Coverage never runs past `as_of_date`. |
| Received payment | `status IN ('COMPLETED', 'REFUNDED')`, dated by `payment_date` (as in `monthly_revenue_v2`) |
| Processing days (Q4) | `closed_at − filed_at` in days, fractional |
| p50, p90 | Exact percentiles with linear interpolation between ranks |

**`gold.customer_360`** — one row per customer. Payments and claims are matched on their own `customer_id`.

| Column | Definition |
|---|---|
| `full_name` | `first_name` + a space + `last_name` |
| `email_masked` | The first character of the local part, `***`, then `@` and the domain (`j***@example.com`); null when there is no email |
| `region` | From `silver.country_region`; null when the country is unknown |
| `active_policy_count` | Active policies on `as_of_date` |
| `total_annual_premium` | Sum of the annual premium of those policies |
| `lifetime_paid` | Sum of `amount` of `COMPLETED` payments: money received and kept |
| `outstanding_amount` | Sum of `amount` of `PENDING` and `FAILED` payments |
| `overdue_amount` | The part of `outstanding_amount` that is overdue on `as_of_date` (Q5) |
| `claim_count`, `total_claimed` | The customer's claims, and the sum of their `claim_amount` |
| `last_payment_at` | The latest `payment_date` of a received payment |
| `is_active_customer` | `active_policy_count ≥ 1` (Q1) |

**`gold.claims_analytics`** — one row per filing month (`filed_month`), `policy_type` and `claim_type`. The policy type is the claim's policy's; a claim on an unknown policy is an orphan.

| Column | Definition |
|---|---|
| `claim_count`, `total_claimed` | Claims filed, and the sum of their `claim_amount` |
| `total_approved` | Sum of `approved_amount` (claims that have one) |
| `approval_rate` | Claims `APPROVED` or `PAID` ÷ claims decided (`APPROVED`, `PAID` or `REJECTED`); null when none is decided |
| `avg_processing_days`, `p50_processing_days`, `p90_processing_days` | Over the group's closed claims (Q4); null when none is closed |
| `open_claims` | The group's claims with no `closed_at` |

**`gold.policy_performance`** — one row per month and `policy_type`, from the first month with coverage to the month of `as_of_date`.

| Column | Definition |
|---|---|
| `active_policies` | Policies whose coverage period overlaps the month |
| `new_policies` | Policies whose `start_date` is in the month, `PENDING` ones excluded |
| `lapsed_policies` | `LAPSED` policies whose `date(updated_at)` is in the month |
| `premium_written` | Sum of the annual premium of the month's new policies |
| `premium_earned` | Sum over policies of annual premium × days of coverage in the month ÷ 365 |
| `claims_paid` | Sum of `approved_amount` of claims whose `PAID` event (`silver.claim_status_events`) is in the month |
| `loss_ratio` | `claims_paid ÷ premium_earned`; null when nothing was earned |

**`gold.payment_delinquency`** — one row per overdue payment on `as_of_date` (Q5), in the `as_of_date` partition; a run replaces only its own day.

| Column | Definition |
|---|---|
| `days_overdue` | `as_of_date − due_date`, in days |
| `aging_bucket` | `1-30`, `31-60`, `61-90` or `90+` |

---

### 7.6 Data API service (Spring Boot, M6; ADR-022)

`data-api-service` makes Gold data usable by **applications**, not only by analysts writing SQL.

| Endpoint | Returns | Backed by |
|---|---|---|
| `GET /v1/customers/{id}/360` | One customer's Customer 360 record | `gold.customer_360` |
| `GET /v1/revenue/monthly?from=&to=&policyType=` | Monthly revenue series | `gold.monthly_revenue_v2` |
| `GET /v1/claims/analytics?month=&policyType=` | Claims KPIs | `gold.claims_analytics` |
| `GET /v1/delinquency?asOf=&bucket=&page=` | Overdue payments, paged | `gold.payment_delinquency` |
| `GET /v1/datasets` | Catalogue of Gold datasets: description, owner, freshness, version | Iceberg catalog + `platform_meta` |
| `GET /v1/platform/*` | Pipeline runs, DQ results, streaming lag, alerts (dashboard backend) | `platform_meta`, Airflow REST API, Prometheus HTTP API |

**Design rules**
- **Read-only.** It queries Trino over JDBC with a read-only Trino user restricted to Gold, plus `platform_meta`. It never writes to the lake.
- **Every response carries data freshness** (`asOf`, the Gold snapshot ID and the last successful publish time), so callers know how current the data is.
- **Security:**
  - Spring Security with API keys mapped to roles.
  - `analyst` sees masked PII, which is the Gold default.
  - `support_agent` may see the unmasked email in `/360`, which is read from Silver through a separate, audited query.
  - Every PII access is logged.
- **Performance:**
  - Responses are cached (Caffeine) with a TTL aligned to the Gold refresh schedule.
  - The cache is invalidated when a new Gold snapshot is published.
  - Target: `/360` p95 < 300 ms on a warm cache and < 2 s on a cold one (Trino), measured and reported.
- **Failure:** if Trino is unavailable, the service returns cached data with a `Warning: stale` header where possible, or `503`. It never returns partial results.
- **Contract:** an OpenAPI spec in `contracts/data-api/`.

---

## 8. Data quality

### 8.1 Framework
Rules are declared in YAML (`data-quality/rules/<entity>.yaml`) and run by a small PySpark rule engine in `processing/common/dq/` (ADR-009). Each rule has an `id`, `entity`, `expression` or check type, `severity` (`error` → quarantine, `warn` → flag and count) and `description`.

Check types as built: `not_null`, `regex` and `expr` judge one row and can quarantine it. `unique` and `exists_in` judge a value against other rows or a reference table; they are **counted and reported, never quarantined**. A counted check can take a `where` condition that limits the rows it looks at (CUS-005 uses `where: NOT _is_deleted`), and a null key is never a duplicate of another null.

Example:

```yaml
- id: CUS-002
  entity: customers
  check: regex
  column: email
  pattern: '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  allow_null: true
  severity: error
  description: Email must be a valid address after normalization
```

### 8.2 Initial rule catalog

| ID | Entity | Rule | Severity |
|---|---|---|---|
| CUS-001 | customers | `customer_id`, `first_name`, `last_name`, `registration_date` not null | error |
| CUS-002 | customers | Email valid format (after trim + lowercase), when present | error |
| CUS-003 | customers | Age at `registration_date` between 18 and 110; `date_of_birth` not in the future | error |
| CUS-004 | customers | `country_code` in the ISO 3166 list | warn |
| CUS-005 | customers | Email unique among non-deleted customers | warn |
| POL-001 | policies | `premium_amount > 0` | error |
| POL-002 | policies | `end_date >= start_date` | error |
| POL-003 | policies | `policy_type`, `status`, `billing_frequency` in the allowed enums | error |
| POL-004 | policies | `customer_id` exists in `silver.customers` | warn (orphan rule, Section 8.3) |
| PAY-001 | payments | `amount > 0` | error |
| PAY-002 | payments | `currency = 'USD'` | error |
| PAY-003 | payments | `payment_date` not null when `status = 'COMPLETED'` | error |
| PAY-004 | payments | `policy_id` exists in `silver.policies` | warn (orphan rule) |
| CLM-001 | claims | `claim_amount > 0` | error |
| CLM-002 | claims | `approved_amount <= claim_amount`, when present | error |
| CLM-003 | claims | `incident_date <= filed_at` | error |
| CLM-004 | claims | `status_history` is a valid lifecycle sequence | warn |
| EVT-001 | policy_events | `event_id` unique (duplicates dropped and counted, not quarantined) | warn |
| EVT-002 | policy_events | `event_type` + `event_version` known to the contract; payload matches that version's schema | error |
| EVT-003 | policy_events | Transition is valid for the policy state machine (`oldStatus → newStatus`) | warn |
| EXT-001 | external files | Header and column types match the dataset contract (whole file rejected otherwise) | error |
| EXT-002 | country_region | `country_code` unique and in ISO 3166 | error |
| ALL-001 | all | Record conforms to the contract types (castable) | error |

### 8.3 Cross-system orphans
Because the sources are independent and arrive at different times, a policy can legitimately reach the lake before its customer. Orphan rules are therefore `warn` and work as follows:
1. Load the record into Silver with `_dq_orphan = true`.
2. Re-check flagged records on every run.
3. If a record is still orphaned after **24 h**, raise it to the DQ report and an alert. It is never deleted.

### 8.4 Quarantine record format

| Column | Description |
|---|---|
| `_record_id`, `_batch_id`, `_source_system`, `_source_entity` | Lineage |
| `record` | The original record as JSON |
| `failed_rules` | `ARRAY<STRING>` of rule IDs |
| `failure_reasons` | `ARRAY<STRING>`, human-readable |
| `quarantined_at` | Timestamp |
| `resolution_status` | `OPEN`, `FIXED_AT_SOURCE`, `ACCEPTED`, `IGNORED` |

If a corrected version of the record arrives from the source later, with a higher `_source_version`, it passes DQ, enters Silver, and the quarantine row is marked `FIXED_AT_SOURCE`.

### 8.5 DQ gate (circuit breaker)
For each batch and entity: if the `error`-severity rejection rate is **> 5%** (configurable), the run **fails before Gold publishes** and an alert fires. This prevents a broken source from publishing misleading business numbers.

### 8.6 DQ outputs
- `platform_meta.dq_results`: one row per (run, rule) with pass and fail counts.
- Prometheus metrics (Section 12).
- A Grafana "Data Quality" dashboard showing valid %, duplicate %, missing required %, rejected count and the top failing rules. This matches the dashboard example in project.md.

---

### 9.1 DAGs

| DAG | Schedule | Tasks |
|---|---|---|
| `ingest_crm_customers` | Hourly | extract → land Bronze → register batch |
| `ingest_policy_policies` | Hourly | same |
| `ingest_claims` | Hourly | same (M1: directly from MongoDB; from M2: through the Claims API with paging, rate-limit handling and resumable cursor) |
| `ingest_payments_batch` | Hourly (**M1–M3 only**, disabled at M4) | same |
| `ingest_external_files` | Every 15 min (sensor on the landing zone) | detect new files → checksum dedupe → validate → land in Bronze → archive or reject |
| `build_silver` | Triggered by Bronze assets (data-aware scheduling) | per entity: transform → DQ → merge → quarantine |
| `publish_gold` | Daily 02:00 UTC | wait for Silver freshness → build Gold → DQ gate → publish → reconciliation checks |
| `lake_maintenance` | Daily 04:00 UTC | compaction, expire snapshots, orphan files, clean staging |
| `streaming_healthcheck` | Every 5 min | for both streams (`stream_payments_cdc`, `stream_policy_events`): check the last progress time, connector status and consumer lag; alert or restart |
| `backfill_entity` | Manual, parameterized | re-ingest or rebuild for a given entity and time window |

---

### 12.1 Metrics

| Metric (Prometheus) | Type | Labels | Source |
|---|---|---|---|
| `edl_ingest_records_total` | counter | source, entity | Extractors (via Pushgateway) |
| `edl_ingest_bytes_total` | counter | source, entity | Extractors |
| `edl_batch_duration_seconds` | histogram | pipeline, stage | Extractors, Spark jobs |
| `edl_pipeline_last_success_timestamp` | gauge | pipeline | All pipelines; used for freshness alerts |
| `edl_dq_records_total` | counter | entity, rule_id, outcome | DQ engine |
| `edl_quarantine_open` | gauge | entity | DQ engine |
| `edl_stream_event_latency_seconds` | histogram | stream | Streaming job: `ingested_at − source ts_ms` |
| `kafka_consumergroup_lag` | gauge | topic, group | kafka-exporter |
| `pg_replication_slots_*` | gauge | slot | postgres_exporter |
| Spark executor / task failures | — | — | Spark PrometheusServlet |
| Airflow DAG and task metrics | — | — | Airflow StatsD → statsd-exporter |
| Object storage capacity | gauge | bucket | Storage metrics endpoint |
| `http_server_requests_seconds` | histogram | service, uri, status | Spring Boot services (Micrometer) |
| `hikaricp_connections_*`, `jvm_memory_*`, `jvm_gc_*` | gauge | service | Spring Boot services |
| `edl_outbox_events_total` | counter | event_type | `policy-service` |
| `edl_api_extract_retries_total` | counter | source, reason (`429`, `5xx`, timeout) | Claims extractor |
| `edl_data_api_cache_hit_ratio` | gauge | endpoint | `data-api-service` |

---

### 12.5 Management dashboard (deferred; about 10% of effort)
An engineer-facing web UI that reads **only real data** from Prometheus, `platform_meta`, the Iceberg catalog and the Airflow REST API, with these pages:
- Overview
- Pipelines
- Data Lake Explorer
- Data Quality
- Streaming
- Query

**Backend:** `data-api-service` (§7.6, `/v1/platform/*` and `/v1/datasets`). It is built in M6 regardless, so the dashboard needs no separate backend.

**Frontend:** a thin React app, built after M6 only if time allows. Until then, Grafana covers the need.

---

## 19. Glossary

| Term | Meaning |
|---|---|
| CDC | Change data capture: streaming row-level changes from a database's transaction log |
| LSN | Log sequence number: PostgreSQL's position in the write-ahead log, which orders changes |
| WAL | Write-ahead log |
| Replication slot | Postgres object that retains WAL until a consumer (Debezium) confirms it has read it |
| Medallion | Bronze (raw) → Silver (clean) → Gold (business) layering |
| Watermark (batch) | Highest `updated_at` already ingested for a source entity |
| Watermark (streaming) | Spark's event-time threshold for late data |
| Idempotent | Running an operation more than once has the same effect as running it once |
| DLQ | Dead-letter queue: where unprocessable messages go, so they can be inspected |
| Quarantine | Lake area holding records that failed DQ, with reasons |
| AQE | Adaptive Query Execution: Spark's runtime plan optimization |
| SCD2 | Slowly changing dimension Type 2: history kept as versioned rows |
| Transactional outbox | Pattern where a service writes its business change and an event row in the same database transaction; a CDC tool then publishes the event, avoiding lost or phantom events |
| Outbox Event Router | Debezium transform that turns outbox-table rows into clean business events on Kafka |
| Keyset pagination | Paging by "after this sort key" (a cursor) instead of `OFFSET`; stable while data changes |
| Flyway | Database migration tool that versions schema changes as ordered SQL scripts |
| Actuator / Micrometer | Spring Boot's health/management endpoints and metrics library (exports to Prometheus) |

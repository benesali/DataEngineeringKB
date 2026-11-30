# Naming Conventions

Consistent naming makes a data platform navigable without documentation. Inconsistent naming forces everyone to memorize exceptions.

This page describes **conventions that work on any platform** (warehouse, lakehouse, dbt, Spark, cloud or on-premises). The examples are illustrations: what matters is that your team **picks one convention, writes it down and enforces it**, not which exact prefix you choose.

## Principles

1. **Names describe what an object *is*, not how it was built.** `customer` or `dim_customer`, not `etl_output_v2_final`.
2. **One convention per layer and platform.** Mixed styles inside one layer are worse than any single imperfect style.
3. **Encode information once.** If the layer is already in the schema (`silver.customer`), don't repeat it in the table name (`silver.silver_customer`).
4. **Names should be predictable.** A new colleague should be able to guess the name of the table that holds orders.
5. **Prefer words over abbreviations**, except for a short, documented list (`id`, `sk`, `bk`, `dt`).
6. **Avoid encoding temporary facts**: no dates of creation, no developer names, no `_new`, `_old`, `_final`, `_v2` in production objects (see [Versioned names](#versioned-and-temporary-objects)).

## Where to put the information: schema, prefix or suffix?

| Option | Example | Works well when |
|---|---|---|
| **Schema carries the layer/domain** | `silver.customer`, `sales.order` | Your platform supports schemas cheaply (most do). Names stay short. |
| **Prefix carries the object type** | `dim_customer`, `fact_sales` | You mix object types in one schema, or the tool (e.g. dbt) lists objects flat. |
| **Prefix carries the layer** | `stg_crm_account`, `int_orders` | A single schema/namespace holds everything (some BI tools, small projects). |
| **Suffix carries a technical role** | `customer_history`, `orders_snapshot` | Variants of the same entity (history, snapshot, archive). |

Pick the option your platform handles best and use it **consistently**. Combining a layer schema *and* a type prefix is fine (`gold.dim_customer`); repeating the same information twice is not.

## Tables and views

| Kind of object | Typical pattern | Example |
|---|---|---|
| Source-aligned / staging | `stg_{source}_{entity}` or schema `staging` | `stg_crm_account` |
| Dimension | `dim_{entity}` | `dim_customer`, `dim_product` |
| Fact | `fact_{process}` | `fact_sales`, `fact_order_line` |
| History / SCD2 table | `{entity}_history` | `customer_history` |
| Snapshot (periodic copy) | `{entity}_snapshot` | `inventory_snapshot` |
| Bridge / link table | `bridge_{a}_{b}` | `bridge_customer_segment` |
| Aggregate | `agg_{grain}_{measure}` | `agg_daily_sales_by_region` |
| View for reporting | `v_{purpose}` or schema `reporting` | `v_sales_current_month` |

Naming rules:

- **Singular or plural - choose one.** Both work; mixing them does not (`customer` + `orders` is the classic mistake).
- **Name the entity in business language**, not the source system's table code (`customer`, not `kna1`).
- **Name facts after the business process or event** (`order_line`, `payment`), dimensions after the thing described (`customer`, `product`).
- **Name by grain when it is not obvious**: `fact_sales_daily` vs `fact_sales_transaction`.

## Columns

| Purpose | Convention | Examples |
|---|---|---|
| Surrogate key | `{entity}_sk` (or `{entity}_key`) | `customer_sk` |
| Business / natural key | `{entity}_bk` or `{entity}_code` | `customer_bk` |
| Source-system identifier | `{entity}_id` | `customer_id` |
| Foreign key | same name as the referenced key | `customer_sk` in `fact_sales` |
| Boolean | `is_` / `has_` prefix | `is_active`, `has_children` |
| Date (no time) | `{event}_date` | `order_date` |
| Timestamp | `{event}_at` or `{event}_ts` | `created_at`, `updated_at` |
| Amount / quantity | name the unit or currency when ambiguous | `amount_eur`, `weight_kg` |
| Validity period (SCD2) | `valid_from`, `valid_to` | `valid_from` |
| Current-row flag (SCD2) | `is_current` | `is_current` |

Rules that hold on every platform:

- **Same concept, same name, everywhere.** If it is `customer_id` in one table, it is not `cust_no` in another.
- **Keep the same data type** for the same concept across tables.
- **Don't prefix columns with the table name** (`customer.customer_name` is redundant; `name` or `customer_name` is a style choice - pick one).
- **Avoid reserved words and spaces**; they force quoting everywhere.
- **Units belong in the name or the documentation**, never only in someone's head.

### Technical / audit columns

Most platforms add technical columns to every table. Use **one fixed set of names and a clear marker** so they are never confused with business columns. Common choices:

| Purpose | Common names |
|---|---|
| Row created | `created_at`, `_created_at`, `etl_created_at` |
| Row last changed | `updated_at`, `_updated_at`, `etl_updated_at` |
| Soft delete | `is_deleted`, `_is_deleted`, `deleted_at` |
| Load / batch identifier | `load_id`, `batch_id`, `_ingestion_id` |
| Source of the row | `source_system`, `_source` |
| Row hash for change detection | `row_hash`, `_row_hash` |

A leading underscore or a shared prefix (`etl_`, `sys_`) is a simple way to mark them; choose one marker and apply it to the whole platform.

## Schemas, databases and layers

Use schemas (or databases/catalogs) to separate concerns:

| Purpose | Common names |
|---|---|
| Source-aligned, unprocessed data | `bronze`, `raw`, `landing`, `staging` |
| Cleaned, conformed data | `silver`, `cleansed`, `core` |
| Business-ready, served data | `gold`, `mart`, `analytics`, `reporting` |
| One business domain | `sales`, `finance`, `logistics` |
| Framework, audit and logging objects | `meta`, `audit`, `etl`, `ops` |
| Temporary / sandbox work | `sandbox`, `scratch` |
| Point-in-time copies for rollback | `backup`, `archive` |

Domain-oriented layouts (one schema per business domain) and layer-oriented layouts (one schema per medallion layer) are both valid; many teams use **layer for the platform and domain inside the layer** (`silver.sales_order`). See [Medallion Architecture](../medallion-architecture/index.md) and [Data Mesh](../data-mesh/index.md).

## Pipelines, jobs and procedures

- **Top-level (entry) pipelines or DAGs carry a shared prefix or suffix** that distinguishes them from sub-pipelines: `pl_`, `dag_`, `job_` - pick one and apply it everywhere.
- **Names encode the verb and the target**: `load_dim_customer`, `ingest_crm_account`, `export_orders_to_sftp`. A name like `load_data_001` is not navigable.
- **Use a small, fixed set of verbs**: `ingest`/`extract`, `load`, `transform`, `publish`/`export`, `validate`, `cleanup`. The verb tells you what kind of object you are looking at.
- **Sub-pipelines and helpers are visibly different**: a different prefix or a `sub_`/`_child` marker, so the hierarchy is clear in a flat list.
- **Schedules and triggers** are named after the thing they start and the cadence: `trg_daily_sales_0200`.
- **Notebooks and scripts**: `{layer}_{action}_{entity}` (`silver_clean_customer`) - the same logic as for tables.

## File and object-storage naming

| File type | Pattern | Example |
|---|---|---|
| Raw data file (batch) | `{source}_{entity}_{YYYYMMDD}.{ext}` | `crm_account_20260807.csv` |
| Raw data file (batch within a day) | `{source}_{entity}_{YYYYMMDD_HHMMSS}.{ext}` | `orders_20260807_143022.json` |
| Folder layout in a lake | `{layer}/{source}/{entity}/{yyyy}/{mm}/{dd}/` | `bronze/crm/account/2026/08/07/` |
| Change / release script | `{ticket-id}_{short_description}.{ext}` | `PROJ-1042_add_customer_segment.sql` |
| Notebook | `{layer}_{action}_{entity}.ipynb` | `silver_clean_customers.ipynb` |

- **Use ISO dates (`YYYYMMDD`, `YYYY-MM-DD`)** so names sort chronologically.
- **Lowercase and no spaces** in storage paths: object stores are case-sensitive and spaces cause escaping bugs.
- **Partition-style folders (`year=2026/month=08/`)** are recognised automatically by Spark and many query engines.

## Versioned and temporary objects

| Situation | Better approach | Avoid |
|---|---|---|
| Breaking change to a published table | Create a new object with a meaningful suffix (`customer_v2`) **and** a deprecation plan for the old one; or use views to keep the contract stable | `customer_new`, `customer_final2` |
| Safety copy before a risky change | A `backup` schema and a documented pattern: `{schema}_{table}_{owner}_{YYYYMMDD}` | `customer_copy`, `customer_old` |
| Experiments | `sandbox` / `scratch` schema, cleaned up regularly | Production schema |
| Temporary tables inside a job | Prefix `tmp_` and drop at the end of the run | Leaving them behind |

## dbt model naming

dbt convention: the prefix tells you which layer and what kind of model it is.

| Prefix | Layer | Purpose |
|---|---|---|
| `stg_` | Staging (bronze to silver) | 1-to-1 source tables; rename, cast, minimal logic |
| `int_` | Intermediate | Multi-source joins; business logic; not directly consumed |
| `dim_` | Mart dimension | Final dimension table in the star schema |
| `fact_` | Mart fact | Final fact table |
| `agg_` | Aggregate | Pre-computed summaries on top of facts |
| `rpt_` | Report | Report-specific views; often one-off |

```text
stg_crm_account       <- source=crm, entity=account
stg_erp_order_line    <- source=erp, entity=order_line
int_customer_lifetime <- intermediate calculation
dim_customer
fact_sales
agg_daily_sales_by_region
```

## Case style

| Style | Example | Common in |
|---|---|---|
| `snake_case` | `customer_name` | Python, Spark, dbt, Databricks, BigQuery, Snowflake, PostgreSQL |
| `PascalCase` | `CustomerName` | SQL Server and .NET stacks, SSAS/Power BI models |
| `camelCase` | `customerName` | REST APIs, JSON schemas, JavaScript |
| `UPPER_SNAKE_CASE` | `CUSTOMER_NAME` | Legacy Oracle, some ETL tools, constants |

**Recommendation:** pick one style per layer and enforce it. Mixing styles inside a layer (some columns `PascalCase`, some `snake_case`) is the worst outcome.

- Lowercase `snake_case` is the safest default: it needs no quoting on case-insensitive and case-sensitive engines alike.
- Match the conventions of the engine you build on. If your team has a long `PascalCase` history on SQL Server, keep it there; don't mix it into Spark/dbt layers.
- The critical rule is **consistency within a platform**, not uniformity across platforms.

## Anti-patterns

| Anti-pattern | Why it hurts | Instead |
|---|---|---|
| Source-system codes as names (`t001`, `kna1`) | Nobody outside the source team understands them | Business names in silver and gold |
| Numbers as meaning (`load_001`, `table2`) | Impossible to find, impossible to review | Verb + target |
| Developer names or initials in production objects | Ownership changes; names rot | Ownership in metadata or a catalog |
| Dates of creation in permanent names | Looks like a snapshot, isn't | Use a snapshot table with a date column |
| Different names for the same concept | Joins and lineage become guesswork | One glossary term, one column name |
| Hungarian notation (`tblCustomer`, `vwSales`) | Redundant; types are in the catalog | Prefix only when it carries meaning (`dim_`, `fact_`) |

## Make it stick

- **Write the convention down** on one page and link it from the repository README.
- **Enforce it automatically**: a linter or CI check on object names (SQLFluff rules, dbt naming tests, a simple regex in the deployment pipeline).
- **Review names in pull requests** as carefully as logic.
- **Record exceptions**, with a reason, instead of letting them accumulate silently.
- **Keep a glossary** of business terms and their approved column names; link it from the catalog.

See also: [Idempotency](idempotency.md), [Data Quality](data-quality.md) and [Documentation Standards](documentation.md).

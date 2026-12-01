# Data Contracts

## What is a data contract?

"Data as a product" is aspirational until there is a mechanism that enforces it. A **data
contract** is that mechanism: a formal, versioned specification — typically YAML — that encodes
everything a consumer needs to depend on a data product.

```yaml
# example data contract (simplified)
name: payments.transactions
version: 2.1.0
owner: payments-domain-team
sla:
  freshness: 1h
  availability: 99.9%
schema:
  - name: transaction_id
    type: string
    nullable: false
  - name: amount
    type: decimal(18,2)
    nullable: false
  - name: currency_code
    type: string
    nullable: false
  - name: processed_at
    type: timestamp
    nullable: false
quality:
  completeness: 99.5%
  null_rate_transaction_id: 0%
retention: 3 years
access: payments-consumers group
```

## What a contract specifies

| Element | What it encodes |
|---|---|
| **Schema** | Field names, types, nullable constraints |
| **Quality SLAs** | Freshness, completeness thresholds, allowed null rates |
| **Retention** | How long data is kept and at what granularity |
| **Access terms** | Who can consume it and under what conditions |
| **Versioning** | Semantic version — consumers know when to expect breaking changes |
| **Owner** | Accountable team for this product |

## The contract as source of truth

The key architectural insight: the contract is the **source of truth**, not the pipeline code.
Everything derives from it:

```
Data Contract (YAML spec)
  ├──► DDL (table definition auto-generated from schema)
  ├──► Quality tests (assertions auto-generated from SLAs)
  ├──► CI/CD pipeline (validate contract on deploy)
  └──► Catalog entry (discoverability auto-populated from metadata)
```

A change to the contract is a change to the product's interface — it requires versioning and
consumer notification, the same as an API change in software.

## What contracts change

Without contracts, "data as a product" means: *we try to keep this data good and hope consumers
find it.* With contracts, a data product either passes its contract validation or it does not.
This makes quality **testable and automated**, not aspirational.

| Without contracts | With contracts |
|---|---|
| Quality is informal ("we try") | Quality is specified and validated in CI/CD |
| Schema changes are discovered by consumers breaking | Schema changes trigger versioning and consumer notification |
| Consumers don't know what to depend on | Consumers have a stable, versioned interface |
| Discoverability requires talking to the producing team | Catalog is auto-populated from contract metadata |

## Data contracts and the Gold layer

In a data mesh + medallion setup, the data contract lives on the **Gold layer output** — the
boundary where a domain publishes its data product to be consumed by other domains. See
[Data Mesh vs Medallion](vs-medallion.md) for how this fits.

## A standard format: the Open Data Contract Standard (ODCS)

The simplified YAML at the top of this page shows the idea. In practice use a **shared, open format**, so that tools and teams read the same document. The [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) (ODCS) is an open, platform-agnostic YAML standard maintained by the Bitol project (Apache-2.0 licensed). The examples in its repository use `apiVersion: v3.2.0`.

| Section | What it holds |
|---|---|
| `kind`, `apiVersion` | Document type and standard version |
| `id`, `version`, `status` | Identity, semantic version, lifecycle (for example `active`) |
| `domain`, `dataProduct` | Where the contract belongs in the mesh |
| `description` | `purpose`, `limitations`, `usage` |
| `schema` | Objects (tables) and their `properties` (columns) |
| `servers` | Where the data physically lives |
| `slaProperties` | Service levels (see below) |
| `quality` | Rules, on a whole object or on one property |
| `team`, `support`, `roles` | Owner, contact channels, access roles and approvers |
| `customProperties`, `tags` | Extensions |

Two details matter for the [logical and physical](logical-and-physical.md) discussion: every property can carry both a **`logicalType`** (what the value *means*, for example `number`) and a **`physicalType`** (how a particular platform stores it, for example `decimal(18,2)`).

## SLAs in the contract

Service levels are written as `slaProperties`. Each item has a `property`, a `value`, an optional `unit`, and optionally the `element` (table or column) it applies to and a `driver` (why the level exists, for example `regulatory` or `analytics`). The ODCS example uses these properties:

| `property` | Meaning | Example for a payments product |
|---|---|---|
| `latency` | Delay between an event and its availability | `1 d`: business day D is available on D+1 |
| `frequency` | How often the data is refreshed | `1 d`: one refresh per day |
| `timeOfAvailability` | Time of day the data is ready | `06:00+01:00`, driver `regulatory` |
| `retention` | How long data is kept | `7 y` |
| `generalAvailability`, `endOfSupport`, `endOfLife` | Lifecycle dates of the contract version | Announce an end of support before retiring a version |

**SLA or SLO?** A *service level objective* is a target the producing team sets and measures; an *agreement* adds consequences. Many teams write targets as SLOs inside the contract and treat them as an SLA only where a business owner or regulator depends on them. Whichever word you use: **a service level that is not measured automatically is a wish.**

## Example: a banking payments contract

The contract below belongs to the `settled_payment` data product of the fictional *Northwind Bank*. It follows the structure of the ODCS example. It was loaded and checked with the policy script on the [Governance and Tooling](governance-tooling.md) page.

```yaml
kind: DataContract
apiVersion: v3.2.0
id: 7d3a5c1e-5e0b-4c7e-9b1f-2f6f3e4b8a10
domain: payments
dataProduct: settled_payment
version: 2.1.0
status: active

description:
  purpose: Settled card and transfer payments for finance, fraud analytics and regulatory reporting.
  limitations: Contains only payments in status SETTLED. Authorisations are published in card_authorisation_event.
  usage: Daily settlement reconciliation, fraud analytics, regulatory reports.

schema:
  - id: settled_payment_obj
    name: settled_payment
    physicalName: gold.settled_payment
    physicalType: table
    businessName: Settled payment
    description: One row per settled payment.
    tags: ['payments', 'finance']
    properties:
      - id: payment_id_prop
        name: payment_id
        primaryKey: true
        primaryKeyPosition: 1
        businessName: Payment identifier
        logicalType: string
        physicalType: varchar(36)
        required: true
        description: Unique identifier of the payment in the payments system.
        classification: internal
        quality:
          - metric: nullValues
            mustBe: 0
            description: Every payment has an identifier.
            dimension: completeness
            type: library
            severity: error
            schedule: 0 6 * * *
            scheduler: cron
      - id: amount_prop
        name: amount
        businessName: Amount
        logicalType: number
        physicalType: decimal(18,2)
        required: true
        description: Settled amount in the currency of the payment. Always positive; reversals are separate rows.
        classification: confidential
      - id: currency_code_prop
        name: currency_code
        businessName: Currency
        logicalType: string
        physicalType: char(3)
        required: true
        description: ISO 4217 currency code.
        classification: internal
      - id: debtor_iban_prop
        name: debtor_iban
        businessName: Debtor account (IBAN)
        logicalType: string
        physicalType: varchar(34)
        required: true
        description: IBAN of the paying account. Masked for users without the compliance role.
        classification: restricted
      - id: booking_date_prop
        name: booking_date
        businessName: Booking date
        logicalType: date
        physicalType: date
        required: true
        description: Date the payment was posted to the account.
        classification: internal
      - id: value_date_prop
        name: value_date
        businessName: Value date
        logicalType: date
        physicalType: date
        required: true
        description: Date from which the amount counts for interest.
        classification: internal
    quality:
      - metric: rowCount
        mustBeGreaterThan: 0
        description: The product is never published empty.
        dimension: completeness
        type: library
        severity: error
        schedule: 0 6 * * *
        scheduler: cron

slaProperties:
  - property: latency
    value: 1
    unit: d
    element: settled_payment.booking_date
  - property: frequency
    value: 1
    unit: d
    element: settled_payment.booking_date
  - property: timeOfAvailability
    value: 06:00+01:00
    element: settled_payment.booking_date
    driver: regulatory
  - property: retention
    value: 7
    unit: y
    element: settled_payment.booking_date

team:
  name: payments-domain-team
  description: Owns the settled_payment data product.
  members:
    - username: payments.owner
      role: Owner
      dateIn: "2026-01-15"

support:
  - channel: '#payments-data'
    tool: slack
```

How to read it:

- **Ownership and purpose** are explicit (`team`, `description`): a consumer knows whom to ask and what the product is *not* for.
- **Classification** per column (`internal`, `confidential`, `restricted`) lets the platform apply masking and access policies from the contract instead of by hand.
- **Logical and physical types** are both present, so the same contract survives a move from one table format or engine to another (see [Delta vs Iceberg](../modern-warehousing/delta-vs-iceberg.md)).
- **Quality rules** are executable: a null check on the key and a non-empty check on the table, scheduled with a cron expression.
- **SLAs** state when the data is available and for how long it is kept, with the driver (`regulatory`) that explains why 06:00 matters.

## Versioning and breaking changes

Use semantic versions (`MAJOR.MINOR.PATCH`) and treat the contract like an API.

| Change | Breaking? | Version |
|---|---|---|
| Add an optional column | No | MINOR |
| Add a quality rule that data already satisfies | No | PATCH or MINOR |
| Clarify a description | No | PATCH |
| Remove or rename a column | **Yes** | MAJOR |
| Change a data type or constraint | **Yes** (dbt also flags this as breaking) | MAJOR |
| Change the *meaning* of a column (for example the sign of `amount`) | **Yes**, even if the schema is identical | MAJOR |
| Make an SLA worse (availability from 06:00 to 08:00) | **Yes** for consumers who depend on it | MAJOR |

Rules that work in practice:

1. **Run old and new major versions side by side** for a stated period, and publish the end-of-support date in the contract (`endOfSupport`).
2. **Never change meaning silently.** Semantic changes are the most dangerous breaking changes because tests on structure still pass.
3. **Notify registered consumers** before the release; a catalog or lineage tool tells you who they are (see [Data Lineage](lineage.md)).

## Enforcing a contract

A contract that is only a document drifts. Enforce it at several points:

| Where | Mechanism | What it catches |
|---|---|---|
| **Pull request** | Lint the contract (required fields, allowed classifications) and diff it against the released version | Missing owner, undocumented columns, breaking changes without a major version |
| **Build / write time** | Schema enforcement in the table format, and in dbt a **model contract** | Output that does not match the declared columns and types |
| **Streaming boundary** | A schema registry with a compatibility mode (for example backward or full compatibility) | A producer publishing events consumers cannot read |
| **Run time** | Quality rules and SLO monitors on a schedule | Late data, null keys, reconciliation breaks |
| **Discovery** | Publish contract metadata to the catalog on release | Stale documentation |

A **dbt model contract** is a concrete example. When enforced, dbt checks that the model's output has exactly the declared column names and data types before it builds, and puts the declared constraints into the table DDL:

```yaml
models:
  - name: settled_payment
    config:
      contract:
        enforced: true
    columns:
      - name: payment_id
        data_type: string
        constraints:
          - type: not_null
      - name: amount
        data_type: numeric(18,2)
        constraints:
          - type: not_null
```

Contracts and tests complement each other: a contract is checked **at build time** and covers the **structure** of the model; data tests run **after** the build and check the **content**. Constraint support differs between data platforms, so check the dbt documentation for your platform before relying on a constraint.

## Contract anti-patterns

| Anti-pattern | Why it hurts |
|---|---|
| Contract written once and never updated | Documentation that lies is worse than none |
| Contract describes the **table**, not the **promise** | Consumers need freshness, meaning and support, not just column names |
| One contract for the whole mesh | A contract belongs to one data product and one owner |
| SLAs nobody measures | Breaches are discovered by consumers |
| Contract generated from the table, then never reviewed | Business meaning (descriptions, classifications) is the valuable part |

## Verification notes

- The ODCS section names, `logicalType`/`physicalType`, the `slaProperties` keys (`property`, `value`, `unit`, `element`, `driver`), the quality keys and the `apiVersion: v3.2.0` example come from the Bitol repository's full example. The payments contract is an original example in that structure; validate it with the ODCS tooling you use before adopting it.
- The dbt behaviour (enforcement flag, build-time checks, constraints as DDL, contract versus tests) was checked against the dbt documentation on [model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts).
- The version-bump table and the enforcement-point table are common practice, not part of any standard.

## Further reading

- datamesh-architecture.com — contract-first workflow with Databricks Asset Bundles
- *Data Mesh* — Zhamak Dehghani (O'Reilly, 2022), Chapter on data product thinking
- [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) and its [GitHub repository](https://github.com/bitol-io/open-data-contract-standard)
- [dbt model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts)

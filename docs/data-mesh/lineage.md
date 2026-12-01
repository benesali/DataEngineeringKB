# Data Lineage: Concepts and Tooling

**Data lineage** records where data comes from, how it was transformed and where it goes. In a [data mesh](index.md) it is a **platform capability** (Dehghani lists lineage among the platform capabilities), because data products are only trustworthy and replaceable if consumers and owners can see what depends on what.

## Why lineage matters, with a banking view

| Question | Who asks | Lineage answers it by... |
|---|---|---|
| Which source systems and transformations produced this number in the regulatory report? | Auditor, regulator, risk officer | Tracing the report column upstream to source fields |
| If we change how `value_date` is calculated, which reports change? | Data product owner | **Impact analysis**: walking the graph downstream |
| Why did yesterday's settlement report differ from the ledger? | Data engineer, operations | Showing which job runs touched the data, and which one failed |
| Where does customer personal data flow? | Privacy officer | Following classified columns across products |
| Who consumes `settled_payment`, so that we can announce a breaking change? | Data product owner | Listing downstream consumers |

Supervisors of banks expect risk figures to be accurate, reconciled and produced largely automatically. The Basel Committee's *Principles for effective risk data aggregation and risk reporting* (BCBS 239) cover governance, architecture, accuracy and integrity, completeness, timeliness and reporting accuracy. Lineage is the usual way to *show* how a reported figure was produced; it is not the only thing those principles ask for. See [Governance and Tooling](governance-tooling.md).

## Kinds of lineage

| Dimension | Options | Notes |
|---|---|---|
| **Level of detail** | Table (dataset) lineage; column lineage | Column lineage answers "which source columns feed this field", but costs more to capture and keep correct |
| **Time of capture** | **Design-time** (derived from code, declared metadata) vs **run-time** (observed from actual job runs) | OpenLineage distinguishes job metadata events from run events for exactly this reason |
| **Audience** | Technical lineage (tables, jobs) vs business lineage (terms, reports, processes) | Business lineage maps glossary terms to the technical assets that implement them |
| **Direction** | Upstream (where from) and downstream (who uses) | Impact analysis is downstream; root-cause analysis is upstream |

## How lineage is captured

| Method | How | Strengths | Weaknesses |
|---|---|---|---|
| **Static analysis** | Parse SQL, notebooks or model definitions | No runtime overhead; works before deployment | Dynamic SQL and custom code are hard to parse |
| **Run-time instrumentation** | The engine or orchestrator emits events while jobs run (for example OpenLineage listeners for Spark or Airflow) | Reflects what actually ran, including failures | Needs an integration for each engine; events must be collected reliably |
| **Platform-native capture** | The platform records lineage itself (for example Unity Catalog, the lineage view in Microsoft Fabric) | Zero setup inside the platform | Stops at the platform boundary |
| **Metadata scanning** | A catalog crawls sources and infers links | Covers many systems | Often table-level only; freshness depends on scan schedule |
| **Manual declaration** | People document flows | Covers spreadsheets and manual steps | Goes stale; use only for what cannot be captured |

Most real estates combine several methods and stitch them in a catalog.

## OpenLineage: an open standard for run-time lineage

[OpenLineage](https://openlineage.io/) is an open standard for collecting metadata and lineage from running jobs. Its object model has three core entities:

| Entity | Meaning | Example |
|---|---|---|
| **Job** | A process that consumes or produces datasets (a task, a query, a model build) | `build_settled_payment` |
| **Run** | One execution of a job, identified by a UUID | Last night's run |
| **Dataset** | An abstract representation of data, identified by a namespace and name derived from its physical location | `gold/settled_payment` in the gold storage container |

Three event types carry information: **run events** (state updates while a job runs, typically at start and completion), **job events** (static job metadata such as source code location, emitted at design time) and **dataset events** (dataset metadata outside a job). **Facets** extend any entity with extra metadata: for example a dataset `schema` facet, a run `errorMessage` facet, a job `sourceCodeLocation` facet, and for outputs `outputStatistics` (row counts and bytes). Updates are additive, so information can arrive in several events.

A simplified completion event for the nightly job that builds the payments product (facets omitted, identifiers shortened):

```json
{
  "eventType": "COMPLETE",
  "eventTime": "2026-12-01T05:42:11.000Z",
  "producer": "https://example.org/northwind/payments-pipeline",
  "schemaURL": "https://openlineage.io/spec/<version>/OpenLineage.json#/$defs/RunEvent",
  "run": { "runId": "0193f1c2-8f3a-7d3e-9a54-0c1b2f6d7e11" },
  "job": { "namespace": "northwind.payments", "name": "build_settled_payment" },
  "inputs": [
    { "namespace": "abfss://silver@northwindlake", "name": "payment" },
    { "namespace": "abfss://silver@northwindlake", "name": "account" }
  ],
  "outputs": [
    { "namespace": "abfss://gold@northwindlake", "name": "settled_payment" }
  ]
}
```

The project lists Spark, Airflow, dbt and Flink among its integrations, and names **Marquez** as the reference implementation of a backend that collects, aggregates and visualises the events. Other catalogs can also receive OpenLineage events (see the table below).

## Tool landscape

| Tool | Kind | Lineage capabilities (from the project documentation) | Notes |
|---|---|---|---|
| **OpenLineage + Marquez** | Open standard + reference backend | Run-time job, run and dataset lineage with facets | Good as a neutral collection layer; Marquez is a reference implementation, not a full catalog |
| **DataHub** | Open-source metadata platform (Apache-2.0) | Discovery, lineage including column level, glossary, ownership, access policies, quality and freshness monitoring | Self-hosted or managed cloud |
| **OpenMetadata** | Open-source catalog (Apache-2.0) | Lineage including column level and impact analysis, quality tests, glossaries and classifications; its README lists support for ODCS data contracts and OpenLineage | Many connectors |
| **Unity Catalog** (Databricks) | Platform catalog | Automatic table and column lineage for supported workloads; lineage system tables keep a rolling 395-day window by default | Within Unity Catalog metastores |
| **Microsoft Fabric lineage view** | Platform-native | A lineage view of items in a workspace with data sources one step upstream; **impact analysis** for downstream effects; Viewers do not see data sources | Item-level; combine with Microsoft Purview for enterprise governance |
| **Microsoft Purview** | Enterprise security and compliance service | Works with Fabric for information protection, audit and compliance; the OneLake catalog is the place for Fabric's own governance. Purview's *data governance* catalog is being retired (support ends 12 November 2027) | See the [Enterprise Tooling Landscape](tooling-landscape.md) |
| **dbt** | Transformation framework | Builds a dependency graph of models from `ref()` and `source()` | Lineage inside the dbt project; export to a catalog for end-to-end views |
| **Commercial catalogs** | Collibra, Alation, Atlan, Informatica and others | Business glossary plus lineage across many systems (as described by the vendors) | See the [Enterprise Tooling Landscape](tooling-landscape.md); evaluate with the checklist below |

### How to choose: a checklist

1. **Coverage:** does it capture the engines and orchestrators you actually run (Spark, SQL warehouse, dbt, pipelines, streaming)?
2. **Granularity:** is table-level lineage enough, or do auditors need column-level lineage for specific reports?
3. **Run-time or design-time?** Auditors often want evidence of what *ran*, not only what the code says.
4. **Open standards:** can it ingest and export OpenLineage and common contract formats, so you are not locked in?
5. **Retention:** how long is lineage kept compared with how long you must explain a report?
6. **Access control:** lineage can reveal sensitive structure; does it respect permissions (in Fabric, Viewers do not see data sources)?
7. **Search and impact analysis:** can a product owner answer "who is affected?" without writing queries?

## Using lineage: impact analysis with a graph query

A lineage store is a graph. Even a plain table of edges supports impact analysis with a recursive query:

```sql
-- lineage_edge(source_asset, target_asset): one row per "source feeds target"
-- Impact analysis: everything downstream of silver.payment, with its distance
WITH RECURSIVE downstream (asset, depth) AS (
    SELECT target_asset, 1
    FROM lineage_edge
    WHERE source_asset = 'silver.payment'
    UNION ALL
    SELECT e.target_asset, d.depth + 1
    FROM lineage_edge AS e
    JOIN downstream AS d ON e.source_asset = d.asset
    WHERE d.depth < 10                       -- guard against cycles and runaway depth
)
SELECT asset, MIN(depth) AS depth
FROM downstream
GROUP BY asset
ORDER BY depth, asset;
```

With the sample edges below the query returns `gold.settled_payment` (1), `report.daily_settlement` and `report.liquidity_coverage` (2) and `extract.regulator_feed` (3). Swap the roles of the two columns for root-cause (upstream) analysis. In T-SQL omit the `RECURSIVE` keyword.

| source_asset | target_asset |
|---|---|
| core.payment | bronze.payment |
| bronze.payment | silver.payment |
| silver.payment | gold.settled_payment |
| silver.account | gold.settled_payment |
| gold.settled_payment | report.daily_settlement |
| gold.settled_payment | report.liquidity_coverage |
| report.daily_settlement | extract.regulator_feed |

## Lineage and the mesh

- A **data contract** describes what a product promises; **lineage** shows who depends on that promise. Together they make breaking-change management possible (see [Data Contracts](data-contracts.md)).
- Each **data product** should expose its own lineage (inputs, outputs, code version) as part of its metadata, and the platform's **supervision plane** should stitch these into a mesh-wide view (see [Data Products in Depth](data-products.md)).
- Identity matters: if two tools name the same table differently, the graph breaks. Agree on a **naming convention for datasets** (namespace plus name) across tools; see [Naming Conventions](../best-practices/naming-conventions.md).

## Pitfalls

| Pitfall | Consequence | Remedy |
|---|---|---|
| Manual steps (spreadsheets, ad-hoc scripts) are invisible | Gaps exactly where errors happen | Bring those steps into governed pipelines, or declare them manually and review them |
| Column lineage promised for everything | Cost and false confidence | Require it for regulated outputs first |
| Lineage as a one-time project | The graph rots | Capture at run time, from the pipelines themselves |
| Different identifiers per tool | Broken graph | One dataset naming standard |
| Treating lineage as governance | A picture is not a control | Combine with contracts, policies and quality checks |

## Verification notes

- OpenLineage entities, event types, facets and the list of integrations and Marquez were checked against the OpenLineage object-model documentation and README.
- DataHub and OpenMetadata capabilities are quoted from their READMEs (a project describing itself); verify against a trial before choosing.
- The Unity Catalog retention statement comes from the Databricks lineage documentation; the Fabric lineage view and impact analysis statements come from the Microsoft Fabric governance documentation.
- The recursive impact-analysis query was executed against the sample edges shown.
- The method comparison and the checklist are practice-based guidance, not a standard.

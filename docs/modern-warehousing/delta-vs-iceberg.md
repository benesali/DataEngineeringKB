# Delta Lake vs Apache Iceberg (and Hudi)

Delta Lake, Apache Iceberg and Apache Hudi are **open table formats**: they add a metadata layer on top of Parquet files in object storage, so that a folder of files behaves like a reliable table with transactions, schema changes and history. This page compares them at the level a data engineer needs to **choose and operate** one. For the basics of the formats see [Delta Lake and Open Table Formats](open-table-formats.md).

!!! note "How current is this page?"
    Table formats evolve quickly. The statements below come from the **specifications and official documentation** listed at the end (Iceberg table spec, Delta protocol, Hudi and Microsoft Fabric documentation). Version numbers are mentioned only where the primary source states them. Before a decision, check the release notes of the engine and catalog you actually run.

## What all three have in common

- **Data in open file formats** (mostly Parquet) in object storage; the table format adds metadata.
- **ACID transactions** on top of object storage, using optimistic concurrency.
- **Snapshots and time travel**, **schema evolution** and **row-level changes** (update, delete, merge).
- **Multiple engines** can read them (Spark, Trino, Flink and others), which is the point of "open".

## How each format works

| | Delta Lake | Apache Iceberg | Apache Hudi |
|---|---|---|---|
| **Metadata layout** | A `_delta_log` directory with ordered JSON commit files and **checkpoints** (classic, or V2 with sidecar files); a `_last_checkpoint` file shortens log replay | A tree: **table metadata file** → **snapshots** → **manifest list** → **manifests** → data files | A **timeline** of all actions on the table |
| **Commit and concurrency** | Optimistic concurrency; writers add a new log version, **only one writer wins each version** and others retry | Optimistic concurrency; an **atomic swap of one table metadata file for another** is the basis of serializable isolation | Timeline-based transaction management |
| **Table types** | One layout, with optional deletion vectors | One layout, with delete files or deletion vectors | **Copy-on-write** and **merge-on-read** |
| **Governing spec** | Delta protocol (reader and writer versions; **table features** from reader 3 / writer 7) | Iceberg table spec with **format versions** 1, 2, 3 (version 4 under development) | Hudi documentation and table service design |

## Feature comparison

| Capability | Delta Lake | Apache Iceberg | Apache Hudi |
|---|---|---|---|
| **Row-level deletes** | **Deletion vectors** (table feature): mark rows as deleted without rewriting the Parquet file | **v2:** position and equality **delete files**; **v3:** binary **deletion vectors** | Copy-on-write rewrites files; merge-on-read keeps changes in log files |
| **Schema evolution** | Add columns; **column mapping** lets you rename and drop columns without rewriting data; **type widening** as a table feature | Schema changes use **unique field IDs**, so add, drop, reorder and rename are safe, including in nested structures; defined **type promotion** (for example `int` to `long`) | Supported; see the Hudi documentation for details |
| **Partitioning** | Hive-style partitions, or **liquid clustering** (clustered tables) to organise data without strict partitioning | **Partitioning is table configuration, not directory layout**: partition **transforms** (hidden partitioning); a **partition spec can evolve** over time without rewriting old data | Partitioning plus **indexes** and clustering services |
| **Data skipping / layout** | Statistics; **Z-order** (`OPTIMIZE ... ZORDER BY`) or **liquid clustering** | Statistics in manifests; partition transforms; sort order | **Clustering** and compaction table services; advanced indexes |
| **Semi-structured data** | **Variant** type | **Variant** type (v3) | — |
| **Time travel** | By version or timestamp; limited by `VACUUM` retention (default 7 days in Fabric) | By snapshot or timestamp; limited by snapshot expiry | Timeline-based; see Hudi documentation |
| **Incremental consumption** | **Change Data Feed** (row-level changes between versions) | Read between snapshots; engine-dependent | **Incremental queries** are a first-class query type |
| **Row tracking / lineage of rows** | **Row tracking** table feature (row IDs and commit versions) | Check the v3 specification (row lineage is reported as part of v3) | Record-level operations with primary keys and record-level indexes |
| **Catalog model** | Metastore or Unity-style catalogs; **catalog-managed tables** let a catalog coordinate commits | **REST catalog** specification plus Hive, Glue, JDBC, Nessie and others | Hive-metastore style catalogs |
| **Interoperability** | **UniForm** / Iceberg-compatibility table features let Delta tables expose Iceberg metadata | Iceberg REST is widely implemented by engines and catalogs | Broad engine support (Spark, Flink, Presto, Trino, Hive) |

!!! warning "Treat 'feature present' and 'supported by my engine' as different questions"
    A format specification can define a feature (for example Iceberg v3 deletion vectors or a Delta table feature) before every engine and catalog supports it. Check each **engine × catalog × feature** combination you rely on, and avoid enabling a table feature that a reader of the table cannot handle.

## Using both in Microsoft Fabric

Microsoft Fabric's native table format is **Delta Lake**. OneLake adds **metadata virtualization** so the two formats can coexist:

| You have | OneLake does | Result |
|---|---|---|
| A **Delta** table in the `Tables` section of a lakehouse or other data item | Generates **virtual Iceberg metadata** (a `metadata` folder with a conversion log) | Iceberg readers, for example Snowflake, can read it |
| An **Iceberg** table, or a shortcut to one, in a supported storage location | Generates **virtual Delta metadata** (a Delta log) | Fabric workloads can read it as a Delta table |

The Fabric documentation says the feature is intended for Iceberg tables with **Parquet** data files, and that it works with any such Iceberg table, not only those from one vendor. Because the data files are shared and only the metadata is generated, you avoid copying data between formats.

## Operating the table: maintenance side by side

| Task | Delta Lake | Iceberg (Spark procedures) |
|---|---|---|
| Compact small files | `OPTIMIZE table` | `CALL catalog.system.rewrite_data_files(table => 'db.table')` |
| Cluster for data skipping | `OPTIMIZE table ZORDER BY (col)` or liquid clustering | Sort order and partition transforms; rewrite with a sort strategy |
| Remove files no longer referenced | `VACUUM table RETAIN 168 HOURS` | `CALL catalog.system.expire_snapshots(...)` and orphan file removal |
| Query history | `SELECT * FROM t VERSION AS OF 12` or `TIMESTAMP AS OF '...'` | `SELECT * FROM t VERSION AS OF <snapshot-id>` or `TIMESTAMP AS OF '...'` |
| Physically purge deleted rows | `REORG TABLE t APPLY (PURGE)`, then `VACUUM` | Rewrite the affected data files, then expire snapshots |

In both formats **"deleted" is not "gone"**: history, deletion vectors and unreferenced files keep the data until it is rewritten and old snapshots or files are removed.

## Banking examples

The examples use the fictional *Northwind Bank*.

**1. An auditable payment ledger.** Both formats keep history, so you can answer "what did the `settled_payment` table look like on the closing date?". Decide **how long history must be queryable** (regulation and internal policy) and set `VACUUM` retention or snapshot expiry accordingly; a maintenance job that removes history sooner than the requirement destroys your audit trail. Neither format makes data *immutable* by itself: protect the storage account with immutability and access controls, and treat the table format as a convenience for history, not as a legal archive.

**2. Erasing a customer's personal data (right to erasure).** In Fabric, with Delta deletion vectors the sequence documented by Microsoft is: delete the rows (a soft delete), run `REORG TABLE ... APPLY (PURGE)` so the rows are physically removed from the active Parquet files (`OPTIMIZE` also purges files where more than 5 % of records are referenced by deletion vectors), then run `VACUUM` because earlier files still exist for time travel and restore until they are vacuumed.

```sql
-- 1. Soft delete
DELETE FROM silver.customer_contact WHERE customer_id = 'C-1048213';

-- 2. Rewrite files so the rows are physically gone from the active files
REORG TABLE silver.customer_contact APPLY (PURGE);

-- 3. Remove the replaced files (only after confirming retention duties allow it)
VACUUM silver.customer_contact RETAIN 168 HOURS;
```

For an Iceberg table the equivalent is a delete, a rewrite of the affected data files and an expiry of the old snapshots. In both cases agree **with Compliance** how quickly erasure must be complete and how it conflicts with record-keeping duties; see [Governance and Tooling](../data-mesh/governance-tooling.md).

**3. One ledger, several engines.** A treasury team on another engine needs read access to `settled_payment`. With Delta in Fabric you can expose it to Iceberg readers through OneLake's virtual Iceberg metadata; with a native Iceberg table you would expose it through an Iceberg REST catalog. Either way, publish the table through the **data contract** and not by sharing file paths ([Data Contracts](../data-mesh/data-contracts.md)).

**4. Payments arrive in small, frequent batches.** Both formats accumulate small files; plan compaction (`OPTIMIZE` or `rewrite_data_files`) and monitor file counts, because small files hurt both query speed and metadata size.

## How to choose

| If... | Lean towards |
|---|---|
| Your platform is Microsoft Fabric or Databricks and you want the tightest native integration | **Delta Lake** |
| You need several engines or vendors to share tables through a vendor-neutral catalog standard | **Apache Iceberg** (REST catalog) |
| Your main pattern is high-volume record-level upserts and incremental pulls | Evaluate **Apache Hudi** against Delta and Iceberg for your engines |
| You have both worlds | Keep one **primary** format and publish the other through virtualization or UniForm-style metadata rather than copying |

Decision guidance that holds up over time:

1. **Choose by ecosystem and catalog first, features second.** Differences in features narrow with every release; integration costs do not.
2. **Standardise on one primary format per platform**, and document the exception rules.
3. **Prefer interoperability over migration.** Metadata virtualization is cheaper than converting petabytes.
4. **Keep the contract format-independent.** A data contract that states logical types and SLOs survives a change of table format ([Logical and Physical](../data-mesh/logical-and-physical.md)).
5. **Test your real workloads**: merge-heavy writes, streaming ingestion, time travel on large tables, concurrent writers.

## Catalogs matter as much as formats

An Iceberg table is found through a **catalog**; a Delta table in many platforms is found through a **metastore or catalog** too. The Iceberg REST catalog specification is implemented by several catalogs (for example open-source catalogs such as Apache Polaris, which is described in recent sources as an Apache Software Foundation project, and the open-source Unity Catalog, which describes support for Delta and Iceberg tables); verify the current status and supported operations of each before relying on it. See [Iceberg catalog options](open-table-formats.md#iceberg-catalog-options).

## Verification notes

| Statement | Source |
|---|---|
| Iceberg format versions 1, 2, 3 and 4 (in development); v2 delete files; v3 deletion vectors, variant, nanosecond timestamps, default values, multi-argument transforms; goals (serializable isolation, schema and partition evolution, storage separation); metadata hierarchy; atomic metadata-file swap; field-ID based schema evolution and type promotion | Apache Iceberg table specification (`format/spec.md`) |
| Delta log structure, checkpoints, optimistic concurrency, reader 3 / writer 7 table features, deletion vectors, column mapping, row tracking, liquid clustering, variant, V2 checkpoints, Iceberg-compatibility features, catalog-managed tables | Delta Lake protocol (`PROTOCOL.md`) |
| Delta type widening; Iceberg row lineage in v3; UniForm | Delta 4.0 release notes and secondary write-ups; **confirm in the current specification and release notes** |
| Hudi table types, timeline, record-level operations, incremental queries, clustering and compaction, indexes, engines | Apache Hudi documentation overview |
| OneLake metadata virtualization in both directions, requirement of Parquet data files | Microsoft Fabric documentation, *Use Iceberg tables with OneLake* |
| `REORG ... APPLY (PURGE)`, the 5 % purge threshold of `OPTIMIZE`, `VACUUM` after purge, default retention of 7 days, liquid clustering and deletion vectors in Fabric | Microsoft Fabric documentation (REORG, deletion vectors, table maintenance) |
| Polaris and open-source Unity Catalog status | Secondary sources only (search results); **verify on apache.org and the project sites** |
| Iceberg Spark procedure names and Delta/Iceberg time-travel syntax | Standard Spark SQL for each format; confirm for your engine version |
| "Choose by ecosystem" guidance and banking examples | Practice-based, not from a specification |

Not covered here because the sources read do not settle them: benchmark performance claims, vendor-specific feature gaps and release-by-release version histories.

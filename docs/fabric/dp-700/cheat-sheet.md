# DP-700 Cheat Sheet

Condensed decision tables. The exam asks "which item fits this scenario" far more often than "what is the syntax".

## Choose a data store

| Need | Choose |
|---|---|
| Files + Delta tables, Spark, semi/unstructured data | **Lakehouse** |
| T-SQL DML, stored procedures, multi-table transactions, structured data | **Warehouse** |
| High-volume time-series / logs / telemetry, KQL | **Eventhouse (KQL database)** |
| Operational OLTP-style SQL workload | **SQL database in Fabric** |

A lakehouse **SQL analytics endpoint is read-only** for tables - change data with Spark, pipelines or dataflows.

## Choose a transformation tool

| Scenario | Tool |
|---|---|
| Low-code, Power Query skills, small-medium volumes | **Dataflow Gen2** |
| Large volumes, complex logic, custom libraries, ML | **Notebook (Spark)** |
| Data already in the warehouse, SQL team | **T-SQL** (CTAS, stored procedures) |
| Orchestration, control flow, copy, notifications | **Data pipeline** |
| Run existing Airflow DAGs | **Apache Airflow job** |

## Choose an ingestion method

| Scenario | Method |
|---|---|
| Data stays where it is, queried in place | **Shortcut** (OneLake, ADLS Gen2, S3, GCS, Dataverse) |
| Near-real-time replica of an operational database | **Mirroring** (read-only Delta in OneLake) |
| Scheduled or incremental copy, many connectors | **Pipeline Copy activity / Copy job** |
| Bulk load files into a warehouse | **COPY INTO**, CTAS |
| Event streams (Event Hubs, Kafka, IoT) | **Eventstream** |
| On-premises source | Copy + **on-premises data gateway** |
| Private Azure PaaS source from Spark | **Managed private endpoint** |

## Choose a streaming engine

| Scenario | Engine |
|---|---|
| No-code capture, filter, route to several destinations | **Eventstream** |
| Custom code, stateful logic, Delta sink | **Spark Structured Streaming** |
| Real-time analytics on time series, dashboards, alerts | **Eventhouse + KQL** |
| Act on a condition (Teams, e-mail, run an item) | **Activator** |

### Window types

| Window | Behaviour |
|---|---|
| Tumbling | Fixed size, no overlap |
| Hopping | Fixed size, moves by a hop, overlaps |
| Sliding | Output only when events enter/leave the window |
| Session | Ends after a gap of inactivity |
| Snapshot | Events with the same timestamp |

## Security map

| Level | Mechanism |
|---|---|
| Workspace | Roles: Admin > Member > Contributor > Viewer |
| Item | Share item; permissions Read, ReadData (SQL), ReadAll (OneLake/Spark) |
| Folder / table in OneLake | OneLake data access roles |
| Rows | `CREATE SECURITY POLICY` + inline TVF predicate |
| Columns | `GRANT` column list / `DENY SELECT (col)` |
| Display | Dynamic data masking (`default()`, `email()`, `partial()`, `random()`; `UNMASK` to reveal) |
| Classification | Purview sensitivity labels |
| Trust | Endorsement: Promoted, Certified (+ Master data) |

## Lifecycle

| Need | Feature |
|---|---|
| Source control | Git integration (Azure DevOps, GitHub) - stores definitions, never data |
| Isolated feature work | Branch-out to a feature workspace |
| Promote Dev -> Test -> Prod | Deployment pipelines + deployment rules |
| Per-stage parameters | Variable library |
| Warehouse schema as code | Database project (.dacpac) - see [SQL Database Projects](database-projects.md) |
| Validate a project offline + create the artifact | `dotnet build` (no database connection) |
| Compare project with a warehouse | `SqlPackage` Publish / Script / DeployReport (need a target) |

## Monitoring map

| Question | Where |
|---|---|
| What ran / failed recently? | Monitor hub |
| Longer history, KQL over logs | Workspace monitoring (eventhouse) |
| Who consumes capacity / throttling? | Capacity Metrics app |
| Slow warehouse queries | `queryinsights.*` views |
| Eventhouse ingestion problems | `.show ingestion failures` |
| Spark stage skew / spill | Spark UI / history server |
| Alert on data or failures | Activator; pipeline `On failure` + Outlook/Teams activity |

## Optimization map

| Symptom | Fix |
|---|---|
| Many small Delta files | `OPTIMIZE`, optimize write, auto compaction |
| Old files taking space | `VACUUM` (default retention 7 days) |
| Slow reads for Power BI / Direct Lake | V-Order, compaction |
| Filter on high-cardinality column | Z-order / liquid clustering (not partitioning) |
| Skewed or shuffle-heavy join | Broadcast small side, AQE skew handling, salting |
| Heavy ingestion | `writeHeavy` resource profile |
| Sequential ForEach | Turn off sequential, batch count (max 50) |
| Warehouse singleton INSERTs | Bulk: COPY INTO, CTAS, INSERT...SELECT |
| Eventhouse cost vs speed | Hot cache policy shorter than retention policy |
| KQL slow | Time filter first, `has` not `contains` |

## Code snippets

```python
# Upsert (Delta MERGE)
from delta.tables import DeltaTable
tgt = DeltaTable.forName(spark, "silver.customer")
(tgt.alias("t").merge(src.alias("s"), "t.CustomerId = s.CustomerId")
    .whenMatchedUpdateAll().whenNotMatchedInsertAll().execute())

# Latest row per key
from pyspark.sql import Window, functions as F
w = Window.partitionBy("CustomerId").orderBy(F.col("UpdatedAt").desc())
latest = df.withColumn("rn", F.row_number().over(w)).filter("rn = 1").drop("rn")

# Streaming with watermark + tumbling window
(stream.withWatermark("eventTime", "10 minutes")
    .groupBy(F.window("eventTime", "5 minutes"), "deviceId").count()
    .writeStream.format("delta").outputMode("append")
    .option("checkpointLocation", "Files/chk/events").toTable("silver_event_counts"))
```

```sql
-- Row-level security
CREATE FUNCTION sec.fn_region(@Region AS varchar(20)) RETURNS TABLE
WITH SCHEMABINDING AS
RETURN SELECT 1 AS ok WHERE @Region = USER_NAME() OR USER_NAME() = 'manager@contoso.com';

CREATE SECURITY POLICY sec.RegionPolicy
ADD FILTER PREDICATE sec.fn_region(Region) ON dbo.Sales WITH (STATE = ON);

-- Dynamic data masking
ALTER TABLE dbo.Customer ALTER COLUMN Email ADD MASKED WITH (FUNCTION = 'email()');
```

```kusto
// Events per device per 5 minutes
Events
| where Timestamp > ago(1h)
| summarize count() by DeviceId, bin(Timestamp, 5m)

// Latest record per device
Events | summarize arg_max(Timestamp, *) by DeviceId
```

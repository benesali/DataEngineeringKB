/* Per-option explanations, batch 2 (skill area 2). */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["You load an Orders table daily", [
 "Truncate and reload copies the entire table every time - exactly what you want to avoid for a large table.",
 "The watermark pattern copies only rows changed since the last stored value, then moves the watermark forward.",
 "Taking the first 1000 rows ignores which rows changed and loses data.",
 "Copying everything to staging and diffing still moves the whole table."]],
["A source has no reliable modified column but deletes", [
 "Change data capture / change tracking records inserts, updates and deletes at row level; a timestamp cannot show deletes.",
 "More DIUs only speed up copying; they don't identify changed rows.",
 "Parallel copy speeds up transfer, not change detection.",
 "Compression reduces size, not change detection."]],
["In a notebook you must insert new rows and update existing", [
 "MERGE (upsert) updates matching keys and inserts new ones atomically.",
 "Append would create duplicates for rows that already exist.",
 "Overwrite without a filter replaces the entire table.",
 "dropDuplicates removes duplicate rows in a DataFrame; it doesn't write to the table."]],
["A customer dimension must keep full history", [
 "SCD Type 1 overwrites the value, so history is lost.",
 "SCD Type 2 adds a new versioned row (with a new surrogate key, dates or current flag) for each change, which preserves history.",
 "Type 0 keeps the original value and ignores changes.",
 "Deleting and reloading the dimension destroys the history."]],
["A fact row arrives before its customer exists", [
 "Dropping the fact row loses a real business event.",
 "An inferred (placeholder) member keeps referential integrity and is enriched when the real customer arrives.",
 "Failing the entire load because of one late row blocks everything else.",
 "Joining to an arbitrary customer produces wrong analytics."]],
["Which key do fact tables in a star schema normally store", [
 "Natural keys can change or collide between sources and cannot represent SCD2 versions.",
 "The surrogate key identifies exactly one version of the dimension row and decouples the warehouse from source keys.",
 "A GUID generated in a report isn't stored in the warehouse and is not a dimension key.",
 "A row hash is a change-detection tool, not a join key."]],
["You must store petabytes of semi-structured JSON", [
 "The warehouse is T-SQL based and works with structured data.",
 "A lakehouse stores files and Delta tables and is processed with Spark.",
 "An eventhouse is optimized for time-series and log data queried with KQL.",
 "A SQL database in Fabric is an OLTP-style relational store, not a petabyte file store."]],
["A team of SQL developers needs multi-table transactions", [
 "A lakehouse SQL analytics endpoint is read-only for tables, so DML is not possible.",
 "The warehouse supports full T-SQL DML, stored procedures and multi-table transactions.",
 "An eventhouse uses KQL and is not meant for transactional T-SQL.",
 "A shortcut is only a pointer to data."]],
["Millions of IoT telemetry events per minute", [
 "A warehouse is not designed for sub-second time-series queries over streaming telemetry.",
 "A lakehouse can store the data, but KQL time-series functions and low latency are the eventhouse strengths.",
 "An eventhouse (KQL database) is built for high-volume time-series data with KQL.",
 "A semantic model is an analytic layer, not a data store for ingestion."]],
["A user connects to a lakehouse SQL analytics endpoint and runs UPDATE", [
 "The SQL analytics endpoint is read-only for lakehouse tables; modify data with Spark, pipelines or dataflows.",
 "A Power BI licence isn't what blocks DML.",
 "V-Order is a storage optimization and not a condition for UPDATE.",
 "A managed private endpoint concerns network access, not DML."]],
["Business analysts with Power Query skills", [
 "Notebooks need code skills (Python/SQL); analysts want a no-code tool.",
 "Dataflow Gen2 is the low-code Power Query option for shaping data.",
 "A KQL queryset is for KQL queries, not for general data shaping.",
 "A Spark job definition runs code, not a visual tool."]],
["Data is already in a warehouse and the logic is a set of joins", [
 "T-SQL (CTAS, stored procedures) keeps the processing next to the data and fits the SQL team.",
 "Exporting to CSV and using a dataflow moves data unnecessarily.",
 "KQL is for eventhouse data, not for a warehouse.",
 "An eventstream is for streaming events."]],
["You want data stored in an Amazon S3 bucket to appear", [
 "A shortcut points to external data (S3, ADLS Gen2, GCS and others) so it is queried in place without copying.",
 "A Copy job copies the data, which the requirement says to avoid.",
 "A mirrored database replicates supported database sources, not S3 buckets.",
 "A variable library stores configuration values."]],
["What happens to the source data if you delete a shortcut itself", [
 "Deleting the shortcut does not cascade to the target.",
 "Only the shortcut object is removed; the target stays unchanged. (Deleting files inside the shortcut path can delete target data if you have write permission.)",
 "There is no recycle bin step for target data when deleting a shortcut.",
 "Deleting a shortcut never affects the workspace."]],
["Reads through an S3 shortcut generate high egress cost", [
 "Shortcut caching stores recently read external files in OneLake so repeated reads don't incur cross-cloud egress.",
 "V-Order is a write optimization of Parquet files.",
 "Partition pruning reduces the data scanned, but doesn't cache external reads.",
 "Z-order co-locates data for data skipping; it doesn't cache."]],
["Operational data in Azure SQL Database should be available in Fabric", [
 "Mirroring continuously replicates into OneLake as Delta, with a SQL analytics endpoint, and needs no pipelines.",
 "A scheduled Dataflow Gen2 is batch, not near real time, and needs building and maintaining.",
 "A nightly Copy is neither near real time nor pipeline-free.",
 "An eventstream is for streaming event sources, not for replicating a relational database."]],
["Which statement about a mirrored database is TRUE?", [
 "A mirrored database is a read-only Delta replica queried through its SQL analytics endpoint or via shortcuts.",
 "You can't run UPDATE on mirrored tables; they are managed by the replication.",
 "Mirroring is managed; no pipeline per table is needed.",
 "Mirroring supports several external sources, not only warehouses."]],
["You need a simple, guided way to copy data with built-in incremental", [
 "A Copy job provides a guided experience with full, incremental and CDC-based copy.",
 "A Spark job definition runs Spark code; it's not a guided copy tool.",
 "An eventhouse is a data store, not a copy tool.",
 "A notebook requires you to write the incremental logic yourself."]],
["Which T-SQL statement is the high-throughput way to bulk load", [
 "COPY INTO bulk loads files from storage into a warehouse table with high throughput.",
 "Row-by-row INSERT ... VALUES is slow and creates many small files.",
 "'BULK UPDATE' is not a T-SQL statement for loading files.",
 "OPENXML parses XML documents; it isn't a bulk file loader."]],
["A DataFrame has several rows per CustomerId", [
 "dropDuplicates(['CustomerId']) keeps an arbitrary row, not necessarily the latest.",
 "row_number() over a window ordered by UpdatedAt descending deterministically keeps the latest row per key.",
 "distinct() removes only fully identical rows.",
 "limit(1) returns one row for the whole DataFrame, not per customer."]],
["Replace null values in column Country", [
 "fillna({'Country': 'Unknown'}) sets a default for nulls in that column.",
 "dropna removes rows instead of replacing values.",
 "replace(None) is not the standard per-column null fill and doesn't specify the new value as intended.",
 "na.drop() drops rows that contain nulls."]],
["Which PySpark statement returns total Amount per CustomerId?", [
 "groupBy('CustomerId').agg(sum('Amount')) is the standard grouped aggregation.",
 "orderBy sorts; it doesn't group and sum.",
 "agg() does not take a grouping column as its first argument like this.",
 "Aggregating first and then calling groupBy on the result is the wrong order."]],
["For a reporting layer you want one wide table", [
 "Normalization splits data into more tables, the opposite of what's wanted.",
 "Denormalization flattens facts and attributes into wide tables to avoid joins at query time.",
 "Partitioning splits storage by a column; it doesn't join tables.",
 "Checkpointing is a streaming/fault-tolerance concept."]],
["A warehouse query must join its own table to a table in a lakehouse", [
 "Items in one workspace can be queried together with cross-database queries using three-part names.",
 "Exporting to CSV is an unnecessary detour.",
 "A Dataflow Gen2 copy is not needed to join them in a query.",
 "It is possible, so 'impossible' is wrong."]],
["Which KQL query returns the number of events per device in 5-minute", [
 "where filters by time, then summarize count() by DeviceId, bin(Timestamp, 5m) does the bucketing.",
 "That is SQL syntax, not KQL.",
 "'count by' is not valid KQL and doesn't bucket time.",
 "take limits rows; '5m' is not a valid argument."]],
["Return only the most recent record per DeviceId in KQL.", [
 "summarize arg_max(Timestamp, *) by DeviceId returns the entire row with the latest timestamp per key.",
 "top 1 returns one row overall, not one per device.",
 "distinct returns only distinct values of the column.",
 "order by | take 1 also returns just one row overall."]],
["Which KQL operator adds a calculated column", [
 "extend adds calculated columns to the result.",
 "project-away removes columns.",
 "summarize aggregates rows into groups.",
 "union combines tables."]],
["You need no-code ingestion of events from Azure Event Hubs", [
 "An eventstream captures, lightly transforms and routes streaming events with no code.",
 "A Structured Streaming notebook works but requires code - the requirement is no-code.",
 "A pipeline is batch-oriented and not designed for continuous streams.",
 "Dataflow Gen2 is a batch Power Query tool."]],
["The streaming logic needs custom Python (ML scoring", [
 "Eventstream operators cover no-code transformations only.",
 "Spark Structured Streaming gives full code flexibility, state handling and Delta sinks.",
 "Dataflow Gen2 is batch and low-code.",
 "A Copy job moves data and does not run custom logic."]],
["Which TWO are valid destinations for an eventstream?", [
 "An eventhouse (KQL database) is a supported destination.",
 "A lakehouse is a supported destination.",
 "A paginated report is a reporting artifact, not a destination.",
 "An Azure DevOps repo is not a destination."]],
["You need counts per fixed, non-overlapping 10-minute interval", [
 "Tumbling windows are fixed-size and contiguous, and each event falls in exactly one window.",
 "Hopping windows overlap.",
 "Sliding windows produce output when events enter or leave the window.",
 "Session windows have variable length defined by inactivity."]],
["You need a 30-minute window that moves forward every 5 minutes", [
 "Tumbling windows don't overlap, so they can't move forward in smaller steps.",
 "Hopping windows have a size (30 min) and a hop (5 min) and overlap.",
 "Session windows depend on gaps in activity, not a fixed hop.",
 "Snapshot windows group events with the same timestamp."]],
["Group user click events into activity bursts", [
 "Tumbling windows have a fixed length, not a variable burst.",
 "Hopping windows have a fixed size and hop.",
 "Session windows end after a gap of inactivity - exactly 'burst' behaviour.",
 "Snapshot windows group events with identical timestamps."]],
["Which option is REQUIRED so a streaming query can recover", [
 "The checkpoint location stores offsets and state so a restart resumes exactly where the query stopped.",
 "cache() keeps data in memory for reuse; it isn't fault tolerance for streams.",
 "repartition(1) changes parallelism only.",
 "A broadcast hint optimizes joins."]],
["Events can arrive up to 10 minutes late", [
 "withWatermark('eventTime', '10 minutes') defines how late data can be and bounds the state.",
 "coalesce changes the number of partitions.",
 "trigger(once=True) controls when micro-batches run, not lateness.",
 "outputMode('complete') controls what is written, not lateness."]],
["Which write produces a streaming sink into a Delta table with append", [
 "writeStream with delta format, append mode and a checkpoint location is the standard streaming sink to a Delta table.",
 "write.csv is a batch write to CSV.",
 "The console sink only prints to the console for debugging.",
 "show() displays rows of a static DataFrame."]],
["Raw events land in table RawEvents", [
 "An update policy runs a KQL transformation on every ingestion into the source table and writes the result to the target table.",
 "A materialized view maintains an aggregation, not a row-by-row cleaned copy.",
 "A shortcut points to data and doesn't transform.",
 "A retention policy defines how long data is kept."]],
["Dashboards repeatedly aggregate billions of rows", [
 "A materialized view keeps a pre-aggregated result (for example arg_max or summarize) always up to date.",
 "A function without parameters is only a saved query; it recomputes each time.",
 "More retention keeps more data and doesn't speed up the query.",
 "A shortcut doesn't aggregate."]],
["You want Eventhouse tables to be readable by Spark and SQL", [
 "OneLake availability exposes KQL tables as Delta in OneLake for Spark and SQL consumers.",
 "Mirroring replicates external databases into Fabric, not KQL tables.",
 "A Copy job would create a physical copy, which is not required.",
 "V-Order is a Parquet optimization."]],
["A new column appears in incoming files.", [
 "mergeSchema=true lets the write evolve the schema and add the new column.",
 "overwriteSchema=false does not allow schema changes.",
 "Disabling Delta isn't a solution.",
 "Partitioning by the new column doesn't make the schema accept it."]],
["In a medallion lakehouse, where should you store raw", [
 "Bronze holds raw data as ingested.",
 "Silver holds cleansed and conformed data.",
 "Gold holds curated, business-ready data.",
 "There is no Platinum layer in the standard medallion model."]],
["Which layer typically holds star-schema tables", [
 "Bronze is raw data.",
 "Silver is cleansed data, usually not yet modelled for reporting.",
 "Gold holds curated, consumption-ready star-schema tables for reporting and Direct Lake.",
 "Staging is a temporary area, not a medallion layer."]]
]);

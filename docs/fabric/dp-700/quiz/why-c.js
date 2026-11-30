/* Per-option explanations, batch 3 (skill area 3). */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["Where do you see a central list of recent pipeline", [
 "The Monitor hub lists activities and their status across items you can access.",
 "The Capacity Metrics app shows capacity consumption, not a list of runs.",
 "The Purview hub is for governance and data catalog insights.",
 "The OneLake catalog is for discovering items and data, not run history."]],
["You need longer retention and the ability to query Spark", [
 "Workspace monitoring stores item logs in a monitoring eventhouse, so you can keep and query them with KQL.",
 "Git integration is source control.",
 "Deployment pipelines promote content between stages.",
 "A managed private endpoint is a network feature."]],
["Which tool shows capacity unit (CU) consumption", [
 "The Capacity Metrics app breaks down CU usage, utilization and throttling by item and operation.",
 "The Monitor hub shows runs and status, not CU analysis.",
 "Activator triggers actions on conditions.",
 "The lineage view shows dependencies between items."]],
["How are background operations", [
 "Background operations (scheduled refreshes, Spark jobs) are smoothed over 24 hours.",
 "They are not billed at a single peak minute; smoothing spreads the consumption.",
 "They are counted against the capacity.",
 "Throttling follows the smoothed consumption and is not immediate for every background job."]],
["Send a Teams message when the average temperature", [
 "Activator detects conditions over time on streaming data and triggers actions such as Teams messages.",
 "A deployment pipeline moves content between stages.",
 "Git is source control.",
 "Dataflow Gen2 is a data preparation tool, not an alerting service."]],
["In a pipeline you want to send an e-mail only when a Copy", [
 "Connecting the Outlook/Teams activity with the On failure path runs it only when the Copy fails.",
 "Setting retry to 0 only disables retries.",
 "A Lookup after On success would run when the copy succeeds - the opposite.",
 "A tumbling window is a trigger concept and doesn't add failure notifications."]],
["A Copy activity occasionally fails with transient", [
 "Retry count and interval handle transient errors without redesigning the pipeline.",
 "Lowering DIU reduces throughput and doesn't address timeouts.",
 "Switching tools is a big change for a transient problem.",
 "Disabling staging doesn't address transient network timeouts."]],
["A cleanup activity must run after a Copy activity", [
 "On success runs only if the copy succeeded.",
 "On failure runs only if the copy failed.",
 "On completion runs after the activity ends, whether it succeeded or failed.",
 "On skip runs only if the previous activity was skipped."]],
["A scheduled Dataflow Gen2 refresh fails with a credentials error", [
 "An authentication failure after a password change is fixed by updating the data source credentials/connection.",
 "Deleting the dataflow loses the work and doesn't fix the credentials.",
 "Capacity size doesn't affect credentials.",
 "V-Order is not related to authentication."]],
["A notebook fails with a driver out-of-memory error after calling df.collect()", [
 "collect() brings all rows to the driver; keep the work distributed or write results to a table instead.",
 "Adding cells doesn't change driver memory use.",
 "Restarting the session only delays the same failure.",
 "Caching the collected list keeps the huge data in the driver."]],
["An interactive notebook fails to start with an HTTP 430", [
 "HTTP 430 (TooManyRequestsForCapacity) means the Spark compute or rate limit of the capacity is reached; stop jobs, wait or scale up.",
 "A syntax error would fail in the cell, not at session start.",
 "An empty lakehouse doesn't cause this error.",
 "Git state doesn't affect session start."]],
["Which KQL management command lists recent ingestion failures", [
 ".show ingestion failures returns failed ingestion operations with error details.",
 "'.show tables failed' is not a valid command.",
 "'failures' is not a table you can query like that.",
 ".drop failures is not a valid command to list anything."]],
["Where in an eventstream do you look for runtime errors", [
 "Eventstreams expose data insights and runtime logs per node for troubleshooting.",
 "The Capacity Metrics app shows consumption, not per-node runtime errors.",
 "Git history shows definition changes, not runtime problems.",
 "Semantic model refresh history is unrelated to eventstreams."]],
["Two concurrent transactions update the same table in a warehouse", [
 "Fabric warehouse uses snapshot isolation; write-write conflicts abort one transaction, so retry and avoid concurrent writers to the same table.",
 "READ UNCOMMITTED is not the isolation level used and would not remove the conflict.",
 "Disabling statistics doesn't affect conflicts.",
 "Adding a clustered index doesn't resolve write conflicts."]],
["Which warehouse feature gives historical views of executed queries", [
 "Query insights (queryinsights views) keep query history, long-running and frequently run queries.",
 "sys.dm_exec_connections shows current connections only.",
 "The Monitor hub isn't the warehouse query history feature.",
 "Git history doesn't contain query runs."]],
["A new Delta table was written by Spark but is not yet visible", [
 "The SQL analytics endpoint discovers tables through asynchronous metadata sync, so a short delay is normal.",
 "V-Order isn't required for a table to appear.",
 "SQL endpoints can query Delta tables.",
 "A shortcut isn't needed for a table in the same lakehouse."]],
["A Delta table has thousands of tiny files", [
 "OPTIMIZE compacts small files into larger ones.",
 "VACUUM RETAIN 0 HOURS deletes old files and is unsafe; it doesn't compact.",
 "DROP TABLE destroys the data.",
 "ANALYZE collects statistics; it doesn't compact files."]],
["What does VACUUM do on a Delta table?", [
 "VACUUM removes files that are no longer referenced and older than the retention threshold (default 7 days).",
 "Compacting small files is OPTIMIZE.",
 "VACUUM doesn't reorder columns.",
 "VACUUM doesn't rebuild statistics."]],
["Which TWO statements about V-Order are correct?", [
 "V-Order is a write-time optimization of Parquet files that improves read performance.",
 "V-Order does not make writes faster; it adds some write cost.",
 "V-Order can add write overhead.",
 "V-Order does not replace compaction; OPTIMIZE is still needed."]],
["Queries often filter on a high-cardinality column", [
 "Z-order (or liquid clustering) co-locates similar values, improving data skipping without creating many partitions.",
 "Partitioning by a high-cardinality column creates many tiny partitions and files.",
 "Retention doesn't change query speed.",
 "More VACUUM runs don't improve data skipping."]],
["Streaming/small-batch jobs keep producing small files", [
 "Optimize write and auto compaction create larger files at write time or merge small files afterwards.",
 "Disabling checkpoints harms fault tolerance and doesn't fix file sizes.",
 "A broadcast join is a join strategy.",
 "Dynamic allocation adjusts executors, not file sizes."]],
["A Direct Lake semantic model refresh (framing)", [
 "OPTIMIZE compacts the small files; framing can fail when a table has too many Parquet files (for example more than 10,000).",
 "A sensitivity label classifies the model and has no effect on file counts or performance.",
 "A shortcut to S3 adds another storage location and does not fix a fragmented table.",
 "Workspace membership has no effect on framing or query speed."]],
["A ForEach activity loops over 200 tables", [
 "Turning off Sequential and raising the batch count runs iterations in parallel (up to 50).",
 "A Wait activity only adds delay.",
 "Lowering retries doesn't speed up the loop.",
 "Set variable doesn't copy data."]],
["Where do you check what limited a Copy activity's throughput", [
 "The activity run details show duration breakdown, throughput and parallel copies used.",
 "A Git diff shows definition changes, not run performance.",
 "Domain settings are governance settings.",
 "A sensitivity label doesn't give performance information."]],
["A warehouse loading process inserts one row at a time", [
 "Bulk, set-based loads (COPY INTO, CTAS, INSERT...SELECT) write fewer, larger files and are much faster.",
 "More singleton INSERTs make the problem worse.",
 "READ UNCOMMITTED doesn't fix small files.",
 "Disabling statistics makes plans worse."]],
["Query plans are poor because cardinality estimates", [
 "Updating statistics gives the optimizer accurate estimates after large changes.",
 "Truncating the table deletes data.",
 "GO is a client batch separator, not an optimization.",
 "A shortcut doesn't change estimates."]],
["You want the latest 30 days of data to be very fast", [
 "The hot cache keeps the last 30 days on fast storage and the retention policy keeps 2 years - exactly the requirement.",
 "That reverses the policies and would delete data after 30 days.",
 "Without a caching policy the recent data isn't kept hot.",
 "Retention of 30 days would delete data needed for compliance."]],
["Which TWO practices make KQL queries faster?", [
 "Time filters early prune data extents.",
 "has uses the index and is much cheaper than contains.",
 "contains scans text and is more expensive.",
 "Selecting all columns first processes much more data."]],
["A join between a 2 TB fact and a 20 MB dimension", [
 "Broadcasting the small side avoids shuffling the large table.",
 "Reducing to one partition kills parallelism.",
 "Converting to CSV makes reading slower.",
 "Disabling AQE removes adaptive optimizations."]],
["One stage in the Spark UI has a few tasks running far longer", [
 "A few long tasks while others finish quickly indicate data skew; salting, AQE skew handling or a better key help.",
 "A memory leak would not show as a skewed stage.",
 "Small files cause many tiny tasks, not a few long ones.",
 "A network outage would fail tasks, not make a few slower."]],
["A workload is dominated by heavy ingestion writes", [
 "writeHeavy is the profile for high-frequency ingestion and writes.",
 "readHeavyForSpark is for Spark workloads with frequent reads.",
 "readHeavyForPBI is for Power BI queries on Delta tables.",
 "'default-off' is not a Fabric resource profile."]],
["Which feature can accelerate Spark SQL/DataFrame workloads", [
 "The native execution engine runs supported operators in a native vectorized engine without code changes.",
 "Dynamic data masking is a SQL security feature.",
 "A starter pool is a compute option for fast startup.",
 "A variable library holds configuration values."]],
["You repeatedly use the same filtered DataFrame", [
 "cache()/persist() keeps the computed data for reuse within the session.",
 "collect() brings data to the driver.",
 "toPandas() also collects to the driver.",
 "unpersist() removes a cache."]],
["A table is partitioned by Date and queries use WHERE Date", [
 "A filter on the partition column lets the engine skip all other partitions (partition pruning).",
 "Partitioning does affect which files are read.",
 "Pruning avoids reading all files.",
 "Partitioning has nothing to do with encryption."]],
["When is partitioning a Delta table NOT recommended?", [
 "Small tables or high-cardinality columns create many tiny files and metadata overhead, so partitioning is not recommended there.",
 "A very large table with big partitions that queries always filter on is a good fit for partitioning.",
 "Large partitions on a low-cardinality column that queries filter on are a good fit.",
 "A coarse date partition with each partition well over 1 GB is acceptable; the docs advise caution with date columns and about 1 GB or more per partition."]],
["A scheduled semantic model refresh failed overnight", [
 "The refresh history of the model (and the Monitor hub) lists each attempt with status and error.",
 "Azure activity logs are not where Fabric refresh errors are shown.",
 "Git history shows definition changes.",
 "Endorsement settings are a governance label."]],
["Your capacity is regularly throttled", [
 "Staggering heavy schedules reduces overlapping peaks.",
 "Scaling up the SKU adds CUs; check the Capacity Metrics app first to find the biggest consumers.",
 "The Monitor hub is a monitoring tool; deleting it isn't possible or useful.",
 "Turning off Git doesn't affect compute consumption."]]
]);

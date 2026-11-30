/* Per-option / per-target explanations, batch 6: drag-and-drop (match) questions and extras (questions-match.js). */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["An Azure Blob Storage container receives .parquet", [
 "A file event narrowed with the subject filter to folder /sales and file type .parquet starts Pipeline A only for those files.",
 "A Fabric job event 'Job succeeded; Pipeline A' starts the notebook only after the pipeline succeeded.",
 "A Fabric job event 'Job failed; Pipeline A' starts the alert pipeline when Pipeline A fails."]],
["Which security feature should you use for each requirement?", [
 "Column-level security blocks access to a column (DENY SELECT on the column or granting only other columns).",
 "Dynamic data masking changes what is displayed (partial mask) without blocking the row.",
 "Row-level security filters rows per user with a security policy.",
 "A OneLake data access role limits which folders or tables Viewers can read.",
 "A sensitivity label classifies the item and the classification follows exported data."]],
["Which command or SqlPackage action should you use", [
 "dotnet build validates references and creates the .dacpac, with no database connection.",
 "Publish compares the .dacpac with the target and applies the changes.",
 "Script only writes the T-SQL update script.",
 "DeployReport writes an XML report of what a publish would change.",
 "Extract creates a .dacpac from an existing database."]],
["Which window type should you use for each streaming requirement?", [
 "Tumbling windows are fixed and non-overlapping, so each order is in one hour bucket.",
 "Hopping windows have a size (30 min) and a hop (5 min) and overlap.",
 "Session windows end after a gap of inactivity (20 minutes).",
 "Snapshot windows group events with identical timestamps."]],
["Which Fabric data store should you use for each workload?", [
 "A lakehouse stores files and Delta tables and is processed with Spark.",
 "A warehouse offers T-SQL DML, stored procedures and multi-table transactions.",
 "An eventhouse is built for high-volume telemetry queried with KQL."]],
["Which ingestion approach should you use for each requirement?", [
 "A shortcut points to S3 so the data is queried in place.",
 "Mirroring keeps a continuously replicated, read-only copy of a supported database.",
 "An eventstream ingests Event Hubs events with no code and can write to an eventhouse.",
 "Dataflow Gen2 is the low-code Power Query tool for analysts.",
 "A Copy job in incremental mode copies only rows newer than the stored watermark."]],
["Which Delta Lake feature or command should you use", [
 "OPTIMIZE compacts small files into larger ones.",
 "VACUUM removes unreferenced files older than the retention threshold.",
 "ZORDER BY (an OPTIMIZE option) co-locates similar values for data skipping.",
 "The mergeSchema write option lets the target table evolve with a new column.",
 "MERGE INTO performs the upsert by key."]],
["Which activity dependency condition should you use", [
 "On failure runs only when the upstream activity fails.",
 "On completion runs whether the upstream activity succeeded or failed.",
 "On success runs only when the upstream activity succeeded."]],
["Which Eventhouse (KQL database) feature should you use", [
 "The caching policy keeps recent data on fast storage.",
 "The retention policy deletes data automatically after the period.",
 "An update policy transforms rows at ingestion into another table.",
 "A materialized view maintains an aggregation such as latest value per key."]],
["After you change the runtime version of a Fabric environment", [
 "Correct: library specifications are migrated but compatibility is not guaranteed, so update or remove the conflicting libraries.",
 "Correct: publishing applies the corrected library set (and fails if dependency resolution still finds a conflict).",
 "Wrong: memory settings don't resolve version conflicts between libraries and the runtime.",
 "Wrong: more nodes don't fix an incompatible library.",
 "Wrong: high concurrency mode shares sessions and doesn't change library compatibility."]]
]);

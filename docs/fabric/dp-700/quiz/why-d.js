/* Per-option explanations, batch 4 (questions-extra.js). Ordering: one reason per step in correct order. Yes/No: one reason per statement. */
window.WHY_LIST = (window.WHY_LIST || []).concat([
/* ---- ordering ---- */
["Put the steps of a watermark-based incremental load", [
 "You need the last successfully loaded value first; it is the lower bound of the slice.",
 "Fix the upper bound before copying, so rows that arrive during the copy are picked up by the next run, not lost.",
 "Now copy only the rows between the two watermarks.",
 "Update the watermark last: if the copy failed the old value is still valid and the run can be repeated."]],
["Put the steps of a feature-branch workflow", [
 "Isolation starts with a feature branch and its own workspace.",
 "Developers change items only in the feature workspace, never in the shared one.",
 "Committing stores the item definitions in the feature branch.",
 "A pull request gives review and merges the work into main.",
 "The main workspace is updated from Git last, so it only receives reviewed work."]],
["Put the steps of loading a Type 2 dimension", [
 "Stage the source rows so you can compare them with the dimension.",
 "Close the current versions of the changed rows (end date / current flag) before inserting new versions.",
 "Insert new versions and new members with new surrogate keys.",
 "The fact load comes last because it resolves business keys to the surrogate keys that now exist."]],
["Put these Delta table maintenance steps", [
 "OPTIMIZE first: it writes compacted files and leaves the old ones unreferenced.",
 "Before deleting anything, check that nobody needs time travel or long-running reads on older versions.",
 "VACUUM last: it removes the unreferenced files older than the retention threshold."]],
/* ---- yes/no ---- */
["For each statement about OneLake shortcuts", [
 "A shortcut is a pointer; no data is copied into OneLake.",
 "Shortcuts support external stores such as Amazon S3, GCS and ADLS Gen2.",
 "Deleting the shortcut removes only the pointer; the target stays unchanged.",
 "Delta shortcuts under Tables are surfaced in the lakehouse and its SQL analytics endpoint."]],
["For each statement about mirroring", [
 "Mirrored data is stored in OneLake as Delta tables.",
 "Mirroring replicates automatically; no pipeline is required.",
 "A mirrored database has a SQL analytics endpoint for querying.",
 "Mirrored tables are read-only."]],
["For each statement about Fabric warehouse security", [
 "RLS is implemented with CREATE SECURITY POLICY and an inline table-valued function as predicate.",
 "Masking only changes what queries return; the stored data is not encrypted or changed.",
 "Column-level DENY SELECT is standard T-SQL permission handling.",
 "UNMASK (or CONTROL) lets a principal see real values."]],
["For each statement about streaming windows", [
 "Tumbling windows are fixed and non-overlapping, so each event is in exactly one window.",
 "Hopping windows overlap, so an event can fall into several windows.",
 "Session windows are defined by an inactivity gap, so their length varies.",
 "A watermark defines how late data is still accepted into a window."]],
["For each statement about workspace roles", [
 "Contributors can create, edit, delete and run items such as pipelines and notebooks.",
 "Viewers don't get ReadAll; Spark/OneLake file access needs Contributor or higher (or the ReadAll item permission).",
 "Viewers can connect to the SQL endpoint and read data with T-SQL (ReadData).",
 "Connecting a workspace to Git is limited to the Admin role."]],
["For each statement about SQL database projects", [
 "Build validates relationships between objects, such as a view referencing a column that doesn't exist.",
 "Build only validates and creates the .dacpac; deployment is a separate publish step.",
 "Publish calculates the difference between the .dacpac and the target and applies the change.",
 "For Fabric Data Warehouse only SDK-style (Microsoft.Build.Sql) projects are supported."]],
["Put the steps of a warehouse CI/CD flow", [
 "Everything starts with the declarative definitions in the project, under source control.",
 "Build is cheap and offline: it validates references and syntax and creates the .dacpac.",
 "Compare with the target and review the script or report before anything changes.",
 "Publish applies the reviewed change to the target warehouse."]],
/* ---- code completion ---- */
["Complete the Spark SQL statement so that data for CustomerId", [
 "ZORDER BY (col) co-locates similar values inside the compacted files, improving data skipping.",
 "PARTITION BY is not part of OPTIMIZE; partitioning is defined when the table is created.",
 "CLUSTER ON is not an OPTIMIZE clause.",
 "SORT WITHIN is not an OPTIMIZE clause."]],
["Complete the statement so it deletes unreferenced files", [
 "VACUUM <table> RETAIN 168 HOURS equals the default 7-day retention.",
 "OLDER THAN is not VACUUM syntax.",
 "KEEP 7 DAYS is not VACUUM syntax.",
 "PURGE 168 is not VACUUM syntax."]],
["Fill in the missing option so that the stream can restart", [
 "checkpointLocation stores offsets and state for restart without loss or duplication.",
 "cacheLocation is not a streaming option.",
 "stateStore is not the option that stores the checkpoint.",
 "recoveryPath is not a Structured Streaming option."]],
["Which KQL query returns the average EngineTemp", [
 "summarize with avg() and bin(Timestamp, 5m) aggregates per truck and bucket.",
 "project selects columns; it can't aggregate.",
 "extend adds a column per row and has no 'by' clause.",
 "KQL has no GROUP BY keyword; summarize ... by is used."]],
["Complete the T-SQL that applies the predicate function", [
 "CREATE SECURITY POLICY ... ADD FILTER PREDICATE binds the inline TVF to the table.",
 "ROW POLICY is not T-SQL syntax.",
 "ACCESS RULE is not T-SQL syntax.",
 "Masking is configured on a column with MASKED WITH, not a policy object."]],
["Which clause completes the Delta MERGE", [
 "whenNotMatchedInsertAll() inserts source rows that have no match in the target.",
 "whenNotMatchedBySourceDelete() deletes target rows missing in the source, which is the opposite.",
 "otherwiseInsert() doesn't exist.",
 "whenMissingAppend() doesn't exist."]],
/* ---- gaps ---- */
["During silver loading you want invalid rows", [
 "A reject/quarantine table keeps the load running, keeps evidence and lets you reprocess later.",
 "dropna silently loses rows.",
 "Failing on the first invalid row blocks all valid data.",
 "Fixing bad data in the semantic model hides the problem and reports wrong numbers."]],
["Sales events can be corrected up to three days", [
 "A rolling look-back window larger than the maximum lateness catches corrections and stays idempotent with MERGE/overwrite.",
 "Appending only today's events never picks up corrections.",
 "A monthly reload leaves errors in place for weeks.",
 "Ignoring corrections gives wrong totals."]],
["Which TWO conditions generally have to be met for notebooks", [
 "Notebooks must be run by the same user.",
 "Compute configuration (and libraries and default lakehouse) must match.",
 "Sharing happens inside one workspace, not across workspaces.",
 "Capacities are not a sharing boundary criterion; a session runs in one capacity anyway."]],
["A lakehouse has OneLake data access roles defined", [
 "Roles grant read access to selected folders/tables; they matter mainly for Viewers and users with item-level Read.",
 "Roles control read access, not write access to the workspace.",
 "Admins, Members and Contributors already have data access through their workspace role.",
 "OneLake security applies to lakehouse data, not only warehouses."]],
["A shortcut to an external ADLS Gen2 account suddenly", [
 "Shortcut access depends on the stored connection and the permissions of the identity; expired credentials or removed roles are the usual cause.",
 "V-Order doesn't control authorization.",
 "The number of tables doesn't cause authorization errors.",
 "Spark pool size doesn't cause authorization errors."]],
["A Direct Lake semantic model should show the latest Delta data", [
 "A semantic model refresh activity after the load makes the dependency explicit and deterministic.",
 "A second Copy would only move data again.",
 "A deployment rule is a CI/CD setting.",
 "A sensitivity label doesn't refresh anything."]],
["An eventstream stops delivering events to an eventhouse", [
 "The runtime logs / data insights of the destination node and the ingestion mapping of the KQL table show a schema mismatch.",
 "Deleting the eventstream loses the configuration and doesn't diagnose.",
 "Spark pool size is irrelevant to eventstream delivery.",
 "Re-creating the workspace is drastic and unrelated."]],
["What is the main benefit of managing a warehouse with a database project", [
 "A declarative project is reviewed in pull requests and deployed consistently to every environment.",
 "A project doesn't make the warehouse read-only.",
 "Git stores the project files, not the warehouse data.",
 "Notebooks are promoted differently; a database project is for the warehouse schema."]],
/* ---- Contoso ---- */
["Which combination satisfies the hourly load of the on-premises", [
 "A gateway lets the Copy activity reach the on-premises server, and the ModifiedAt watermark copies only new changes.",
 "A shortcut cannot mirror a database, and the requirement is a watermark-based hourly copy.",
 "A full refresh every hour re-copies 2 TB of history.",
 "An eventstream is for event sources, not a SQL Server table."]],
["How should the Spark notebooks read the Azure SQL product data", [
 "A managed private endpoint gives Spark private connectivity to the Azure SQL server (approval needed on the target).",
 "A gateway on a VM is for on-premises sources and adds a component to run.",
 "Making the server public contradicts the requirement.",
 "Manual CSV exports aren't an automated, supported pattern."]],
["How do you ensure that store managers see only the sales rows", [
 "RLS with a filter predicate returns only rows of the manager's store.",
 "Masking hides values but returns all rows.",
 "The Viewer role alone doesn't filter rows.",
 "One warehouse per store multiplies maintenance and still needs access control."]],
["Reports built on the Direct Lake model are slow because", [
 "OPTIMIZE compacts the small files; optimize write/auto compaction prevents them in the future.",
 "Switching to DirectQuery is usually slower, not faster.",
 "Workspace membership has no effect on query speed.",
 "Partitioning by a high-cardinality key would create even more small files."]],
/* ---- Fabrikam ---- */
["Which design delivers the dispatcher dashboards AND raw Delta", [
 "One eventstream can route the same stream to an eventhouse (fast KQL dashboards) and a lakehouse (Delta tables) without code.",
 "A nightly copy cannot give sub-minute freshness.",
 "A polling notebook hourly cannot give sub-minute freshness and needs code.",
 "Mirroring doesn't apply to Event Hubs."]],
["Which KQL pattern returns the latest position per truck", [
 "arg_max(Timestamp, *) by TruckId returns the whole latest row per truck.",
 "top 1 returns a single row for all trucks.",
 "distinct returns only the list of truck ids.",
 "count returns a number, not positions."]],
["Which policy settings meet the compliance and performance", [
 "Retention 2 years keeps data for compliance; hot cache 30 days keeps the frequently queried part fast.",
 "That reverses them and would delete the data after 30 days.",
 "Without hot cache, recent queries are slower.",
 "Retention of 30 days would break the 2-year compliance requirement."]],
["Which service sends the Teams message when engine temperature", [
 "Activator evaluates the condition over time on streaming data and triggers a Teams message.",
 "A deployment rule is a CI/CD setting.",
 "A sensitivity label is a classification.",
 "A semantic model refresh doesn't alert."]],
/* ---- roles / git / onelake ---- */
["Who can connect a workspace to a Git repository?", [
 "Connecting the workspace to a Git repository is an Admin capability.",
 "Contributors can create and edit items but cannot connect the workspace to Git.",
 "Members can add users with lower permissions but cannot connect the workspace to Git.",
 "Viewers are read-only."]],
["OneLake security (data access roles) is mainly useful", [
 "Viewers and item-level readers have no built-in data access beyond what you grant, so OneLake roles define it.",
 "Admins already have full data access.",
 "Members already have data access through the workspace role.",
 "Contributors already have data access through the workspace role."]],
/* ---- database projects ---- */
["A pull request renames a column that a view", [
 "dotnet build validates that the view only references existing columns and needs no database connection, so it fails the pull request early.",
 "Publish needs a target warehouse and credentials, and is a deployment step.",
 "Script compares with a target and produces a script; it doesn't validate the project offline.",
 "A manual SELECT depends on a person and a live warehouse, and doesn't prevent merging."]],
["What is the output artifact of building", [
 "The build output is a .dacpac, by default in bin/Debug.",
 "A .bacpac is produced by Export and includes data.",
 "A difference script is produced by SqlPackage Script, not by the build.",
 "A publish profile is an input file that stores publish options."]],
["With Direct Lake on SQL analytics endpoints, which situation", [
 "A SQL view cannot be loaded directly from a Delta table, so queries fall back to DirectQuery.",
 "OPTIMIZE keeps the table a normal Delta table; it improves, not triggers, fallback.",
 "V-Order is a Parquet layout optimization that Direct Lake likes; it does not cause fallback.",
 "Refreshing (framing) the model is normal operation and does not cause fallback."]],
["Which SqlPackage action only GENERATES a T-SQL script", [
 "Script creates the incremental T-SQL update script without applying it.",
 "Publish generates and executes the changes.",
 "Extract creates a .dacpac from an existing database.",
 "Export creates a .bacpac with schema and data."]]
]);

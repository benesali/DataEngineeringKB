/*
 * DP-700 practice questions - batch 2: ordering, yes/no statement tables, code completion,
 * case studies and coverage gaps. All original; facts checked against the official
 * Microsoft Fabric documentation (MicrosoftDocs/fabric-docs, CC BY 4.0).
 * Same fields as questions.js, plus:
 *   type:"order"  - o[] is listed in the CORRECT order (the app shuffles it)
 *   type:"yesno"  - s:[{t:"statement", a:true|false}]
 *   c:"caseId"    - links the question to window.CASES[caseId]
 */
window.CASES = {
  contoso: {
    title: "Contoso Retail",
    text: "Contoso runs 300 stores. Sales transactions live in an on-premises SQL Server (about 2 TB, a ModifiedAt column on every table, no CDC). " +
      "Product master data is in Azure SQL Database with public access disabled. Analysts use a Fabric lakehouse (bronze/silver/gold) and a Direct Lake semantic model on the gold layer. " +
      "Requirements: load sales every hour without re-copying history; store managers may see only the rows of their own store when they query the gold warehouse; " +
      "Spark notebooks must read product data without using the public internet; reports have become slow since the gold table is fed by thousands of small appends."
  },
  fabrikam: {
    title: "Fabrikam Fleet Telemetry",
    text: "Fabrikam receives GPS and engine telemetry from 40,000 trucks through Azure Event Hubs (about 20,000 events per second). " +
      "Dispatchers need dashboards with the latest position per truck and sub-minute freshness. Data scientists need the raw events as Delta tables in OneLake for model training. " +
      "Operations want a Teams message when a truck reports engine temperature above 110 C for five consecutive minutes. " +
      "Compliance requires raw events to be kept for 2 years, but only the last 30 days are queried often."
  }
};

window.QUESTIONS = window.QUESTIONS.concat([
/* ----------------------------- ORDERING ----------------------------- */
{ d:2, t:"Incremental load", type:"order",
  q:"Put the steps of a watermark-based incremental load in the correct order.",
  o:["Lookup the previous watermark value","Lookup the current maximum ModifiedAt in the source","Copy rows with ModifiedAt between the old and new watermark","Store the new watermark value"],
  e:"Read the old watermark, fix the upper bound with the new maximum (so rows arriving during the copy are not lost), copy the slice, and only then persist the new watermark - if the copy fails the old watermark is still valid and the run can be repeated." },
{ d:1, t:"Version control", type:"order",
  q:"Put the steps of a feature-branch workflow with Fabric Git integration in the correct order.",
  o:["Create a feature branch and connect (or branch out to) a separate workspace","Change items in the feature workspace","Commit the changes to the feature branch","Open a pull request and merge into the main branch","Update the main workspace from Git"],
  e:"Work is isolated in a feature workspace, committed to the feature branch, reviewed through a pull request, and finally synced into the workspace that is connected to the main branch." },
{ d:2, t:"Dimensional model", type:"order",
  q:"Put the steps of loading a Type 2 dimension and then a fact table in the correct order.",
  o:["Stage the new and changed source rows","Close the current dimension rows that changed (set end date / current flag)","Insert new versions of changed rows and brand-new rows with new surrogate keys","Look up dimension surrogate keys while loading the fact table"],
  e:"Dimensions must be complete and versioned before the fact load, because the fact load resolves business keys to the surrogate key that is valid for the event." },
{ d:3, t:"Optimize a lakehouse table", type:"order",
  q:"Put these Delta table maintenance steps in a sensible order for a table with many small files and old data files.",
  o:["Run OPTIMIZE to compact small files","Check that no reader needs time travel older than the retention period","Run VACUUM to delete files no longer referenced"],
  e:"Compaction first creates new files and leaves the old ones unreferenced; VACUUM then removes unreferenced files, so you must be sure nobody needs the older versions (default retention is 7 days)." },

/* ----------------------------- YES / NO TABLES ----------------------------- */
{ d:2, t:"Shortcuts", type:"yesno",
  q:"For each statement about OneLake shortcuts, choose Yes or No.",
  s:[{t:"A shortcut copies the target data into OneLake.", a:false},
     {t:"A shortcut can point to data in Amazon S3.", a:true},
     {t:"Deleting the shortcut object deletes the files in the target location.", a:false},
     {t:"A shortcut to a Delta table placed in the Tables area of a lakehouse can be queried through the SQL analytics endpoint.", a:true}],
  e:"Shortcuts are pointers - no copy is made. They support external stores such as S3, GCS and ADLS Gen2. Deleting the shortcut removes only the pointer. Delta shortcuts under Tables are surfaced in the SQL analytics endpoint." },
{ d:2, t:"Mirroring", type:"yesno",
  q:"For each statement about mirroring an operational database into Fabric, choose Yes or No.",
  s:[{t:"The mirrored data is stored in OneLake in Delta format.", a:true},
     {t:"You must build and schedule a pipeline to keep the mirror up to date.", a:false},
     {t:"The mirrored database can be queried through a SQL analytics endpoint.", a:true},
     {t:"You can run UPDATE statements against the mirrored tables.", a:false}],
  e:"Mirroring replicates continuously and automatically into read-only Delta tables in OneLake, exposed through a SQL analytics endpoint." },
{ d:1, t:"Security", type:"yesno",
  q:"For each statement about Fabric warehouse security, choose Yes or No.",
  s:[{t:"Row-level security uses a security policy with an inline table-valued function as predicate.", a:true},
     {t:"Dynamic data masking encrypts the data stored in the table.", a:false},
     {t:"A user can be denied SELECT on a single column.", a:true},
     {t:"A principal with the UNMASK permission sees real values in masked columns.", a:true}],
  e:"RLS = security policy + inline TVF. Masking only changes what a query returns, it does not encrypt storage. Column-level DENY and UNMASK are standard T-SQL permissions." },
{ d:2, t:"Windowing", type:"yesno",
  q:"For each statement about streaming windows, choose Yes or No.",
  s:[{t:"In a tumbling window every event belongs to exactly one window.", a:true},
     {t:"In a hopping window an event can belong to more than one window.", a:true},
     {t:"A session window has a fixed length that you choose in advance.", a:false},
     {t:"A watermark tells Structured Streaming how late data may still be accepted into a window.", a:true}],
  e:"Session windows are defined by an inactivity gap (the length varies, with an optional maximum). The other three statements are correct." },

/* ----------------------------- CODE COMPLETION ----------------------------- */
{ d:3, t:"Optimize a lakehouse table",
  q:"Complete the Spark SQL statement so that data for CustomerId is co-located inside the compacted files:\n\nOPTIMIZE sales.orders ______ (CustomerId)",
  o:["ZORDER BY","PARTITION BY","CLUSTER ON","SORT WITHIN"], a:[0],
  e:"OPTIMIZE ... ZORDER BY (col) rewrites files so that rows with similar values of the column sit together, improving data skipping." },
{ d:3, t:"Optimize a lakehouse table",
  q:"Complete the statement so it deletes unreferenced files older than 7 days:\n\nVACUUM sales.orders ______",
  o:["RETAIN 168 HOURS","OLDER THAN 7","KEEP 7 DAYS","PURGE 168"], a:[0],
  e:"VACUUM <table> RETAIN <n> HOURS. 168 hours is the default 7-day retention; going lower is blocked by a safety check because it breaks time travel and concurrent readers." },
{ d:2, t:"Spark Structured Streaming",
  q:"Fill in the missing option so that the stream can restart after a failure without reprocessing or losing data:\n\n(df.writeStream.format('delta').outputMode('append')\n   .option('______', 'Files/checkpoints/orders')\n   .toTable('silver_orders'))",
  o:["checkpointLocation","cacheLocation","stateStore","recoveryPath"], a:[0],
  e:"checkpointLocation stores offsets and state for exactly-once restart semantics." },
{ d:2, t:"KQL basics",
  q:"Which KQL query returns the average EngineTemp per truck in 5-minute buckets over the last 24 hours?\n\nTelemetry\n| where Timestamp > ago(24h)\n| ______",
  o:["summarize avg(EngineTemp) by TruckId, bin(Timestamp, 5m)","project avg(EngineTemp), TruckId","extend avg(EngineTemp) by 5m","group by TruckId, Timestamp 5m"], a:[0],
  e:"summarize aggregates; bin() rounds the timestamp to the bucket. project/extend don't aggregate, and KQL has no GROUP BY keyword." },
{ d:1, t:"Row-level security",
  q:"Complete the T-SQL that applies the predicate function to the table:\n\nCREATE ______ sec.StorePolicy\nADD FILTER PREDICATE sec.fn_store(StoreId) ON dbo.Sales\nWITH (STATE = ON);",
  o:["SECURITY POLICY","ROW POLICY","ACCESS RULE","MASKING POLICY"], a:[0],
  e:"CREATE SECURITY POLICY ... ADD FILTER PREDICATE binds an inline TVF to the table." },
{ d:2, t:"PySpark - upsert",
  q:"Which clause completes the Delta MERGE so that rows with a new key are added?\n\ntarget.alias('t').merge(src.alias('s'), 't.Id = s.Id')\n  .whenMatchedUpdateAll()\n  .______\n  .execute()",
  o:["whenNotMatchedInsertAll()","whenNotMatchedBySourceDelete()","otherwiseInsert()","whenMissingAppend()"], a:[0],
  e:"whenNotMatchedInsertAll inserts source rows that have no match in the target. whenNotMatchedBySourceDelete deletes target rows missing in the source." },

/* ----------------------------- COVERAGE GAPS ----------------------------- */
{ d:2, t:"Data quality patterns",
  q:"During silver loading you want invalid rows (null keys, negative amounts) kept for investigation instead of failing the load or being silently dropped. What pattern is recommended?",
  o:["Split the data into valid rows and a quarantine/reject table with the reason, and load only valid rows","Drop invalid rows with dropna()","Fail the pipeline on the first invalid row","Load everything and fix it in the semantic model"], a:[0],
  e:"A quarantine (reject) table keeps the load running, keeps evidence and lets you reprocess after the source is fixed." },
{ d:2, t:"Late-arriving data",
  q:"Sales events can be corrected up to three days after the original event. Your gold table is partitioned by SaleDate. Which loading approach is the most robust?",
  o:["Re-process (MERGE or overwrite) a rolling window of the last few days on every run","Append only today's events","Reload only the first day of every month","Ignore corrections"], a:[0],
  e:"A look-back window that is larger than the maximum lateness catches updates and late events and remains idempotent when MERGE/overwrite is used." },
{ d:1, t:"Spark settings",
  q:"Which TWO conditions generally have to be met for notebooks to share one Spark session in high concurrency mode?",
  o:["Same user","Same Spark configuration (compute and libraries)","Different workspaces","Different Fabric capacities"], a:[0,1],
  e:"Per the docs, notebooks share a session only if they are run by the same user, in the same workspace, with the same default lakehouse, the same Spark compute configuration and the same library packages. It never crosses users or workspaces." },
{ d:1, t:"OneLake security",
  q:"A lakehouse has OneLake data access roles defined. Which statement is correct?",
  o:["Roles grant read access to selected folders/tables; users who have the Viewer workspace role and are members of a role see only what the role allows","Roles grant write access to the whole workspace","Roles replace workspace roles for Admins","Roles only apply to warehouses"], a:[0],
  e:"OneLake data access roles add least-privilege read control inside a lakehouse; workspace Admin/Member/Contributor already have broad rights, so the roles matter for Viewers and shared users." },
{ d:3, t:"Shortcut errors",
  q:"A shortcut to an external ADLS Gen2 account suddenly returns authorization errors in a notebook, although it worked yesterday. What is the most likely cause?",
  o:["The credentials / permissions of the connection used by the shortcut expired or were changed","V-Order was disabled","The lakehouse has too many tables","The Spark pool is too small"], a:[0],
  e:"Shortcut access depends on the stored connection and on the permissions of the identity that reads the target; expired secrets or removed role assignments are the common cause." },
{ d:3, t:"Semantic model refresh",
  q:"A Direct Lake semantic model should show the latest Delta data after your pipeline finishes. What do you add to the pipeline?",
  o:["A semantic model refresh activity after the load","A second Copy activity","A deployment rule","A sensitivity label"], a:[0],
  e:"Direct Lake reads Delta files, but the model refresh (framing) updates which files it considers current; automatic updates can be on, but an explicit refresh activity makes the dependency deterministic." },
{ d:3, t:"Eventstream errors",
  q:"An eventstream stops delivering events to an eventhouse after a schema change in the incoming JSON. Where do you start?",
  o:["Check runtime logs / data insights of the destination node and the ingestion mapping of the KQL table","Delete the eventstream","Increase the Spark pool size","Re-create the workspace"], a:[0],
  e:"Mapping mismatches between event schema and the destination table are a frequent cause; the eventstream monitoring tabs and `.show ingestion failures` show the details." },
{ d:1, t:"Database projects",
  q:"What is the main benefit of managing a warehouse with a database project in source control?",
  o:["Schema changes are declarative, reviewed in pull requests and deployed consistently to every environment","The warehouse becomes read-only","Data is copied to Git","It replaces deployment pipelines for notebooks"], a:[0],
  e:"A database project describes the desired schema; build/publish computes and applies the difference per environment." },

/* ----------------------------- CASE STUDY: CONTOSO ----------------------------- */
{ d:2, t:"Case: ingestion", c:"contoso",
  q:"Which combination satisfies the hourly load of the on-premises sales data without re-copying history?",
  o:["Pipeline Copy activity through an on-premises data gateway, filtering on ModifiedAt greater than the stored watermark","Mirroring of the on-premises SQL Server through a shortcut","Dataflow Gen2 full refresh every hour","Eventstream from the SQL Server"], a:[0],
  e:"There is no CDC, but a ModifiedAt column - the watermark pattern works. On-premises sources require an on-premises data gateway." },
{ d:1, t:"Case: private access", c:"contoso",
  q:"How should the Spark notebooks read the Azure SQL product data without using the public internet?",
  o:["Create a managed private endpoint to the Azure SQL server and approve it","Install an on-premises data gateway on a VM","Make the server public and use a firewall rule","Export the table to CSV by hand"], a:[0],
  e:"Managed private endpoints give Fabric Spark private connectivity to Azure PaaS resources (the request must be approved on the target resource)." },
{ d:1, t:"Case: store security", c:"contoso",
  q:"How do you ensure that store managers see only the sales rows of their own store in the gold warehouse?",
  o:["Row-level security: an inline table-valued function as filter predicate plus a security policy on the sales table","Dynamic data masking on StoreId","Give every manager the Viewer workspace role only","Create one warehouse per store"], a:[0],
  e:"Row filtering is done with RLS. Masking hides values but does not remove rows; workspace roles alone don't filter rows." },
{ d:3, t:"Case: slow reports", c:"contoso",
  q:"Reports built on the Direct Lake model are slow because the gold table has thousands of small files. What is the best remedy?",
  o:["Run OPTIMIZE on the table (and enable optimize write / auto compaction for the load)","Switch every visual to DirectQuery","Add more workspace members","Partition the table by TransactionId"], a:[0],
  e:"Compaction restores efficient file sizes; partitioning by a high-cardinality key would make the problem worse." },

/* ----------------------------- CASE STUDY: FABRIKAM ----------------------------- */
{ d:2, t:"Case: streaming ingestion", c:"fabrikam",
  q:"Which design delivers the dispatcher dashboards AND raw Delta tables for the data scientists with the least custom code?",
  o:["An eventstream from Event Hubs with two destinations: an eventhouse (KQL database) and a lakehouse table","A nightly Copy job from Event Hubs to a warehouse","A Spark notebook polling Event Hubs every hour","Mirroring of Event Hubs"], a:[0],
  e:"Eventstreams route one source to several destinations without code; the eventhouse serves low-latency KQL dashboards and the lakehouse destination stores Delta." },
{ d:2, t:"Case: latest position", c:"fabrikam",
  q:"Which KQL pattern returns the latest position per truck for the dashboard?",
  o:["Telemetry | summarize arg_max(Timestamp, *) by TruckId","Telemetry | top 1 by Timestamp","Telemetry | distinct TruckId","Telemetry | count"], a:[0],
  e:"arg_max returns the entire row with the maximum timestamp per key. A materialized view on the same query makes the dashboard cheaper." },
{ d:3, t:"Case: retention and cache", c:"fabrikam",
  q:"Which policy settings meet the compliance and performance requirements?",
  o:["Retention policy 2 years and hot cache (caching policy) 30 days","Retention 30 days and hot cache 2 years","Retention 2 years and no caching","Retention 30 days only"], a:[0],
  e:"Retention controls how long data is kept; the caching policy keeps the most recent part on fast storage." },
{ d:3, t:"Case: temperature alert", c:"fabrikam",
  q:"Which service sends the Teams message when engine temperature stays above 110 C for five minutes?",
  o:["Fabric Activator with a rule on the eventstream/KQL data","A deployment rule","A sensitivity label","A semantic model refresh"], a:[0],
  e:"Activator evaluates conditions over time on streaming data and triggers actions such as Teams or e-mail messages." },

/* ----------------------------- verified against docs: roles ----------------------------- */
{ d:1, t:"Workspace roles", type:"yesno",
  q:"For each statement about workspace roles, choose Yes or No.",
  s:[{t:"A Contributor can run pipelines and notebooks.", a:true},
     {t:"A Viewer can read lakehouse data through Spark (ReadAll).", a:false},
     {t:"A Viewer can query a warehouse through its SQL endpoint (ReadData).", a:true},
     {t:"A Member can connect a workspace to a Git repository.", a:false}],
  e:"Viewers get ReadData (T-SQL) but not ReadAll (OneLake/Spark). Connecting a workspace to a Git repository is an Admin capability. Contributors can create, run and delete items." },
{ d:1, t:"Version control",
  q:"Who can connect a workspace to a Git repository?",
  o:["Workspace Admin","Any Contributor","Any Member","Any Viewer"], a:[0],
  e:"Connecting a workspace to Git is limited to the Admin role; other roles can then work with the connected workspace according to their permissions." },
{ d:1, t:"OneLake security",
  q:"OneLake security (data access roles) is mainly useful for which users, because the others already have broad data access through their workspace role?",
  o:["Viewers and users who only have item-level Read permission","Workspace Admins","Workspace Members","Workspace Contributors"], a:[0],
  e:"Admins, Members and Contributors already have data access through their workspace role; OneLake security restricts what Viewers and item-level readers can see." }
]);

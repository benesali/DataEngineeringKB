/*
 * DP-700 practice questions - batch 5: drop-down ("hot area") questions.
 * type:"dropdown": slots = [{label, o:[options], a:index of the correct option}]. Original scenarios.
 */
window.QUESTIONS = window.QUESTIONS.concat([

{ d:1, t:"Notebook parameters", type:"dropdown",
  q:"A pipeline has a string parameter named LoadDate. It contains a notebook activity named IngestSales. The notebook defines a default value for a variable named load_date and filters the source rows with it. You need every pipeline run to override the default with LoadDate. How should you configure the solution? Each correct selection is worth one point.",
  slots:[{label:"Cell that defines load_date in the notebook", o:["Parameter cell","Markdown cell","Locked cell","Hidden cell"], a:0},
         {label:"Name of the base parameter in the notebook activity", o:["load_date","LoadDate","@load_date","IngestSales"], a:0},
         {label:"Value of the base parameter", o:["@pipeline().parameters.LoadDate","@pipeline().parameters.load_date","@activity('IngestSales').output","@item()"], a:0}],
  e:"The pipeline's base parameters override the variables of the notebook's parameter cell, matched by name. The value comes from the pipeline parameter, written as @pipeline().parameters.<name>." },

{ d:1, t:"Dynamic expressions", type:"dropdown",
  q:"A Lookup activity named GetTables returns one row per table, with 'First row only' turned off. A ForEach activity must copy every table, and the Copy activity inside the loop needs the table name from the TableName column. How should you configure the solution? Each correct selection is worth one point.",
  slots:[{label:"Items of the ForEach activity", o:["@activity('GetTables').output.value","@activity('GetTables').output.firstRow","@pipeline().parameters.GetTables","@item().TableName"], a:0},
         {label:"Table name inside the loop", o:["@item().TableName","@activity('GetTables').output.TableName","@pipeline().parameters.TableName","@variables('TableName')"], a:0},
         {label:"Sequential setting to run iterations in parallel", o:["Off (batch count up to 50)","On"], a:0}],
  e:"A Lookup that returns all rows exposes them as output.value; inside the ForEach the current row is @item(). Turning Sequential off runs iterations in parallel with the batch count (maximum 50)." },

{ d:1, t:"Dynamic data masking", type:"dropdown",
  q:"You must mask the Email column of dbo.Customer so that most users see values such as aXXX@XXXX.com, and give the AuditRole role the real values with the least privilege. Complete the T-SQL statements. Each correct selection is worth one point.",
  slots:[{label:"ALTER TABLE dbo.Customer ALTER COLUMN Email ADD MASKED WITH (FUNCTION = '...')", o:["email()","default()","random()","partial()"], a:0},
         {label:"GRANT ... TO AuditRole", o:["UNMASK","SELECT","VIEW DEFINITION","CONTROL"], a:0}],
  e:"The email() function produces aXXX@XXXX.com. UNMASK is the targeted permission to see real values; CONTROL on the database would also work but is far broader." },

{ d:2, t:"Windowing", type:"dropdown",
  q:"A stream of sensor readings must produce a 30-minute average that is recalculated every 5 minutes. Which window configuration should you use? Each correct selection is worth one point.",
  slots:[{label:"Window type", o:["Tumbling","Hopping","Session","Snapshot"], a:1},
         {label:"Window size", o:["5 minutes","30 minutes","1 hour"], a:1},
         {label:"Hop size", o:["5 minutes","30 minutes","1 hour"], a:0}],
  e:"A hopping window has a size (how much data each window covers) and a hop (how often a new window starts). Overlap is expected: each event belongs to several windows." },

{ d:2, t:"Spark Structured Streaming", type:"dropdown",
  q:"A notebook counts events per device in 5-minute windows, accepts events that arrive up to 10 minutes late, and must restart without data loss. Complete the PySpark code: df.___('eventTime','10 minutes').groupBy(___('eventTime','5 minutes'),'deviceId').count().writeStream.format('delta').option('___','Files/chk/counts').toTable('counts'). Each correct selection is worth one point.",
  slots:[{label:"First method call", o:["withWatermark","window","trigger","repartition"], a:0},
         {label:"Function in groupBy", o:["window","withWatermark","trigger","cache"], a:0},
         {label:"Option name", o:["checkpointLocation","cacheLocation","stateStore","logPath"], a:0}],
  e:"withWatermark sets the allowed lateness, window() builds the time buckets, and checkpointLocation stores offsets and state for restarts." },

{ d:3, t:"Lakehouse table optimization", type:"dropdown",
  q:"A lakehouse Delta table has many small files. You must compact it, co-locate rows by CustomerId, remove unreferenced files older than the default retention, and prevent new small files at write time. Complete the commands. Each correct selection is worth one point.",
  slots:[{label:"OPTIMIZE sales.orders ... (CustomerId)", o:["ZORDER BY","PARTITION BY","SORT BY","GROUP BY"], a:0},
         {label:"VACUUM sales.orders ...", o:["RETAIN 168 HOURS","OLDER THAN 7","KEEP 7","PURGE"], a:0},
         {label:"Spark property that enables optimize write", o:["spark.databricks.delta.optimizeWrite.enabled","spark.sql.shuffle.partitions","spark.sql.parquet.vorder.default","spark.default.parallelism"], a:0}],
  e:"OPTIMIZE ... ZORDER BY (col) compacts and co-locates, VACUUM ... RETAIN 168 HOURS keeps the default 7-day retention, and the optimizeWrite property bins data into larger files at write time." },

{ d:1, t:"Database projects", type:"dropdown",
  q:"A team stores the schema of a Fabric warehouse as a SQL database project and builds it in a CI pipeline. Select the correct option for each item. Each correct selection is worth one point.",
  slots:[{label:"Project style supported for Fabric Data Warehouse", o:["SDK-style (Microsoft.Build.Sql)","Original (non-SDK) style"], a:0},
         {label:"Artifact produced by dotnet build", o:[".dacpac",".bacpac",".sql script of the differences",".scmp"], a:0},
         {label:"Needs a target warehouse to compare with", o:["sqlpackage /Action:Publish","dotnet build"], a:0}],
  e:"Fabric Data Warehouse supports only SDK-style projects. The build compiles the project to a .dacpac without any database; SqlPackage actions such as Publish compare that .dacpac with a target." }
]);

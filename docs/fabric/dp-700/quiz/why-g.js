/* Per-slot explanations, batch 7: drop-down questions (questions-dropdown.js). One reason per drop-down, in order. */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["A pipeline has a string parameter named LoadDate.", [
 "The cell that defines the variable must be toggled as the parameter cell; only its values are overridden by the activity's base parameters.",
 "The base parameter name must match the notebook variable (load_date), not the pipeline parameter name.",
 "The value is a dynamic expression that reads the pipeline parameter: @pipeline().parameters.LoadDate. Activity output and @item() are not valid sources here."]],
["A Lookup activity named GetTables returns one row per table", [
 "With 'First row only' off, the rows are returned as an array in output.value, which is what ForEach iterates over (firstRow is a single object).",
 "Inside the loop, the current element is @item(), and the column is addressed as @item().TableName.",
 "Turning Sequential off lets iterations run in parallel; the batch count controls how many run at once (up to 50)."]],
["You must mask the Email column of dbo.Customer", [
 "email() shows the first letter and the constant suffix, in the form aXXX@XXXX.com. default() masks fully, random() is for numbers and partial() is a custom string mask.",
 "UNMASK is the targeted permission to see real values. SELECT does not bypass masks, VIEW DEFINITION shows metadata, and CONTROL is far broader than needed."]],
["A stream of sensor readings must produce a 30-minute average", [
 "A hopping window is fixed-size and moves by a hop, so windows overlap. Tumbling windows don't overlap, session windows depend on inactivity and snapshot windows group identical timestamps.",
 "The window size is the span each average covers: 30 minutes.",
 "The hop is how often a new window starts: every 5 minutes."]],
["A notebook counts events per device in 5-minute windows", [
 "withWatermark(column, delay) defines how late events may arrive and bounds the state.",
 "window(column, duration) builds the 5-minute time buckets used in groupBy.",
 "checkpointLocation stores offsets and state so the query restarts without loss or duplicates."]],
["A lakehouse Delta table has many small files.", [
 "ZORDER BY is an OPTIMIZE option that co-locates similar values. PARTITION BY is defined at table creation, and the others are not OPTIMIZE clauses.",
 "VACUUM <table> RETAIN 168 HOURS equals the default 7-day retention.",
 "spark.databricks.delta.optimizeWrite.enabled bins data into larger files while writing; the other properties control shuffle partitions, V-Order and parallelism."]],
["A team stores the schema of a Fabric warehouse", [
 "Only SDK-style (Microsoft.Build.Sql) projects are supported for Fabric Data Warehouse.",
 "The build compiles the project to a .dacpac. A .bacpac comes from Export and includes data; the script of differences comes from SqlPackage Script.",
 "Publish compares the .dacpac with a target warehouse; dotnet build works offline."]]
]);

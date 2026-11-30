# 6-Week Study Plan

Assumes about 6-8 hours per week and some prior SQL / Python experience. Compress or stretch as needed.
Every week ends with a quiz checkpoint in the [practice quiz](practice-quiz.md).

| Week | Focus | Do | Checkpoint |
|---|---|---|---|
| 1 | Fabric foundations, lakehouse, medallion | Create a trial/dev capacity. Build a lakehouse, load files, create Delta tables, explore the SQL analytics endpoint. Read: OneLake, shortcuts. | Quiz: skill area 2, topic "Choose a data store", "Shortcuts", "Medallion" |
| 2 | Spark and transformations | Notebooks: PySpark joins, aggregations, dedupe with window functions, Delta `MERGE`, schema evolution. Environments and Spark pools. | Quiz: skill area 2 (PySpark, Delta) |
| 3 | Pipelines, dataflows, warehouse | Copy activity, Lookup + ForEach, watermark incremental load, parameters and dynamic expressions, Dataflow Gen2, warehouse T-SQL (`COPY INTO`, CTAS), SCD2. | Quiz: skill area 1 (Orchestration) + skill area 2 (Incremental, Dimensional) |
| 4 | Real-Time Intelligence | Eventstream to Eventhouse and Lakehouse, KQL basics (`summarize`, `bin`, `arg_max`), update policies, materialized views, Spark Structured Streaming, windowing, Activator. | Quiz: streaming + KQL questions |
| 5 | Security, governance, lifecycle | Workspace roles, item permissions, OneLake data access roles, RLS / CLS / DDM, sensitivity labels, endorsement, Git integration, deployment pipelines, variable libraries, database projects. | Quiz: skill area 1 |
| 6 | Monitor, optimize, exam practice | Monitor hub, workspace monitoring, Capacity Metrics app, error patterns, `OPTIMIZE`/`VACUUM`/V-Order, Spark tuning, warehouse query insights. Then 2 timed mock exams and Microsoft's practice assessment. | Mock exam >= 80 % twice |

## Tips from the outline

- The exam is mostly **scenario -> choose the right Fabric item**. Memorise the decision tables in the [cheat sheet](cheat-sheet.md).
- Expect to **read** code and **complete** code (PySpark, T-SQL, KQL) - you rarely write from scratch, but you must spot the wrong line.
- Case studies come with a long scenario; read the questions first, then scan the scenario for the facts you need.
- Hands-on beats reading: everything above can be done on a free Fabric trial.
- After each quiz, only re-read the topics you got wrong. The explanation links to a Microsoft Learn search for that topic.

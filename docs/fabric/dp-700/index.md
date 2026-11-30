# DP-700: Fabric Data Engineer Associate

**Exam DP-700 - Implementing Data Engineering Solutions Using Microsoft Fabric** leads to the
*Microsoft Certified: Fabric Data Engineer Associate* credential.

| | |
|---|---|
| Duration | 100 minutes |
| Passing score | 700 / 1000 |
| Question types | Multiple choice, multiple select, drag-and-drop / ordering, case studies |
| Languages you must read | T-SQL, PySpark, KQL |
| Prerequisite | None |

!!! warning "Check the source of truth"
    The outline below was taken from the official
    [study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700)
    (certification page last updated 19 Oct 2026). Microsoft revises the outline a few times a year -
    re-check it before you book the exam.

## Skills measured

The three areas are weighted equally (30-35 % each), so there is no area you can skip.

### 1. Implement and manage an analytics solution (30-35 %)

- **Workspace settings** - Spark, domain, OneLake, data workflow (Apache Airflow) settings
- **Lifecycle management** - version control (Git), database projects, deployment pipelines
- **Security and governance** - workspace and item access, row/column/object/file-level security, dynamic data masking, sensitivity labels, endorsement
- **Orchestration** - pipeline vs notebook, schedules and event triggers, parameters and dynamic expressions

### 2. Ingest and transform data (30-35 %)

- **Loading patterns** - full vs incremental, preparing dimensional models, streaming loads
- **Batch ingestion and transformation** - choose a store, dataflow vs notebook vs T-SQL, shortcuts, mirroring, pipelines, PySpark/SQL/KQL, denormalize, aggregate, duplicates / missing / late data
- **Streaming** - choose an engine, eventstreams, Spark Structured Streaming, KQL, windowing

### 3. Monitor and optimize an analytics solution (30-35 %)

- **Monitor** - ingestion, transformation, semantic model refresh, alerts
- **Identify and resolve errors** - pipeline, dataflow, notebook, eventhouse, eventstream, T-SQL
- **Optimize** - lakehouse tables, pipelines, warehouses, eventstreams/eventhouses, Spark, queries

## How to use this section

1. Skim the [study plan](study-plan.md) and book the exam date.
2. Work through the official learning paths and labs listed in [resources](resources.md).
3. Use the [cheat sheet](cheat-sheet.md) to drill the "which tool when" decisions - that is what most questions test.
4. Take the [practice quiz](practice-quiz.md) per skill area (207 questions in the exam formats, incl. banking scenarios: multiple select, drag and drop, drop-down, ordering, yes/no and case studies), then a timed mock exam.
5. Finish with Microsoft's own free practice assessment (link in resources).

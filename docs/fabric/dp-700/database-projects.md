# SQL Database Projects and CI/CD for Warehouses

*Skills-measured item: "Implement database projects" (Implement lifecycle management in Fabric).*

## The idea in one paragraph

A **SQL database project** is a folder of `.sql` files in Git. Each file declares **one object once** (a table, view, procedure ...) with a plain `CREATE` statement - never `ALTER`. A tool compiles the folder into one file, a **.dacpac**, which describes the whole schema. Another tool then **compares** that .dacpac with a real warehouse and applies exactly the difference. That split - *compile offline, deploy online* - is what the exam asks about.

```text
 .sql files (Git)  --dotnet build-->  .dacpac  --SqlPackage Publish-->  warehouse
   source code          compile          artifact       compare + apply      target
   (declarative)    (validate, offline)               (needs a target)
```

## The pieces

| Piece | What it is |
|---|---|
| `.sqlproj` | The project file. An **SDK-style** project starts with `<Sdk Name="Microsoft.Build.Sql" .../>`. Only SDK-style projects are supported for Fabric Data Warehouse. |
| `dotnet build` | Compiles the project. **Validates** syntax and the relationships between objects, then writes the `.dacpac` (default: `bin/Debug`). No database connection. |
| `.dacpac` | The build artifact: a compiled, declarative model of the schema. Reusable - the same file can be deployed to dev, test and prod. |
| **SqlPackage** | Command-line tool that works *with* a .dacpac and a **target**. Actions: `Publish`, `Script`, `DeployReport`, `Extract`, `Export`. |
| Publish profile | A small XML file with publish options and variables per environment. |

## What does `dotnet build` actually check?

The build **validates references**. If a pull request renames a table column but a view still uses the old name, the build fails - because "a view definition can't contain a table or columns that don't exist in the SQL project". It also checks that the T-SQL is valid for the project's target platform. That makes it the perfect first CI step: cheap, offline, and it needs no credentials.

## SqlPackage actions - which one when?

| Action | What it does | Needs a target? |
|---|---|---|
| `Publish` | Compares the .dacpac with the target, **generates the changes and executes them** | Yes |
| `Script` | Same comparison, but only **writes the T-SQL update script**; nothing is changed | Yes |
| `DeployReport` | Writes an XML **report** of what a publish would change | Yes |
| `Extract` | Creates a .dacpac **from an existing database** (reverse direction; schema, optionally data) | The database is the source |
| `Export` | Creates a **.bacpac** (schema **and data**) | The database is the source |

"Needs a target" means: the action's whole purpose is to *compare the project with something that already exists* (normally the live warehouse). The build has nothing to compare - it only looks at the source.

## A typical pipeline

1. **Edit** `.sql` files, open a pull request.
2. CI: **`dotnet build`** - fails the PR on broken references; publishes the `.dacpac` as a pipeline artifact.
3. CD (dev/test): **`SqlPackage /Action:Script`** or `DeployReport` - review what will change. The Fabric docs recommend generating and reviewing the script the first time you deploy.
4. CD: **`SqlPackage /Action:Publish`** with the environment's publish profile.

## Exam traps

- "Validate the project **without connecting to a database** and create an artifact" -> **`dotnet build`**. Publish, Script and DeployReport all compare against a target.
- "Generate a script but **do not change** the warehouse" -> `Script` (Publish would execute it).
- "Create a .dacpac **from an existing** warehouse" -> `Extract` (or *Create project from database* in VS Code).
- A .dacpac is a **schema** package (data can be added only if you ask for it when extracting); a .bacpac holds schema **and data** by default.
- Fabric Data Warehouse: **SDK-style projects only**.
- Git integration for a warehouse commits the warehouse as a database project too, so the same project can be built in CI.

## Practice

Open the [practice quiz](practice-quiz.md) and choose the *Database projects* questions (practice mode shows a **Hint** with the docs and, after you answer, the reason for every option).

## Sources

- [Develop warehouse projects in Visual Studio Code (Fabric docs)](https://learn.microsoft.com/en-us/fabric/data-warehouse/develop-warehouse-project)
- [What are SQL database projects?](https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/sql-database-projects)
- [SqlPackage actions overview (Publish, Script, DeployReport, Extract, Export)](https://learn.microsoft.com/en-us/sql/tools/sqlpackage/sqlpackage)
- [SqlPackage Publish](https://learn.microsoft.com/en-us/sql/tools/sqlpackage/sqlpackage-publish) and [SqlPackage Script](https://learn.microsoft.com/en-us/sql/tools/sqlpackage/sqlpackage-script)
- [Source control for Fabric Data Warehouse](https://learn.microsoft.com/en-us/fabric/data-warehouse/git-integration)

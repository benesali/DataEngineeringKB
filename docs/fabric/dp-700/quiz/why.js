/* Per-option explanations, batch 1 (skill area 1). Entry = [question prefix, reasons in the order of the options]. */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["A developer must create and edit notebooks", [
 "Viewer is read-only: it can see items and their output but cannot create, edit or run them.",
 "Contributor can create, edit, delete and run items, but cannot add people or allow resharing - exactly the least privilege required.",
 "Member can do everything a Contributor can and also add users with lower permissions and allow resharing - more than required.",
 "Admin has full control, including adding admins, deleting the workspace and connecting it to Git - far more than required."]],
["Which TWO actions can a workspace Viewer perform?", [
 "Viewers can connect to the SQL analytics endpoint and read data with T-SQL (ReadData).",
 "Editing a notebook is a write operation; Viewer has no write permission on items.",
 "Viewers can view items in the workspace and the execution output of pipelines and notebooks.",
 "Creating items needs at least the Contributor role."]],
["You share a lakehouse with a user. They must read", [
 "Read only lets the user connect to the item, but does not give access to the data itself.",
 "ReadData exposes the data through the SQL analytics endpoint only; it does not give file access via OneLake/Spark.",
 "ReadAll gives read access to the underlying OneLake data (files and tables) through Spark and OneLake APIs, and nothing more.",
 "Write would let the user modify data, which the requirement forbids."]],
["All notebooks in a workspace must start with the same approved", [
 "A %pip cell in every notebook is manual, easy to forget and slow; it is not a central setting.",
 "An Environment bundles libraries and Spark configuration; setting it as the workspace default applies it to every notebook that doesn't override it.",
 "A bigger custom pool changes compute size, not which libraries are installed.",
 "High concurrency mode shares sessions; it does not define libraries."]],
["Short interactive notebook sessions should start in seconds", [
 "Custom pools are created on demand and start more slowly than the pre-warmed starter pool.",
 "Starter pools are pre-warmed and typically start a session in about 5 to 10 seconds with no setup.",
 "A Spark job definition is for batch jobs, not interactive notebook sessions.",
 "Azure Databricks compute is not a Fabric notebook compute option."]],
["Several notebooks run by the same user in one pipeline", [
 "Autoscale changes how many nodes a pool can use, not how many notebooks share a session.",
 "Dynamic allocation adjusts executors inside one session; it does not share a session between notebooks.",
 "High concurrency mode lets notebooks (also from a pipeline) attach to one session when user, lakehouse, compute configuration and libraries match.",
 "V-Order is a Parquet write optimization and has nothing to do with sessions."]],
["The finance department wants to group all of its workspaces", [
 "A deployment pipeline promotes content between stages; it does not group workspaces by business area.",
 "A domain groups workspaces by business area and lets domain admins/contributors manage governance settings for them.",
 "A managed private endpoint is a network feature for private connectivity.",
 "A capacity is a pool of compute (CUs), not a governance grouping."]],
["You want to give a user access to only the /Files/hr folder", [
 "Dynamic data masking changes what SQL queries return in masked columns; it does not control folder access.",
 "OneLake data access roles (OneLake security) grant read access to selected folders or tables to the role members.",
 "Row-level security filters rows in SQL queries; it does not restrict a folder in OneLake.",
 "Contributor is a workspace-wide role with broad access to all data in the workspace."]],
["A team already has Python DAGs written for Apache Airflow", [
 "Dataflow Gen2 is a Power Query based tool, not an Airflow runtime.",
 "An Apache Airflow job runs Airflow DAGs as a managed Fabric item, so no infrastructure has to be managed.",
 "A Spark job definition runs Spark code, not Airflow DAGs.",
 "A KQL queryset stores KQL queries."]],
["Which TWO Git providers can a Fabric workspace", [
 "Azure DevOps (cloud) is supported.",
 "GitHub (cloud) is supported.",
 "Bitbucket is not a supported provider.",
 "GitLab is not a supported provider."]],
["A workspace is connected to a Git branch. What is committed", [
 "Data is never stored in Git; the Delta tables stay in OneLake.",
 "Git integration stores the item definitions (metadata and code), not the data.",
 "There is no full OneLake backup in Git integration.",
 "Spark logs are runtime output, not part of an item definition."]],
["Developers each want an isolated copy", [
 "Everyone editing the same workspace gives no isolation; version history doesn't prevent overwriting each other's work.",
 "A feature branch connected to its own workspace isolates the work; changes are merged back through a pull request.",
 "Sharing production as Contributor risks unreviewed changes in production.",
 "Exporting zip files loses version control, review and merge support."]],
["After deploying a semantic model from Test to Production", [
 "Manual edits after every deployment are error-prone and defeat automation.",
 "Deployment rules (data source / parameter rules) override connection settings per stage during deployment.",
 "Renaming the workspace does not change data source settings.",
 "A separate pipeline per stage is unnecessary; rules solve it inside one pipeline."]],
["You need parameter values (for example a lakehouse name", [
 "An Environment defines Spark libraries and settings, not per-stage parameter values.",
 "A variable library holds variables with a value set per stage; items reference the variables and the stage selects the active value set.",
 "An eventstream moves streaming data and has nothing to do with configuration values.",
 "A data agent is an AI feature, not a configuration store."]],
["Your team wants the schema of a Fabric warehouse stored as code", [
 "A SQL database project describes the schema declaratively; building it creates a .dacpac that CI can validate and publish to every environment.",
 "A .bacpac contains data as well, and a nightly export is a backup, not source control.",
 "Copying definitions into a notebook is manual and not declarative or versioned as a project.",
 "Mirroring to Azure SQL is replication of data, not schema management."]],
["Sales reps must only see rows of their own region", [
 "RLS is a security policy that binds an inline table-valued function as a filter predicate to the table.",
 "Masking changes how a column is displayed; it never removes rows.",
 "DENY SELECT blocks the whole table or column, not individual rows.",
 "A sensitivity label classifies content; it does not filter rows."]],
["A group may query the Customer table but must not read", [
 "Grant on the table and DENY on the Salary column is the simple column-level security pattern.",
 "A security policy filters rows, not columns.",
 "Masking would still return a masked value and does not block the column; the requirement is no read at all.",
 "Moving the table elsewhere is unnecessary and does not solve access control."]],
["You want users without special rights to see e-mail addresses like", [
 "ADD MASKED WITH (FUNCTION = 'email()') masks the value at query time (aXXX@XXXX.com) while stored data stays unchanged.",
 "A security policy filters rows; it doesn't change how a column is displayed.",
 "Column encryption is not what dynamic data masking does and has no such T-SQL clause here.",
 "UPDATE would permanently destroy the real data."]],
["Which T-SQL permission lets a specific user see unmasked", [
 "UNMASK on the column (or CONTROL on the database) allows retrieving the real values.",
 "CONTROL on a schema alone is not the permission documented for unmasking.",
 "VIEW DEFINITION shows metadata only.",
 "EXECUTE allows running procedures and does not reveal masked data."]],
["Where do sensitivity labels applied to Fabric items come from?", [
 "Fabric uses the sensitivity labels defined in Microsoft Purview Information Protection for the tenant.",
 "Azure Key Vault stores secrets and keys, not labels.",
 "Conditional Access controls sign-in conditions, not data classification.",
 "Capacity settings define compute, not labels."]],
["Which TWO of these are endorsement badges", [
 "Promoted is an endorsement badge, set by the item creators when an item is ready for sharing and reuse.",
 "Certified is an endorsement badge and is set by an organization-authorized reviewer.",
 "'Verified' is not an endorsement badge; the three badges are Promoted, Certified and Master data.",
 "'Approved' is not an endorsement badge; the three badges are Promoted, Certified and Master data."]],
["You need to copy files from SFTP, branch on a condition", [
 "A notebook is for code-based transformation; control flow, loops and notifications are pipeline features.",
 "A data pipeline is the orchestration item: Copy, If/Switch, ForEach and notification activities.",
 "An eventstream processes streaming events and does not orchestrate file copies.",
 "A semantic model is an analytical model, not an orchestrator."]],
["You need complex row-level transformations with custom Python", [
 "A Copy activity moves data with simple mapping; it is not a transformation engine for custom code.",
 "A Spark notebook gives full code control and distributed compute for large volumes and custom libraries.",
 "An eventstream is for streaming events, not batch Python transformations.",
 "Set variable only stores a value in a pipeline."]],
["A pipeline should run whenever a new file lands", [
 "A one-minute schedule polls and wastes capacity; the requirement says no polling.",
 "A storage event trigger (Activator) starts the pipeline when a blob-created event occurs.",
 "A deployment rule changes settings between stages; it doesn't trigger runs.",
 "A shortcut exposes data; it doesn't start pipelines."]],
["Which TWO things can start a Fabric data pipeline automatically?", [
 "Schedules start pipelines automatically.",
 "File events (storage / OneLake events) start pipelines through event triggers.",
 "Changing a sensitivity label doesn't trigger pipelines.",
 "Endorsing a pipeline is a governance action, not a trigger."]],
["A Lookup activity named GetTables returns a list", [
 "@activity('GetTables').output.value returns the array of rows of a Lookup with 'first row only' off - the right ForEach input.",
 "That expression reads a pipeline parameter; GetTables is an activity, not a parameter.",
 "@item() is only valid inside the loop, and it is the current element, not a property named GetTables.",
 "@variables() reads a pipeline variable, not an activity output."]],
["A pipeline must pass a date to a notebook activity", [
 "Base parameters only override values in a cell that is designated as a parameter cell.",
 "Mark the cell as a parameter cell; the pipeline's base parameters then override its values.",
 "A file in the lakehouse is an extra moving part and not how notebook parameters work.",
 "%pip installs libraries; it doesn't pass parameters."]],
["Inside a notebook you want to run five other notebooks in parallel", [
 "A for loop with notebook.run executes them one after another, not in parallel with dependencies.",
 "notebookutils.notebook.runMultiple runs several notebooks concurrently and supports a DAG with dependencies.",
 "%run inlines another notebook sequentially into the same session.",
 "fs.mount mounts storage; it doesn't run notebooks."]],
["Spark notebooks must read from an Azure SQL database that has public", [
 "A managed private endpoint gives Spark private connectivity to the Azure resource without the public internet (it must be approved on the target).",
 "An on-premises data gateway is for on-premises sources.",
 "Dataflow Gen2 is not a Spark connectivity option.",
 "A deployment rule is a CI/CD setting, not a network path."]],
["A pipeline Copy activity must read from a SQL Server in your on-premises", [
 "An on-premises data gateway bridges Fabric and the on-premises network.",
 "Managed private endpoints target Azure PaaS resources, not an on-premises server.",
 "Mirroring is a separate replication feature, not something a Copy activity uses to reach its source.",
 "A shortcut cannot connect to an on-premises SQL Server."]]
]);

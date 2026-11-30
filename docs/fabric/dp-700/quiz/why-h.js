/* Explanations, batch 8: banking scenarios (questions-banking.js). */
window.WHY_LIST = (window.WHY_LIST || []).concat([
["Which Fabric feature should keep the analytics copy", [
 "Correct: mirroring replicates the supported database continuously into OneLake as read-only Delta tables, with no pipelines to build.",
 "Wrong: a nightly copy is batch, not near real time, and needs a pipeline.",
 "Wrong: a dataflow refresh every five minutes is still a scheduled batch that you must build and maintain.",
 "Wrong: a shortcut cannot point to a database server."]],
["How should you restrict branch managers", [
 "Correct: row-level security uses a predicate function and a security policy to return only the rows of the manager's branch.",
 "Wrong: masking changes how a column is displayed; all rows are still returned.",
 "Wrong: one warehouse per branch multiplies maintenance and still needs access control.",
 "Wrong: denying the column blocks the column for everyone but doesn't filter rows."]],
["Call-centre agents must see only the last four digits", [
 "Correct: a partial() mask shows only the chosen part and UNMASK lets compliance officers see the real number.",
 "Wrong: email() is designed for e-mail addresses (aXXX@XXXX.com).",
 "Wrong: encrypting the column and sharing the key is not what dynamic data masking does and would not show the last four digits to agents.",
 "Wrong: a security policy filters rows, not column values."]],
["Which window type should detect a card", [
 "Correct: a sliding window re-evaluates the last five minutes whenever an event enters or leaves it, so a burst is detected wherever it starts.",
 "Wrong: a tumbling window uses fixed buckets, so three declines that straddle a boundary would be missed.",
 "Wrong: a session window ends after an inactivity gap and does not measure a fixed five-minute period.",
 "Wrong: a snapshot window groups events with identical timestamps."]],
["Regulators need the customer's address", [
 "Correct: Type 2 keeps every version, and the fact row points to the version valid at the event.",
 "Wrong: Type 1 overwrites the address and loses the history.",
 "Wrong: Type 3 keeps only one previous value, not the address valid at every transaction.",
 "Wrong: the current address changes the meaning of old transactions."]],
["A bank's core system sends account transactions", [
 "Correct: merging on the transaction id makes a replay idempotent.",
 "Correct: a look-back window lets late corrections be applied.",
 "Correct: reversals as separate rows keep the audit trail.",
 "Wrong: deleting the original loses the history regulators need.",
 "Wrong: a nightly full reload is expensive and doesn't solve duplicates by itself.",
 "Wrong: appending without a key creates duplicates on replay."]],
["Which control should you use for each banking requirement?", [
 "Row-level security filters rows by user, here by branch.",
 "Dynamic data masking changes the displayed value to the last four digits.",
 "Column-level security blocks the national identifier column entirely.",
 "A sensitivity label classifies the table and the classification follows exports.",
 "A OneLake data access role limits a lakehouse folder to the auditors."]],
["You must mask the CardNumber column", [
 "partial(0,\"XXXX-XXXX-XXXX-\",4) exposes no prefix, pads with the given text and exposes the last four characters. default() fully masks, email() is for e-mail and random() is for numbers.",
 "UNMASK (for example granted to a Compliance role) lets principals see real values. SELECT alone and the Viewer role leave the mask in place, and masking can be lifted for authorized principals.",
 "The agent sees the padding text followed by the last four digits: XXXX-XXXX-XXXX-1111."]],
["Put the steps of a daily card-transaction load", [
 "Land the files unchanged first, so you can always re-process from the source of truth.",
 "Validate before cleansing; rejects go to a quarantine table instead of blocking or being dropped.",
 "Cleanse and conform into silver with an idempotent MERGE on the transaction id.",
 "Publish aggregates to gold last, from validated and conformed data."]],
["For each statement about protecting banking data", [
 "The docs say masking doesn't prevent exhaustive queries that expose pieces of data; combine it with column-level and row-level security.",
 "Row-level security is supported on warehouse tables and on SQL analytics endpoints.",
 "A label classifies and can protect exports, but it doesn't by itself grant or deny read access to data.",
 "Admin, Member and Contributor users see unmasked data."]],
["A month-end credit-risk report", [
 "Correct: OPTIMIZE compacts small files so scans are efficient.",
 "Correct: broadcasting small dimension tables avoids shuffling the large table.",
 "Correct: the Spark UI shows skew and long shuffles so you tune what is actually slow.",
 "Wrong: collect() pulls all rows to the driver.",
 "Wrong: coalesce(1) removes parallelism.",
 "Wrong: AQE adapts shuffle partitions and handles skew; disabling it removes that help."]],
["Which fact table type should you use for each banking measure?", [
 "A transaction fact has one row per event, here per card payment.",
 "A periodic snapshot records the state at regular intervals, here the end-of-day balance.",
 "An accumulating snapshot tracks a process through milestones, here a loan application.",
 "A factless fact records that something happened or was possible, with no numeric measure."]],
["Card settlement files arrive up to five days", [
 "Correct: a look-back window longer than the delay plus MERGE applies late files and can be repeated safely.",
 "Wrong: appending only today's files misses late settlements.",
 "Wrong: a monthly reload leaves wrong amounts for weeks.",
 "Wrong: ignoring late files gives incorrect settled amounts."]],
["Internal auditors must run T-SQL queries", [
 "Correct: sharing the item gives access to that item only.",
 "Correct: Read and ReadData allow T-SQL reads and nothing else.",
 "Wrong: the Viewer role applies to the whole workspace, so the auditors would see all items.",
 "Wrong: Contributor allows changes and sees all items.",
 "Wrong: Admin allows everything."]]
]);

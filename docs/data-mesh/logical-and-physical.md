# Logical and Physical: Models and Contracts

Two people can say "the payment table" and mean different things: one means *what a payment is* (a business concept with attributes and rules), the other means *how it is stored* (a Delta table with a clustering key). Keeping those two views apart is what lets a data product **change its technology without breaking its consumers**. This chapter shows the separation in data modelling and in [data contracts](data-contracts.md), with an example from retail banking.

## Three levels of a data model

| Level | Answers | Audience | Depends on technology? | Typical content |
|---|---|---|---|---|
| **Conceptual** | *What does the business care about?* | Business owners, domain experts | No | Entities and relationships in business words |
| **Logical** | *What exactly do we know about it?* | Data modellers, analysts, product owners | No | Attributes, business data types, keys, rules, definitions |
| **Physical** | *How is it stored and accessed here?* | Data engineers | **Yes** | Tables, column types, partitioning or clustering, indexes, file format, constraints |

The levels are not three documents to maintain in parallel for their own sake. Each answers a different question and has a different rate of change: the business meaning changes slowly, the physical design changes whenever the platform, the volume or the access pattern changes.

## Worked example: a payment in a bank

The example uses the fictional *Northwind Bank*.

### Conceptual

> A **Customer** holds one or more **Accounts**. A **Payment** debits one account and credits another (or an external account). A payment has a **status** that moves from *initiated* to *settled* or *rejected*.

Three entities, two relationships, no attributes. This is the level you draw with the business.

### Logical

| Entity `Payment` | Business type | Rule or definition |
|---|---|---|
| `payment_id` (key) | Identifier | Unique per payment; assigned by the payments system |
| `amount` | Monetary amount, positive | Reversals are separate payments that reference the original |
| `currency_code` | Code | ISO 4217 alphabetic code |
| `debtor_account` | Account number (IBAN) | Must pass the IBAN checksum |
| `creditor_account` | Account number (IBAN) | Same rule |
| `booking_date` | Date | Date the payment was posted to the account |
| `value_date` | Date | Date from which the amount counts for interest |
| `status` | Code list | `INITIATED`, `SETTLED`, `REJECTED` |

Relationships: `Payment` references `Account` twice (debtor and creditor); `Account` references `Customer`. The logical model decides things that are true on every platform: *amount is positive, the identifier is the key, reversals are rows*. It does **not** say `DECIMAL(18,2)`, clustering, or Parquet.

If the target is a dimensional model, the logical level also fixes the **grain** ("one row per settled payment") and which attributes belong to dimensions; see [Fact Table Types](../data-modeling/fact-types.md).

### Physical: the same logical model, three implementations

**Delta Lake table (Spark SQL)**

```sql
CREATE TABLE gold.settled_payment (
    payment_id     STRING         NOT NULL,
    amount         DECIMAL(18,2)  NOT NULL,
    currency_code  STRING         NOT NULL,
    debtor_iban    STRING         NOT NULL,
    booking_date   DATE           NOT NULL,
    value_date     DATE           NOT NULL
) USING DELTA
CLUSTER BY (booking_date);

ALTER TABLE gold.settled_payment
    ADD CONSTRAINT amount_positive CHECK (amount > 0);
```

**Apache Iceberg table (Spark SQL)**

```sql
CREATE TABLE lake.gold.settled_payment (
    payment_id     STRING         NOT NULL,
    amount         DECIMAL(18,2)  NOT NULL,
    currency_code  STRING         NOT NULL,
    debtor_iban    STRING         NOT NULL,
    booking_date   DATE           NOT NULL,
    value_date     DATE           NOT NULL
) USING iceberg
PARTITIONED BY (months(booking_date));
```

**Warehouse table (T-SQL)**

```sql
CREATE TABLE gold.settled_payment (
    payment_id     VARCHAR(36)    NOT NULL,
    amount         DECIMAL(18,2)  NOT NULL,
    currency_code  CHAR(3)        NOT NULL,
    debtor_iban    VARCHAR(34)    NOT NULL,
    booking_date   DATE           NOT NULL,
    value_date     DATE           NOT NULL
);
```

The three physical designs differ in types (`STRING` vs `VARCHAR(36)`), in layout (clustering vs a partition transform vs engine-managed layout) and in how a rule such as *amount is positive* is enforced. The **logical model is identical**. (An IBAN has at most 34 characters, which is why `VARCHAR(34)` is a safe physical choice.)

## How the two levels appear in a data contract

In the Open Data Contract Standard each column (property) carries **both** descriptions:

| Contract field | Level | Example |
|---|---|---|
| `name`, `businessName`, `description`, `classification` | Logical | `amount`, "Amount", "Settled amount, always positive", `confidential` |
| `logicalType` | Logical | `number`, `string`, `date` |
| `physicalType` | Physical | `decimal(18,2)`, `varchar(36)`, `date` |
| `physicalName`, object `physicalType` | Physical | `gold.settled_payment`, `table` |
| `servers` | Physical | Where the data lives |

Mapping of logical to physical types for the payment example:

| Logical type | Meaning | Delta / Spark | Iceberg | T-SQL warehouse |
|---|---|---|---|---|
| `string` (identifier) | Text key | `STRING` | `string` | `VARCHAR(36)` |
| `number` (money) | Exact decimal number | `DECIMAL(18,2)` | `decimal(18,2)` | `DECIMAL(18,2)` |
| `string` (currency) | 3-letter code | `STRING` (+ check) | `string` (+ check) | `CHAR(3)` |
| `date` | Calendar date, no time | `DATE` | `date` | `DATE` |

Use an **exact decimal for money**, never floating point: floating point cannot represent most decimal fractions exactly, and the error shows up in reconciliation.

## Logical contract and physical interface

A data product usually has **one logical contract and several physical output ports**:

```
                 logical contract (meaning, rules, SLOs, classification)
                                    |
        +---------------------------+---------------------------+
        |                           |                           |
  SQL view for analysts     Delta / Iceberg files        event stream for fraud
  (physical port 1)         for data science             (physical port 3)
                            (physical port 2)
```

The logical contract is what consumers *depend on*. The physical ports are *how* they reach it. Publishing both separately lets you add a port, or replace the technology behind one, without a new major version of the contract.

## What may change without breaking consumers

| Change | Level | Breaking for consumers? |
|---|---|---|
| Change clustering or partitioning, compact files, change file layout | Physical | No (performance only) |
| Move from one table format or engine to another behind the same port | Physical | No, if the port's schema, types and semantics stay the same |
| Rename the physical table but keep a view with the old name | Physical | No |
| Widen a physical type that is exposed through the port | Physical, but visible | **Possibly**: consumers that copy the type may break; announce it |
| Remove or rename a column | Logical | **Yes** |
| Change what a column means | Logical | **Yes**, even if every type is unchanged |

The practical technique is a **stable access layer**: consumers read a view (or a published table name) that belongs to the contract, and engineers are free to change the tables behind it.

## Practical guidance

1. **Start from the glossary.** Define business terms once (payment, booking date, value date) and reuse them in every product; see [Naming Conventions](../best-practices/naming-conventions.md).
2. **Write the logical description first**, then derive the physical design for the platform and the access pattern. Do not let a platform limitation leak into the business definition.
3. **Keep the mapping explicit and reviewed.** `logicalType` to `physicalType` is a decision (precision, length, character set), not an accident.
4. **Do not use physical identifiers as business keys.** Row ids, file names and partition values are physical details.
5. **Record rules at the logical level and enforce them at the physical level**: the rule "amount is positive" is stated once in the contract and enforced by a CHECK constraint, a quality test and a reconciliation.

## Verification notes

- The conceptual, logical and physical distinction is standard data-modelling practice (see also [Kimball](../traditional-dwh/kimball.md) and [Data Modeling](../data-modeling/index.md)).
- The `logicalType` / `physicalType` fields and `physicalName` come from the Open Data Contract Standard example (see [Data Contracts](data-contracts.md)).
- `CLUSTER BY`, Delta `CHECK` constraints and Iceberg `PARTITIONED BY (months(...))` are standard Spark SQL for those formats; clustering and partition transforms are discussed in [Delta Lake vs Apache Iceberg](../modern-warehousing/delta-vs-iceberg.md).
- The IBAN length limit (34 characters) is from ISO 13616.

# Data Products in Depth

*Extension chapter. The [four principles](principles.md) say **what** a data mesh is; this chapter goes deeper into the **data product**, the unit that a mesh is built from. It follows Zhamak Dehghani's writing and adds a worked example from retail banking.*

**Sources used (and what each one established):**

| Source | Used for |
|---|---|
| Zhamak Dehghani, [*Data Mesh Principles and Logical Architecture*](https://martinfowler.com/articles/data-mesh-principles.html) (martinfowler.com) | The four principles, the data product as an architectural unit (code, data and metadata, infrastructure), the three platform planes, computational governance, success measures |
| Zhamak Dehghani, [*How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh*](https://martinfowler.com/articles/data-monolith-to-mesh.html) (2019) | The first list of data product characteristics (six), service level objectives for truthfulness, the data product owner role |
| Zhamak Dehghani, *Data Mesh: Delivering Data-Driven Value at Scale* (O'Reilly, 2022) - see the [Data Mesh Learning library](https://datameshlearning.com/library/) | The extended list of eight baseline usability characteristics |

## What is a data product?

In the logical architecture the data product is the **node of the mesh**. It is the smallest unit that is deployed and owned as one thing. According to the principles article it encapsulates three structural components:

| Component | What it contains | Banking example (*Payments* domain of a fictional bank, "Northwind Bank") |
|---|---|---|
| **Code** | Pipelines that ingest and transform, the code that serves the data, the code that enforces policies | A streaming job that turns card authorisations into settled-payment records; policy code that masks card numbers |
| **Data and metadata** | The data itself plus everything that describes it: schema, semantics, owners, quality figures, lineage | `settled_payment` table, its data contract, quality results, lineage |
| **Infrastructure** | Storage, compute, access control and the declarative definition that provisions them | A lakehouse schema, a scheduled pipeline, a service principal |

A data product is therefore **not a table**. A table without an owner, a contract, quality evidence and an address is just data.

!!! note "Vocabulary"
    Authors describe the way a product talks to the outside world as **input ports** (where it receives data from source systems or other products) and **output ports** (where consumers read it). The terms are descriptive and used in many mesh implementations; they are a modelling aid, not a standard.

## What makes a data product usable: the characteristics

The 2019 article lists six characteristics that data products need so that data scientists, analysts and other domains can use them without friction. The book (2022) extends the list to **eight baseline usability characteristics**.

| Characteristic | Meaning | Check you can automate | Payments example |
|---|---|---|---|
| **Discoverable** | Listed in a registry or catalog with owner, origin, lineage, sample data | Product is registered in the catalog before release | `settled_payment` appears in the catalog with owner *payments-domain-team* |
| **Addressable** | A unique, stable address that follows a global convention | Naming-convention lint on the product id | `payments.settled_payment.v2` |
| **Understandable** | Well-described semantics and syntax; sample data as exemplars | Every column has a description and a business term | "`booking_date`: date the payment was posted to the account" |
| **Trustworthy and truthful** | The owner commits to service level objectives about how truthfully the data reflects reality | SLOs are published and measured | Reconciliation with the core system's control totals daily |
| **Natively accessible** | Offered through the interfaces consumers already use (SQL, files, events) | Output ports exist for each declared access pattern | SQL endpoint for analysts, Delta/Iceberg files for data science, an event stream for the fraud team |
| **Interoperable and composable** | Follows global standards so products can be joined across domains | Shared keys and reference data are used | `customer_id` and ISO 4217 currency codes are the same as in every other product |
| **Valuable on its own** | Useful without first joining other products | A named use case with a consumer | Settlement reporting works from this product alone |
| **Secure** | Access control and compliance enforced per product | Policies are defined in code and tested | Card numbers masked; access by role |

*Note:* the 2019 article words the same ideas as discoverable, addressable, trustworthy and truthful, self-describing, interoperable and governed by global standards, and secure and governed by a global access control. "Natively accessible" and "valuable on its own" are the additions in the book.

## Roles

- **Domain data product owner** - decides the vision and roadmap of the product and is accountable for quality and for how satisfied consumers are.
- **Data product developers** - build, maintain and serve the product. They sit inside the domain team, next to the application engineers.
- The **platform team** is a separate group that provides the shared tooling (see below).

In a bank the first conversation is usually organisational: *who is the owner of "payments" data when the core banking system is run by IT, the card processing by a vendor and the reporting by Finance?* Data mesh asks you to name one accountable domain per product and let the platform bridge the technology.

## Service levels: SLI, SLO, SLA

Dehghani's article asks owners to provide "an acceptable Service Level Objective around the truthfulness of the data". Three terms from site reliability engineering help to keep the discussion precise:

| Term | Meaning | Data example |
|---|---|---|
| **SLI** (indicator) | A measured value | Minutes between the end of the business day and the data being available |
| **SLO** (objective) | The target for an SLI | 99 % of days available by 06:00 |
| **SLA** (agreement) | An SLO with consequences, usually between organisations or with a business owner | Missing the 06:00 target for regulatory reporting triggers an incident review |

Examples of SLOs for a payments product: *freshness* (settled payments available within 15 minutes), *completeness* (row count matches control totals), *accuracy* (amounts reconcile to the ledger), *availability* of the output port, *retention* (history kept for the required period). They belong in the [data contract](data-contracts.md).

## The self-serve platform: three planes

The principles article divides the platform into three planes:

| Plane | Purpose | Typical capabilities |
|---|---|---|
| **Data infrastructure provisioning plane** | Low-level resources | Storage, compute, access control, network |
| **Data product developer experience plane** | The interface a product team actually uses | Declarative product definition, templates, CI/CD, schema and pipeline declaration, lineage |
| **Data mesh supervision plane** | Capabilities that look across products | Discovery, cross-product correlation, mesh-level monitoring |

A useful test of a platform is the **lead time** for a new product: from "we need `settled_payment`" to "consumers can query it with a contract and monitoring". The article names *decreased lead time of data consumption* and consumer satisfaction (for example a net promoter score) as success measures, together with the **network effect**: the number of connections that represent real consumption on the mesh, rather than the volume of governed data.

## Worked example: domains and products at a bank

A fictional retail bank, *Northwind Bank*, aligned domains with business capabilities, not with systems:

| Domain | Data products (examples) | Main consumers |
|---|---|---|
| **Customer** | `customer_profile`, `kyc_status` | Marketing, Compliance, Risk |
| **Accounts** | `account_master`, `daily_balance` | Finance, Risk, Customer service |
| **Payments** | `settled_payment`, `payment_exception` | Fraud, Finance, Regulatory reporting |
| **Cards** | `card_authorisation_event`, `card_master` | Fraud, Payments |
| **Risk** | `credit_exposure`, `risk_weighted_assets` | Regulatory reporting, Treasury |
| **Compliance** | `sanctions_screening_result` | Payments, Customer |

What changes compared with a central data warehouse team:

1. The **Payments team** publishes `settled_payment` with a contract, SLOs and a named owner. The central BI team no longer interprets raw core-banking tables.
2. The **fraud team** consumes `card_authorisation_event` as a stream and `settled_payment` as a table, through the product's declared output ports.
3. **Risk** builds `credit_exposure` by combining `account_master`, `daily_balance` and `customer_profile` - products it does not own. This is why interoperability (shared keys, reference data) is a *governance* topic, not a local one.
4. **Regulatory reporting** is a consumer that needs lineage and reconciliation evidence. See [Data Lineage](lineage.md) and [Governance and Tooling](governance-tooling.md).

### Pitfalls that appear in banks

| Pitfall | Why it happens | Remedy |
|---|---|---|
| **A system is mistaken for a domain** ("the core banking domain") | The IT landscape is the easiest map | Draw domains around business capabilities; a system can feed several products |
| **Products that are tables without owners** | Mesh vocabulary is added to an old warehouse | Require an owner, a contract and an SLO before a product is listed |
| **Everything is "critical"** | Regulators ask about a lot of data | Tier products (for example regulatory, operational, analytical) and apply SLOs by tier |
| **Platform too thin** | Domains get responsibility but no tools | Fund the platform team; measure lead time for a new product |
| **Governance as a committee** | Old habits | Automate policy checks; see [Governance and Tooling](governance-tooling.md) |

Before starting, use the [readiness checklist](readiness.md): a mesh pays off at scale and with many domains, not for a single team.

## Verification notes

- The three structural components, the roles, the three planes, the success measures and the SLO sentence were checked against the two martinfowler.com articles.
- The eight characteristics were checked against the Thoughtworks excerpt of the book (see sources above). The article text does not define each one; the "check you can automate" column is this knowledge base's suggestion, not a quotation.
- The input/output port vocabulary, the SLI/SLO/SLA definitions and all banking examples are general practice or fictional illustrations.

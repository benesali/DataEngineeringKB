# Enterprise Tooling Landscape

[Governance and Tooling](governance-tooling.md) explains *what* to automate and shows open-source building blocks. This page is about the **commercial platforms** that many companies, and most banks, buy or already own: data catalogs, governance suites, data quality and observability tools, access-policy engines and privacy platforms. The aim is practical: so that you **recognise the names, know what each category is for, can find out whether your company already has one, and know what to ask in a demo.**

!!! warning "Read this before using the tables"
    - This is an **overview, not a ranking or a recommendation**. No product is endorsed and none is compared on price or quality.
    - Capability statements are **what each vendor says about itself** on its public site, read on 1 December 2026. Vendors change products quickly; confirm everything in a demo or in the current documentation.
    - Analyst rankings (Gartner Magic Quadrants, Forrester Waves) are intentionally **not reproduced**. Some vendors cite them; read the original reports if you need them.
    - Pricing, licensing and contract terms are out of scope.

## Important change: Microsoft Purview data governance is being retired

If your landscape includes Microsoft Purview, note Microsoft's own announcement:

| Item | What Microsoft says |
|---|---|
| **What is retiring** | **Purview data governance**: the *Unified Catalog* and the classic data governance capabilities (formerly Azure Purview), together with the Data Map used for governance |
| **Dates** | Announced on **12 November 2026**. New data governance accounts can no longer be created. Existing capabilities remain in maintenance mode, and **support ends on 12 November 2027** |
| **What is *not* affected** | Purview **data security and compliance**: classifying, labelling and protecting sensitive data, preventing data loss, compliance management. Sensitivity labels in Fabric are part of this |
| **Where governance goes** | Microsoft consolidates data governance in **Microsoft Fabric**, centred on the **OneLake catalog** (which can govern data across Fabric, Azure and third-party sources through shortcuts, mirroring and supported connectors) |
| **Third-party tools** | Microsoft acknowledges that some organisations need more than Fabric offers today and keeps integrations with **Atlan, Alation, Collibra and Informatica** |
| **Advice** | Customers with contractual obligations and in **highly regulated industries** should talk to their Microsoft account team early |

Sources: the [Microsoft Learn Purview data governance overview](https://learn.microsoft.com/en-us/purview/data-governance-overview) and the Microsoft Security blog post *A next step in the evolution of the Microsoft data governance strategy* (linked from the retirement notice). Check both for the current status.

## Categories of tools

```
 Business glossary, ownership, stewardship, data products
                  ▲
 Catalog & governance platforms  ── Collibra, Alation, Atlan, Informatica CDGC, OneLake catalog, Unity Catalog, DataHub, OpenMetadata
                  │ uses metadata from
 ┌───────────────┬┴───────────────┬────────────────────┬───────────────────┐
 Lineage         Quality &        Access & policy      Privacy & risk
 (OpenLineage,   observability    (Immuta, platform    (OneTrust and
  catalogs)      (Soda, Monte     row/column/mask)      similar)
                  Carlo, Ataccama)
```

### 1. Catalog and governance platforms

These give people one place to **find data, understand it, see who owns it and trust it**. Most also offer lineage, glossary, workflows for stewards and (increasingly) data products and marketplaces.

| Platform | What the vendor says it offers | Notes for a first look |
|---|---|---|
| **Collibra** | Data governance (ownership, trusted data, compliance), data lineage and discovery, data quality and observability, access and permissions management, risk reporting and compliance automation, **data products**, and AI governance. Described as a **control plane that sits across existing platforms without moving data** | Ask how it connects to your platforms, since it is described as an overlay |
| **Alation** | Data catalog, lineage, data quality, curation and automation, **data products and marketplace**, ontologies, connectors and SDKs, agentic governance | Ask about the marketplace, data quality and lineage features in your scenario |
| **Atlan** | Catalog, lineage, governance, data quality, glossary, certification; **80+ native integrations** (for example Snowflake, Databricks, BigQuery, dbt, Airflow, Power BI); described as a **layer above existing infrastructure**, including above Microsoft Purview and Snowflake Horizon | Positioned as a metadata "control plane" for modern stacks; ask about regulated-industry references |
| **Informatica Cloud Data Governance and Catalog (CDGC)** | Part of the **Intelligent Data Management Cloud**: catalog and discovery with automatic classification, lineage, data quality scorecards, **master data management**, a **data marketplace** for data products with policy-based access, and policy governance | Relevant if you already use Informatica for integration, quality or MDM |
| **OneLake catalog** (Microsoft Fabric) | Platform-native discovery, governance and lineage inside Fabric; Microsoft's stated destination for governance after the Purview retirement | Included with the platform; check what it covers outside Fabric |
| **Unity Catalog** (Databricks) | Platform-native catalog, access control and lineage for Databricks | See [Data Lineage](lineage.md) |
| **DataHub**, **OpenMetadata** | Open-source (Apache-2.0) catalogs with lineage, glossary and governance; DataHub also describes a managed cloud variant | Good for learning and for teams that want control; you run and secure them |

### 2. Data quality and observability

| Tool | What the vendor says it offers | Notes |
|---|---|---|
| **Soda** | Automated data quality checks (including schema and freshness), **data contracts** with versioned agreements, observability across many tables, root-cause analytics that stores failed records in your own warehouse | Contract-centred; relevant to the [Data Contracts](data-contracts.md) page |
| **Monte Carlo** | Data quality monitoring, anomaly detection, incident management, end-to-end lineage and observability for AI agents | Observability-first; focuses on detecting and triaging incidents |
| **Ataccama** | One platform covering data quality, catalog, lineage, **master data management**, data observability and reference data management | Strong where quality and MDM are the main problem |
| **Great Expectations**, **dbt tests** | Open-source / in-pipeline tests | Often the first step before buying a platform |

### 3. Access and policy enforcement

| Tool | What the vendor says it offers | Notes |
|---|---|---|
| **Immuta** | A **data authorization** layer: policies written once and enforced across warehouses, lakehouses, databases and storage; attribute-based access with masking, filtering and denial; request workflows and exceptions; audit and compliance evidence | Relevant to the "access" row of the [policy table](governance-tooling.md#policies-a-bank-automates) |
| **Platform-native controls** | Row-level security, column-level security, dynamic data masking, OneLake security roles (Fabric); similar features in other platforms | Often enough for a single platform; a separate policy layer pays off across several |

### 4. Privacy, risk and compliance

| Tool | What the vendor says it offers | Notes |
|---|---|---|
| **OneTrust** | Privacy automation, consent and preferences, **data use governance**, **third-party risk management**, AI governance, technology risk and compliance (GDPR and other regimes named) | Usually owned by Privacy, Risk or Compliance, not by the data team; ask who in your company already uses it |

## Open standards vs. vendor lock-in

A catalog holds your **metadata, glossary and stewardship history**, which is expensive to rebuild. Ask how you would get it back out:

- Does it read and write **OpenLineage** events and **Open Data Contract Standard** contracts? (OpenMetadata's README states support for both; check others in the demo.)
- Can you **export** glossary terms, ownership, classifications and lineage in a documented format?
- Are policies defined as **code or declarative files** that live in your Git repository?

## How to find out what your company already has

Many banks run several of these tools, owned by different departments. Before you request a demo, find out:

1. **Ask the data office or chief data officer team** which catalog or governance platform is the corporate standard.
2. **Ask Enterprise Architecture** for the technology inventory, and the **Procurement or Vendor Management** team for current licences.
3. **Check the register of ICT third-party arrangements.** EU financial entities must maintain a register of information on contractual arrangements for ICT services under the Digital Operational Resilience Act (DORA, Article 28(3)); a SaaS governance tool used by the bank should appear there.
4. **Ask Privacy, Risk and Compliance** whether they already use a privacy or GRC platform that holds data inventories.
5. **Ask your platform team** what is built into your data platform (Fabric governance features, Unity Catalog) before buying an overlay.
6. **Do not start a parallel catalog.** Two catalogs with different owners and different definitions of "customer" are worse than one imperfect catalog.

## What to ask in a demo

Use the same script with every vendor so that answers are comparable. Give them a **real scenario** instead of the standard demo.

| Area | Questions |
|---|---|
| **Connectors and coverage** | Does it connect to **our** stack: lakehouse and warehouse, core banking databases, streaming, BI tools, dbt, orchestrators? Which connections are native and which are custom work? |
| **Lineage** | Table-level or **column-level**? Design-time or **run-time** (can it ingest OpenLineage)? Show lineage from a regulatory report field to its source system. How is lineage kept current? |
| **Data products and contracts** | Can we register a data product with owner, SLOs and a contract? Can it import and export **ODCS**? Does it warn consumers before a breaking change? |
| **Policy and access** | Does it only *document* policies, or **enforce** them in our platforms? How are masking and row filters applied, and audited? |
| **Quality** | Which checks are built in? Do failed checks block publication? Where are failed records stored? |
| **Glossary and stewardship** | Workflows for term approval and ownership changes? Can business users use it without training? |
| **AI features** | What metadata or data is sent to a language model, where is it processed, and can we switch the features off? |
| **Security and operations** | SSO and role-based access, audit logs, encryption, backup, **data residency and hosting region**, private networking |
| **Third-party risk (regulated firms)** | Subcontractors, incident notification, exit and data-return plan, evidence for supervisors; involve your vendor-management and risk teams early |
| **Scale and performance** | Number of assets and users in the reference customers, scan duration, behaviour on large estates |
| **Total effort** | Who must steward the content? How many people does a customer of our size need to run it? |
| **References** | Customers in banking and insurance, and what they use it for |
| **Exit** | How do we export everything, and in which format? |

## A simple evaluation approach

1. **Choose 3 to 5 real use cases.** For a bank, good ones are: *trace a field in a regulatory report back to its sources*, *register the `settled_payment` product with contract and SLOs*, *classify personal data and apply a masking rule*, *find all consumers of a table before a breaking change*, *import lineage events from Spark and dbt*.
2. **Prepare real metadata**, not the vendor's sample data (anonymised if needed).
3. **Give each vendor the same time and script**, and let your stewards and engineers, not only managers, take part.
4. **Score with weights agreed beforehand**, for example:

| Criterion | Weight (example) | Vendor A | Vendor B |
|---|---|---|---|
| Coverage of our platforms and sources | 20 % | | |
| Lineage depth and run-time capture | 20 % | | |
| Data products and contracts | 15 % | | |
| Policy enforcement and audit | 15 % | | |
| Usability for business stewards | 10 % | | |
| Security, residency, third-party risk fit | 10 % | | |
| Openness and exit | 5 % | | |
| Effort to operate | 5 % | | |

5. **Run a time-boxed proof of concept** on one domain before a company-wide decision.

## Relation to the data mesh

| Mesh element | Where tooling helps |
|---|---|
| **Data product** | Registered with owner, contract, SLOs and consumers in the catalog or marketplace |
| **Self-serve platform** | Catalog and policy tools belong to the **supervision plane** (discovery, cross-product correlation) described in [Data Products in Depth](data-products.md) |
| **Federated computational governance** | Policies and quality rules are executed by the tools, not by a committee |
| **Lineage and contracts** | Lineage shows who depends on a contract; contracts make the promise testable |

A tool does not create a mesh. Without named owners, contracts and a platform team, a catalog becomes an expensive list of tables.

## Verification notes

- Vendor capability statements were taken from each company's public site on 1 December 2026 (Collibra, Alation, Atlan, Informatica, Immuta, Monte Carlo, Ataccama, Soda, OneTrust). They are **self-descriptions**; the page deliberately repeats only what the vendors name and adds no performance, price or quality judgement.
- The Purview retirement facts (dates, what is unaffected, OneLake catalog as destination, the four named third-party integrations, the advice to regulated customers) come from the Microsoft Learn Purview overview and the Microsoft Security blog announcement.
- The DORA register-of-information reference (Article 28(3)) comes from the regulation text and summaries on EUR-Lex; whether a particular tool appears in your register depends on your company's classification.
- The demo questions, the evaluation approach and the example weights are practice-based suggestions.

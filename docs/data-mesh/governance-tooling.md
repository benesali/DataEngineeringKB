# Governance and Tooling

The fourth data mesh principle is **federated computational governance**. This chapter turns it into practice: who decides what, which rules can be automated, which tools implement them, and how the rules of a bank map to platform controls.

## What "federated" and "computational" mean

According to Dehghani's principles article, the governance model embraces domain self-sovereignty and interoperability through global standardisation, with a dynamic topology and **automated execution of decisions by the platform**.

| Word | Meaning in practice |
|---|---|
| **Federated** | A group of domain representatives, the platform team and specialists (security, privacy, compliance) decide together **which rules are global and which stay local**. |
| **Computational** | Rules are written as code or configuration and are **checked and enforced by the platform**, not by a committee reading documents. |

The article's own example of the global/local split: **domain-specific data models stay local**, while **identification schemes that cross domain boundaries** (for example a customer identifier) are **global**. It also says global policies on data sensitivity levels and regulatory requirements should be **built in and monitored automatically**, and that success is measured by the **network effect** (real consumption connections) rather than by the volume of governed data.

## Decision rights

| Decision | Global (mesh-wide) | Local (domain) |
|---|---|---|
| Customer, account and product **identifiers** | Yes | |
| **Reference data** (currency codes, country codes, calendars) | Yes | |
| **Classification levels** and what each level requires | Yes | |
| **Contract format**, required fields, versioning rules | Yes | |
| Minimum **quality and SLO** requirements per product tier | Yes | |
| The **data model** inside a domain | | Yes |
| Which **products** to build and their roadmap | | Yes |
| **Additional** quality rules beyond the minimum | | Yes |
| Choice of **tools within the platform's menu** | | Yes |

A useful rule: **standardise only what must interoperate or must be compliant**; leave the rest to the domains.

## Policies a bank automates

| Policy area | Rule | Automated enforcement | Typical tooling |
|---|---|---|---|
| **Registration** | Every product has an owner, a contract and a catalog entry before release | CI check on the contract; catalog publish on release | Contract linter (below), catalog (Purview, DataHub, OpenMetadata, Unity Catalog) |
| **Classification** | Every column has a classification; `restricted` columns are masked by default | Contract check; masking and access policies generated from classification | Sensitivity labels, dynamic data masking, column-level security |
| **Access** | Least privilege; access to restricted data needs approval and is logged | Role-based access, row-level and column-level security, access reviews | Platform RBAC, warehouse security policies, OneLake security roles |
| **Quality** | Minimum checks per tier (keys, ranges, reconciliation) run on every load | Quality rules executed by the pipeline; failures block publication | dbt tests, Great Expectations, Soda, contract `quality` rules |
| **Lineage** | Every product emits lineage for regulatory outputs | Run-time lineage events captured by the platform | OpenLineage, platform-native lineage ([Data Lineage](lineage.md)) |
| **Retention and deletion** | Data kept as long as required and no longer; personal data deleted on valid request | Retention in the contract; scheduled purge jobs; deletion workflow with evidence | Table maintenance, scheduled jobs, ticket integration |
| **Interoperability** | Shared keys and reference data are used | Contract check against a reference-data registry | Catalog glossary, schema checks |
| **Change management** | Breaking changes need a new major version and notice | Schema diff in CI; consumer lookup via lineage | Contract diff, lineage graph |

## Tooling map

| Capability | What it does | Examples |
|---|---|---|
| **Catalog and glossary** | Discovery, ownership, business terms, certification | Microsoft Fabric OneLake catalog; Unity Catalog; DataHub; OpenMetadata; enterprise platforms such as Collibra, Alation, Atlan and Informatica (see [Enterprise Tooling Landscape](tooling-landscape.md)). Microsoft Purview's data governance catalog is being retired |
| **Classification and protection** | Labels and policies that follow the data | Microsoft Purview Information Protection sensitivity labels in Fabric; masking and row/column security in the warehouse |
| **Access control** | Who may read what | Workspace and item permissions; OneLake security roles; row-level and column-level security; dynamic data masking |
| **Contracts** | Machine-readable promises | Open Data Contract Standard; dbt model contracts ([Data Contracts](data-contracts.md)) |
| **Quality and observability** | Tests, profiling, freshness monitoring | dbt tests, Great Expectations, Soda, catalog-native monitors |
| **Lineage** | Dependency graph | OpenLineage and Marquez, platform-native lineage ([Data Lineage](lineage.md)) |
| **Policy engine (optional)** | Evaluates policies written as code against requests or deployments | Open Policy Agent (general-purpose policy engine; policies are written in the Rego language) |
| **CI/CD** | Runs the checks before anything is released | Pull-request checks in your Git platform |

### What the platform provides: Microsoft Fabric as an example

The Fabric documentation describes these governance building blocks, which map neatly onto mesh concepts (the mapping itself is a common approach, not an official product feature):

| Mesh concept | Fabric building block |
|---|---|
| **Domain** | **Domains** group workspaces by business area and support federated governance: domain admins and contributors manage their domain, and a domain can have a default sensitivity label |
| **Trust signal for a product** | **Endorsement** with the badges *Promoted*, *Certified* and *Master data* |
| **Classification** | **Sensitivity labels** from Microsoft Purview Information Protection |
| **Fine-grained access** | Row-level security, column-level security and dynamic data masking in the warehouse, and OneLake security roles for folders and tables |
| **Discovery** | The **OneLake catalog** |
| **Lineage and impact analysis** | The workspace **lineage view** and **impact analysis** |
| **Enterprise protection and compliance** | **Microsoft Purview** security and compliance capabilities add protection, audit and compliance beyond Fabric's built-in governance (Purview's *data governance* catalog is being retired; see [Enterprise Tooling Landscape](tooling-landscape.md)) |

## Policy as code: a contract check

The simplest computational policy is a script that every pull request runs against the data contract. The script below enforces five rules on a contract in the format shown on the [Data Contracts](data-contracts.md) page: the required top-level fields exist, the version is a semantic version, an owner and a support channel are named, the SLAs declare retention and time of availability, and every column has a description, a logical and a physical type and an allowed classification.

```python
"""Policy-as-code check for data contracts (ODCS-style YAML). Exit code 1 if any rule fails."""
import re
import sys

import yaml

REQUIRED_TOP = ["kind", "apiVersion", "id", "domain", "dataProduct", "version", "status"]
REQUIRED_PROPERTY = ["name", "logicalType", "physicalType", "description", "classification"]
ALLOWED_CLASSIFICATION = {"public", "internal", "confidential", "restricted"}
REQUIRED_SLA = {"retention", "timeOfAvailability"}


def check(contract: dict) -> list[str]:
    errors: list[str] = []
    for key in REQUIRED_TOP:
        if key not in contract:
            errors.append(f"missing top-level field: {key}")
    if not re.fullmatch(r"\d+\.\d+\.\d+", str(contract.get("version", ""))):
        errors.append("version must be semantic (MAJOR.MINOR.PATCH)")
    if not contract.get("team", {}).get("name"):
        errors.append("team.name (accountable owner) is required")
    if not contract.get("support"):
        errors.append("support channel is required")

    sla = {item.get("property") for item in contract.get("slaProperties", [])}
    for prop in sorted(REQUIRED_SLA - sla):
        errors.append(f"slaProperties must declare: {prop}")

    for table in contract.get("schema", []):
        for column in table.get("properties", []):
            where = f"{table.get('name')}.{column.get('name', '?')}"
            for key in REQUIRED_PROPERTY:
                if not column.get(key):
                    errors.append(f"{where}: missing {key}")
            classification = column.get("classification")
            if classification and classification not in ALLOWED_CLASSIFICATION:
                errors.append(f"{where}: classification '{classification}' is not allowed")
    return errors


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as handle:
        problems = check(yaml.safe_load(handle))
    for problem in problems:
        print("FAIL", problem)
    print("OK" if not problems else f"{len(problems)} problem(s)")
    sys.exit(1 if problems else 0)
```

Run against the `settled_payment` contract it prints `OK`. Against a copy in which a classification was removed, the version was written as `2.1`, and the retention SLA was deleted, it reports:

```text
FAIL version must be semantic (MAJOR.MINOR.PATCH)
FAIL slaProperties must declare: retention
FAIL settled_payment.debtor_iban: missing classification
3 problem(s)
```

Wire it into the pipeline that validates pull requests:

```yaml
# Fragment of a pull-request validation workflow
- run: pip install pyyaml
- run: python tools/check_contract.py contracts/settled_payment.odcs.yaml
```

The same pattern extends to the other rules: compare the new contract with the released one and fail on a breaking change without a major version, check that `restricted` columns have a masking rule, or call a policy engine. **Start small**: three automated rules are worth more than thirty documented ones.

## Commercial platforms

Many banks run or evaluate commercial catalog, quality and policy platforms. The [Enterprise Tooling Landscape](tooling-landscape.md) lists the main ones with what each vendor says it offers, how to find out what your company already has, and a demo checklist.

## Banking regulation and platform controls

Regulation does not tell you which tool to buy; it tells you which outcomes you must be able to **demonstrate**. The table links four common regimes to controls from this chapter. It is a starting point for a conversation with your compliance team, **not legal advice**.

| Regime | What it is about | Platform controls that provide evidence |
|---|---|---|
| **BCBS 239** (Basel Committee, *Principles for effective risk data aggregation and risk reporting*, 2013) | 14 principles: 11 for banks, 3 for supervisors, covering governance and infrastructure (1-2), risk data aggregation (3-6: accuracy and integrity, completeness, timeliness, adaptability), risk reporting (7-11) and supervisory review (12-14). Principle 7 includes that reports are reconciled and validated. | Named product owners, contracts with SLOs, automated reconciliation, lineage for risk reports, documented data architecture |
| **DORA** (Regulation (EU) 2022/2554, applies from 17 January 2025) | Digital operational resilience of financial entities, including management of ICT third-party risk and a **register of information** on contractual arrangements for ICT services (Article 28(3)) | An inventory of platform services and providers that is kept current; incident, recovery and monitoring practices for the data platform |
| **GDPR** | Lawful, minimised and limited processing of personal data; erasure on request; records of processing; data protection by design | Classification of personal data, retention rules in contracts, deletion workflows with evidence, masking and least-privilege access |
| **Internal risk and audit policies** | Segregation of duties, access reviews, change control | Role-based access, approval workflows, audit logs, contract versioning |

## A maturity path

| Stage | Focus | Typical outputs |
|---|---|---|
| **1. Foundation** | Name owners, classify data, choose the catalog | Domain map, classification scheme, catalog with the first ten products |
| **2. Contracts** | Write contracts for critical products and lint them | Contract template, linter in CI, SLOs for regulated products |
| **3. Automation** | Enforce quality, masking and access from the contract | Quality gates, generated policies, lineage capture |
| **4. Mesh-wide** | Cross-domain interoperability and consumer feedback | Reference-data registry, consumer registry, network-effect metrics |

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
|---|---|---|
| Governance board that approves every change | Recreates the central bottleneck | Approve **rules**; let the platform check each change |
| Policies as PDF documents | Nobody reads them; nobody can prove compliance | Policies as code with test evidence |
| Tool first, rules later | A catalog full of ungoverned entries | Start with ownership, classification and contracts |
| Everything classified `restricted` | Access becomes unusable and people work around it | Few levels, each with a clear consequence |
| Governance team owns the data quality | Quality is a domain responsibility | The domain owns it; the platform makes it visible |

## Verification notes

- The federated/computational definition, the global/local example (cross-domain identifiers global, domain data models local), the automatic monitoring of sensitivity and regulation policies and the network-effect measure come from the principles article on martinfowler.com.
- The Fabric rows (domains, default sensitivity label, endorsement badges, sensitivity labels from Purview Information Protection, OneLake catalog, lineage view, impact analysis, Purview's role) were checked against the Microsoft Fabric governance documentation.
- The BCBS 239 structure (14 principles, 11 for banks, principle numbering and principle 7) was checked against Basel Committee material at bis.org. DORA's application date (17 January 2025) and the register of information (Article 28(3)) were checked against the regulation text on EUR-Lex and secondary summaries. The GDPR row is a general summary.
- The contract check was executed on the example contract and on a deliberately broken copy; the output above is its real output.
- Policy-area and maturity tables are practice-based suggestions.

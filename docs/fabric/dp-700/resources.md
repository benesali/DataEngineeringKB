# Resources

## Official (Microsoft)

| Resource | Use it for |
|---|---|
| [Exam DP-700 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700) | The authoritative skills outline; re-check before the exam |
| [Certification page](https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/) | Booking, renewal, languages |
| [Practice assessment (new, AI Skills Navigator)](https://aka.ms/DP700-PA) | Free, closest to the real exam experience; sign-in required |
| [Practice assessment (legacy, Microsoft Learn)](https://aka.ms/DP700-LearnPA) | No longer updated |
| [Exam sandbox](https://go.microsoft.com/fwlink/?linkid=2226877) | Try the question types and exam UI |
| [Exam prep video](https://aka.ms/DP700-ExamPrep) | Tips from the exam team |
| [Course DP-700T00-A](https://learn.microsoft.com/en-us/training/courses/dp-700t00) | Self-paced course: ingest data, lakehouse, real-time analytics, warehouses, manage the environment |
| [Fabric documentation](https://learn.microsoft.com/en-us/fabric/) | Reference for every item and setting |
| [Microsoft Fabric hands-on labs](https://microsoftlearning.github.io/mslearn-fabric/) | Step-by-step labs (lakehouse, pipelines, Real-Time Intelligence, security) |
| [Microsoft Fabric blog](https://www.microsoft.com/microsoft-fabric/blog/) | Monthly feature updates (preview features move to GA) |

The course is organised in five blocks, which mirror the exam:
*Ingest data*, *Implement a lakehouse*, *Real-Time Intelligence*, *Data warehouses*, *Manage a Fabric environment*.

## Community (free, check the licence and date before relying on them)

| Resource | Notes |
|---|---|
| [kengio/dp-700-study-guide](https://github.com/kengio/dp-700-study-guide) | MIT licence. Topic notes, cheat sheets, labs, 232 questions incl. three 50-question mock exams |
| [Isaacvdp/dp700-trainer](https://github.com/Isaacvdp/dp700-trainer) | Static trainer with 158 original questions, spaced repetition, 50-question timed mock |
| [mwarsss/dp700-quiz](https://github.com/mwarsss/dp700-quiz) | Terminal quiz app; its question set is extracted from PDFs of unknown origin - treat answers with care |
| [DP-700 study notes v2 (Marco Grimaldi)](https://marcogrimaldi29.com/dp-700-study-notes-v2/) | Notes aligned to the 2026 outline |
| [DataCertLab DP-700 guide](https://datacertlab.com/microsoft-dp-700-fabric-data-engineer/) | Exam overview and tips |
| [Solv Systems DP-700 study guide](https://solv-systems.com/resources/dp-700-exam-study-guide) | Includes a six-week plan |

## How the questions in this knowledge base were built

- Written from the official skills outline - no exam dumps, no copied questions.
- Fabric-specific facts were checked against the official documentation repository [MicrosoftDocs/fabric-docs](https://github.com/MicrosoftDocs/fabric-docs) (CC BY 4.0) and the SQL/Kusto/Stream Analytics reference pages. An audit on 30 Nov 2026 found and fixed three errors (Direct Lake fallback cause, number of endorsement badges, date-partitioning advice).
- **Verified in a second audit (30 Nov 2026):** pipeline dependency labels (On success / On failure / On completion / On skip), KQL `has` vs `contains` and time filters first, Delta `mergeSchema`, `checkpointLocation`, `withWatermark`, `cache()`, the broadcast threshold, SqlPackage actions (Publish, Script, DeployReport, Extract, Export), Activator "true for a duration" conditions and `ZORDER BY` / `VACUUM ... RETAIN n HOURS` syntax.
- **Still general knowledge, not tied to a docs page** (check if in doubt): the exact row `dropDuplicates` keeps, data-skew remedies such as salting, dimensional-modelling practice (SCD2, inferred members), and the invented case-study scenarios.
- Microsoft's own practice assessment remains the reference for exam difficulty and wording.
- Topic coverage was cross-checked against the topic list of [kengio/dp-700-study-guide](https://github.com/kengio/dp-700-study-guide) (MIT licence, community, not affiliated with Microsoft) to find gaps.
- Of the many DP-700 repositories on GitHub, only a few carry an open licence (kengio: MIT; Microsoft's own labs [MicrosoftLearning/mslearn-fabric](https://github.com/MicrosoftLearning/mslearn-fabric): MIT). Most have no licence file, which means all rights reserved - they are linked but not reused.

## Avoid: exam dumps

Sites that sell or leak "real exam questions" (for example the vendor pages
`cert007/DP-700-...`, `alexexs/DP-700-Dumps` and similar) violate the Microsoft exam
policy ([Exam and assessment security policies](https://learn.microsoft.com/en-us/credentials/support/exam-and-assessment-lab-security-policies), [Candidate Agreement](https://learn.microsoft.com/en-us/credentials/support/certification-exam-candidate-agreement)) and can lead to Microsoft barring you from exams and invalidating your results without a refund (see the Candidate Agreement, section Misconduct, which names "using braindump material"). Their answers are also frequently wrong.
The questions in this knowledge base are **original** and written from the public outline and documentation.

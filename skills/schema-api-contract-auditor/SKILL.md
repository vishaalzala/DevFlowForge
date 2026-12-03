---
name: schema-api-contract-auditor
description: Use when a persisted field, column, table, migration, API request/response or generated type appears missing, stale or inconsistent; compare authorized schema and contract evidence.
---

# Schema and API contract auditor

Own schema/API drift evidence. Compose with `database-migrations-import`, `api-contract-versioning`, `contract-compatibility-testing` and the stack-specific authorization skill.

1. Identify actual repository commit, deployment/environment and database project. Establish expected fields, types, nullability, required request/response attributes and migration identifiers from actual code and versioned schema.
2. Acquire a read-only schema snapshot and versioned API contract through approved tools or exports. Prefer existing official provider schema/type generation and migration-history tools. Never send customer rows, privileged credentials or raw connection strings to the report.
3. Normalize evidence into the explicit JSON shape documented in [engineering assurance toolkit](../../tools/engineering-assurance/README.md). Use its contracts comparator; declare snapshot completeness only for verified scope. Incomplete or different-revision/environment snapshots cannot prove a pass or confirm drift against the intended target.
4. Trace each mismatch to source references, database/migration evidence and relevant callers. Distinguish absent columns, unapplied migrations, generated-type drift, API transformation, schema cache and permission problems. Do not assume one explains another. Compare actual generated types, views, RPCs, constraints and policies manually until dedicated adapters exist.
5. Propose minimal compatibility-preserving fixes and regression tests. Do not auto-add columns, change RLS, apply migrations, repair migration history or mutate production data. Obtain separate authorization for schema changes.

**Output:** normalized evidence, mismatch matrix, confirmed versus unverified findings, migration/rollback plan and negative/positive tests. Comparator output proves only the declared comparison, not complete discovery.

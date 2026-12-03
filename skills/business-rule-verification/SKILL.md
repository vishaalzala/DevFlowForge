---
name: business-rule-verification
description: Use when checking calculation invariants, document totals, paid/partial status, duplicate records, conversions, persisted zero/blank/null values or consistency across UI, saved records, PDF, email and reports.
---

# Business rule verification

Own explicit, project-specific business invariants. Pair with `workflow-data-lifecycle-debugging` for first divergence, `invoice-job-kit-calculations` for financial semantics and `pdf-documents-export` for artifact evidence.

1. Obtain the actual source-of-truth rule, lifecycle and relevant role restrictions from code, approved requirements and persisted synthetic records. Never invent rounding tolerance, tax, surcharge, payment status or historical record policy.
2. Build representative cases: zero/blank/null/false, ordinary values, genuine partial/full payments, waived surcharge, refunds/overpayment where applicable, repeated save and conversions. Define expected results before testing.
3. Gather observations from actual editor, API/storage, refresh/reopen, list/filter, PDF, print and actual captured email attachments as applicable. A model preview is not an attachment; distinguish unrun paths.
4. Run the optional business comparator in [engineering assurance toolkit](../../tools/engineering-assurance/README.md) for declared expected fields, required surfaces and exact integer-minor-unit equations. Missing observations or invalid integer terms are Not verified, not silently rounded. Test transitions and concurrency in real disposable integration fixtures.
5. Trace failures to the first divergent boundary, propose the smallest authorized fix and run positive/negative regression tests. Do not mutate real financial or customer records or send real customer emails.

**Output:** business rule source, scenario matrix, cross-surface checks, observed versus expected evidence, first divergence, tests and residual risks. This helper compares supplied observations; it does not independently execute transactions or read artifacts.

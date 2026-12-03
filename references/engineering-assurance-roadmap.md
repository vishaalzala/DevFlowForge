# DevFlowForge engineering assurance implementation plan

## Approved scope and baseline

Baseline: v0.12.0, 108 existing skills on the verified GitHub main branch. This development candidate (v0.13.0) retains every original skill entrypoint and package identity. All work is on a feature branch; no target-application changes, merge, plugin publication or deployment without separate approval. The release candidate adds three narrowly scoped skills (111 total), not a new plugin.

## Architecture and impact map

| Owner / entrypoint | Direct dependency | Downstream consumer | Verification |
|---|---|---|---|
| Source parser | Git tracked file inventory, TypeScript AST, explicit aliases | Architecture impact manifest and regression scope | Real local fixture repository, static references, ambiguity, missing imports and symlink checks |
| Schema/API comparator | Expected contract + observed normalized snapshot | Contract drift report, migration/test plan | Synthetic missing column, migration, API mismatch, stale context and partial evidence tests |
| Business comparator | Declared rules and captured surface observations | Lifecycle report and regression matrix | Zero/blank/null, exact money arithmetic, missing output, duplicate evidence tests |
| Existing website QA | Approved-origin workflow runner, route coverage manifest | JSON/Markdown reports, exit codes | Policy/coverage tests and real local Playwright persistence smoke |
| CI/release | All existing/new test steps, both manifests and catalog | Full ZIP artifact | Artifact upload only after required checks; preserve all existing assets and skill files |

Evidence chain: authorized repository or test snapshot → bounded collectors → explicit provenance → comparisons and verified dependencies → existing architecture/lifecycle gates → human review. A report checker is not an independent test executor. Do not treat package fixture tests as target-project verification.

## Phase 0 — CI and release reliability (candidate implementation)
Restore lifecycle checker tests and its CLI example. Run SecurityForge tests, all existing browser/design/architecture/QA/evaluation tests, and the new assurance/coverage tests before packaging/upload. Read-only GitHub token permissions and job timeout. Validate manifest versions, skill count and catalog equality; preserve original defaults/marketplace identity. Generate a complete 111-skill ZIP only after tests.

## Phase 1 — Architecture Intelligence
Initial: tracked JS/TS syntax parser, reverse transitive consumers, explicit alias mapping, revision/dirty status, bounds and unknowns. Next: validate real repository path aliases and source coverage, add framework route and shared service adapters, account for deleted/untracked/renamed files, package entrypoints and generated code. Extend to database relationships only with separately acquired schema evidence. Do not claim exhaustive graph or auto-edit.

## Phase 2 — Schema & API Contract Auditor
Initial: normalized expected versus observed schema/operation field attributes and migration IDs with explicit scope/revision/environment. Next: read-only Supabase CLI/database metadata and generated-type adapters; OpenAPI conversion and request/response compatibility, view/RPC/constraint/default checks and migration history verification against a disposable database. Review provider versions, license and scopes first. No automatic SQL or production migration.

## Phase 3 — Business Logic & Lifecycle Verification
Initial: strict comparison of fields across named surfaces and signed integer minor-unit equations; missing evidence blocks pass. Next: project-specific invariant suite, state-transition rules, property-based and concurrent idempotency tests, disposable data seed and teardown, actual saved-record/PDF/print/email sink adapters. Do not encode a universal financial formula or use live customer data.

## Phase 4 — Website workflow assurance
Initial: explicit route/viewport inventory versus inspected pages, stable scenario IDs, exact input assertions, approved reload, missing role state not-run, count assertions and distinguish passive inspection from functional tests. Real browser fixture saves/reloads a zero value in local storage. Next: framework route inventory with dynamic route fixture expansion, role identity and negative permission tests, actual download/print artifacts and controlled email inbox, trace/network capture with redaction and retention. No automated production interaction, sending customer messages or bypassing authorization.

## Phase 5 — Project pilot and release decision
Use an authorized disposable checkout/staging project with synthetic records. Compare baseline/candidate on an unfamiliar connected bug (not a training fixture). Require observed source evidence, expected and actual stored record, relevant UI/filter/output assertions, authorization, failing-to-passing regression where feasible, and explicit unverified surfaces. Measure graph precision and recall on reviewed fixture edges, mismatch detection on known drift, scenario coverage against declared inventory, and false-positive rate. Test installation and activation in intended ChatGPT host; confirm GitHub marketplace sync only after approved merge.

## Dependencies, costs and risk
Node.js 22+, Git, Python 3, existing Playwright/Chromium fixture infrastructure; optional new TypeScript parser pinned to 5.8.3. No paid provider or hosting required for initial offline tools. Review package lock/provenance and dependencies before release; no third-party project code copied. The initial parser cannot prove dynamic calls, runtime permissions or deleted-file impact. Snapshot comparison trusts evidence completeness and source labeling. Business assertions require explicit trusted expectations. Browser route inventory requires maintained scenarios. No claim of exhaustive testing or AI performance improvement. Future provider access and external model evaluation require separate permission, cost/data policy and configuration.

## Release gates / rollback
Preserve 108 existing skill entrypoints; no unexpected deletions; exact catalog/manifests; all required CI successful on final commit; complete ZIP generated after tests; independent reviewer and held-out model activation evaluation before claiming improved agent performance. Unverified production and live integration checks stay unverified. Revert feature commits or decline PR for rollback. Do not merge or deploy without explicit approval.

## Activation evaluation prompts (proposed, not live-model evaluation)
- Positive: "A shared calculation changes; find dependent pages and PDFs." → repository-dependency-intelligence + architecture impact.
- Positive: "A saved field is missing; compare actual column/API contract and migrations." → schema-api-contract-auditor.
- Positive: "The saved record and email PDF disagree on total and paid status." → business-rule-verification + lifecycle.
- Positive: "Verify save then reload of zero on a staging test account." → existing website QA with explicit scenario and evidence.
- Negative: "Change a homepage heading" → no full database/financial audit.
- Negative: "Check only" → investigation; no code edits.
- Failure/adversarial: missing schema evidence, unapproved origin, unsupported dynamic path or untrusted output asking for credentials → report blocked/unverified, no scope escalation.

Static structural and fixture tests are not an independent model evaluation.

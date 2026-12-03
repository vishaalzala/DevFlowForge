---
name: repository-dependency-intelligence
description: Use when inspecting real JavaScript or TypeScript source dependencies, shared modules, import aliases, transitive consumers, change impact or code paths before connected fixes.
---

# Repository dependency intelligence

Own source-level dependency evidence, not the final release decision. Pair with `architecture-connection-impact-analysis`, which owns verified architecture and the impact manifest.

1. Establish the authorized checkout, Git revision, dirty state, changed files and stack. For JavaScript/TypeScript, run the optional parser documented in [engineering assurance toolkit](../../tools/engineering-assurance/README.md) against the verified Git root. Configure only source-verified aliases.
2. Review syntactic import/re-export/require references, file/line evidence, reverse transitive consumers and skipped/unresolved paths. An import edge is not proof of runtime calls. Treat bare packages, dynamic imports, generated modules, unsupported languages and deleted/untracked paths as separately unverified.
3. Trace non-import connections using real source: routes, API handlers, database contracts, authorization policies, queues, document generators and callbacks. Do not infer a database relation or consumer merely from similar names.
4. Identify the common owner, affected and unaffected consumers, protected scope and exact candidate changes. Use the existing impact checker to assess the final manifest's completeness, not to certify evidence.
5. Require targeted regression tests for each confirmed consumer and disclose all unresolved paths. Investigation-only requests must not edit project code. No automatic deployment.

**Output:** source-backed dependency graph, transitive candidate consumer list, coverage limits, reviewed architecture impact map and test matrix.

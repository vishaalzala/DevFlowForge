# Engineering assurance toolkit (initial release)

Run from the plugin root with Node.js 22+ and Git. TypeScript 5.8.3 is pinned for parsing JavaScript/TypeScript source; no application code is executed by the parser.

```sh
npm --prefix tools/engineering-assurance install --ignore-scripts
npm --prefix tools/engineering-assurance test
node tools/engineering-assurance/src/cli.mjs architecture /path/to/authorized/checkout
node tools/engineering-assurance/src/cli.mjs contracts expected.json observed.json
node tools/engineering-assurance/src/cli.mjs business observations.json
```

Architecture accepts optional JSON options: {"changed":["src/example.ts"],"aliases":{"@/":"src"},"maxFiles":5000}. Reads tracked source files in the Git root, refuses symlinks or escaping paths, reports revision/dirty status, syntactic import/re-export/require references, reverse transitive consumers, skipped and unresolved references. An edge is a source-level reference, not proof of runtime execution. Other languages, package entrypoints, route discovery, runtime injection, dynamic SQL and database relationships need further adapters/manual inspection. Deleted/untracked changed paths are not supported in this first version.

Contracts accepts two normalized JSON snapshots with revision, environment, source and complete flags. Tables map names to columns maps; APIs map operations to request/response field maps. Each expected field specifies type, nullable or required. Migrations is an array of identifiers. Exact values are checked without guessing type equivalence. Missing objects in a declared complete snapshot are failures; partial, mismatched-context or unknown attributes cannot establish a pass. Snapshot completeness is provided by the evidence collector, not proven by this tool. Supabase CLI exports and OpenAPI adapters are future work.

Business accepts revision/environment and cases with id, expected field/value map, requiredSurfaces, observations with surface/evidence/values, optional equations using signed terms in integer minor units. It compares strict values (zero, false, null remain distinct) and verifies explicit addition/subtraction invariants. No universal payment/status formula is imposed. It does not run a business transaction or inspect a real PDF/email attachment.

Contract/business exit codes: 0 pass, 1 mismatch, 2 not verified or invalid input. Architecture reports coverage rather than asserting readiness. Keep inputs/results private and synthetic or explicitly approved; no credentials, raw customer records, unrestricted source snippets or live system calls. Use the existing impact and lifecycle checkers for the final evidence manifest, not as substitutes for real project tests.

See [engineering assurance implementation plan](../../references/engineering-assurance-roadmap.md).

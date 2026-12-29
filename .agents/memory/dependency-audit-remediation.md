---
name: Dependency audit remediation
description: Safer handling of pnpm transitive dependency advisories in this workspace.
---

Use explicit, version-scoped overrides for vulnerable transitive packages. Avoid relying on broad automatic audit fixes without reviewing their changes: they can widen package ranges, select a different major, or rewrite unrelated workspace configuration. Preserve the workspace's minimum release-age policy.

**Why:** An automated audit fix proposed broad overrides and unrelated workspace-file normalization; a too-broad override selected a new major where a compatible patch release was available.

**How to apply:** Inspect each advisory's dependency path, prefer the minimum compatible patched release, remove truly unused vulnerable dependencies or replace narrow uses, then refresh the lockfile and verify both the complete audit and workspace typechecks.

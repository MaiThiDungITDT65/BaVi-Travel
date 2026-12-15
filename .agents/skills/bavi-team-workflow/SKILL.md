---
name: bavi-team-workflow
description: >-
  Enforce Developer A / Developer B module ownership, shared data contracts, single canonical reward
  ledger, and Git workflow rules. Activate before changing routes, stores, shared types, or branches.
---

# BaVi Team Workflow

Coordinate parallel development between Developer A and Developer B safely on a single codebase.

## Authoritative References

- [AGENTS.md](../../../AGENTS.md)
- [docs/TEAM_WORKFLOW.md](../../../docs/TEAM_WORKFLOW.md)
- [docs/DATA_CONTRACT.md](../../../docs/DATA_CONTRACT.md)
- [docs/TASKS.md](../../../docs/TASKS.md)

## Ownership & Architecture Rules

1. **Module Boundaries:**
   - Developer A owns `home`, `explore`, `news`, `journey`, `app`, `components/layout`, `styles`, `config/assets.ts`, and deployment.
   - Developer B owns `passport`, `games`, `lucky-tree`, `rewards`, `shop`, and related feature stores.
   - Never make unauthorized edits inside the other developer's feature folders.
2. **Shared Contracts:** Coordinate changes to `src/types/index.ts`, `src/services/storage.ts`, `src/stores/bridge.ts`, `src/app/App.tsx`, and `package.json`.
3. **Single Canonical Ledger:** Developer B maintains one canonical LocalStorage reward ledger (`bavi:v1:*`). `useHeaderBridge` in `src/stores/bridge.ts` is a derived UI adapter only—never persist a second balance or cart count.
4. **Git Safety:** Work on feature branches off `develop`. Never run `git push --force`, never commit directly to `main`, and never auto-push, merge, or deploy without explicit user approval.

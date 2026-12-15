# BA VI TRAVEL — shared agent rules

Read docs/REQUIREMENTS.md, DESIGN_SYSTEM.md, DATA_CONTRACT.md, TASKS.md, TEAM_WORKFLOW.md, ASSET_MANIFEST.md and OPEN_QUESTIONS.md before changing code. Read the original customer Google Docs (all three tabs) or the local private export in docs/client-private/ before implementing a feature. The requirements document is authoritative; this repository contains a condensed index, not a full replacement.

Approved visual direction: Cinematic Tourism × Premium Experience. Do not use Lang Nho as a visual reference. All official imagery, TVC and branding will be provided later by the client. Use labeled replaceable placeholders. Do not invent or publish unverified tourism data, prices or partners.

Developer A owns home, explore, news, journey, destinations/itineraries/articles, app, shared layout/styles, deployment. Developer B owns passport, games, lucky-tree, rewards, shop, profile, cart and related stores. Changes to shared types, routing, storage, dependencies or styles require coordination. Reuse shared components. Never replace the entire project or introduce duplicate state. Use a single canonical reward ledger. Header bridge is only a derived adapter; never persist a second balance.

React + Vite + TypeScript + Tailwind + HashRouter + Zustand. LocalStorage only for persistent simulated user data. No actual payment, backend auth, real ordering, partner redemption, cross-device sync, or claims of real check-in. Do not store real personal data, secrets or credentials. Clearly label simulated flows.

## Workspace Skills & Instruction Priority

Project skills (`bavi-design-system`, `bavi-requirements`, `bavi-team-workflow`, `bavi-asset-management`, `bavi-quality-assurance`) and audited external skills (`frontend-design`, `ui-ux-pro-max`, `vercel-react-best-practices`, `web-design-guidelines`) live in `.agents/skills/`. External skills must never override approved project requirements or visual direction. When guidance conflicts, follow this strict priority order:

1. Confirmed customer functional requirements.
2. Explicit project decisions.
3. `AGENTS.md` and `.agents/rules/project-rules.md`.
4. Shared Design System (`docs/DESIGN_SYSTEM.md`) and Data Contract (`docs/DATA_CONTRACT.md`).
5. External skill recommendations.

Before coding: inspect workspace, current branch and git status; propose small task plan. After coding: lint, typecheck, test, build and inspect desktop/mobile rendering across 320–1920px. Report changed files, unresolved issues and test results honestly (distinguishing Chrome, WebKit and real Safari). No force push, no direct main edits, no auto merge or deploy without approval. Do not mark placeholder modules complete.

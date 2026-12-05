# Implementation plan and resume checklist

The Android APK is a separate compiled artifact. The web companion runs statically on localhost. Items below are ordered by dependency; checked items were implemented, not a claim that the whole phase is complete.

## Phase 1 — Audit and checkpoint
- [x] Inspect current web files and GitHub branch; preserve the APK release.
- [x] Record major findings in `PROJECT_AUDIT.md`.
- [x] Publish a recoverable GitHub commit for the first dataset/UI/safety pass.
- [ ] Review the APK binary and any newly obtained original source in a separate source audit.

## Phase 2 — Data
- [x] Import official UK CoFID 2021 reference data with provenance and license.
- [x] Keep source-specific units and missing values separate from APK servings.
- [x] Validate count, unique IDs, ranges and three flagged source anomalies.
- [ ] Obtain an explicitly redistributable, verified Indian composition dataset; map aliases and recipe weights.
- [ ] Add ingredient, allergen, cooked/raw and serving-weight evidence before merging records for planning.

## Phase 3 — Calculations and safety
- [x] Stop automated charts for any selected condition or allergy, including saved old charts.
- [x] Provide an educational overview and relevant source links.
- [ ] Review energy equations, minimums, eating-disorder safeguards and nutrient references with qualified experts.
- [ ] Establish clinically reviewed rules and test cases before any condition-specific plan.

## Phase 4 — Recommendations
- [ ] Build an ingredient-verified recipe catalog and an optimizer with transparent constraints, infeasibility reporting and variety.
- [ ] Add substitutions, meal locking, grocery lists and price estimates only with reliable source data.

## Phases 5–8 — Backend, accounts, AI and personalization
- [ ] Decide API/data model once there is a concrete need for sync or protected external services; keep guest mode local.
- [ ] Design consent, access control, deletion and privacy before storing health profiles remotely.
- [ ] Evaluate similarity and recommendation quality with reviewed data; add a server-side assistant only if safe sources and operations are available.
- [ ] Separate planned from logged consumption before adding progress tracking.

## Phases 9–12 — Interface, reliability and release
- [x] First redesign pass: wizard progress, condition guidance, source filters, micronutrient disclosure and mobile spacing.
- [ ] Audit and refine each screen, keyboard interaction, empty state and light/dark palette iteratively.
- [ ] Add reliable automated browser/API/security tests as components exist.
- [ ] Document deployment, rollback, monitoring and versioned release only after a backend exists.

Current next step: refine the healthy-user planner with verified recipe weights while keeping safety gates; do not treat UK reference foods as Indian meal recipes or as known allergen-safe ingredients.

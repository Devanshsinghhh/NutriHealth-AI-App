# Project audit — 5 December 2026

Scope inspected: the static web companion, its HTML/CSS/JS, both food catalogs, model JSON, import/training scripts and README. The 49 MB APK is a compiled release; Flutter source and original build pipeline are unavailable. The current web app has no server API, account database, or clinical rule set.

| Severity | Finding | Affected area | Status / next action |
| --- | --- | --- | --- |
| Critical | Medical conditions previously could receive an automated chart except kidney disease and pregnancy. | `planner-engine.mjs`, dashboard | Resolved and browser tested: every selected condition now receives educational information only. |
| High | Name matching cannot establish ingredient or cross-contact safety for allergies. | APK CSV, planner | Resolved for chart generation: selected allergies also withhold automated charts. Ingredient metadata remains unavailable. |
| High | Saved charts could retain older rules and bypass new restrictions. | `planner.js` | Resolved and locally tested through current rule recomputation on restore. |
| High | The APK's 676 nutrition rows have no verified provenance for individual values or ingredient lists. | `foods.json` | Unresolved. Kept separate from UK reference records; plans remain approximate demonstrations. |
| Medium | Three CoFID source rows contain carbohydrates or sugar above 100 g per 100 g. | CoFID import | Resolved and tested as source-value warnings, not silently altered. |
| Medium | APK contains 57 repeated food names; 618 distinct names. Duplicate nutrient values agree in a spot check of all duplicate groups. | `foods.json`, similarity model | Partially resolved: reported in validation; raw source and model row order retained. |
| Medium | Nutritional similarity training lacks holdout evaluation and is not a diet recommendation model. | `food-model.json` | Unresolved. See `MODEL_EVALUATION.md`. |
| Medium | Fixed meal templates, broad name exclusions and serving multipliers cannot verify nutrient adequacy or availability. | `planner-engine.mjs` | Unresolved. Requires curated ingredients/recipes and review before a safe optimizer. |
| Medium | Local storage and JSON export contain health selections in plaintext on the device. | `planner.js` | Partially resolved: opt-in save, no account transmission; shared-device privacy control and delete action remain to implement. |
| Low | Food explorer labeled all non-APK records “USDA”. | `app.js` | Resolved and browser tested: UK CoFID badge and per-100-g units. |
| Low | Static browser app has no API, authentication, migration, server rate limiting or backend monitoring. | Architecture | Unresolved by design; guest mode stays local while requirements and safe data are developed. |

Review method: static inspection, workbook header-to-field comparison, dataset validator, and localhost browser flows at desktop and 390 px mobile. This is a bounded engineering audit, not a clinical, penetration, or regulatory certification.

# Design research and decisions

Reviewed 5 December 2026. These are design references, not source code or layouts copied into the product.

| Reference inspected | Useful principle | Applied to NutriHealth AI |
| --- | --- | --- |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Keyboard focus, target size, readable content and predictable navigation. | Visible focus outlines, larger mobile route targets, explicit labels and reduced motion handling. |
| [Nielsen Norman Group: 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Clear system status, familiar language, user control and recovery from errors. | Result count, clear filters in empty state, current route indication, source disclosure. |
| [Cronometer Dashboard help](https://support.cronometer.com/hc/en-us/articles/10570212821268-Dashboard) | A dashboard serves as an overview of long term data, quick stats and visuals. | Keep concise overview and separate chart/analytics views; do not mix all information in one panel. |
| [web.dev: Web Vitals](https://web.dev/articles/vitals) | Measure loading, responsiveness and visual stability with actual user focused metrics. | Keep the site static and dependency free; performance still needs field measurement before production claims. |

## Product direction

Keep the screenshots' dark surface, bright green actions and cyan accents. Use a warmer forest background and consistent surface tokens to make the dense forms less harsh. The desktop layout provides context next to the form. On mobile, the form starts immediately, with a three item bottom navigation that points only to implemented sections. Food results prioritize name, serving basis and source; detailed nutrient and provenance information remains one disclosure away. The source warning explicitly distinguishes APK serving values from CoFID per 100 g records.

## Constraints

The site is a companion built from the APK food bundle; original Flutter source was unavailable. The web planner is rule based. Similarity is exploratory and is not clinical model training. No account or cross device sync exists; saved data stays in the browser. Conditions and allergies require individual clinician or dietitian review. These limits shape the content and available dashboard actions.

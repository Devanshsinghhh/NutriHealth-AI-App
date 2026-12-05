# NutriHealth AI UI/UX audit

Reviewed 5 December 2026 against the local static web app and supplied Android screenshots. The home page contains Home, Foods and About; the dedicated planner page contains the four-step form and generated dashboard. It does not have an account system or an AI chat service.

| Area | Finding | Severity | Change in this pass |
| --- | --- | --- | --- |
| Mobile navigation | Planner and Foods were small top links, while About was difficult to reach. | High | Added a fixed, labeled three destination bottom bar with current page state and safe area padding. |
| Food explorer | Source caveat occupied the same visual level as results; no sorting or filter reset. | Medium | Added source disclosure, meaningful sort options, and a recoverable empty state. |
| Food cards | Seven nutrient badges competed with the name and serving context. | Medium | Improved title and source hierarchy, spacing, and numeric alignment. |
| Dark theme | Later styles mixed navy and forest surfaces and repeated color constants. | Medium | Added a shared forest/ink token layer while retaining the APK's dark green identity. |
| Keyboard and motion | Focus cues were inconsistent; smooth scrolling was unconditional. | Medium | Added focus treatments and reduced motion overrides. |
| Mobile width | Long labels and compact controls can crowd 320 px. | Medium | Added narrow breakpoint adaptations and checked 320 px overflow. |
| Plan accuracy | The sample chart uses approximate APK serving data. | High, product limitation | Kept caveats visible; medical/allergy profiles remain educational only. See LIMITATIONS.md. |
| Data provenance | APK entries and UK CoFID differ in serving basis. | High, product limitation | Made comparison warning expandable and explicit. |

## Route and state inventory

- Home: desktop introduction and product illustration; on narrow screens the food explorer is the first visible content.
- Planner (`planner.html`): four steps, baseline validation, selected goals/conditions, diet/allergy choices, review and estimate, sample chart or educational overview. The home call to action and navigation open this separate page.
- Dashboard: overview, seven day chart, analytics, guide; save/restore/delete local plan, export JSON and print. Some views are unavailable for profiles requiring review.
- Foods: search, source/meal/category filters, sorting, details, similarity, pagination, empty and data load failure states.
- About: explains web companion versus supplied APK, data provenance, and source links.

## Verification

- Browser interaction checked search result, A–Z sort, no match, reset filters, and active mobile route.
- At 320 px, `document.documentElement.scrollWidth` equaled the 320 px viewport; at 1280 px it equaled 1280 px.
- Desktop food grid resolved to two columns and mobile bottom bar was hidden at desktop width.
- Automated accessibility audit and independent clinical usability study have not been run. The nutritional decision support remains a demonstration.
- The home call to action opened `/planner.html#planner`; the planner's Foods link returned to `/index.html#explore`. At 390 px the planner had no overflow and advanced from step one to step two. No browser console errors appeared in the checked flow.

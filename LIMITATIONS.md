# Current limitations

| Limitation | Status |
| --- | --- |
| Original Flutter source and a reproducible Android build are unavailable. | Requires external source from the APK author. |
| APK nutrition values and 57 repeated names are not independently verified. | Partially resolved: preserved raw input and validation report. |
| UK CoFID is a 2021 UK reference, not a current Indian food and recipe dataset. | Requires licensed Indian data and measured recipe mappings. |
| Full ingredients, allergen cross-contact and verified serving weights are absent. | Requires external data and expert review; charts are withheld for allergy selections. |
| Disease-specific therapeutic diets and clinician-reviewed rules do not exist. | Requires clinical expertise; charts are withheld for condition selections. |
| Seven-day chart uses fixed meal templates, approximate portions and APK serving totals. | Unresolved; optimizer depends on verified foods and recipes. |
| K-means similarity has no independent quality evaluation. | Unresolved; not used to prescribe. |
| No account backend, sync, API or production monitoring. | Unresolved; guest mode is local. |
| Browser storage and exported JSON can reveal profile information on a shared device. | Partially resolved by opt-in save; deletion/privacy controls remain. |
| Full automated accessibility, security and clinical testing are pending. | Unresolved. |

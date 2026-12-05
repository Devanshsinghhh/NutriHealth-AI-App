# Dataset report

| Source | Records | Basis | Nutrients and provenance | Use |
| --- | ---: | --- | --- | --- |
| APK bundled CSV | 676 rows, 618 distinct names | Listed serving, often without gram weight | Energy, macros, fiber, sugar, sodium, cholesterol and suggested water; individual values unverified | Approximate healthy adult chart and explorer |
| UK CoFID 2021 | 2,635 unique food codes | 100 g; alcoholic beverages 100 ml | Energy, macros, sugars, fiber, minerals and vitamins; government workbook, source ID and OGL v3.0 | Explorer only |

Source workbook SHA-256: `436e9445ef2adb2a75f3d7edd51302de3adad25385f9795fc94ba58bd030e97d`. Official source: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid . Contains public sector information licensed under the Open Government Licence v3.0: https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/ . Last official page update: March 2021. Do not describe it as a 2026 release.

The importer joins the Proximates, Inorganics and Vitamins sheets by food code. `N` and `Tr` become null, never zero. Of the 2,635 records, fiber is populated for 1,369, sugar for 2,485, sodium for 2,533, calcium for 2,591, potassium for 2,598, vitamin D for 1,986, B12 for 2,242, C for 1,915 and folate for 2,209. The source reports 102.7 g carbohydrate for Peppermints, 101.3 g for Brown Sugar and 104.5 g for Demerara Sugar per 100 g; all three are retained with visible source-value warnings. The validator exits with zero errors for the flagged dataset.

These are composition references, not full ingredient, allergen, price, recipe, portion or clinician-reviewed plan data. UK foods and preparations may differ from Indian counterparts. Combining their per-100-g values with APK per-serving entries into one calculated plan would require verified serving weights and recipe mapping.

Regenerate and validate with `python3 scripts/import_cofid.py /path/to/CoFID_2021.xlsx foods-cofid` and `python3 scripts/validate_food_data.py`.

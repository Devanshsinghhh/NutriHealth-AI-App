# NutriHealth AI — APK and web companion

This repository contains the **compiled Android APK** supplied for the project and a separate web app inspired by its four-step profile flow. The original Flutter source code was not supplied, so the web app is an independent, rule-based implementation rather than a port of the Android code.

## Contents

- [APK release asset](https://github.com/Devanshsinghhh/NutriHealth-AI-App/releases/download/v1.0.0-apk/base.apk) — original Android package (49,025,744 bytes; SHA-256 `9e4f668fd513cd57dbe357cc6dd7001ec3bd382525c968a4d0cd53d47e553a53`). GitHub stores this large binary as a release asset, rather than a tracked repository file.
- `index.html`, `styles.css`, `planner.css`, `dashboard.css`, `apk-theme.css`, `app.js`, `planner.js`, `planner-engine.mjs`, `dashboard.js` — local web app with a profile wizard, overview dashboard, seven-day sample chart, nutrition analytics, local diet guide, food explorer, print/export controls, optional browser-only save, and APK download.
- `foods.json` — all 676 food rows from the CSV packaged in the APK, including sugars, sodium, cholesterol and suggested water intake. Six rows had unquoted commas in food names and were repaired explicitly.
- `scripts/extract_apk_foods.py` — reproducible extractor for `foods.json`: `python3 scripts/extract_apk_foods.py base.apk foods.json`.
- `food-model.json` and `scripts/train_food_similarity.py` — deterministic nutrient-profile clustering trained on the 676 APK food rows. The explorer offers **Find similar nutrition** using learned groups.
- `scripts/import_foundation.py` — importer for a user-supplied USDA Foundation Foods JSON ZIP; its per-100-g records remain separate from APK per-serving foods.

## Run the web companion locally

From this directory:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/> and select **Build a sample plan**. The webpage runs in a browser; the APK runs on Android. Serving the APK on localhost does not make the Flutter app run in the browser.

## What the web app does

1. Collects adult age, sex used for the energy estimate, height, weight, and activity level.
2. Collects a weight goal and health conditions.
3. Collects a diet preference and named allergies/intolerances.
4. Reviews the profile and generates an approximate seven-day chart with four meal slots and dataset nutrition totals. The dashboard shows a profile overview, average nutrition values, a day-by-day chart, and an option to rotate the sample meal selection.

The planner uses the Mifflin–St Jeor resting-energy equation and rough activity multipliers. It adjusts the estimated maintenance energy by 10% for weight loss or gain, subject to a conservative minimum. It selects from named meal combinations in the APK's food dataset and scales listed servings; it does not make an AI model call. The day total may differ from the estimated target.

Plans can be printed as a seven-day table or exported as JSON. The local diet guide explains the displayed calculations and limitations using preset responses; it is not a connected AI model. The profile is kept in browser memory and written to that browser's local storage only when **Save plan** is selected. Exported JSON includes the profile information.

## Food data and model updates

To retrain the APK food-similarity model after changing `foods.json`:

```bash
python3 scripts/train_food_similarity.py foods.json food-model.json
```

The model uses deterministic 12-cluster k-means on protein, carbs, fat, fiber, sugar, and sodium per 100 kcal. The explorer checks the dataset SHA-256 before enabling the model. This unsupervised grouping supports food discovery; it was not trained on dietitian-reviewed plans or clinical outcomes and does not prescribe meals.

When a USDA Foundation Foods JSON ZIP is supplied, import it with:

```bash
python3 scripts/import_foundation.py /path/to/FoodData_Central_foundation_food_json_2026-10-29.zip foods-usda.json
```

The explorer will load `foods-usda.json` on refresh. USDA nutrients are per 100 g and are not silently mixed into the APK-based chart. The official release page is <https://fdc.nal.usda.gov/download-datasets/>. This repository does not yet contain the USDA archive or its imported data.

## Safety and data limits

- The APK CSV's six malformed rows were repaired and checked for the expected column count. Its nutrient values were not checked against a validated nutrition database. In particular, the water-intake column is a suggested amount alongside foods, not measured water contained in the food.
- The CSV does not supply full ingredients, cross-contact details, preparation methods, or reliable information for all medical restrictions. Name-based allergy exclusions cannot guarantee a food is safe.
- A selected health condition is flagged for clinician/dietitian review. The planner does not implement disease-specific medical nutrition therapy. It does not generate an automated chart for kidney disease or pregnancy/breastfeeding.
- The estimate is for adults. It is not a diagnosis or prescription. If the profile is outside the supported range, or weight loss is requested below an estimated BMI of 18.5, the chart is unavailable.
- Nutritional similarity is not a quality score, allergy check, or clinically trained diet-plan model.

Background sources: [Mifflin et al. (1990)](https://pubmed.ncbi.nlm.nih.gov/2305711/), [NIDDK body weight planner scope](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner), [NIDDK kidney disease nutrition](https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/healthy-eating-adults-chronic-kidney-disease), [ADA individualized diabetes meal planning](https://diabetes.org/food-nutrition/meal-planning), and [FARE allergen cross-contact guidance](https://www.foodallergy.org/resources/avoiding-cross-contact).

## Android installation

Download `base.apk` from the [release](https://github.com/Devanshsinghhh/NutriHealth-AI-App/releases/tag/v1.0.0-apk) or the web companion and install it on a compatible Android device if you trust the APK and its origin. This repository does not contain a source build or a verified release pipeline.

Nutrition values come from the APK's bundled dataset and are shown for project demonstration. They are not medical advice.

# Model evaluation

The committed `food-model.json` is deterministic 12-cluster k-means on six APK nutrient features, normalized per 100 kcal with a 25 kcal floor. It has 676 assignments and a dataset SHA-256 check in the browser. The explorer uses cluster membership plus distance to show similar nutrient profiles.

It has no labeled “good diet” outcome, holdout cohort, clinician-reviewed evaluation, ingredient evidence or user feedback. Inertia and cluster sizes from training describe the fit on its own input; they do not establish recommendation quality or medical safety. The model does not generate diet charts. A valid future evaluation needs curated comparable foods, reviewed similarity pairs, retrieval metrics and checks by dietary category. Until then, do not claim clinical AI training.

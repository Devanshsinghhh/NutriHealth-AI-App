# Verification record — 5 December 2026

- Executed `python3 scripts/validate_food_data.py`: 676 APK rows, 2,635 unique CoFID codes, 3 flagged CoFID source anomalies, zero validation errors.
- Compared CoFID XLSX header cells against importer column mappings for proximates, minerals and vitamins.
- Localhost browser: healthy adult profile produced seven day tabs; condition profile (type 2 diabetes) produced an educational overview with chart and analytics tabs disabled; UK source filter plus “lentil” returned 33 records and the corrected UK CoFID badge; browser reported no console errors in the checked flow.
- Localhost browser: a peanut-allergy profile received the educational overview with zero day tabs, disabled chart and a FARE cross-contact link. Searching UK CoFID for “Peppermints” displayed both source-value warnings; browser console error check returned none.
- At 390 px browser viewport, document width matched viewport width; profile review and explorer were visually inspected.
- JavaScript CLI syntax checks were not run: the shell environment did not have a `node` executable. Browser execution is the available JS verification. No clinical validation, full accessibility audit, load test, penetration test or comprehensive end-to-end suite has been completed.

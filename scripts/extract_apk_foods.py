"""Extract the APK's packaged CSV into the browser's compact food catalog.

Usage: python3 scripts/extract_apk_foods.py base.apk foods.json
The CSV has six unquoted commas inside food names; only those 13-column rows
are repaired by joining their first two fields. Unexpected rows fail loudly.
"""
import csv
import io
import json
import sys
import zipfile
from pathlib import Path

CSV_PATH = 'assets/flutter_assets/daily_food_nutrition_dataset.csv'
FIELDS = {
    'Calories (kcal)': 'calories', 'Protein (g)': 'protein',
    'Carbohydrates (g)': 'carbs', 'Fat (g)': 'fat', 'Fiber (g)': 'fiber',
    'Sugars (g)': 'sugar', 'Sodium (mg)': 'sodium',
    'Cholesterol (mg)': 'cholesterol', 'Water_Intake (ml)': 'water',
}

def extract(apk):
    with zipfile.ZipFile(apk) as archive:
        content = archive.read(CSV_PATH).decode('utf-8-sig')
    reader = csv.reader(io.StringIO(content))
    header = next(reader)
    assert len(header) == 12 and set(FIELDS).issubset(header), 'Unexpected CSV header'
    result, repaired = [], 0
    for line, row in enumerate(reader, 2):
        if len(row) == 13:
            row = [f'{row[0]},{row[1]}', *row[2:]]
            repaired += 1
        if len(row) != len(header):
            raise ValueError(f'Unexpected field count on CSV row {line}: {len(row)}')
        source = dict(zip(header, row))
        food = {'name': source['Food_Item'].strip(), 'category': source['Category'].strip(),
                'meal': source['Meal_Type'].strip()}
        for original, key in FIELDS.items():
            value = float(source[original])
            if value < 0:
                raise ValueError(f'Negative {key} on row {line}')
            food[key] = value
        result.append(food)
    if len(result) != 676 or repaired != 6:
        raise ValueError(f'Unexpected extraction: {len(result)} rows, {repaired} repairs')
    return result

if __name__ == '__main__':
    target = Path(sys.argv[2] if len(sys.argv) > 2 else 'foods.json')
    target.write_text(json.dumps(extract(sys.argv[1] if len(sys.argv) > 1 else 'base.apk'), ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'Wrote {target}: 676 APK foods including sugar, sodium, cholesterol, and water')

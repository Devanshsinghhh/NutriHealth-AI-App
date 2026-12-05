"""Import a user-supplied USDA Foundation Foods JSON ZIP for the food explorer.

Usage: python3 scripts/import_foundation.py /path/to/foundation.zip foods-usda.json
No network or API key is required. Values are per 100 g and are deliberately
kept separate from the APK's per-serving diet-chart data.
"""
import json
import sys
import zipfile
from pathlib import Path

NUTRIENTS = {'protein': '1003', 'fat': '1004', 'carbs': '1005',
             'fiber': '1079', 'sugar': '2000', 'sodium': '1093'}
ENERGY = ('2048', '2047', '1008')

def convert(records):
    foods = []
    for entry in records:
        if not isinstance(entry, dict) or not entry.get('fdcId') or not entry.get('description'):
            continue
        values = {}
        for item in entry.get('foodNutrients', []):
            nutrient = item.get('nutrient') or item
            number = str(nutrient.get('number') or nutrient.get('nutrientNumber') or '')
            amount = item.get('amount')
            unit = nutrient.get('unitName', '')
            if amount is None or not number:
                continue
            try: amount = float(amount)
            except (ValueError, TypeError): continue
            if amount < 0: continue
            values[number] = (amount, unit)
        energy = next((values[k][0] for k in ENERGY if k in values and values[k][1].lower() == 'kcal'), None)
        if energy is None or not all(k in values for k in ('1003', '1004', '1005')):
            continue
        if not all(values[k][1].lower() == 'g' for k in ('1003', '1004', '1005')):
            continue
        category = entry.get('foodCategory') or 'Foundation food'
        if isinstance(category, dict): category = category.get('description') or 'Foundation food'
        food = {'name': entry['description'].strip(), 'category': str(category), 'meal': '',
                'source': 'USDA Foundation Foods', 'fdcId': entry['fdcId'], 'serving': '100 g',
                'calories': round(energy, 2)}
        for key, code in NUTRIENTS.items():
            value = values.get(code)
            food[key] = round(value[0], 2) if value and value[1].lower() == ('mg' if key == 'sodium' else 'g') else None
        foods.append(food)
    return foods

def import_zip(path):
    with zipfile.ZipFile(path) as archive:
        candidates = [name for name in archive.namelist() if name.lower().endswith('.json') and not name.startswith('__MACOSX/')]
        if len(candidates) != 1:
            raise ValueError(f'Expected one JSON file inside the ZIP; found {len(candidates)}')
        data = json.loads(archive.read(candidates[0]))
    if not isinstance(data, dict): raise ValueError('Expected a USDA JSON object')
    records = data.get('FoundationFoods') or data.get('foundationFoods')
    if not isinstance(records, list): raise ValueError('Expected FoundationFoods list in USDA JSON')
    foods = convert(records)
    if not foods: raise ValueError('No Foundation foods with energy and all three core macros')
    return foods

if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    foods = import_zip(sys.argv[1]); Path(sys.argv[2]).write_text(json.dumps(foods, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'Wrote {len(foods)} Foundation food records to {sys.argv[2]}')

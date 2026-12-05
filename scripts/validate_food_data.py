"""Validate the committed APK and UK CoFID food catalogs without inventing missing values.

Run from the project root: python3 scripts/validate_food_data.py
Exits nonzero for broken manifests, duplicate source IDs, invalid units, or implausible
nonnegative bounds. Reports duplicate APK names separately because they may represent
repeated meal placements in the source CSV.
"""
import collections
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CORE = ('calories', 'protein', 'carbs', 'fat')
OPTIONAL = ('fiber', 'sugar', 'sodium', 'iron', 'calcium', 'potassium',
            'vitamin_d_ug', 'vitamin_b12_ug', 'vitamin_c_mg', 'folate_ug')

def read(name):
    return json.loads((ROOT / name).read_text())

def validate_record(food, label, errors):
    if not isinstance(food, dict) or not isinstance(food.get('name'), str) or not food['name'].strip():
        errors.append(f'{label}: missing food name')
        return
    for key in CORE + OPTIONAL:
        value = food.get(key)
        if value is None:
            if key in CORE: errors.append(f'{label}: missing {key}')
            continue
        if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value) or value < 0:
            errors.append(f'{label}: invalid {key}')
        elif value > (900 if key == 'calories' else 100 if key in ('protein','carbs','fat','fiber','sugar') else 100000):
            flag = f'{key} exceeds 100 g per 100 g in source'
            if not (label.startswith('CoFID') and key in ('protein','carbs','fat','fiber','sugar') and flag in food.get('qualityFlags', [])):
                errors.append(f'{label}: unflagged out-of-range {key}')

def main():
    errors = []
    apk = read('foods.json')
    manifest = read('foods-cofid-manifest.json')
    names = manifest.get('files', [])
    if not isinstance(names, list) or not names or len(set(names)) != len(names) or any(not isinstance(n, str) or not n.startswith('foods-cofid-') or '/' in n or not n.endswith('.json') for n in names):
        raise ValueError('Invalid CoFID manifest paths')
    uk = [food for name in names for food in read(name)]
    if len(uk) != manifest['records']: errors.append('CoFID manifest record count differs from chunks')
    codes = [food.get('sourceId') for food in uk]
    if len(set(codes)) != len(codes) or None in codes: errors.append('Duplicate or missing CoFID source IDs')
    for i, food in enumerate(apk): validate_record(food, f'APK #{i+1}', errors)
    for i, food in enumerate(uk):
        validate_record(food, f'CoFID #{i+1}', errors)
        if food.get('source') != manifest['source'] or food.get('serving') not in ('100 g','100 ml'):
            errors.append(f'CoFID #{i+1}: incorrect source or serving unit')
    duplicates = {name: n for name, n in collections.Counter(f['name'] for f in apk).items() if n > 1}
    print(f'APK rows: {len(apk)}; distinct names: {len(apk)-sum(n-1 for n in duplicates.values())}; repeated names: {len(duplicates)}')
    print(f'CoFID rows: {len(uk)}; unique source IDs: {len(set(codes))}')
    print(f'CoFID records with source-value warnings: {sum(bool(f.get("qualityFlags")) for f in uk)}')
    for key in CORE + OPTIONAL:
        print(f'CoFID {key}: {sum(f.get(key) is not None for f in uk)}/{len(uk)} populated')
    print(f'Validation errors: {len(errors)}')
    for issue in errors[:20]: print(f'ERROR: {issue}')
    if errors: raise SystemExit(1)

if __name__ == '__main__': main()

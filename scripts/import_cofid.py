"""Convert the official UK CoFID 2021 XLSX into browser-ready nutrition records.

Usage: python3 scripts/import_cofid.py source.xlsx output-prefix
Writes output-prefix-1.json, ... and output-prefix-manifest.json.
All numeric values are per 100 g (or per 100 ml for alcoholic beverages).
Missing/trace/unreliable values remain null. The APK planner does not use these records.
"""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
FIELDS = {'calories':(4,'M'),'protein':(4,'J'),'fat':(4,'K'),'carbs':(4,'L'),
          'fiber':(4,'Z'),'sugar':(4,'Q'),'water_content_g':(4,'H'),
          'sodium':(5,'H'),'potassium':(5,'I'),'calcium':(5,'J'),'magnesium':(5,'K'),
          'phosphorus':(5,'L'),'iron':(5,'M'),'zinc':(5,'O'),
          'vitamin_d_ug':(6,'K'),'vitamin_b12_ug':(6,'T'),'vitamin_c_mg':(6,'X'),'folate_ug':(6,'U')}

def cells(archive, sheet, shared):
    root = ET.fromstring(archive.read(f'xl/worksheets/sheet{sheet}.xml'))
    for row in root.iter(NS+'row'):
        number = int(row.get('r'))
        if number < 4: continue
        values = {}
        for cell in row.findall(NS+'c'):
            column = re.match(r'[A-Z]+',cell.get('r','')).group()
            value = cell.find(NS+'v')
            if value is None:
                inline = cell.find(NS+'is')
                text = ''.join(inline.itertext()) if inline is not None else None
            elif cell.get('t') == 's': text = shared[int(value.text)]
            else: text = value.text
            values[column] = text
        if values.get('A') and values.get('B'):
            yield values

def numeric(value):
    if value is None or str(value).strip() in ('', 'N', 'Tr', 'tr', '-'): return None
    try:
        number = float(value)
        return round(number,3) if 0 <= number < 100000 else None
    except (ValueError,TypeError): return None

def convert(path):
    with zipfile.ZipFile(path) as archive:
        root=ET.fromstring(archive.read('xl/sharedStrings.xml'))
        shared=[''.join(item.itertext()) for item in root.findall(NS+'si')]
        sheets={i:{row['A']:row for row in cells(archive,i,shared)} for i in (4,5,6)}
    foods=[]
    for code,row in sheets[4].items():
        if not all(numeric(row.get(col)) is not None for col in ('M','J','K','L')): continue
        group=row.get('D') or ''
        food={'name':row['B'].strip(),'category':'UK reference food','groupCode':group,
              'meal':'','source':'UK CoFID 2021','sourceId':code,'serving':'100 ml' if group.startswith('Q') else '100 g',
              'sourceUrl':'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid'}
        for key,(sheet,column) in FIELDS.items():
            food[key]=numeric(sheets[sheet].get(code,{}).get(column))
        flags=[]
        for key in ('protein','fat','carbs','fiber','sugar'):
            if food[key] is not None and food[key] > 100:
                flags.append(f'{key} exceeds 100 g per 100 g in source')
        if flags: food['qualityFlags']=flags
        foods.append(food)
    if len(foods)<1000: raise ValueError(f'Unexpectedly few usable foods: {len(foods)}')
    return foods

if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit(__doc__)
    source=Path(sys.argv[1]); prefix=Path(sys.argv[2]); foods=convert(source)
    chunks=[]
    for start in range(0,len(foods),300):
        target=prefix.with_name(f'{prefix.name}-{len(chunks)+1}.json')
        target.write_text(json.dumps(foods[start:start+300],ensure_ascii=False,separators=(',',':'))+'\n')
        chunks.append(target.name)
    manifest={'source':'UK CoFID 2021','sourceUrl':'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
              'license':'Open Government Licence v3.0','sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),
              'records':len(foods),'files':chunks,'units':'per 100 g; some alcoholic beverages per 100 ml',
              'note':'UK foods; values not validated for Indian preparations. N and Tr are missing, not zero.'}
    prefix.with_name(f'{prefix.name}-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print(f'Imported {len(foods)} foods in {len(chunks)} chunks; source SHA-256 {manifest["sourceSha256"]}')

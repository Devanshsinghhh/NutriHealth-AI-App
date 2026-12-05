"""Train nutrient-profile clusters from a food catalog (not a clinical plan model).

Usage: python3 scripts/train_food_similarity.py foods.json food-model.json
The model compares nutrients per 100 kcal to reduce serving-size differences.
"""
import hashlib
import json
import math
import random
import sys
from pathlib import Path

FEATURES = ('protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium')

def vector(food):
    per = max(25, float(food.get('calories') or 0)) / 100
    return [math.log1p(min(10000, max(0, float(food.get(k) or 0)) / per)) for k in FEATURES]

def distance(a, b):
    return sum((x-y)**2 for x,y in zip(a,b))

def train(foods, k=12):
    if len(foods) < k: raise ValueError('Not enough foods')
    raw = [vector(f) for f in foods]
    mean = [sum(row[j] for row in raw)/len(raw) for j in range(len(FEATURES))]
    std = [max(.01, math.sqrt(sum((row[j]-mean[j])**2 for row in raw)/len(raw))) for j in range(len(FEATURES))]
    rows = [[(row[j]-mean[j])/std[j] for j in range(len(FEATURES))] for row in raw]
    rng = random.Random(2026)
    centers = [rows[rng.randrange(len(rows))][:]]
    for _ in range(k-1):
        weights = [min(distance(row,c) for c in centers) for row in rows]
        pick = rng.random()*sum(weights)
        chosen = len(rows)-1
        for i,w in enumerate(weights):
            pick -= w
            if pick <= 0: chosen=i; break
        centers.append(rows[chosen][:])
    assigned = [-1]*len(rows)
    for iteration in range(40):
        update = [min(range(k), key=lambda i: distance(row,centers[i])) for row in rows]
        if update == assigned: break
        assigned = update
        groups = [[] for _ in centers]
        for row,group in zip(rows,assigned): groups[group].append(row)
        for i,group in enumerate(groups):
            if group: centers[i] = [sum(row[j] for row in group)/len(group) for j in range(len(FEATURES))]
    return {'model':'nutrient-profile-kmeans','version':1,'features':list(FEATURES),
            'normalization':'log1p(nutrient per 100 kcal), z-score; 25 kcal floor',
            'mean':[round(x,7) for x in mean],'std':[round(x,7) for x in std],
            'centroids':[[round(x,7) for x in row] for row in centers],
            'assignments':assigned,'clusterSizes':[assigned.count(i) for i in range(k)],
            'rows':len(foods),'iterations':iteration+1,
            'inertia':round(sum(distance(row,centers[a]) for row,a in zip(rows,assigned)),3),
            'limitations':'Food similarity only; not allergy safety, clinical suitability, or diet-plan training.'}

if __name__ == '__main__':
    if len(sys.argv)!=3: raise SystemExit(__doc__)
    path=Path(sys.argv[1]); foods=json.loads(path.read_text())
    model=train(foods); model['datasetSha256']=hashlib.sha256(path.read_bytes()).hexdigest()
    Path(sys.argv[2]).write_text(json.dumps(model,separators=(',',':'))+'\n')
    print(f"Trained {model['rows']} foods into {len(model['clusterSizes'])} clusters in {model['iterations']} iterations; sizes {model['clusterSizes']}")

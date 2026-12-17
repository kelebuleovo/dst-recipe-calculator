import json, sys, re
sys.stdout.reconfigure(encoding='utf-8')
ing_raw = json.load(open('ingredients_tags.json', encoding='utf-8'))
scrap = json.load(open('scrapbook.json', encoding='utf-8'))
names = json.load(open('names.json', encoding='utf-8'))
ref_ings = json.load(open('ref_ingredients.json', encoding='utf-8'))

alias = {'meat_cooked': 'cookedmeat', 'monstermeat_cooked': 'cookedmonstermeat', 'smallmeat_cooked': 'cookedsmallmeat', 'mandrake_cooked': 'cookedmandrake'}
name_key = {'meat_cooked': 'COOKEDMEAT', 'monstermeat_cooked': 'COOKEDMONSTERMEAT', 'smallmeat_cooked': 'COOKEDSMALLMEAT', 'mandrake_cooked': 'COOKEDMANDRAKE'}
exclude = {'honey_cooked', 'honeycomb_cooked', 'royal_jelly_cooked', 'cutlichen_cooked', 'batnose_dried', 'pondeel_cooked', 'fish', 'fish_cooked', 'egg', 'egg_cooked', 'seeds', 'seeds_cooked'}

items = []
missing = []
for k in ing_raw['order']:
    if k in exclude: continue
    real = alias.get(k, k)
    sc = scrap.get(real)
    nk = name_key.get(k, k.upper())
    nm = names.get(nk)
    if nm is None:
        # try real prefab upper
        nm = names.get(real.upper())
    if sc is None or sc.get('hunger') is None and sc.get('type') not in ('item', 'creature'):
        missing.append((k, real, sc is not None))
        continue
    if nm is None:
        missing.append((k, real, 'noname'))
        continue
    tags = {t: v for t, v in ing_raw['ing'][k]['tags'].items()}
    deps = sc.get('deps', [])
    spoil = None
    for d in ('spoiled_fish', 'spoiled_fish_small', 'spoiled_food'):
        if d in deps: spoil = d; break
    edible = sc.get('hunger') is not None
    items.append({
        'id': k, 'prefab': real, 'cn': nm['cn'], 'en': nm['en'], 'tags': tags,
        'health': sc.get('health') if edible else None,
        'hunger': sc.get('hunger') if edible else None,
        'sanity': sc.get('sanity') if edible else None,
        'perishDays': (round(sc['perish'] / 480, 3) if sc.get('perish') is not None else None),
        'spoil': spoil, 'edible': edible, 'type': sc.get('type'), 'foodtype': sc.get('foodtype'),
    })
print('items', len(items), 'missing', missing)

# family & category ordering
ref_order = [r['id'] for r in ref_ings]
ref_cat = {r['id']: None for r in ref_ings}
# parse category from ingredients.ts
s = open('ref/ingredients.ts', encoding='utf-8').read()
ref_cat = {}
for m in re.finditer(r"id: '([a-z_0-9]+)',.*?category: '(\w+)'", s, re.S):
    ref_cat[m.group(1)] = m.group(2)

def family(k):
    if k in ('meat_cooked', 'meat_dried'): return 'meat'
    if k in ('monstermeat_cooked', 'monstermeat_dried'): return 'monstermeat'
    if k in ('smallmeat_cooked', 'smallmeat_dried'): return 'smallmeat'
    if k in ('froglegs_cooked',): return 'froglegs'
    if k in ('drumstick_cooked',): return 'drumstick'
    if k in ('batwing_cooked',): return 'batwing'
    if k in ('batnose_cooked',): return 'batnose'
    if k in ('fishmeat_cooked', 'fishmeat_dried'): return 'fishmeat'
    if k in ('fishmeat_small_cooked', 'fishmeat_small_dried'): return 'fishmeat_small'
    if k in ('pondfish_cooked',): return 'pondfish'
    if k in ('eel_cooked',): return 'eel'
    if k in ('barnacle_cooked',): return 'barnacle'
    if k in ('plantmeat_cooked',): return 'plantmeat'
    if k == 'mandrake_cooked': return 'mandrake'
    if k.endswith('_cooked') or k.endswith('_dried'):
        return k.rsplit('_', 1)[0]
    return k

# order ref base ids then remaining by category
base_order = []
for r in ref_ings:
    fam = family(r['id'])
    if fam not in base_order: base_order.append(fam)
def cat_of(k):
    fam = family(k)
    if fam in ref_cat: return ref_cat[fam]
    if k.startswith('oceanfish'): return 'fish'
    if fam in ('trunk_winter', 'wobster_sheller_land'): return 'meat'
    if fam in ('acorn', 'acorn_cooked'): return 'filler'
    if fam in ('honeycomb',): return 'sweet'
    if fam in ('ancientfruit_nightvision',): return 'fruit'
    if fam in ('twigs', 'boneshard', 'nightmarefuel', 'lightninggoathorn'): return 'filler'
    return 'filler'
cat_rank = {'meat': 0, 'monster': 1, 'fish': 2, 'veggie': 3, 'fruit': 4, 'egg': 5, 'sweet': 6, 'filler': 7}
def sort_key(it):
    fam = family(it['id'])
    if fam in base_order:
        bi = base_order.index(fam)
    else:
        bi = 1000 + list(cat_rank).index(cat_of(it['id'])) * 100 + ord(fam[0]) % 50
    variant = 0 if it['id'] == fam else (1 if it['id'].endswith('_cooked') else 2)
    return (bi, variant, it['id'])
items.sort(key=sort_key)
json.dump(items, open('ingredients_final.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for it in items:
    t = ' '.join(f"{k}={v:g}" for k, v in it['tags'].items())
    print(it['id'], '|', it['cn'], '|', it['en'], '|', it['health'], it['hunger'], it['sanity'], '|', t, '|', it['perishDays'], it['spoil'])

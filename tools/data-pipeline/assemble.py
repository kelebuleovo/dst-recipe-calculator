import json, sys, io, base64, re
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
# add dustmeringue icon
icons = json.load(open('cook_icons.json'))
im = Image.open('dm_Amberosia.png').convert('RGBA').resize((64, 64), Image.LANCZOS)
buf = io.BytesIO(); im.save(buf, 'WEBP', quality=80, method=4)
icons['rec']['dustmeringue'] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

# existing craft data
s = open(r"E:/pi/饥荒联机版(原版无mod)/饥荒配方计算器_Koder版/dst-data.js", encoding='utf-8').read()
craft = json.loads(s[s.index('{'):s.rindex('}') + 1])

recipes_lua = json.load(open('recipes_lua.json', encoding='utf-8'))
texts = json.load(open('cook_text.json', encoding='utf-8'))
ings = json.load(open('ingredients_final.json', encoding='utf-8'))
ref = json.load(open('ref_recipes.json', encoding='utf-8'))
names = json.load(open('names.json', encoding='utf-8'))
SRC = r"C:/Users/Administrator/AppData/Local/Temp/dstsrc/dst-scripts-main"

CN = {it['id']: it['cn'] for it in ings}
CN.update({'spoiled_food': '腐烂物', 'spoiled_fish': '变质的鱼', 'spoiled_fish_small': '变质的小鱼块', 'corn': '玉米', 'corn_cooked': '爆米花'})

# ocean fish perish products
of = open(SRC + '/prefabs/oceanfishdef.lua', encoding='utf-8').read()
PERISH = {'TINY': 'fishmeat_small', 'SMALL': 'fishmeat_small', 'MEDIUM': 'fishmeat', 'CORN': 'corn', 'POPCORN': 'corn_cooked', 'PLANTMEAT': 'spoiled_food'}
blocks = re.split(r'\n\s*(oceanfish_\w+)\s*=\s*\{', of)
of_spoil = {}
for i in range(1, len(blocks), 2):
    name, body = blocks[i], blocks[i + 1]
    m = re.search(r'perish_product\s*=\s*PERISH\.(\w+)', body)
    if m: of_spoil[name + '_inv'] = PERISH[m.group(1)]

# ingredient list for cook
TAG_ORDER = ['meat', 'monster', 'fish', 'fruit', 'veggie', 'egg', 'sweetener', 'dairy', 'frozen', 'inedible', 'magic', 'fat', 'seed', 'decoration', 'dried', 'precook']
cook_ing = []
for it in ings:
    spoil = it['spoil']
    if it['id'] in of_spoil: spoil = of_spoil[it['id']]
    ed = bool(it['edible'])
    if it['id'] in ('twigs', 'refined_dust'):
        ed = False
    pd = it['perishDays']
    obj = {
        'id': it['id'], 'cn': it['cn'], 'en': it['en'],
        'tg': {k: v for k, v in it['tags'].items() if v},
        'hp': it['health'], 'hu': it['hunger'], 'sa': it['sanity'],
        'pd': pd, 'ed': 1 if ed else 0,
        'sp': CN.get(spoil, None) if spoil else None,
        'ic': icons['ing'][it['id']],
    }
    cook_ing.append(obj)

# recipes for cook
ref_map = {r['id']: r for r in ref}
cook_rec = []
for r in recipes_lua:
    rid = r['id']
    t = texts[rid]
    pd = r['perishDays']
    if r.get('cookpotPerish0'): pd = None
    inedible = rid in ('batnosehat', 'dustmeringue', 'beefalofeed', 'beefalotreat')
    combos = []
    rf = ref_map.get(rid, {})
    for combo in rf.get('recommendedRecipes', []):
        if all(x in CN for x in combo): combos.append(combo)
    eff = t['eff']
    obj = {
        'id': rid, 'cn': r['cn'], 'en': r['en'], 'w': 1 if r['warly'] else 0,
        'hp': r['health'], 'hu': r['hunger'], 'sa': r['sanity'],
        'pd': pd, 'ct': r['cookTimeSec'], 'pr': r['priority'],
        'ined': 1 if inedible else 0,
        'req': t['req'], 'res': t['res'], 'eff': eff,
        'test': r['testJs'], 'combos': combos,
        'ic': icons['rec'][rid],
    }
    cook_rec.append(obj)

core = [x['id'] for x in json.load(open('ref_ingredients.json', encoding='utf-8'))] + ['acorn', 'oceanfish_small_5_inv', 'oceanfish_medium_5_inv']
# ensure core ids all exist in cook_ing
ing_ids = {x['id'] for x in cook_ing}
core = [c for c in core if c in ing_ids]
print('core', len(core), 'ing', len(cook_ing), 'rec', len(cook_rec))

craft['cook'] = {'ing': cook_ing, 'rec': cook_rec, 'core': core, 'tagOrder': TAG_ORDER}
out = json.dumps(craft, ensure_ascii=False, separators=(',', ':'))
open('dst-data-full.json', 'w', encoding='utf-8').write(out)
print('data bytes', len(out.encode('utf-8')))
# sanity checks
print('icons missing', [x['id'] for x in cook_ing if not x.get('ic')][:5], [x['id'] for x in cook_rec if not x.get('ic')][:5])
for x in cook_rec[:2]:
    print({k: (v[:40] if isinstance(v, str) else v) for k, v in x.items() if k != 'ic'})

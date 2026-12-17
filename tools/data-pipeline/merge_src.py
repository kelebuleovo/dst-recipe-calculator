#!/usr/bin/env python3
"""
把抽取脚本的输出合并进仓库 src/：
输入（工作目录，默认当前目录）：
  recipes_lua.json       parse_recipes.py 产物
  ingredients_final.json build_ing.py 产物
  cook_text.json         cook_text.py 产物
  cook_icons.json        fetch_cook_icons.py + fetch_rec_icons.py 产物（data URI）
  ref_recipes.json       （可选）参考示例配方 combos
输出：
  src/data/cook.json     （保留原有 core / tagOrder；重建 ing / rec）
  src/assets/icons/{ing,rec}/<id>.webp
用法：
  python tools/data-pipeline/merge_src.py [工作目录]
"""
import base64, json, os, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
WORK = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
SRC_DATA = REPO / 'src/data'
SRC_ICONS = REPO / 'src/assets/icons'

def jload(name):
    return json.loads((WORK / name).read_text(encoding='utf-8'))

recipes_lua = jload('recipes_lua.json')
ings = jload('ingredients_final.json')
texts = jload('cook_text.json')
icons = jload('cook_icons.json')
ref = {r['id']: r for r in jload('ref_recipes.json')} if (WORK / 'ref_recipes.json').exists() else {}

old = json.loads((SRC_DATA / 'cook.json').read_text(encoding='utf-8')) if (SRC_DATA / 'cook.json').exists() else {}
TAG_ORDER = old.get('tagOrder') or ['meat','monster','fish','fruit','veggie','egg','sweetener','dairy','frozen','inedible','magic','fat','seed','decoration','dried','precook']

# spoils: 把 prefab id 转成中文名（来自食材表 + 已知腐烂物）
CN = {it['id']: it['cn'] for it in ings}
CN.update({'spoiled_food': '腐烂物', 'spoiled_fish': '变质的鱼', 'spoiled_fish_small': '变质的小鱼块', 'corn': '玉米', 'corn_cooked': '爆米花'})

(SRC_ICONS / 'ing').mkdir(parents=True, exist_ok=True)
(SRC_ICONS / 'rec').mkdir(parents=True, exist_ok=True)

def save_icon(uri, path):
    assert uri.startswith('data:image/webp;base64,'), '图标必须是 webp data URI'
    path.write_bytes(base64.b64decode(uri.split(',', 1)[1]))

cook_ing = []
for it in ings:
    if icons.get('ing', {}).get(it['id']):
        save_icon(icons['ing'][it['id']], SRC_ICONS / 'ing' / (it['id'] + '.webp'))
    cook_ing.append({
        'id': it['id'], 'cn': it['cn'], 'en': it['en'],
        'tg': {k: v for k, v in it['tags'].items() if v},
        'hp': it['health'], 'hu': it['hunger'], 'sa': it['sanity'],
        'pd': it['perishDays'], 'ed': 1 if it['edible'] else 0,
        'sp': CN.get(it['spoil']) if it.get('spoil') else None,
    })

cook_rec = []
for r in recipes_lua:
    rid = r['id']
    t = texts[rid]
    if icons.get('rec', {}).get(rid):
        save_icon(icons['rec'][rid], SRC_ICONS / 'rec' / (rid + '.webp'))
    pd = r['perishDays']
    if r.get('cookpotPerish0'):
        pd = None
    inedible = rid in ('batnosehat', 'dustmeringue', 'beefalofeed', 'beefalotreat')
    combos = [[x for x in c] for c in ref.get(rid, {}).get('recommendedRecipes', []) if all(x in CN for x in c)]
    cook_rec.append({
        'id': rid, 'cn': r['cn'], 'en': r['en'], 'w': 1 if r['warly'] else 0,
        'hp': r['health'], 'hu': r['hunger'], 'sa': r['sanity'],
        'pd': pd, 'ct': r['cookTimeSec'], 'pr': r['priority'],
        'ined': 1 if inedible else 0,
        'ft': r.get('foodtype'),
        'req': t['req'], 'res': t['res'], 'eff': t['eff'],
        'test': r['testJs'], 'combos': combos,
    })

cook = {
    'ing': cook_ing, 'rec': cook_rec,
    'core': old.get('core') or [],
    'tagOrder': TAG_ORDER,
}
(SRC_DATA / 'cook.json').write_text(json.dumps(cook, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f'已写入 src/data/cook.json：{len(cook_ing)} 食材 / {len(cook_rec)} 料理')
print('下一步：node scripts/gen-ing-dishes.mjs && npm run validate && npm run build')

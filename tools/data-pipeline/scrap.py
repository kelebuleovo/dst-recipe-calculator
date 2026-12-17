import re, json, sys
sys.stdout.reconfigure(encoding='utf-8')
SRC = r"C:/Users/Administrator/AppData/Local/Temp/dstsrc/dst-scripts-main"
s = open(SRC + "/screens/redux/scrapbookdata.lua", encoding='utf-8').read()
items = {}
for m in re.finditer(r'^\s*([a-z_0-9]+) = \{name="[^"]+",[^\n]*?\},?\s*$', s, re.M):
    key = m.group(1)
    body = m.group(0)
    def field(name):
        mm = re.search(name + r'="?([^",}]+)"?', body)
        return mm.group(1) if mm else None
    def num(name):
        mm = re.search(name + r'=(-?[\d.]+)', body)
        return float(mm.group(1)) if mm else None
    deps = re.search(r'deps=\{([^}]*)\}', body)
    items[key] = {
        'type': field('type'), 'health': num('healthvalue'), 'hunger': num('hungervalue'),
        'sanity': num('sanityvalue'), 'perish': num('perishable'),
        'foodtype': field('foodtype'),
        'deps': re.findall(r'"([^"]+)"', deps.group(1)) if deps else [],
    }
print('scrapbook food entries', sum(1 for v in items.values() if v['type'] == 'food'), 'total', len(items))
ing = json.load(open('ingredients_tags.json', encoding='utf-8'))
alias = {'meat_cooked': 'cookedmeat', 'monstermeat_cooked': 'cookedmonstermeat', 'smallmeat_cooked': 'cookedsmallmeat'}
missing = []
ok = []
for k in ing['order']:
    real = alias.get(k, k)
    if real in items and items[real]['hunger'] is not None:
        ok.append((k, real))
    else:
        missing.append((k, real))
print('ok', len(ok), 'missing', len(missing))
print('MISSING', missing)
for k in ['cookedmeat', 'cookedmonstermeat', 'cookedsmallmeat', 'mandrake', 'cookedmandrake', 'mandrake_cooked', 'acorn', 'acorn_cooked', 'honeycomb', 'ice', 'pondfish', 'wormlight', 'wormlight_lesser', 'moon_cap', 'moon_cap_cooked', 'cactus_meat', 'cactus_meat_cooked', 'cactus_flower', 'forgetmelots', 'forgetmelots_dried', 'refined_dust', 'butterflywings', 'moonbutterflywings', 'lightninggoathorn', 'boneshard', 'nightmarefuel', 'twigs', 'seeds', 'mole', 'trunk_winter', 'trunk_cooked', 'batwing', 'batwing_cooked', 'drumstick', 'drumstick_cooked', 'froglegs', 'froglegs_cooked', 'eel', 'eel_cooked', 'froglegs', 'wx78_foodbrick', 'mitegland', 'mitegland_cooked']:
    print(k, items.get(k))
json.dump(items, open('scrapbook.json', 'w', encoding='utf-8'), ensure_ascii=False)
